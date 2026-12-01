import { NextResponse } from "next/server";
import { getAuthenticatedTeacher } from "@/lib/teacher-auth";
import { questionSchema } from "@/lib/validations/question";

const CARD_CODES = ["A", "B", "C", "D", "E", "F", "G"] as const;

export async function GET(
  _request: Request,
  context: { params: Promise<{ questionId: string }> }
) {
  const auth = await getAuthenticatedTeacher();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { questionId } = await context.params;
  const { supabase, user } = auth;

  const { data: question } = await supabase
    .from("questions")
    .select(
      `
      id,
      teacher_id,
      is_default,
      level_number,
      operation_expression,
      instruction,
      required_slots,
      hint,
      question_cards (
        id,
        code,
        content,
        position
      ),
      question_answer_sequences (
        id,
        signature,
        position
      )
    `
    )
    .eq("id", questionId)
    .maybeSingle();

  if (
    !question ||
    (!question.is_default && question.teacher_id !== user.id)
  ) {
    return NextResponse.json(
      { error: "Soal tidak ditemukan." },
      { status: 404 }
    );
  }

  const cards = (
    Array.isArray(question.question_cards) ? question.question_cards : []
  ).sort((a, b) => a.position - b.position);
  const sequences = (
    Array.isArray(question.question_answer_sequences)
      ? question.question_answer_sequences
      : []
  ).sort((a, b) => a.position - b.position);

  return NextResponse.json({
    question: {
      id: question.id,
      isDefault: question.is_default,
      levelNumber: question.level_number,
      operationExpression: question.operation_expression,
      instruction: question.instruction,
      requiredSlots: question.required_slots,
      hint: question.hint,
      cards,
      acceptedSequences: sequences.map((s) => s.signature),
    },
  });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ questionId: string }> }
) {
  const auth = await getAuthenticatedTeacher();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { questionId } = await context.params;
    const body = await request.json();
    const { supabase, user } = auth;

    const { data: existing } = await supabase
      .from("questions")
      .select("id, teacher_id, is_default, level_number")
      .eq("id", questionId)
      .maybeSingle();

    if (!existing) {
      return NextResponse.json(
        { error: "Soal tidak ditemukan." },
        { status: 404 }
      );
    }

    if (existing.is_default || existing.teacher_id !== user.id) {
      return NextResponse.json(
        { error: "Hanya soal mandiri milik Anda yang dapat diubah." },
        { status: 403 }
      );
    }

    const parsed = questionSchema.safeParse({
      ...body,
      level_number: existing.level_number,
      required_slots: 3,
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data soal tidak valid." },
        { status: 400 }
      );
    }

    const normalizedCards = parsed.data.cards.map((c, idx) => ({
      code: c.code || CARD_CODES[idx],
      content: c.content.trim(),
      position: idx + 1,
    }));

    const validCodeSet = new Set(normalizedCards.map((c) => c.code));
    if (validCodeSet.size !== normalizedCards.length) {
      return NextResponse.json(
        { error: "Kode kartu tidak boleh duplikat." },
        { status: 400 }
      );
    }

    const uniqueSignatures = new Set<string>();
    const normalizedSequences: { signature: string; codes: string[] }[] = [];

    for (const seq of parsed.data.accepted_sequences) {
      if (new Set(seq.card_codes).size !== 3) {
        return NextResponse.json(
          { error: "Setiap kunci jawaban wajib menggunakan 3 kartu berbeda." },
          { status: 400 }
        );
      }
      if (seq.card_codes.some((code) => !validCodeSet.has(code))) {
        return NextResponse.json(
          { error: "Kunci jawaban merujuk ke kode kartu yang tidak ada." },
          { status: 400 }
        );
      }
      const signature = seq.card_codes.join("-");
      if (!uniqueSignatures.has(signature)) {
        uniqueSignatures.add(signature);
        normalizedSequences.push({ signature, codes: seq.card_codes });
      }
    }

    if (normalizedSequences.length === 0) {
      return NextResponse.json(
        { error: "Minimal harus ada 1 kunci urutan jawaban yang valid." },
        { status: 400 }
      );
    }

    // 1. Update question metadata
    const { data: updatedQuestion, error: updateErr } = await supabase
      .from("questions")
      .update({
        operation_expression: parsed.data.operation_expression,
        instruction: parsed.data.instruction,
        hint: parsed.data.hint,
        updated_at: new Date().toISOString(),
      })
      .eq("id", questionId)
      .eq("teacher_id", user.id)
      .select("id, level_number, operation_expression, instruction, hint")
      .single();

    if (updateErr || !updatedQuestion) {
      return NextResponse.json(
        { error: "Gagal memperbarui soal." },
        { status: 500 }
      );
    }

    // 2. Replace sequences and cards cleanly
    await supabase
      .from("question_answer_sequences")
      .delete()
      .eq("question_id", questionId);
    await supabase
      .from("question_cards")
      .delete()
      .eq("question_id", questionId);

    const { data: insertedCards, error: cardsErr } = await supabase
      .from("question_cards")
      .insert(
        normalizedCards.map((c) => ({
          question_id: questionId,
          code: c.code,
          content: c.content,
          position: c.position,
        }))
      )
      .select("id, code, content, position");

    if (cardsErr || !insertedCards) {
      return NextResponse.json(
        { error: "Gagal memperbarui kartu kalimat soal." },
        { status: 500 }
      );
    }

    const cardIdByCode = new Map(insertedCards.map((c) => [c.code, c.id]));

    for (let i = 0; i < normalizedSequences.length; i++) {
      const seq = normalizedSequences[i];
      const { data: createdSeq, error: seqErr } = await supabase
        .from("question_answer_sequences")
        .insert({
          question_id: questionId,
          signature: seq.signature,
          position: i + 1,
        })
        .select("id")
        .single();

      if (seqErr || !createdSeq) {
        return NextResponse.json(
          { error: "Gagal memperbarui kunci jawaban soal." },
          { status: 500 }
        );
      }

      const { error: seqCardsErr } = await supabase
        .from("question_answer_sequence_cards")
        .insert(
          seq.codes.map((code, slotIdx) => ({
            sequence_id: createdSeq.id,
            slot_position: slotIdx + 1,
            card_id: cardIdByCode.get(code)!,
          }))
        );

      if (seqCardsErr) {
        return NextResponse.json(
          { error: "Gagal memperbarui urutan kartu kunci jawaban." },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({ question: updatedQuestion });
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}
