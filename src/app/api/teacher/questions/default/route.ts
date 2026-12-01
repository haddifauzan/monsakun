import { NextResponse } from "next/server";
import { getAuthenticatedTeacher } from "@/lib/teacher-auth";
import type { LevelNumber } from "@/types";

export async function GET(request: Request) {
  const auth = await getAuthenticatedTeacher();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const levelNumberParam = searchParams.get("levelNumber");
  const searchQuery = (searchParams.get("q") || "").trim().toLowerCase();

  let parsedLevel: LevelNumber | null = null;
  if (levelNumberParam !== null && levelNumberParam !== "") {
    const num = Number(levelNumberParam);
    if (!Number.isInteger(num) || num < 1 || num > 5) {
      return NextResponse.json(
        { error: "Parameter levelNumber harus antara 1 sampai 5." },
        { status: 400 }
      );
    }
    parsedLevel = num as LevelNumber;
  }

  const { supabase } = auth;
  let query = supabase
    .from("questions")
    .select(
      `
      id,
      level_number,
      operation_expression,
      instruction,
      required_slots,
      hint,
      is_default,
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
    .eq("is_default", true)
    .order("level_number", { ascending: true })
    .order("id", { ascending: true });

  if (parsedLevel !== null) {
    query = query.eq("level_number", parsedLevel);
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json(
      { error: "Gagal mengambil soal bawaan dari Bank Soal." },
      { status: 500 }
    );
  }

  const formatted = (data || [])
    .map((q) => {
      const cards = (
        Array.isArray(q.question_cards) ? q.question_cards : []
      ).sort((a, b) => a.position - b.position);
      const sequences = (
        Array.isArray(q.question_answer_sequences)
          ? q.question_answer_sequences
          : []
      ).sort((a, b) => a.position - b.position);

      return {
        id: q.id,
        levelNumber: q.level_number,
        operationExpression: q.operation_expression,
        instruction: q.instruction,
        requiredSlots: q.required_slots,
        hint: q.hint,
        isDefault: q.is_default,
        cards,
        acceptedSequences: sequences.map((s) => s.signature),
      };
    })
    .filter((q) => {
      if (!searchQuery) return true;
      return (
        q.operationExpression.toLowerCase().includes(searchQuery) ||
        q.instruction.toLowerCase().includes(searchQuery) ||
        q.cards.some((c) => c.content.toLowerCase().includes(searchQuery))
      );
    });

  return NextResponse.json({ questions: formatted });
}
