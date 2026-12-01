import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { getAuthenticatedTeacher } from "@/lib/teacher-auth";
import { TeacherSidebarLayout } from "@/components/teacher/teacher-sidebar-layout";
import { TeacherPageSkeleton } from "@/components/teacher/teacher-skeleton";
import {
  QuestionEditorForm,
  type EditableQuestionInitialData,
  type EditorLevelQuestionRow,
  type ReferenceQuestionItem,
} from "@/components/questions/question-editor-form";

interface RawCard {
  code: string;
  content: string;
  position: number;
}

interface RawSeq {
  signature: string;
  position: number;
}

async function EditCustomQuestionContent({
  params,
}: {
  params: Promise<{ id: string; levelId: string; questionId: string }>;
}) {
  const { id, levelId, questionId } = await params;
  const auth = await getAuthenticatedTeacher();
  if (!auth) {
    redirect("/login");
  }

  const { supabase, user, fullName } = auth;

  const { data: classroom } = await supabase
    .from("classrooms")
    .select("id, name")
    .eq("id", id)
    .eq("teacher_id", user.id)
    .maybeSingle();

  if (!classroom) {
    notFound();
  }

  const [
    { data: level },
    { data: levelQuestionRows },
    { data: defaultQuestionRows },
    { data: question },
  ] = await Promise.all([
    supabase
      .from("levels")
      .select("id, level_number, title, description")
      .eq("id", levelId)
      .eq("classroom_id", id)
      .maybeSingle(),
    supabase
      .from("level_questions")
      .select(
        `
        id,
        position,
        questions!inner (
          id,
          is_default,
          level_number,
          operation_expression,
          instruction,
          hint,
          question_cards (
            code,
            content,
            position
          ),
          question_answer_sequences (
            signature,
            position
          )
        )
      `
      )
      .eq("level_id", levelId)
      .order("position", { ascending: true }),
    supabase
      .from("questions")
      .select(
        `
        id,
        level_number,
        operation_expression,
        instruction,
        hint,
        question_cards (
          code,
          content,
          position
        ),
        question_answer_sequences (
          signature,
          position
        )
      `
      )
      .eq("is_default", true)
      .order("level_number", { ascending: true }),
    supabase
      .from("questions")
      .select(
        `
        id,
        teacher_id,
        is_default,
        level_number,
        operation_expression,
        instruction,
        hint,
        question_cards (
          code,
          content,
          position
        ),
        question_answer_sequences (
          signature,
          position
        )
      `
      )
      .eq("id", questionId)
      .eq("is_default", false)
      .eq("teacher_id", user.id)
      .maybeSingle(),
  ]);

  if (!level || !question) {
    notFound();
  }

  const rawCards = (
    Array.isArray(question.question_cards) ? question.question_cards : []
  ) as RawCard[];
  const cards = [...rawCards].sort((a, b) => a.position - b.position);

  const rawSequences = (
    Array.isArray(question.question_answer_sequences)
      ? question.question_answer_sequences
      : []
  ) as RawSeq[];
  const sequences = [...rawSequences].sort((a, b) => a.position - b.position);

  const initialData: EditableQuestionInitialData = {
    questionId: question.id,
    operationExpression: question.operation_expression,
    instruction: question.instruction,
    hint: question.hint ?? "",
    cards: cards.map((c) => ({ code: c.code, content: c.content })),
    acceptedSequences: sequences
      .map((s) => s.signature.split("-").filter(Boolean))
      .filter((arr) => arr.length === 3),
  };

  const existingQuestions: EditorLevelQuestionRow[] = (
    levelQuestionRows ?? []
  ).map((row) => {
    const q = Array.isArray(row.questions) ? row.questions[0] : row.questions;
    const rCards = (
      Array.isArray(q?.question_cards) ? q.question_cards : []
    ) as RawCard[];
    const rSeqs = (
      Array.isArray(q?.question_answer_sequences)
        ? q.question_answer_sequences
        : []
    ) as RawSeq[];

    return {
      levelQuestionId: row.id,
      questionId: q.id,
      position: row.position,
      isDefault: q.is_default,
      levelNumber: q.level_number,
      operationExpression: q.operation_expression,
      instruction: q.instruction,
      hint: q.hint,
      cards: [...rCards].sort((a, b) => a.position - b.position),
      acceptedSequences: [...rSeqs]
        .sort((a, b) => a.position - b.position)
        .map((s) => s.signature),
    };
  });

  const referenceQuestions: ReferenceQuestionItem[] = (
    defaultQuestionRows ?? []
  ).map((q) => {
    const rCards = (
      Array.isArray(q.question_cards) ? q.question_cards : []
    ) as RawCard[];
    const rSeqs = (
      Array.isArray(q.question_answer_sequences)
        ? q.question_answer_sequences
        : []
    ) as RawSeq[];

    return {
      id: q.id,
      levelNumber: q.level_number,
      operationExpression: q.operation_expression,
      instruction: q.instruction,
      hint: q.hint,
      cards: [...rCards].sort((a, b) => a.position - b.position),
      acceptedSequences: [...rSeqs]
        .sort((a, b) => a.position - b.position)
        .map((s) => s.signature),
    };
  });

  return (
    <TeacherSidebarLayout
      teacherName={fullName}
      breadcrumbs={[
        { label: "Kelas", href: "/teacher/classrooms" },
        { label: classroom.name, href: `/teacher/classrooms/${classroom.id}` },
        {
          label: `Level ${level.level_number}`,
          href: `/teacher/classrooms/${classroom.id}/levels/${level.id}`,
        },
        { label: "Edit Soal Mandiri" },
      ]}
    >
      <QuestionEditorForm
        mode="edit"
        classroomId={classroom.id}
        classroomName={classroom.name}
        levelId={level.id}
        levelNumber={level.level_number}
        levelTitle={level.title}
        levelDescription={level.description}
        initialData={initialData}
        existingQuestions={existingQuestions}
        referenceQuestions={referenceQuestions}
      />
    </TeacherSidebarLayout>
  );
}

export default function EditCustomQuestionPage({
  params,
}: {
  params: Promise<{ id: string; levelId: string; questionId: string }>;
}) {
  return (
    <Suspense fallback={<TeacherPageSkeleton variant="detail" />}>
      <EditCustomQuestionContent params={params} />
    </Suspense>
  );
}
