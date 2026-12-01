import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  getStudentProgressSnapshot,
  type StudentLevelPathItem,
} from "@/lib/student-progress";

export interface StudentAttemptHistoryItem {
  attemptId: string;
  levelQuestionId: string;
  levelNumber: number;
  levelTitle: string;
  questionPosition: number;
  operationExpression: string;
  attemptNumber: number;
  isCorrect: boolean;
  scoreAwarded: number;
  submittedAt: string;
}

export interface StudentProgressDetailData {
  summary: {
    totalScore: number;
    completedQuestions: number;
    completedLevels: number;
    publishedLevelsCount: number;
    activeLevelNumber: number;
  };
  levels: StudentLevelPathItem[];
  history: StudentAttemptHistoryItem[];
}

export interface ClassroomLeaderboardEntry {
  studentId: string;
  studentName: string;
  totalScore: number;
  completedQuestions: number;
  totalAttempts: number;
  lastCompletedAt: string | null;
  rank: number;
}

export interface TeacherPublishedLevelSummary {
  id: string;
  levelNumber: number;
  position: number;
  title: string;
  totalQuestions: number;
}

export interface TeacherStudentAttemptItem {
  attemptId: string;
  levelNumber: number;
  questionPosition: number;
  operationExpression: string;
  attemptNumber: number;
  isCorrect: boolean;
  scoreAwarded: number;
  submittedAt: string;
}

export interface TeacherStudentProgressRow {
  studentId: string;
  studentName: string;
  joinedAt: string;
  lastActiveAt: string;
  totalScore: number;
  completedQuestions: number;
  totalAttempts: number;
  levels: {
    levelId: string;
    levelNumber: number;
    done: number;
    total: number;
    status: "not_started" | "in_progress" | "completed";
  }[];
  recentAttempts: TeacherStudentAttemptItem[];
}

export interface TeacherClassroomProgressData {
  levels: TeacherPublishedLevelSummary[];
  students: TeacherStudentProgressRow[];
}

interface RawAttemptJoinRow {
  id: string;
  student_id: string;
  level_question_id: string;
  attempt_number: number;
  is_correct: boolean;
  score_awarded: number;
  submitted_at: string;
  level_questions:
    | {
        id: string;
        position: number;
        levels:
          | { level_number: number; title: string }
          | { level_number: number; title: string }[]
          | null;
        questions:
          | { operation_expression: string }
          | { operation_expression: string }[]
          | null;
      }
    | {
        id: string;
        position: number;
        levels:
          | { level_number: number; title: string }
          | { level_number: number; title: string }[]
          | null;
        questions:
          | { operation_expression: string }
          | { operation_expression: string }[]
          | null;
      }[]
    | null;
}

function formatAttemptRow(row: RawAttemptJoinRow): StudentAttemptHistoryItem {
  const lq = Array.isArray(row.level_questions)
    ? row.level_questions[0]
    : row.level_questions;
  const lvl = Array.isArray(lq?.levels) ? lq?.levels[0] : lq?.levels;
  const q = Array.isArray(lq?.questions) ? lq?.questions[0] : lq?.questions;

  return {
    attemptId: row.id,
    levelQuestionId: row.level_question_id,
    levelNumber: lvl?.level_number ?? 1,
    levelTitle: lvl?.title ?? "Level",
    questionPosition: lq?.position ?? 1,
    operationExpression: q?.operation_expression ?? "",
    attemptNumber: row.attempt_number,
    isCorrect: row.is_correct,
    scoreAwarded: row.score_awarded,
    submittedAt: row.submitted_at,
  };
}

/**
 * Fetches full progress summary, per-level progress, and recent attempt history
 * for the authenticated student.
 */
export async function getStudentProgressDetail(
  studentId: string,
  classroomId: string
): Promise<StudentProgressDetailData> {
  const admin = createAdminClient();

  const [snapshot, { data: attemptRows, error: attemptError }] =
    await Promise.all([
      getStudentProgressSnapshot(studentId, classroomId),
      admin
        .from("attempts")
        .select(
          `
          id,
          student_id,
          level_question_id,
          attempt_number,
          is_correct,
          score_awarded,
          submitted_at,
          level_questions (
            id,
            position,
            levels (
              level_number,
              title
            ),
            questions (
              operation_expression
            )
          )
        `
        )
        .eq("student_id", studentId)
        .order("submitted_at", { ascending: false })
        .limit(50),
    ]);

  if (attemptError) {
    throw new Error("Gagal memuat riwayat pengerjaan siswa.");
  }

  const history = ((attemptRows || []) as unknown as RawAttemptJoinRow[]).map(
    formatAttemptRow
  );

  return {
    summary: {
      totalScore: snapshot.totalScore,
      completedQuestions: snapshot.completedQuestions,
      completedLevels: snapshot.completedLevels,
      publishedLevelsCount: snapshot.publishedLevelsCount,
      activeLevelNumber: snapshot.activeLevelNumber,
    },
    levels: snapshot.levels,
    history,
  };
}

/**
 * Queries the `classroom_leaderboard` SQL view scoped strictly to one classroom.
 */
export async function getClassroomLeaderboard(
  classroomId: string
): Promise<ClassroomLeaderboardEntry[]> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("classroom_leaderboard")
    .select(
      "classroom_id, student_id, student_name, total_score, completed_questions, total_attempts, last_completed_at, rank"
    )
    .eq("classroom_id", classroomId)
    .order("rank", { ascending: true })
    .order("student_name", { ascending: true });

  if (error) {
    throw new Error("Gagal memuat papan skor kelas.");
  }

  return (data || []).map((row) => ({
    studentId: row.student_id,
    studentName: row.student_name,
    totalScore: row.total_score ?? 0,
    completedQuestions: row.completed_questions ?? 0,
    totalAttempts: row.total_attempts ?? 0,
    lastCompletedAt: row.last_completed_at ?? null,
    rank: Number(row.rank ?? 1),
  }));
}

/**
 * Fetches the classroom-wide students × published-levels progress matrix
 * along with per-student attempt history for teacher monitoring.
 */
export async function getTeacherClassroomProgress(
  classroomId: string
): Promise<TeacherClassroomProgressData> {
  const admin = createAdminClient();

  const [
    { data: levelsData, error: levelsError },
    { data: studentsData, error: studentsError },
  ] = await Promise.all([
    admin
      .from("levels")
      .select(
        `
        id,
        level_number,
        position,
        title,
        level_questions ( id )
      `
      )
      .eq("classroom_id", classroomId)
      .eq("status", "published")
      .order("position", { ascending: true }),
    admin
      .from("students")
      .select("id, name, created_at, last_active_at")
      .eq("classroom_id", classroomId)
      .order("name", { ascending: true }),
  ]);

  if (levelsError || studentsError) {
    throw new Error("Gagal memuat data progres kelas.");
  }

  const publishedLevels = (levelsData || []).map((lvl) => {
    const lqList = Array.isArray(lvl.level_questions)
      ? lvl.level_questions
      : [];
    return {
      id: lvl.id,
      levelNumber: lvl.level_number,
      position: lvl.position,
      title: lvl.title,
      levelQuestionIds: lqList.map((lq) => lq.id),
      totalQuestions: lqList.length,
    };
  });

  const studentsList = studentsData || [];
  const studentIds = studentsList.map((s) => s.id);

  if (studentIds.length === 0) {
    return {
      levels: publishedLevels.map((l) => ({
        id: l.id,
        levelNumber: l.levelNumber,
        position: l.position,
        title: l.title,
        totalQuestions: l.totalQuestions,
      })),
      students: [],
    };
  }

  const [{ data: qpRows }, { data: attemptRows }] = await Promise.all([
    admin
      .from("question_progress")
      .select("student_id, level_question_id, best_score, total_attempts, is_completed")
      .in("student_id", studentIds),
    admin
      .from("attempts")
      .select(
        `
        id,
        student_id,
        level_question_id,
        attempt_number,
        is_correct,
        score_awarded,
        submitted_at,
        level_questions (
          id,
          position,
          levels (
            level_number,
            title
          ),
          questions (
            operation_expression
          )
        )
      `
      )
      .in("student_id", studentIds)
      .order("submitted_at", { ascending: false })
      .limit(300),
  ]);

  const qpByStudent = new Map<
    string,
    {
      level_question_id: string;
      best_score: number;
      total_attempts: number;
      is_completed: boolean;
    }[]
  >();
  for (const row of qpRows || []) {
    const list = qpByStudent.get(row.student_id) || [];
    list.push(row);
    qpByStudent.set(row.student_id, list);
  }

  const attemptsByStudent = new Map<string, TeacherStudentAttemptItem[]>();
  for (const raw of (attemptRows || []) as unknown as RawAttemptJoinRow[]) {
    const formatted = formatAttemptRow(raw);
    const list = attemptsByStudent.get(raw.student_id) || [];
    if (list.length < 25) {
      list.push({
        attemptId: formatted.attemptId,
        levelNumber: formatted.levelNumber,
        questionPosition: formatted.questionPosition,
        operationExpression: formatted.operationExpression,
        attemptNumber: formatted.attemptNumber,
        isCorrect: formatted.isCorrect,
        scoreAwarded: formatted.scoreAwarded,
        submittedAt: formatted.submittedAt,
      });
      attemptsByStudent.set(raw.student_id, list);
    }
  }

  const students: TeacherStudentProgressRow[] = studentsList.map((stu) => {
    const stuQp = qpByStudent.get(stu.id) || [];
    const completedSet = new Set(
      stuQp.filter((q) => q.is_completed).map((q) => q.level_question_id)
    );
    const attemptedSet = new Set(
      stuQp.filter((q) => q.total_attempts > 0).map((q) => q.level_question_id)
    );

    const totalScore = stuQp.reduce((sum, q) => sum + (q.best_score || 0), 0);
    const completedQuestions = completedSet.size;
    const totalAttempts = stuQp.reduce(
      (sum, q) => sum + (q.total_attempts || 0),
      0
    );

    const levelCells = publishedLevels.map((lvl) => {
      const done = lvl.levelQuestionIds.filter((id) =>
        completedSet.has(id)
      ).length;
      const hasAttempt = lvl.levelQuestionIds.some((id) =>
        attemptedSet.has(id)
      );
      const total = lvl.totalQuestions;
      const status: "not_started" | "in_progress" | "completed" =
        total > 0 && done === total
          ? "completed"
          : done > 0 || hasAttempt
            ? "in_progress"
            : "not_started";

      return {
        levelId: lvl.id,
        levelNumber: lvl.levelNumber,
        done,
        total,
        status,
      };
    });

    return {
      studentId: stu.id,
      studentName: stu.name,
      joinedAt: stu.created_at,
      lastActiveAt: stu.last_active_at,
      totalScore,
      completedQuestions,
      totalAttempts,
      levels: levelCells,
      recentAttempts: attemptsByStudent.get(stu.id) || [],
    };
  });

  return {
    levels: publishedLevels.map((l) => ({
      id: l.id,
      levelNumber: l.levelNumber,
      position: l.position,
      title: l.title,
      totalQuestions: l.totalQuestions,
    })),
    students,
  };
}
