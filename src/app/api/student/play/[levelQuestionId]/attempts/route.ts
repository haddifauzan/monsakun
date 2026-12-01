import { NextResponse } from "next/server";
import { getStudentSession } from "@/lib/student-session";
import { createAdminClient } from "@/lib/supabase/admin";
import { submitAnswerSchema } from "@/lib/validations/gameplay";
import { getPlayableLevelQuestionForStudent } from "@/lib/student-gameplay";
import { getStudentProgressSnapshot } from "@/lib/student-progress";

function computeFirstCompletionScore(attemptNumber: number): number {
  if (attemptNumber <= 1) return 100;
  if (attemptNumber === 2) return 80;
  if (attemptNumber === 3) return 60;
  return 40;
}

export async function POST(
  request: Request,
  context: { params: Promise<{ levelQuestionId: string }> }
) {
  const session = await getStudentSession();
  if (!session) {
    return NextResponse.json(
      { error: "Sesi siswa tidak ditemukan atau tidak valid." },
      { status: 401 }
    );
  }

  try {
    const { levelQuestionId } = await context.params;
    const body = await request.json();

    const submittedCardIdsInput =
      body?.submitted_card_ids ?? body?.submittedCardIds;

    const parsed = submitAnswerSchema.safeParse({
      level_question_id: levelQuestionId,
      submitted_card_ids: submittedCardIdsInput,
    });

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Wajib meletakkan tepat 3 kartu pada slot jawaban.",
        },
        { status: 400 }
      );
    }

    const { submitted_card_ids: submittedCardIds } = parsed.data;
    if (new Set(submittedCardIds).size !== submittedCardIds.length) {
      return NextResponse.json(
        { error: "Setiap slot harus berisi kartu yang berbeda." },
        { status: 400 }
      );
    }

    // 1. Verify sequential unlock access on the server
    const playable = await getPlayableLevelQuestionForStudent(
      session.id,
      session.classroomId,
      levelQuestionId
    );

    if (playable.status === "not_found") {
      return NextResponse.json(
        { error: "Soal tidak ditemukan." },
        { status: 404 }
      );
    }

    if (playable.status === "locked") {
      return NextResponse.json({ error: playable.message }, { status: 403 });
    }

    const playData = playable.data;
    const admin = createAdminClient();

    // 2. Fetch question cards (with codes), accepted answer sequences, existing progress, and max attempt number
    const [
      { data: cardRows, error: cardsError },
      { data: sequenceRows, error: seqError },
      { data: existingQp },
      { data: latestAttempt },
    ] = await Promise.all([
      admin
        .from("question_cards")
        .select("id, code")
        .eq("question_id", playData.questionId),
      admin
        .from("question_answer_sequences")
        .select("signature")
        .eq("question_id", playData.questionId),
      admin
        .from("question_progress")
        .select("id, best_score, total_attempts, is_completed, first_completed_at")
        .eq("student_id", session.id)
        .eq("level_question_id", levelQuestionId)
        .maybeSingle(),
      admin
        .from("attempts")
        .select("attempt_number")
        .eq("student_id", session.id)
        .eq("level_question_id", levelQuestionId)
        .order("attempt_number", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

    if (cardsError || seqError || !cardRows) {
      return NextResponse.json(
        { error: "Gagal memvalidasi jawaban di server." },
        { status: 500 }
      );
    }

    const codeByCardId = new Map(cardRows.map((c) => [c.id, c.code]));
    const submittedCodes: string[] = [];

    for (const cardId of submittedCardIds) {
      const code = codeByCardId.get(cardId);
      if (!code) {
        return NextResponse.json(
          { error: "Salah satu kartu tidak valid untuk soal ini." },
          { status: 400 }
        );
      }
      submittedCodes.push(code);
    }

    // 3. Match submitted signature against all accepted answer sequences
    const submittedSignature = submittedCodes.join("-");
    const validSignatures = new Set(
      (sequenceRows || []).map((row) => row.signature)
    );
    const isCorrect = validSignatures.has(submittedSignature);

    // 4. Calculate attempt number & score
    const previousAttempts = Math.max(
      existingQp?.total_attempts ?? 0,
      latestAttempt?.attempt_number ?? 0
    );
    const attemptNumber = previousAttempts + 1;
    const isReplay = Boolean(existingQp?.is_completed);
    const scoreAwarded = !isCorrect
      ? 0
      : isReplay
        ? 0
        : computeFirstCompletionScore(attemptNumber);
    const bestScore = Math.max(existingQp?.best_score ?? 0, scoreAwarded);
    const isCompleted = isReplay || isCorrect;
    const nowIso = new Date().toISOString();

    // 5. Record append-only attempt
    const { data: insertedAttempt, error: attemptError } = await admin
      .from("attempts")
      .insert({
        student_id: session.id,
        level_question_id: levelQuestionId,
        attempt_number: attemptNumber,
        submitted_card_ids: submittedCardIds,
        submitted_codes: submittedCodes,
        is_correct: isCorrect,
        score_awarded: scoreAwarded,
      })
      .select("id")
      .single();

    if (attemptError || !insertedAttempt) {
      return NextResponse.json(
        { error: "Gagal menyimpan percobaan jawaban." },
        { status: 500 }
      );
    }

    // 6. Upsert question_progress & touch student's last_active_at
    const [{ error: qpUpsertError }] = await Promise.all([
      admin.from("question_progress").upsert(
        {
          student_id: session.id,
          level_question_id: levelQuestionId,
          best_score: bestScore,
          total_attempts: attemptNumber,
          is_completed: isCompleted,
          first_completed_at:
            existingQp?.first_completed_at ?? (isCorrect ? nowIso : null),
          updated_at: nowIso,
        },
        { onConflict: "student_id,level_question_id" }
      ),
      admin
        .from("students")
        .update({ last_active_at: nowIso })
        .eq("id", session.id),
    ]);

    if (qpUpsertError) {
      return NextResponse.json(
        { error: "Gagal memperbarui progres soal." },
        { status: 500 }
      );
    }

    // 7. Check level completion & unlock next published level if applicable
    let levelCompleted = false;
    let nextLevelUnlocked = false;

    if (isCorrect) {
      const [{ data: levelQuestions }, { data: completedRows }] =
        await Promise.all([
          admin
            .from("level_questions")
            .select("id")
            .eq("level_id", playData.levelId),
          admin
            .from("question_progress")
            .select("level_question_id")
            .eq("student_id", session.id)
            .eq("is_completed", true),
        ]);

      const completedSet = new Set(
        (completedRows || []).map((row) => row.level_question_id)
      );
      const lqIds = (levelQuestions || []).map((row) => row.id);
      levelCompleted =
        lqIds.length > 0 && lqIds.every((id) => completedSet.has(id));

      if (levelCompleted) {
        await admin.from("level_progress").upsert(
          {
            student_id: session.id,
            level_id: playData.levelId,
            status: "completed",
            completed_at: nowIso,
            updated_at: nowIso,
          },
          { onConflict: "student_id,level_id" }
        );

        const { data: currentLevel } = await admin
          .from("levels")
          .select("position")
          .eq("id", playData.levelId)
          .single();

        if (currentLevel) {
          const { data: nextLevel } = await admin
            .from("levels")
            .select("id")
            .eq("classroom_id", session.classroomId)
            .eq("status", "published")
            .gt("position", currentLevel.position)
            .order("position", { ascending: true })
            .limit(1)
            .maybeSingle();

          if (nextLevel) {
            const { data: existingNextLp } = await admin
              .from("level_progress")
              .select("id")
              .eq("student_id", session.id)
              .eq("level_id", nextLevel.id)
              .maybeSingle();

            if (!existingNextLp) {
              await admin.from("level_progress").insert({
                student_id: session.id,
                level_id: nextLevel.id,
                status: "unlocked",
              });
              nextLevelUnlocked = true;
            }
          }
        }
      }
    }

    const updatedSnapshot = await getStudentProgressSnapshot(
      session.id,
      session.classroomId
    );

    return NextResponse.json({
      attemptId: insertedAttempt.id,
      isCorrect,
      scoreAwarded,
      attemptNumber,
      isCompleted,
      bestScore,
      isReplay,
      hintAvailable: playData.hasHint && (!isCorrect || playData.hintUnlocked),
      levelCompleted,
      nextLevelUnlocked,
      nextLevelQuestionId: playData.nextLevelQuestionId,
      totalScore: updatedSnapshot.totalScore,
    });
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memeriksa jawaban." },
      { status: 500 }
    );
  }
}
