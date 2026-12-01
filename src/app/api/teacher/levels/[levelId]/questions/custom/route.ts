import { NextResponse } from "next/server";
import { getAuthenticatedTeacher } from "@/lib/teacher-auth";
import { questionSchema } from "@/lib/validations/question";
import { MAX_QUESTIONS_PER_LEVEL } from "@/lib/validations/level";

const CARD_CODES = ["A", "B", "C", "D", "E", "F", "G"] as const;

export async function POST(
  request: Request,
  context: { params: Promise<{ levelId: string }> }
) {
  const auth = await getAuthenticatedTeacher();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { levelId } = await context.params;
    const body = await request.json();
    const { supabase, user } = auth;

    const { data: level } = await supabase
      .from("levels")
      .select(
        `
        id,
        classroom_id,
        level_number,
        classrooms!inner (
          id,
          teacher_id
        )
      `
      )
      .eq("id", levelId)
      .eq("classrooms.teacher_id", user.id)
      .maybeSingle();

    if (!level) {
      return NextResponse.json(
        { error: "Level tidak ditemukan." },
        { status: 404 }
      );
    }

    const parsed = questionSchema.safeParse({
      ...body,
      level_number: level.level_number,
      required_slots: 3,
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data soal tidak valid." },
        { status: 400 }
      );
    }

    // Normalize card codes & positions (A..G, 1..N)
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

    // Validate accepted sequences (3 distinct valid codes, unique signatures)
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

    // Check level capacity (max 10 questions)
    const { data: existingLqs, error: lqErr } = await supabase
      .from("level_questions")
      .select("id, position")
      .eq("level_id", levelId)
      .order("position", { ascending: true });

    if (lqErr) {
      return NextResponse.json(
        { error: "Gagal memeriksa kapasitas level." },
        { status: 500 }
      );
    }

    const rows = existingLqs || [];
    if (rows.length >= MAX_QUESTIONS_PER_LEVEL) {
      return NextResponse.json(
        {
          error: `Level sudah mencapai batas maksimal ${MAX_QUESTIONS_PER_LEVEL} soal.`,
        },
        { status: 400 }
      );
    }

    const nextPosition =
      rows.length === 0 ? 1 : Math.max(...rows.map((r) => r.position)) + 1;

    // 1. Insert question
    const { data: createdQuestion, error: qErr } = await supabase
      .from("questions")
      .insert({
        teacher_id: user.id,
        is_default: false,
        level_number: level.level_number,
        operation_expression: parsed.data.operation_expression,
        instruction: parsed.data.instruction,
        required_slots: 3,
        hint: parsed.data.hint,
      })
      .select("id, level_number, operation_expression, instruction, hint")
      .single();

    if (qErr || !createdQuestion) {
      return NextResponse.json(
        { error: "Gagal menyimpan soal mandiri." },
        { status: 500 }
      );
    }

    // 2. Insert cards
    const { data: insertedCards, error: cardsErr } = await supabase
      .from("question_cards")
      .insert(
        normalizedCards.map((c) => ({
          question_id: createdQuestion.id,
          code: c.code,
          content: c.content,
          position: c.position,
        }))
      )
      .select("id, code, content, position");

    if (cardsErr || !insertedCards) {
      await supabase.from("questions").delete().eq("id", createdQuestion.id);
      return NextResponse.json(
        { error: "Gagal menyimpan kartu kalimat soal." },
        { status: 500 }
      );
    }

    const cardIdByCode = new Map(insertedCards.map((c) => [c.code, c.id]));

    // 3. Insert answer sequences & sequence cards
    for (let i = 0; i < normalizedSequences.length; i++) {
      const seq = normalizedSequences[i];
      const { data: createdSeq, error: seqErr } = await supabase
        .from("question_answer_sequences")
        .insert({
          question_id: createdQuestion.id,
          signature: seq.signature,
          position: i + 1,
        })
        .select("id")
        .single();

      if (seqErr || !createdSeq) {
        await supabase.from("questions").delete().eq("id", createdQuestion.id);
        return NextResponse.json(
          { error: "Gagal menyimpan kunci jawaban soal." },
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
        await supabase.from("questions").delete().eq("id", createdQuestion.id);
        return NextResponse.json(
          { error: "Gagal menyimpan urutan kartu kunci jawaban." },
          { status: 500 }
        );
      }
    }

    // 4. Attach to level_questions
    const { data: levelQuestion, error: attachErr } = await supabase
      .from("level_questions")
      .insert({
        level_id: levelId,
        question_id: createdQuestion.id,
        position: nextPosition,
      })
      .select("id, level_id, question_id, position")
      .single();

    if (attachErr || !levelQuestion) {
      await supabase.from("questions").delete().eq("id", createdQuestion.id);
      return NextResponse.json(
        { error: "Gagal menyematkan soal mandiri ke level." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        question: createdQuestion,
        levelQuestion,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}
