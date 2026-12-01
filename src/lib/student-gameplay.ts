import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { getStudentProgressSnapshot } from "@/lib/student-progress";

export interface StudentGameplayCard {
  id: string;
  content: string;
  position: number;
}

export interface StudentPlayQuestionData {
  levelQuestionId: string;
  questionId: string;
  levelId: string;
  levelNumber: number;
  levelTitle: string;
  questionPosition: number;
  totalInLevel: number;
  operationExpression: string;
  instruction: string;
  requiredSlots: number;
  cards: StudentGameplayCard[];
  hasHint: boolean;
  hintUnlocked: boolean;
  isCompleted: boolean;
  bestScore: number;
  totalAttempts: number;
  totalScore: number;
  nextLevelQuestionId: string | null;
}

export type PlayableQuestionLookupResult =
  | { status: "ok"; data: StudentPlayQuestionData }
  | { status: "not_found" }
  | { status: "locked"; message: string };

export interface StudentAttemptResultData {
  attemptId: string;
  levelQuestionId: string;
  levelId: string;
  levelNumber: number;
  levelTitle: string;
  questionPosition: number;
  totalInLevel: number;
  operationExpression: string;
  instruction: string;
  attemptNumber: number;
  isCorrect: boolean;
  scoreAwarded: number;
  bestScore: number;
  isReplay: boolean;
  submittedAt: string;
  submittedSentences: { id: string; content: string }[];
  totalScore: number;
  levelCompleted: boolean;
  nextLevelQuestionId: string | null;
}

/**
 * Loads a student-safe gameplay payload for a given `level_question_id`.
 * Enforces sequential level & question unlock rules and NEVER exposes
 * card codes (A-G), accepted answer sequences, or hint text.
 */
export async function getPlayableLevelQuestionForStudent(
  studentId: string,
  classroomId: string,
  levelQuestionId: string
): Promise<PlayableQuestionLookupResult> {
  const snapshot = await getStudentProgressSnapshot(studentId, classroomId);

  let levelIdx = -1;
  let questionIdx = -1;

  for (let i = 0; i < snapshot.levels.length; i++) {
    const qIdx = snapshot.levels[i].questions.findIndex(
      (q) => q.levelQuestionId === levelQuestionId
    );
    if (qIdx !== -1) {
      levelIdx = i;
      questionIdx = qIdx;
      break;
    }
  }

  if (levelIdx === -1 || questionIdx === -1) {
    return { status: "not_found" };
  }

  const level = snapshot.levels[levelIdx];
  const questionMeta = level.questions[questionIdx];

  if (level.state === "locked") {
    return {
      status: "locked",
      message: `Selesaikan Level ${Math.max(1, level.levelNumber - 1)} dulu, ya!`,
    };
  }

  if (!questionMeta.isUnlocked) {
    return {
      status: "locked",
      message: `Selesaikan Soal ${Math.max(1, questionMeta.position - 1)} dulu, ya!`,
    };
  }

  const admin = createAdminClient();
  const [{ data: questionRow, error: qError }, { count: wrongCount }] =
    await Promise.all([
      admin
        .from("questions")
        .select(
          `
          id,
          operation_expression,
          instruction,
          required_slots,
          hint,
          question_cards (
            id,
            content,
            position
          )
        `
        )
        .eq("id", questionMeta.questionId)
        .single(),
      admin
        .from("attempts")
        .select("id", { count: "exact", head: true })
        .eq("student_id", studentId)
        .eq("level_question_id", levelQuestionId)
        .eq("is_correct", false),
    ]);

  if (qError || !questionRow) {
    return { status: "not_found" };
  }

  const rawCards = Array.isArray(questionRow.question_cards)
    ? questionRow.question_cards
    : [];

  const cards: StudentGameplayCard[] = [...rawCards]
    .sort((a, b) => a.position - b.position)
    .map((c) => ({
      id: c.id,
      content: c.content,
      position: c.position,
    }));

  const hasHint = Boolean(questionRow.hint && questionRow.hint.trim().length > 0);
  const hintUnlocked = hasHint && (wrongCount || 0) > 0;

  let nextLevelQuestionId: string | null = null;
  if (questionIdx + 1 < level.questions.length) {
    nextLevelQuestionId = level.questions[questionIdx + 1].levelQuestionId;
  } else if (
    levelIdx + 1 < snapshot.levels.length &&
    snapshot.levels[levelIdx + 1].questions.length > 0
  ) {
    nextLevelQuestionId =
      snapshot.levels[levelIdx + 1].questions[0].levelQuestionId;
  }

  return {
    status: "ok",
    data: {
      levelQuestionId,
      questionId: questionRow.id,
      levelId: level.id,
      levelNumber: level.levelNumber,
      levelTitle: level.title,
      questionPosition: questionMeta.position,
      totalInLevel: level.totalCount,
      operationExpression: questionRow.operation_expression,
      instruction: questionRow.instruction,
      requiredSlots: questionRow.required_slots,
      cards,
      hasHint,
      hintUnlocked,
      isCompleted: questionMeta.isCompleted,
      bestScore: questionMeta.bestScore,
      totalAttempts: questionMeta.totalAttempts,
      totalScore: snapshot.totalScore,
      nextLevelQuestionId,
    },
  };
}

/**
 * Loads a student's own attempt result for `/student/results/[attemptId]`.
 * Never exposes the correct answer sequences.
 */
export async function getStudentAttemptResult(
  studentId: string,
  classroomId: string,
  attemptId: string
): Promise<StudentAttemptResultData | null> {
  const admin = createAdminClient();

  const { data: attempt, error } = await admin
    .from("attempts")
    .select(
      `
      id,
      student_id,
      level_question_id,
      attempt_number,
      submitted_card_ids,
      is_correct,
      score_awarded,
      submitted_at,
      level_questions (
        id,
        position,
        level_id,
        question_id,
        levels (
          id,
          classroom_id,
          level_number,
          title
        ),
        questions (
          id,
          operation_expression,
          instruction,
          question_cards (
            id,
            content
          )
        )
      )
    `
    )
    .eq("id", attemptId)
    .eq("student_id", studentId)
    .maybeSingle();

  if (error || !attempt || !attempt.level_questions) {
    return null;
  }

  const lq = Array.isArray(attempt.level_questions)
    ? attempt.level_questions[0]
    : attempt.level_questions;
  const level = Array.isArray(lq?.levels) ? lq.levels[0] : lq?.levels;
  const question = Array.isArray(lq?.questions)
    ? lq.questions[0]
    : lq?.questions;

  if (!lq || !level || !question || level.classroom_id !== classroomId) {
    return null;
  }

  const rawCards = (
    Array.isArray(question.question_cards) ? question.question_cards : []
  ) as { id: string; content: string }[];
  const cardById = new Map<string, string>(
    rawCards.map((c) => [c.id, c.content])
  );

  const submittedSentences = (attempt.submitted_card_ids || []).map((id) => ({
    id,
    content: cardById.get(id) || "(Kartu tidak ditemukan)",
  }));

  const snapshot = await getStudentProgressSnapshot(studentId, classroomId);
  let levelIdx = -1;
  let questionIdx = -1;
  for (let i = 0; i < snapshot.levels.length; i++) {
    const qIdx = snapshot.levels[i].questions.findIndex(
      (q) => q.levelQuestionId === attempt.level_question_id
    );
    if (qIdx !== -1) {
      levelIdx = i;
      questionIdx = qIdx;
      break;
    }
  }

  const levelSnapshot = levelIdx !== -1 ? snapshot.levels[levelIdx] : null;
  const questionSnapshot =
    levelSnapshot && questionIdx !== -1
      ? levelSnapshot.questions[questionIdx]
      : null;

  let nextLevelQuestionId: string | null = null;
  if (levelSnapshot && questionIdx !== -1) {
    if (questionIdx + 1 < levelSnapshot.questions.length) {
      const nextQ = levelSnapshot.questions[questionIdx + 1];
      if (nextQ.isUnlocked) {
        nextLevelQuestionId = nextQ.levelQuestionId;
      }
    } else if (
      levelIdx + 1 < snapshot.levels.length &&
      snapshot.levels[levelIdx + 1].state !== "locked" &&
      snapshot.levels[levelIdx + 1].questions.length > 0
    ) {
      nextLevelQuestionId =
        snapshot.levels[levelIdx + 1].questions[0].levelQuestionId;
    }
  }

  const isReplay = attempt.is_correct && attempt.score_awarded === 0;

  return {
    attemptId: attempt.id,
    levelQuestionId: attempt.level_question_id,
    levelId: level.id,
    levelNumber: level.level_number,
    levelTitle: level.title,
    questionPosition: lq.position,
    totalInLevel: levelSnapshot?.totalCount ?? lq.position,
    operationExpression: question.operation_expression,
    instruction: question.instruction,
    attemptNumber: attempt.attempt_number,
    isCorrect: attempt.is_correct,
    scoreAwarded: attempt.score_awarded,
    bestScore: questionSnapshot?.bestScore ?? attempt.score_awarded,
    isReplay,
    submittedAt: attempt.submitted_at,
    submittedSentences,
    totalScore: snapshot.totalScore,
    levelCompleted: levelSnapshot?.state === "completed",
    nextLevelQuestionId,
  };
}
