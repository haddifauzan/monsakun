import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

export type StudentLevelState = "completed" | "unlocked" | "locked";
export type StudentQuestionState =
  | "completed"
  | "attempted"
  | "unlocked"
  | "locked";

export interface StudentLevelQuestionItem {
  levelQuestionId: string;
  questionId: string;
  position: number;
  operationExpression: string | null;
  state: StudentQuestionState;
  isUnlocked: boolean;
  isCompleted: boolean;
  isAttempted: boolean;
  bestScore: number;
  totalAttempts: number;
}

export interface StudentLevelPathItem {
  id: string;
  levelNumber: number;
  position: number;
  title: string;
  description: string;
  state: StudentLevelState;
  doneCount: number;
  totalCount: number;
  questions: StudentLevelQuestionItem[];
}

export interface ContinuePlayingTarget {
  levelId: string;
  levelNumber: number;
  levelTitle: string;
  levelQuestionId: string;
  questionPosition: number;
  levelDoneCount: number;
  levelTotalCount: number;
}

export interface StudentProgressSnapshot {
  totalScore: number;
  completedQuestions: number;
  completedLevels: number;
  publishedLevelsCount: number;
  activeLevelNumber: number;
  allCompleted: boolean;
  continueTarget: ContinuePlayingTarget | null;
  levels: StudentLevelPathItem[];
}

interface RawLevelQuestionRow {
  id: string;
  position: number;
  question_id: string;
  questions:
    | { id: string; operation_expression: string }
    | { id: string; operation_expression: string }[]
    | null;
}

/**
 * Fetches published classroom levels, sequential question unlock states,
 * and aggregate student scores strictly on the server (never exposing answer keys or hints).
 */
export async function getStudentProgressSnapshot(
  studentId: string,
  classroomId: string
): Promise<StudentProgressSnapshot> {
  const admin = createAdminClient();

  const [
    { data: levelsData, error: levelsError },
    { data: questionProgressRows, error: qpError },
    { data: levelProgressRows, error: lpError },
  ] = await Promise.all([
    admin
      .from("levels")
      .select(
        `
        id,
        level_number,
        title,
        description,
        position,
        level_questions (
          id,
          position,
          question_id,
          questions (
            id,
            operation_expression
          )
        )
      `
      )
      .eq("classroom_id", classroomId)
      .eq("status", "published")
      .order("position", { ascending: true }),
    admin
      .from("question_progress")
      .select(
        "level_question_id, best_score, total_attempts, is_completed, first_completed_at"
      )
      .eq("student_id", studentId),
    admin
      .from("level_progress")
      .select("level_id, status, completed_at")
      .eq("student_id", studentId),
  ]);

  if (levelsError || qpError || lpError) {
    throw new Error("Gagal memuat data progres siswa dari basis data.");
  }

  const qpMap = new Map(
    (questionProgressRows || []).map((row) => [row.level_question_id, row])
  );
  const lpMap = new Map(
    (levelProgressRows || []).map((row) => [row.level_id, row])
  );

  const totalScore = (questionProgressRows || []).reduce(
    (sum, row) => sum + (row.best_score || 0),
    0
  );
  const completedQuestions = (questionProgressRows || []).filter(
    (row) => row.is_completed
  ).length;

  let previousLevelCompleted = true;
  let continueTarget: ContinuePlayingTarget | null = null;

  const levels: StudentLevelPathItem[] = (levelsData || []).map((lvl) => {
    const rawQuestions = (
      Array.isArray(lvl.level_questions) ? lvl.level_questions : []
    ) as RawLevelQuestionRow[];

    const sortedQuestions = [...rawQuestions].sort(
      (a, b) => a.position - b.position
    );

    const doneCount = sortedQuestions.filter(
      (lq) => qpMap.get(lq.id)?.is_completed === true
    ).length;
    const totalCount = sortedQuestions.length;

    const lp = lpMap.get(lvl.id);
    const isLevelCompleted =
      (totalCount > 0 && doneCount === totalCount) ||
      lp?.status === "completed";
    const isLevelUnlocked =
      previousLevelCompleted ||
      lp?.status === "unlocked" ||
      lp?.status === "completed";

    const levelState: StudentLevelState = isLevelCompleted
      ? "completed"
      : isLevelUnlocked
        ? "unlocked"
        : "locked";

    previousLevelCompleted = isLevelCompleted;

    let prevQuestionCompleted = true;
    const questions: StudentLevelQuestionItem[] = sortedQuestions.map(
      (lq, idx) => {
        const qp = qpMap.get(lq.id);
        const isCompleted = Boolean(qp?.is_completed);
        const totalAttempts = qp?.total_attempts ?? 0;
        const isAttempted = totalAttempts > 0;
        const isUnlocked =
          levelState !== "locked" && (idx === 0 || prevQuestionCompleted);

        prevQuestionCompleted = isCompleted;

        const qObj = Array.isArray(lq.questions)
          ? lq.questions[0]
          : lq.questions;

        const qState: StudentQuestionState = !isUnlocked
          ? "locked"
          : isCompleted
            ? "completed"
            : isAttempted
              ? "attempted"
              : "unlocked";

        return {
          levelQuestionId: lq.id,
          questionId: lq.question_id,
          position: lq.position,
          operationExpression: isUnlocked
            ? qObj?.operation_expression || null
            : null,
          state: qState,
          isUnlocked,
          isCompleted,
          isAttempted,
          bestScore: qp?.best_score ?? 0,
          totalAttempts,
        };
      }
    );

    if (!continueTarget && levelState !== "locked" && doneCount < totalCount) {
      const nextQuestion = questions.find((q) => !q.isCompleted);
      if (nextQuestion) {
        continueTarget = {
          levelId: lvl.id,
          levelNumber: lvl.level_number,
          levelTitle: lvl.title,
          levelQuestionId: nextQuestion.levelQuestionId,
          questionPosition: nextQuestion.position,
          levelDoneCount: doneCount,
          levelTotalCount: totalCount,
        };
      }
    }

    return {
      id: lvl.id,
      levelNumber: lvl.level_number,
      position: lvl.position,
      title: lvl.title,
      description: lvl.description,
      state: levelState,
      doneCount,
      totalCount,
      questions,
    };
  });

  const completedLevels = levels.filter((l) => l.state === "completed").length;
  const publishedLevelsCount = levels.length;
  const allCompleted = publishedLevelsCount > 0 && continueTarget === null;
  const activeLevelNumber = continueTarget
    ? (continueTarget as ContinuePlayingTarget).levelNumber
    : levels.length > 0
      ? levels[levels.length - 1].levelNumber
      : 1;

  return {
    totalScore,
    completedQuestions,
    completedLevels,
    publishedLevelsCount,
    activeLevelNumber,
    allCompleted,
    continueTarget,
    levels,
  };
}
