-- ==============================================================================
-- MONSAKUN — Seed Data: 5 Fixed Level Templates & Default Questions
-- ==============================================================================

-- 1. Seed Level Templates (Hardcoded Levels 1–5)
insert into public.level_templates (level_number, title, description) values
(1, 'Level 1 — Forward Thinking + Problem Numerical Relation', 'Rumus di layar searah langsung dengan alur cerita (Tipe Increase / Compare).'),
(2, 'Level 2 — Reverse Thinking + Problem Numerical Relation (Combine/Increase)', 'Posisi yang ditanyakan (?) berada di tengah persamaan penjumlahan.'),
(3, 'Level 3 — Reverse Thinking + Problem Numerical Relation (Decrease/Compare)', 'Posisi yang ditanyakan (?) berada di tengah persamaan pengurangan/perbandingan.'),
(4, 'Level 4 — Reverse Thinking + Calculation Numerical Relation (Combine/Increase)', 'Menampilkan rumus hitung akhir (pengurangan), tetapi cerita harus bertema penjumlahan/penggabungan.'),
(5, 'Level 5 — Reverse Thinking + Calculation Numerical Relation (Decrease/Compare)', 'Menampilkan rumus hitung akhir (penjumlahan), tetapi cerita harus bertema pengurangan/perbandingan.')
on conflict (level_number) do update set
  title = excluded.title,
  description = excluded.description;

-- 2. Default Question — Level 1 (Increase: 15 + 12 = ?)
insert into public.questions (
  id, is_default, level_number, operation_expression, instruction, required_slots, hint
) values (
  '11111111-1111-1111-1111-111111111101',
  true,
  1,
  '15 + 12 = ?',
  'Susun 3 kartu kalimat agar membentuk soal cerita yang sesuai dengan rumus 15 + 12 = ?.',
  3,
  'Perhatikan kalimat yang menunjukkan jumlah awal, penambahan, dan pertanyaan jumlah akhir.'
) on conflict (id) do nothing;

insert into public.question_cards (question_id, code, content, position) values
('11111111-1111-1111-1111-111111111101', 'A', 'Budi memiliki 15 buku tulis.', 1),
('11111111-1111-1111-1111-111111111101', 'B', 'Ibu membelikan Budi 12 buku tulis lagi.', 2),
('11111111-1111-1111-1111-111111111101', 'C', 'Berapa jumlah buku tulis Budi sekarang?', 3),
('11111111-1111-1111-1111-111111111101', 'D', 'Budi memberikan 12 buku tulis kepada adik.', 4),
('11111111-1111-1111-1111-111111111101', 'E', 'Berapa selisih buku tulis Budi?', 5)
on conflict do nothing;

insert into public.question_answer_sequences (id, question_id, signature, position) values
('22222222-2222-2222-2222-222222222201', '11111111-1111-1111-1111-111111111101', 'A-B-C', 1)
on conflict do nothing;

insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id)
select '22222222-2222-2222-2222-222222222201', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-111111111101' and code = 'A'
on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id)
select '22222222-2222-2222-2222-222222222201', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-111111111101' and code = 'B'
on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id)
select '22222222-2222-2222-2222-222222222201', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-111111111101' and code = 'C'
on conflict do nothing;

-- 3. Default Question — Level 2 (Reverse Thinking Combine/Increase: 15 + ? = 27)
insert into public.questions (
  id, is_default, level_number, operation_expression, instruction, required_slots, hint
) values (
  '11111111-1111-1111-1111-111111111102',
  true,
  2,
  '15 + ? = 27',
  'Susun 3 kartu kalimat agar membentuk soal cerita dengan nilai yang ditanyakan berada di tengah penjumlahan.',
  3,
  'Cari kalimat yang menyebutkan jumlah awal 15, lalu penambahan yang belum diketahui hingga menjadi 27.'
) on conflict (id) do nothing;

insert into public.question_cards (question_id, code, content, position) values
('11111111-1111-1111-1111-111111111102', 'A', 'Di rak kelas ada 15 pensil warna.', 1),
('11111111-1111-1111-1111-111111111102', 'B', 'Ibu guru menambahkan beberapa pensil warna sehingga seluruhnya menjadi 27 buah.', 2),
('11111111-1111-1111-1111-111111111102', 'C', 'Berapa pensil warna yang ditambahkan ibu guru?', 3),
('11111111-1111-1111-1111-111111111102', 'D', 'Ibu guru mengambil 15 pensil warna dari rak.', 4),
('11111111-1111-1111-1111-111111111102', 'E', 'Berapa jumlah pensil warna seluruhnya sekarang?', 5)
on conflict do nothing;

insert into public.question_answer_sequences (id, question_id, signature, position) values
('22222222-2222-2222-2222-222222222202', '11111111-1111-1111-1111-111111111102', 'A-B-C', 1)
on conflict do nothing;

insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id)
select '22222222-2222-2222-2222-222222222202', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-111111111102' and code = 'A'
on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id)
select '22222222-2222-2222-2222-222222222202', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-111111111102' and code = 'B'
on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id)
select '22222222-2222-2222-2222-222222222202', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-111111111102' and code = 'C'
on conflict do nothing;
