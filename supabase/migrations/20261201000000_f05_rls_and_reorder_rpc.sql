-- F05: RLS Policies for question child tables & level_questions

-- 1. RLS Policies: question_cards
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'question_cards'
      and policyname = 'Teachers can read cards of default or own questions'
  ) then
    create policy "Teachers can read cards of default or own questions"
      on public.question_cards
      for select
      to authenticated
      using (
        exists (
          select 1 from public.questions q
          where q.id = question_cards.question_id
            and (q.is_default = true or q.teacher_id = auth.uid())
        )
      );
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'question_cards'
      and policyname = 'Teachers can manage cards of own custom questions'
  ) then
    create policy "Teachers can manage cards of own custom questions"
      on public.question_cards
      for all
      to authenticated
      using (
        exists (
          select 1 from public.questions q
          where q.id = question_cards.question_id
            and q.is_default = false
            and q.teacher_id = auth.uid()
        )
      )
      with check (
        exists (
          select 1 from public.questions q
          where q.id = question_cards.question_id
            and q.is_default = false
            and q.teacher_id = auth.uid()
        )
      );
  end if;
end $$;

-- 2. RLS Policies: question_answer_sequences
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'question_answer_sequences'
      and policyname = 'Teachers can read sequences of default or own questions'
  ) then
    create policy "Teachers can read sequences of default or own questions"
      on public.question_answer_sequences
      for select
      to authenticated
      using (
        exists (
          select 1 from public.questions q
          where q.id = question_answer_sequences.question_id
            and (q.is_default = true or q.teacher_id = auth.uid())
        )
      );
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'question_answer_sequences'
      and policyname = 'Teachers can manage sequences of own custom questions'
  ) then
    create policy "Teachers can manage sequences of own custom questions"
      on public.question_answer_sequences
      for all
      to authenticated
      using (
        exists (
          select 1 from public.questions q
          where q.id = question_answer_sequences.question_id
            and q.is_default = false
            and q.teacher_id = auth.uid()
        )
      )
      with check (
        exists (
          select 1 from public.questions q
          where q.id = question_answer_sequences.question_id
            and q.is_default = false
            and q.teacher_id = auth.uid()
        )
      );
  end if;
end $$;

-- 3. RLS Policies: question_answer_sequence_cards
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'question_answer_sequence_cards'
      and policyname = 'Teachers can read sequence cards of default or own questions'
  ) then
    create policy "Teachers can read sequence cards of default or own questions"
      on public.question_answer_sequence_cards
      for select
      to authenticated
      using (
        exists (
          select 1
          from public.question_answer_sequences s
          join public.questions q on q.id = s.question_id
          where s.id = question_answer_sequence_cards.sequence_id
            and (q.is_default = true or q.teacher_id = auth.uid())
        )
      );
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'question_answer_sequence_cards'
      and policyname = 'Teachers can manage sequence cards of own custom questions'
  ) then
    create policy "Teachers can manage sequence cards of own custom questions"
      on public.question_answer_sequence_cards
      for all
      to authenticated
      using (
        exists (
          select 1
          from public.question_answer_sequences s
          join public.questions q on q.id = s.question_id
          where s.id = question_answer_sequence_cards.sequence_id
            and q.is_default = false
            and q.teacher_id = auth.uid()
        )
      )
      with check (
        exists (
          select 1
          from public.question_answer_sequences s
          join public.questions q on q.id = s.question_id
          where s.id = question_answer_sequence_cards.sequence_id
            and q.is_default = false
            and q.teacher_id = auth.uid()
        )
      );
  end if;
end $$;

-- 4. RLS Policy: level_questions
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'level_questions'
      and policyname = 'Teachers can manage level questions of own classrooms'
  ) then
    create policy "Teachers can manage level questions of own classrooms"
      on public.level_questions
      for all
      to authenticated
      using (
        exists (
          select 1
          from public.levels l
          join public.classrooms c on c.id = l.classroom_id
          where l.id = level_questions.level_id
            and c.teacher_id = auth.uid()
        )
      )
      with check (
        exists (
          select 1
          from public.levels l
          join public.classrooms c on c.id = l.classroom_id
          where l.id = level_questions.level_id
            and c.teacher_id = auth.uid()
        )
      );
  end if;
end $$;
