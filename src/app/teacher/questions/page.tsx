import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedTeacher } from "@/lib/teacher-auth";
import { TeacherSidebarLayout } from "@/components/teacher/teacher-sidebar-layout";
import { TeacherPageSkeleton } from "@/components/teacher/teacher-skeleton";
import { QuestionBankView } from "@/components/questions/question-bank-view";
import type { PreviewQuestionItem } from "@/components/questions/question-preview-dialog";

async function TeacherQuestionsContent() {
  const auth = await getAuthenticatedTeacher();
  if (!auth) {
    redirect("/login");
  }

  const { supabase, fullName } = auth;

  const [{ data: templates }, { data: rawQuestions }] = await Promise.all([
    supabase
      .from("level_templates")
      .select("level_number, title, description")
      .order("level_number", { ascending: true }),
    supabase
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
      .order("id", { ascending: true }),
  ]);

  const questions: PreviewQuestionItem[] = (rawQuestions || []).map((q) => {
    const cards = (Array.isArray(q.question_cards) ? q.question_cards : []).sort(
      (a, b) => a.position - b.position
    );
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
  });

  return (
    <TeacherSidebarLayout
      teacherName={fullName}
      breadcrumbs={[{ label: "Bank Soal (Referensi)" }]}
    >
      <QuestionBankView
        questions={questions}
        templates={templates || []}
      />
    </TeacherSidebarLayout>
  );
}

export default function TeacherQuestionsPage() {
  return (
    <Suspense fallback={<TeacherPageSkeleton variant="classrooms" />}>
      <TeacherQuestionsContent />
    </Suspense>
  );
}
