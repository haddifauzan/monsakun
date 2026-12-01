-- ==============================================================================
-- MONSAKUN — Seed Data: 5 Fixed Level Templates & 50 Default Questions (SD Easy)
-- Level 1-2: 5 cards (A-E) | Level 3-4: 6 cards (A-F) | Level 5: 7 cards (A-G)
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

-- Level 1 #1: 5 + 3 = ? (Key: C-E-A, E-C-A, C-B-A)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000101', true, 1, '5 + 3 = ?', 'Susun 3 kartu menjadi soal cerita yang sesuai dengan rumus 5 + 3 = ?.', 3, 'Kamu bisa membuat cerita gabungan (5 apel dan 3 jeruk) atau cerita bertambah (5 apel lalu beli 3 lagi)!') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000101', 'A', 'Berapa jumlah semua buah sekarang?', 1),
  ('11111111-1111-1111-1111-000000000101', 'B', 'Ibu membeli 3 apel lagi.', 2),
  ('11111111-1111-1111-1111-000000000101', 'C', 'Ada 5 apel.', 3),
  ('11111111-1111-1111-1111-000000000101', 'D', 'Budi memakan 3 apel.', 4),
  ('11111111-1111-1111-1111-000000000101', 'E', 'Ada 3 jeruk.', 5)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010101', '11111111-1111-1111-1111-000000000101', 'C-E-A', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010101', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000101' and code = 'C' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010101', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000101' and code = 'E' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010101', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000101' and code = 'A' on conflict do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000020101', '11111111-1111-1111-1111-000000000101', 'E-C-A', 2) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020101', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000101' and code = 'E' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020101', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000101' and code = 'C' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020101', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000101' and code = 'A' on conflict do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000030101', '11111111-1111-1111-1111-000000000101', 'C-B-A', 3) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000030101', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000101' and code = 'C' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000030101', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000101' and code = 'B' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000030101', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000101' and code = 'A' on conflict do nothing;

-- Level 1 #2: 6 + 4 = ? (Key: B-D-E)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000102', true, 1, '6 + 4 = ?', 'Susun 3 kartu menjadi soal cerita yang sesuai dengan rumus 6 + 4 = ?.', 3, 'Mulai dari 6 burung, lalu bertambah 4 burung, dan tanya jumlah sekarang.') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000102', 'A', 'Lalu 4 burung terbang pergi.', 1),
  ('11111111-1111-1111-1111-000000000102', 'B', 'Di taman ada 6 burung.', 2),
  ('11111111-1111-1111-1111-000000000102', 'C', 'Berapa burung yang tersisa?', 3),
  ('11111111-1111-1111-1111-000000000102', 'D', 'Lalu datang 4 burung lagi.', 4),
  ('11111111-1111-1111-1111-000000000102', 'E', 'Berapa banyak burung sekarang?', 5)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010102', '11111111-1111-1111-1111-000000000102', 'B-D-E', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010102', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000102' and code = 'B' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010102', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000102' and code = 'D' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010102', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000102' and code = 'E' on conflict do nothing;

-- Level 1 #3: 9 - 4 = ? (Key: D-A-C, D-E-C)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000103', true, 1, '9 - 4 = ?', 'Susun 3 kartu menjadi soal cerita yang sesuai dengan rumus 9 - 4 = ?.', 3, 'Permen awal 9, lalu berkurang 4 (boleh dimakan atau diberikan ke adik), kemudian tanya sisanya.') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000103', 'A', 'Rina makan 4 permen.', 1),
  ('11111111-1111-1111-1111-000000000103', 'B', 'Ibu memberi Rina 4 permen lagi.', 2),
  ('11111111-1111-1111-1111-000000000103', 'C', 'Berapa sisa permen Rina?', 3),
  ('11111111-1111-1111-1111-000000000103', 'D', 'Rina punya 9 permen.', 4),
  ('11111111-1111-1111-1111-000000000103', 'E', 'Rina memberi 4 permen ke adik.', 5)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010103', '11111111-1111-1111-1111-000000000103', 'D-A-C', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010103', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000103' and code = 'D' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010103', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000103' and code = 'A' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010103', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000103' and code = 'C' on conflict do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000020103', '11111111-1111-1111-1111-000000000103', 'D-E-C', 2) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020103', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000103' and code = 'D' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020103', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000103' and code = 'E' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020103', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000103' and code = 'C' on conflict do nothing;

-- Level 1 #4: 10 - 6 = ? (Key: E-B-D, B-E-D)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000104', true, 1, '10 - 6 = ?', 'Susun 3 kartu menjadi soal cerita yang sesuai dengan rumus 10 - 6 = ?.', 3, 'Bandingkan kelereng Andi (10) dan Budi (6), lalu pilih pertanyaan berapa lebihnya.') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000104', 'A', 'Budi membeli 6 kelereng lagi.', 1),
  ('11111111-1111-1111-1111-000000000104', 'B', 'Budi punya 6 kelereng.', 2),
  ('11111111-1111-1111-1111-000000000104', 'C', 'Berapa jumlah kelereng Andi dan Budi?', 3),
  ('11111111-1111-1111-1111-000000000104', 'D', 'Berapa lebihnya kelereng Andi dari Budi?', 4),
  ('11111111-1111-1111-1111-000000000104', 'E', 'Andi punya 10 kelereng.', 5)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010104', '11111111-1111-1111-1111-000000000104', 'E-B-D', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010104', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000104' and code = 'E' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010104', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000104' and code = 'B' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010104', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000104' and code = 'D' on conflict do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000020104', '11111111-1111-1111-1111-000000000104', 'B-E-D', 2) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020104', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000104' and code = 'B' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020104', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000104' and code = 'E' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020104', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000104' and code = 'D' on conflict do nothing;

-- Level 1 #5: 8 + 5 = ? (Key: C-A-E)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000105', true, 1, '8 + 5 = ?', 'Susun 3 kartu menjadi soal cerita yang sesuai dengan rumus 8 + 5 = ?.', 3, 'Buku Siti bertambah 5, bukan berkurang.') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000105', 'A', 'Ayah membelikan Siti 5 buku cerita lagi.', 1),
  ('11111111-1111-1111-1111-000000000105', 'B', 'Berapa sisa buku cerita Siti?', 2),
  ('11111111-1111-1111-1111-000000000105', 'C', 'Siti punya 8 buku cerita.', 3),
  ('11111111-1111-1111-1111-000000000105', 'D', 'Siti meminjamkan 5 buku cerita ke teman.', 4),
  ('11111111-1111-1111-1111-000000000105', 'E', 'Berapa buku cerita Siti sekarang?', 5)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010105', '11111111-1111-1111-1111-000000000105', 'C-A-E', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010105', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000105' and code = 'C' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010105', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000105' and code = 'A' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010105', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000105' and code = 'E' on conflict do nothing;

-- Level 1 #6: 12 - 5 = ? (Key: B-E-C)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000106', true, 1, '12 - 5 = ?', 'Susun 3 kartu menjadi soal cerita yang sesuai dengan rumus 12 - 5 = ?.', 3, 'Mulai dari 12 jeruk, lalu diambil 5 jeruk, dan tanya sisanya.') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000106', 'A', 'Ibu menaruh 5 jeruk lagi ke keranjang.', 1),
  ('11111111-1111-1111-1111-000000000106', 'B', 'Di keranjang ada 12 jeruk.', 2),
  ('11111111-1111-1111-1111-000000000106', 'C', 'Berapa jeruk yang tersisa di keranjang?', 3),
  ('11111111-1111-1111-1111-000000000106', 'D', 'Berapa jumlah semua jeruk di keranjang?', 4),
  ('11111111-1111-1111-1111-000000000106', 'E', 'Ibu mengambil 5 jeruk untuk dibuat jus.', 5)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010106', '11111111-1111-1111-1111-000000000106', 'B-E-C', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010106', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000106' and code = 'B' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010106', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000106' and code = 'E' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010106', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000106' and code = 'C' on conflict do nothing;

-- Level 1 #7: 7 + 6 = ? (Key: D-B-A, B-D-A)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000107', true, 1, '7 + 6 = ?', 'Susun 3 kartu menjadi soal cerita yang sesuai dengan rumus 7 + 6 = ?.', 3, 'Pilih kartu 7 ikan merah dan 6 ikan kuning, lalu tanya jumlah semuanya.') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000107', 'A', 'Berapa jumlah semua ikan di kolam?', 1),
  ('11111111-1111-1111-1111-000000000107', 'B', 'Di kolam ada 6 ikan kuning.', 2),
  ('11111111-1111-1111-1111-000000000107', 'C', 'Sebanyak 6 ikan ditangkap dengan jaring.', 3),
  ('11111111-1111-1111-1111-000000000107', 'D', 'Di kolam ada 7 ikan merah.', 4),
  ('11111111-1111-1111-1111-000000000107', 'E', 'Berapa selisih ikan merah dan kuning?', 5)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010107', '11111111-1111-1111-1111-000000000107', 'D-B-A', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010107', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000107' and code = 'D' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010107', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000107' and code = 'B' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010107', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000107' and code = 'A' on conflict do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000020107', '11111111-1111-1111-1111-000000000107', 'B-D-A', 2) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020107', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000107' and code = 'B' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020107', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000107' and code = 'D' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020107', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000107' and code = 'A' on conflict do nothing;

-- Level 1 #8: 14 - 8 = ? (Key: E-C-B, C-E-B)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000108', true, 1, '14 - 8 = ?', 'Susun 3 kartu menjadi soal cerita yang sesuai dengan rumus 14 - 8 = ?.', 3, 'Tanda kurang (-) di sini mencari selisih antara 14 pensil dan 8 pensil.') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000108', 'A', 'Lani mendapat 8 pensil warna baru.', 1),
  ('11111111-1111-1111-1111-000000000108', 'B', 'Berapa selisih pensil warna Dina dan Lani?', 2),
  ('11111111-1111-1111-1111-000000000108', 'C', 'Lani punya 8 pensil warna.', 3),
  ('11111111-1111-1111-1111-000000000108', 'D', 'Berapa jumlah semua pensil warna mereka?', 4),
  ('11111111-1111-1111-1111-000000000108', 'E', 'Dina punya 14 pensil warna.', 5)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010108', '11111111-1111-1111-1111-000000000108', 'E-C-B', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010108', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000108' and code = 'E' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010108', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000108' and code = 'C' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010108', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000108' and code = 'B' on conflict do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000020108', '11111111-1111-1111-1111-000000000108', 'C-E-B', 2) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020108', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000108' and code = 'C' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020108', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000108' and code = 'E' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020108', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000108' and code = 'B' on conflict do nothing;

-- Level 1 #9: 11 + 7 = ? (Key: A-D-E)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000109', true, 1, '11 + 7 = ?', 'Susun 3 kartu menjadi soal cerita yang sesuai dengan rumus 11 + 7 = ?.', 3, 'Anak di kelas bertambah 7 orang dari 11 orang.') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000109', 'A', 'Di kelas ada 11 anak.', 1),
  ('11111111-1111-1111-1111-000000000109', 'B', 'Lalu 7 anak keluar kelas.', 2),
  ('11111111-1111-1111-1111-000000000109', 'C', 'Berapa anak yang masih di kelas?', 3),
  ('11111111-1111-1111-1111-000000000109', 'D', 'Lalu masuk 7 anak lagi.', 4),
  ('11111111-1111-1111-1111-000000000109', 'E', 'Berapa anak di kelas sekarang?', 5)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010109', '11111111-1111-1111-1111-000000000109', 'A-D-E', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010109', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000109' and code = 'A' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010109', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000109' and code = 'D' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010109', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000109' and code = 'E' on conflict do nothing;

-- Level 1 #10: 15 - 7 = ? (Key: C-D-B)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000110', true, 1, '15 - 7 = ?', 'Susun 3 kartu menjadi soal cerita yang sesuai dengan rumus 15 - 7 = ?.', 3, 'Kue donat awalnya 15, lalu dimakan 7, kemudian tanya sisanya.') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000110', 'A', 'Berapa jumlah semua kue donat?', 1),
  ('11111111-1111-1111-1111-000000000110', 'B', 'Berapa sisa kue donat ibu?', 2),
  ('11111111-1111-1111-1111-000000000110', 'C', 'Ibu membuat 15 kue donat.', 3),
  ('11111111-1111-1111-1111-000000000110', 'D', 'Adik dan kakak makan 7 kue donat.', 4),
  ('11111111-1111-1111-1111-000000000110', 'E', 'Ibu membuat 7 kue donat lagi.', 5)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010110', '11111111-1111-1111-1111-000000000110', 'C-D-B', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010110', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000110' and code = 'C' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010110', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000110' and code = 'D' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010110', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000110' and code = 'B' on conflict do nothing;

-- Level 2 #1: 5 + ? = 9 (Key: C-E-A, C-B-A)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000201', true, 2, '5 + ? = 9', 'Susun 3 kartu menjadi soal cerita yang sesuai dengan rumus 5 + ? = 9.', 3, 'Awalnya 5 pensil, lalu bertambah menjadi 9 pensil (boleh dari ibu atau kakak). Yang ditanya adalah tambahannya.') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000201', 'A', 'Berapa pensil tambahan yang didapat Budi?', 1),
  ('11111111-1111-1111-1111-000000000201', 'B', 'Kakak memberi beberapa pensil lagi sehingga jadi 9 pensil.', 2),
  ('11111111-1111-1111-1111-000000000201', 'C', 'Budi punya 5 pensil.', 3),
  ('11111111-1111-1111-1111-000000000201', 'D', 'Budi kehilangan 5 pensil.', 4),
  ('11111111-1111-1111-1111-000000000201', 'E', 'Ibu membelikan beberapa pensil lagi sehingga jadi 9 pensil.', 5)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010201', '11111111-1111-1111-1111-000000000201', 'C-E-A', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010201', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000201' and code = 'C' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010201', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000201' and code = 'E' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010201', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000201' and code = 'A' on conflict do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000020201', '11111111-1111-1111-1111-000000000201', 'C-B-A', 2) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020201', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000201' and code = 'C' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020201', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000201' and code = 'B' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020201', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000201' and code = 'A' on conflict do nothing;

-- Level 2 #2: 6 + ? = 11 (Key: B-D-E)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000202', true, 2, '6 + ? = 11', 'Susun 3 kartu menjadi soal cerita yang sesuai dengan rumus 6 + ? = 11.', 3, 'Dari 6 anak bertambah menjadi 11 anak; cari pertanyaan tentang anak yang baru naik.') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000202', 'A', 'Sebanyak 6 anak turun dari bus.', 1),
  ('11111111-1111-1111-1111-000000000202', 'B', 'Di dalam bus ada 6 anak.', 2),
  ('11111111-1111-1111-1111-000000000202', 'C', 'Berapa semua anak di dalam bus?', 3),
  ('11111111-1111-1111-1111-000000000202', 'D', 'Beberapa anak naik lagi sehingga jadi 11 anak.', 4),
  ('11111111-1111-1111-1111-000000000202', 'E', 'Berapa anak yang baru naik bus?', 5)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010202', '11111111-1111-1111-1111-000000000202', 'B-D-E', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010202', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000202' and code = 'B' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010202', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000202' and code = 'D' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010202', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000202' and code = 'E' on conflict do nothing;

-- Level 2 #3: 7 + ? = 12 (Key: D-A-C, A-D-C)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000203', true, 2, '7 + ? = 12', 'Susun 3 kartu menjadi soal cerita yang sesuai dengan rumus 7 + ? = 12.', 3, 'Total bola (12) dan bola merah (7) sudah tahu; yang ditanya adalah bola biru.') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000203', 'A', 'Jumlah semua bola ada 12 buah.', 1),
  ('11111111-1111-1111-1111-000000000203', 'B', 'Berapa jumlah semua bola?', 2),
  ('11111111-1111-1111-1111-000000000203', 'C', 'Berapa banyak bola biru?', 3),
  ('11111111-1111-1111-1111-000000000203', 'D', 'Di kotak ada 7 bola merah dan beberapa bola biru.', 4),
  ('11111111-1111-1111-1111-000000000203', 'E', 'Ada 12 bola biru di kotak.', 5)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010203', '11111111-1111-1111-1111-000000000203', 'D-A-C', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010203', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000203' and code = 'D' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010203', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000203' and code = 'A' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010203', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000203' and code = 'C' on conflict do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000020203', '11111111-1111-1111-1111-000000000203', 'A-D-C', 2) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020203', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000203' and code = 'A' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020203', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000203' and code = 'D' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020203', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000203' and code = 'C' on conflict do nothing;

-- Level 2 #4: 8 + ? = 15 (Key: E-B-D)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000204', true, 2, '8 + ? = 15', 'Susun 3 kartu menjadi soal cerita yang sesuai dengan rumus 8 + ? = 15.', 3, 'Mulai dari 8 halaman, lalu bertambah sampai 15 halaman.') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000204', 'A', 'Berapa semua halaman yang sudah dibaca Rina?', 1),
  ('11111111-1111-1111-1111-000000000204', 'B', 'Rina membaca lagi beberapa halaman sampai halaman ke-15.', 2),
  ('11111111-1111-1111-1111-000000000204', 'C', 'Buku Rina hanya punya 8 halaman.', 3),
  ('11111111-1111-1111-1111-000000000204', 'D', 'Berapa halaman yang baru dibaca Rina?', 4),
  ('11111111-1111-1111-1111-000000000204', 'E', 'Rina sudah membaca 8 halaman buku.', 5)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010204', '11111111-1111-1111-1111-000000000204', 'E-B-D', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010204', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000204' and code = 'E' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010204', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000204' and code = 'B' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010204', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000204' and code = 'D' on conflict do nothing;

-- Level 2 #5: 9 + ? = 14 (Key: C-A-E, A-C-E)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000205', true, 2, '9 + ? = 14', 'Susun 3 kartu menjadi soal cerita yang sesuai dengan rumus 9 + ? = 14.', 3, '9 kue cokelat ditambah kue keju hasilnya 14 kue.') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000205', 'A', 'Jumlah semua kue di piring ada 14 buah.', 1),
  ('11111111-1111-1111-1111-000000000205', 'B', 'Berapa jumlah semua kue di piring?', 2),
  ('11111111-1111-1111-1111-000000000205', 'C', 'Di piring ada 9 kue cokelat dan beberapa kue keju.', 3),
  ('11111111-1111-1111-1111-000000000205', 'D', 'Kakak makan 9 kue keju.', 4),
  ('11111111-1111-1111-1111-000000000205', 'E', 'Berapa banyak kue keju di piring?', 5)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010205', '11111111-1111-1111-1111-000000000205', 'C-A-E', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010205', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000205' and code = 'C' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010205', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000205' and code = 'A' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010205', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000205' and code = 'E' on conflict do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000020205', '11111111-1111-1111-1111-000000000205', 'A-C-E', 2) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020205', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000205' and code = 'A' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020205', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000205' and code = 'C' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020205', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000205' and code = 'E' on conflict do nothing;

-- Level 2 #6: 10 + ? = 18 (Key: B-E-C, B-A-C)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000206', true, 2, '10 + ? = 18', 'Susun 3 kartu menjadi soal cerita yang sesuai dengan rumus 10 + ? = 18.', 3, 'Awalnya 10 gelas, lalu bertambah menjadi 18 gelas (boleh ditaruh ibu atau dibeli ayah).') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000206', 'A', 'Ayah membeli beberapa gelas lagi sehingga di rak jadi 18 gelas.', 1),
  ('11111111-1111-1111-1111-000000000206', 'B', 'Di rak ada 10 gelas.', 2),
  ('11111111-1111-1111-1111-000000000206', 'C', 'Berapa gelas baru yang ditambahkan ke rak?', 3),
  ('11111111-1111-1111-1111-000000000206', 'D', 'Ibu mengambil 10 gelas dari rak.', 4),
  ('11111111-1111-1111-1111-000000000206', 'E', 'Ibu menaruh beberapa gelas lagi sehingga jadi 18 gelas.', 5)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010206', '11111111-1111-1111-1111-000000000206', 'B-E-C', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010206', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000206' and code = 'B' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010206', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000206' and code = 'E' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010206', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000206' and code = 'C' on conflict do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000020206', '11111111-1111-1111-1111-000000000206', 'B-A-C', 2) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020206', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000206' and code = 'B' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020206', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000206' and code = 'A' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020206', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000206' and code = 'C' on conflict do nothing;

-- Level 2 #7: 12 + ? = 20 (Key: D-B-A, B-D-A)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000207', true, 2, '12 + ? = 20', 'Susun 3 kartu menjadi soal cerita yang sesuai dengan rumus 12 + ? = 20.', 3, 'Semua siswa ada 20 orang, 12 di antaranya laki-laki; tanyakan siswa perempuan.') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000207', 'A', 'Berapa banyak siswa perempuan?', 1),
  ('11111111-1111-1111-1111-000000000207', 'B', 'Jumlah semua siswa di kelas ada 20 orang.', 2),
  ('11111111-1111-1111-1111-000000000207', 'C', 'Ada 12 siswa yang pulang lebih awal.', 3),
  ('11111111-1111-1111-1111-000000000207', 'D', 'Di kelas ada 12 siswa laki-laki dan beberapa siswa perempuan.', 4),
  ('11111111-1111-1111-1111-000000000207', 'E', 'Berapa jumlah semua siswa di kelas?', 5)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010207', '11111111-1111-1111-1111-000000000207', 'D-B-A', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010207', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000207' and code = 'D' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010207', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000207' and code = 'B' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010207', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000207' and code = 'A' on conflict do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000020207', '11111111-1111-1111-1111-000000000207', 'B-D-A', 2) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020207', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000207' and code = 'B' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020207', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000207' and code = 'D' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020207', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000207' and code = 'A' on conflict do nothing;

-- Level 2 #8: 11 + ? = 19 (Key: E-C-B)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000208', true, 2, '11 + ? = 19', 'Susun 3 kartu menjadi soal cerita yang sesuai dengan rumus 11 + ? = 19.', 3, 'Stiker Edo bertambah dari 11 menjadi 19.') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000208', 'A', 'Berapa jumlah semua stiker Edo?', 1),
  ('11111111-1111-1111-1111-000000000208', 'B', 'Berapa stiker yang diberikan kakak?', 2),
  ('11111111-1111-1111-1111-000000000208', 'C', 'Kakak memberi beberapa stiker lagi sehingga stiker Edo jadi 19.', 3),
  ('11111111-1111-1111-1111-000000000208', 'D', 'Edo memberikan 11 stiker kepada teman.', 4),
  ('11111111-1111-1111-1111-000000000208', 'E', 'Edo punya 11 stiker.', 5)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010208', '11111111-1111-1111-1111-000000000208', 'E-C-B', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010208', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000208' and code = 'E' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010208', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000208' and code = 'C' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010208', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000208' and code = 'B' on conflict do nothing;

-- Level 2 #9: 14 + ? = 25 (Key: A-D-E)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000209', true, 2, '14 + ? = 25', 'Susun 3 kartu menjadi soal cerita yang sesuai dengan rumus 14 + ? = 25.', 3, 'Awalnya 14 pot, lalu ditambah hingga menjadi 25 pot.') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000209', 'A', 'Di taman ada 14 pot bunga.', 1),
  ('11111111-1111-1111-1111-000000000209', 'B', 'Sebanyak 14 pot bunga dipindahkan.', 2),
  ('11111111-1111-1111-1111-000000000209', 'C', 'Berapa jumlah semua pot bunga?', 3),
  ('11111111-1111-1111-1111-000000000209', 'D', 'Pak Guru menambah beberapa pot lagi sehingga jadi 25 pot.', 4),
  ('11111111-1111-1111-1111-000000000209', 'E', 'Berapa pot bunga yang ditambahkan Pak Guru?', 5)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010209', '11111111-1111-1111-1111-000000000209', 'A-D-E', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010209', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000209' and code = 'A' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010209', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000209' and code = 'D' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010209', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000209' and code = 'E' on conflict do nothing;

-- Level 2 #10: 15 + ? = 27 (Key: C-D-B)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000210', true, 2, '15 + ? = 27', 'Susun 3 kartu menjadi soal cerita yang sesuai dengan rumus 15 + ? = 27.', 3, 'Krayon awal 15 dan hasil akhir 27 sudah diketahui; cari tambahannya.') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000210', 'A', 'Berapa semua krayon di dalam kotak?', 1),
  ('11111111-1111-1111-1111-000000000210', 'B', 'Berapa krayon yang ditambahkan ibu?', 2),
  ('11111111-1111-1111-1111-000000000210', 'C', 'Di kotak ada 15 krayon.', 3),
  ('11111111-1111-1111-1111-000000000210', 'D', 'Ibu menambah beberapa krayon lagi sehingga jadi 27 krayon.', 4),
  ('11111111-1111-1111-1111-000000000210', 'E', 'Adik mengambil 15 krayon dari kotak.', 5)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010210', '11111111-1111-1111-1111-000000000210', 'C-D-B', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010210', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000210' and code = 'C' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010210', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000210' and code = 'D' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010210', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000210' and code = 'B' on conflict do nothing;

-- Level 3 #1: 10 - ? = 6 (Key: D-F-B, D-A-B)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000301', true, 3, '10 - ? = 6', 'Susun 3 kartu menjadi soal cerita yang sesuai dengan rumus 10 - ? = 6.', 3, 'Permen awalnya 10 dan sisanya 6 (boleh karena dimakan atau dibagikan); yang ditanya adalah permen yang berkurang.') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000301', 'A', 'Setelah dibagikan ke teman, permen Sari tinggal 6.', 1),
  ('11111111-1111-1111-1111-000000000301', 'B', 'Berapa permen Sari yang berkurang?', 2),
  ('11111111-1111-1111-1111-000000000301', 'C', 'Sari membeli 6 permen lagi.', 3),
  ('11111111-1111-1111-1111-000000000301', 'D', 'Sari punya 10 permen.', 4),
  ('11111111-1111-1111-1111-000000000301', 'E', 'Berapa sisa permen Sari?', 5),
  ('11111111-1111-1111-1111-000000000301', 'F', 'Setelah dimakan beberapa buah, permen Sari tinggal 6.', 6)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010301', '11111111-1111-1111-1111-000000000301', 'D-F-B', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010301', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000301' and code = 'D' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010301', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000301' and code = 'F' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010301', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000301' and code = 'B' on conflict do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000020301', '11111111-1111-1111-1111-000000000301', 'D-A-B', 2) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020301', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000301' and code = 'D' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020301', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000301' and code = 'A' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020301', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000301' and code = 'B' on conflict do nothing;

-- Level 3 #2: 12 - ? = 7 (Key: C-E-A)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000302', true, 3, '12 - ? = 7', 'Susun 3 kartu menjadi soal cerita yang sesuai dengan rumus 12 - ? = 7.', 3, 'Dari 12 burung, sebagian terbang hingga tinggal 7 burung.') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000302', 'A', 'Berapa burung yang terbang?', 1),
  ('11111111-1111-1111-1111-000000000302', 'B', 'Berapa burung yang tersisa di pohon?', 2),
  ('11111111-1111-1111-1111-000000000302', 'C', 'Di pohon ada 12 burung.', 3),
  ('11111111-1111-1111-1111-000000000302', 'D', 'Di pohon ada 7 sarang burung.', 4),
  ('11111111-1111-1111-1111-000000000302', 'E', 'Beberapa burung terbang sehingga tinggal 7 burung di pohon.', 5),
  ('11111111-1111-1111-1111-000000000302', 'F', 'Datang 7 burung baru ke pohon.', 6)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010302', '11111111-1111-1111-1111-000000000302', 'C-E-A', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010302', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000302' and code = 'C' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010302', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000302' and code = 'E' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010302', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000302' and code = 'A' on conflict do nothing;

-- Level 3 #3: 15 - ? = 9 (Key: E-B-F)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000303', true, 3, '15 - ? = 9', 'Susun 3 kartu menjadi soal cerita yang sesuai dengan rumus 15 - ? = 9.', 3, 'Awalnya 15 kotak susu, sisanya 9 kotak; cari yang terjual.') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000303', 'A', 'Berapa kotak susu yang masih ada?', 1),
  ('11111111-1111-1111-1111-000000000303', 'B', 'Setelah istirahat, susu yang tersisa tinggal 9 kotak.', 2),
  ('11111111-1111-1111-1111-000000000303', 'C', 'Ibu kantin menambah 9 kotak susu lagi.', 3),
  ('11111111-1111-1111-1111-000000000303', 'D', 'Sebanyak 15 siswa membeli roti.', 4),
  ('11111111-1111-1111-1111-000000000303', 'E', 'Di kantin ada 15 kotak susu.', 5),
  ('11111111-1111-1111-1111-000000000303', 'F', 'Berapa kotak susu yang terjual?', 6)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010303', '11111111-1111-1111-1111-000000000303', 'E-B-F', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010303', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000303' and code = 'E' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010303', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000303' and code = 'B' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010303', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000303' and code = 'F' on conflict do nothing;

-- Level 3 #4: 14 - ? = 8 (Key: B-D-E, D-B-E)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000304', true, 3, '14 - ? = 8', 'Susun 3 kartu menjadi soal cerita yang sesuai dengan rumus 14 - ? = 8.', 3, 'Pita Ayu (14 cm) dikurangi pita Dewi (?) sama dengan 8 cm.') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000304', 'A', 'Pita Dewi 8 cm lebih panjang dari pita Ayu.', 1),
  ('11111111-1111-1111-1111-000000000304', 'B', 'Pita Ayu panjangnya 14 cm.', 2),
  ('11111111-1111-1111-1111-000000000304', 'C', 'Ayu memotong pita sepanjang 8 cm.', 3),
  ('11111111-1111-1111-1111-000000000304', 'D', 'Pita Ayu 8 cm lebih panjang dari pita Dewi.', 4),
  ('11111111-1111-1111-1111-000000000304', 'E', 'Berapa cm panjang pita Dewi?', 5),
  ('11111111-1111-1111-1111-000000000304', 'F', 'Berapa selisih panjang pita mereka?', 6)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010304', '11111111-1111-1111-1111-000000000304', 'B-D-E', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010304', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000304' and code = 'B' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010304', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000304' and code = 'D' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010304', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000304' and code = 'E' on conflict do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000020304', '11111111-1111-1111-1111-000000000304', 'D-B-E', 2) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020304', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000304' and code = 'D' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020304', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000304' and code = 'B' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020304', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000304' and code = 'E' on conflict do nothing;

-- Level 3 #5: 18 - ? = 11 (Key: F-C-A, F-D-A)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000305', true, 3, '18 - ? = 11', 'Susun 3 kartu menjadi soal cerita yang sesuai dengan rumus 18 - ? = 11.', 3, 'Kertas awal 18 lembar, sisanya 11 lembar (boleh karena dipakai atau diberikan ke adik); tanyakan yang berkurang.') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000305', 'A', 'Berapa kertas lipat kakak yang berkurang?', 1),
  ('11111111-1111-1111-1111-000000000305', 'B', 'Berapa sisa kertas lipat kakak?', 2),
  ('11111111-1111-1111-1111-000000000305', 'C', 'Setelah dipakai membuat kapal, kertas kakak tinggal 11 lembar.', 3),
  ('11111111-1111-1111-1111-000000000305', 'D', 'Setelah diberikan ke adik, kertas kakak tinggal 11 lembar.', 4),
  ('11111111-1111-1111-1111-000000000305', 'E', 'Kakak membeli 11 kertas lipat lagi.', 5),
  ('11111111-1111-1111-1111-000000000305', 'F', 'Kakak punya 18 kertas lipat.', 6)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010305', '11111111-1111-1111-1111-000000000305', 'F-C-A', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010305', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000305' and code = 'F' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010305', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000305' and code = 'C' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010305', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000305' and code = 'A' on conflict do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000020305', '11111111-1111-1111-1111-000000000305', 'F-D-A', 2) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020305', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000305' and code = 'F' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020305', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000305' and code = 'D' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020305', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000305' and code = 'A' on conflict do nothing;

-- Level 3 #6: 20 - ? = 13 (Key: D-A-E)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000306', true, 3, '20 - ? = 13', 'Susun 3 kartu menjadi soal cerita yang sesuai dengan rumus 20 - ? = 13.', 3, 'Dari 20 anak, sebagian pulang hingga tersisa 13 anak.') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000306', 'A', 'Beberapa anak pulang sehingga tinggal 13 anak di taman.', 1),
  ('11111111-1111-1111-1111-000000000306', 'B', 'Datang 13 anak lagi ke taman.', 2),
  ('11111111-1111-1111-1111-000000000306', 'C', 'Berapa anak yang masih di taman?', 3),
  ('11111111-1111-1111-1111-000000000306', 'D', 'Di taman ada 20 anak sedang bermain.', 4),
  ('11111111-1111-1111-1111-000000000306', 'E', 'Berapa anak yang sudah pulang?', 5),
  ('11111111-1111-1111-1111-000000000306', 'F', 'Di taman ada 13 bangku kayu.', 6)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010306', '11111111-1111-1111-1111-000000000306', 'D-A-E', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010306', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000306' and code = 'D' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010306', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000306' and code = 'A' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010306', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000306' and code = 'E' on conflict do nothing;

-- Level 3 #7: 16 - ? = 7 (Key: C-F-D, F-C-D)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000307', true, 3, '16 - ? = 7', 'Susun 3 kartu menjadi soal cerita yang sesuai dengan rumus 16 - ? = 7.', 3, 'Kelereng Dimas (16) dikurangi kelereng Riko (?) sama dengan 7.') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000307', 'A', 'Berapa selisih kelereng Dimas dan Riko?', 1),
  ('11111111-1111-1111-1111-000000000307', 'B', 'Dimas memberi 7 kelereng ke adik.', 2),
  ('11111111-1111-1111-1111-000000000307', 'C', 'Dimas punya 16 kelereng.', 3),
  ('11111111-1111-1111-1111-000000000307', 'D', 'Berapa kelereng milik Riko?', 4),
  ('11111111-1111-1111-1111-000000000307', 'E', 'Kelereng Riko 7 buah lebih banyak dari Dimas.', 5),
  ('11111111-1111-1111-1111-000000000307', 'F', 'Kelereng Dimas 7 buah lebih banyak dari kelereng Riko.', 6)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010307', '11111111-1111-1111-1111-000000000307', 'C-F-D', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010307', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000307' and code = 'C' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010307', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000307' and code = 'F' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010307', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000307' and code = 'D' on conflict do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000020307', '11111111-1111-1111-1111-000000000307', 'F-C-D', 2) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020307', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000307' and code = 'F' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020307', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000307' and code = 'C' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020307', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000307' and code = 'D' on conflict do nothing;

-- Level 3 #8: 22 - ? = 15 (Key: E-A-C)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000308', true, 3, '22 - ? = 15', 'Susun 3 kartu menjadi soal cerita yang sesuai dengan rumus 22 - ? = 15.', 3, 'Telur awal 22 butir dan sisanya 15 butir; cari yang dipakai membuat kue.') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000308', 'A', 'Setelah dipakai membuat kue, telur ibu tinggal 15 butir.', 1),
  ('11111111-1111-1111-1111-000000000308', 'B', 'Berapa telur ibu yang tersisa?', 2),
  ('11111111-1111-1111-1111-000000000308', 'C', 'Berapa telur yang dipakai ibu?', 3),
  ('11111111-1111-1111-1111-000000000308', 'D', 'Ibu membuat 15 kue cokelat.', 4),
  ('11111111-1111-1111-1111-000000000308', 'E', 'Ibu punya 22 butir telur.', 5),
  ('11111111-1111-1111-1111-000000000308', 'F', 'Ibu membeli 15 butir telur lagi.', 6)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010308', '11111111-1111-1111-1111-000000000308', 'E-A-C', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010308', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000308' and code = 'E' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010308', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000308' and code = 'A' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010308', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000308' and code = 'C' on conflict do nothing;

-- Level 3 #9: 25 - ? = 16 (Key: B-E-C)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000309', true, 3, '25 - ? = 16', 'Susun 3 kartu menjadi soal cerita yang sesuai dengan rumus 25 - ? = 16.', 3, 'Awalnya 25 stroberi, tinggal 16 stroberi; tanyakan jumlah yang dimakan.') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000309', 'A', 'Ayah memetik 16 stroberi segar.', 1),
  ('11111111-1111-1111-1111-000000000309', 'B', 'Di piring ada 25 buah stroberi.', 2),
  ('11111111-1111-1111-1111-000000000309', 'C', 'Berapa stroberi yang sudah dimakan?', 3),
  ('11111111-1111-1111-1111-000000000309', 'D', 'Ibu menaruh 16 stroberi lagi di piring.', 4),
  ('11111111-1111-1111-1111-000000000309', 'E', 'Setelah dimakan bersama, stroberi tersisa 16 buah.', 5),
  ('11111111-1111-1111-1111-000000000309', 'F', 'Berapa sisa stroberi di piring?', 6)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010309', '11111111-1111-1111-1111-000000000309', 'B-E-C', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010309', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000309' and code = 'B' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010309', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000309' and code = 'E' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010309', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000309' and code = 'C' on conflict do nothing;

-- Level 3 #10: 30 - ? = 18 (Key: F-B-D)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000310', true, 3, '30 - ? = 18', 'Susun 3 kartu menjadi soal cerita yang sesuai dengan rumus 30 - ? = 18.', 3, 'Awalnya 30 buku, sisanya 18 buku; cari berapa buku yang dipinjam.') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000310', 'A', 'Petugas menambah 18 buku komik baru.', 1),
  ('11111111-1111-1111-1111-000000000310', 'B', 'Setelah dipinjam siswa, buku komik tinggal 18 buah.', 2),
  ('11111111-1111-1111-1111-000000000310', 'C', 'Berapa buku komik yang tersisa?', 3),
  ('11111111-1111-1111-1111-000000000310', 'D', 'Berapa buku komik yang dipinjam siswa?', 4),
  ('11111111-1111-1111-1111-000000000310', 'E', 'Di meja ada 18 buku gambar.', 5),
  ('11111111-1111-1111-1111-000000000310', 'F', 'Di rak perpustakaan ada 30 buku komik.', 6)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010310', '11111111-1111-1111-1111-000000000310', 'F-B-D', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010310', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000310' and code = 'F' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010310', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000310' and code = 'B' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010310', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000310' and code = 'D' on conflict do nothing;

-- Level 4 #1: 10 - 6 = ? (Key: D-F-B, D-A-B)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000401', true, 4, '10 - 6 = ?', 'Rumus hitungnya 10 - 6 = ?. Susun 3 kartu menjadi cerita penambahan yang dihitung dengan rumus itu!', 3, 'Meski rumusnya 10 - 6, ceritanya harus tentang buku yang bertambah dari 6 menjadi 10 (boleh ditaruh guru atau Budi)!') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000401', 'A', 'Budi meletakkan beberapa buku lagi sehingga jadi 10 buku.', 1),
  ('11111111-1111-1111-1111-000000000401', 'B', 'Berapa buku yang baru ditambahkan di meja?', 2),
  ('11111111-1111-1111-1111-000000000401', 'C', 'Di meja ada 10 buku, lalu 6 buku diambil.', 3),
  ('11111111-1111-1111-1111-000000000401', 'D', 'Di meja ada 6 buku.', 4),
  ('11111111-1111-1111-1111-000000000401', 'E', 'Berapa sisa buku di meja?', 5),
  ('11111111-1111-1111-1111-000000000401', 'F', 'Guru menaruh beberapa buku lagi sehingga jadi 10 buku.', 6)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010401', '11111111-1111-1111-1111-000000000401', 'D-F-B', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010401', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000401' and code = 'D' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010401', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000401' and code = 'F' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010401', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000401' and code = 'B' on conflict do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000020401', '11111111-1111-1111-1111-000000000401', 'D-A-B', 2) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020401', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000401' and code = 'D' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020401', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000401' and code = 'A' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020401', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000401' and code = 'B' on conflict do nothing;

-- Level 4 #2: 12 - 5 = ? (Key: C-E-A, E-C-A)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000402', true, 4, '12 - 5 = ?', 'Rumus hitungnya 12 - 5 = ?. Susun 3 kartu menjadi cerita penggabungan yang dihitung dengan rumus itu!', 3, 'Cari cerita gabungan apel merah (5) dan hijau yang totalnya 12.') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000402', 'A', 'Berapa banyak apel hijau?', 1),
  ('11111111-1111-1111-1111-000000000402', 'B', 'Berapa sisa apel di keranjang?', 2),
  ('11111111-1111-1111-1111-000000000402', 'C', 'Di keranjang ada 5 apel merah dan beberapa apel hijau.', 3),
  ('11111111-1111-1111-1111-000000000402', 'D', 'Ibu membeli 5 apel hijau lagi.', 4),
  ('11111111-1111-1111-1111-000000000402', 'E', 'Jumlah semua apel ada 12 buah.', 5),
  ('11111111-1111-1111-1111-000000000402', 'F', 'Dari 12 apel, sebanyak 5 apel sudah dimakan.', 6)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010402', '11111111-1111-1111-1111-000000000402', 'C-E-A', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010402', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000402' and code = 'C' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010402', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000402' and code = 'E' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010402', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000402' and code = 'A' on conflict do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000020402', '11111111-1111-1111-1111-000000000402', 'E-C-A', 2) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020402', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000402' and code = 'E' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020402', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000402' and code = 'C' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020402', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000402' and code = 'A' on conflict do nothing;

-- Level 4 #3: 15 - 8 = ? (Key: E-B-F, E-C-F)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000403', true, 4, '15 - 8 = ?', 'Rumus hitungnya 15 - 8 = ?. Susun 3 kartu menjadi cerita penambahan yang dihitung dengan rumus itu!', 3, 'Pilih cerita kelereng Edo bertambah dari 8 menjadi 15 (boleh dibeli sendiri atau diberi ayah).') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000403', 'A', 'Edo punya 15 kelereng lalu memberikan 8 kelereng.', 1),
  ('11111111-1111-1111-1111-000000000403', 'B', 'Edo membeli beberapa kelereng lagi sehingga jadi 15 kelereng.', 2),
  ('11111111-1111-1111-1111-000000000403', 'C', 'Ayah memberi beberapa kelereng lagi sehingga kelereng Edo jadi 15.', 3),
  ('11111111-1111-1111-1111-000000000403', 'D', 'Berapa sisa kelereng Edo?', 4),
  ('11111111-1111-1111-1111-000000000403', 'E', 'Edo punya 8 kelereng.', 5),
  ('11111111-1111-1111-1111-000000000403', 'F', 'Berapa tambahan kelereng Edo?', 6)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010403', '11111111-1111-1111-1111-000000000403', 'E-B-F', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010403', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000403' and code = 'E' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010403', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000403' and code = 'B' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010403', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000403' and code = 'F' on conflict do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000020403', '11111111-1111-1111-1111-000000000403', 'E-C-F', 2) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020403', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000403' and code = 'E' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020403', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000403' and code = 'C' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020403', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000403' and code = 'F' on conflict do nothing;

-- Level 4 #4: 14 - 9 = ? (Key: B-D-E, D-B-E)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000404', true, 4, '14 - 9 = ?', 'Rumus hitungnya 14 - 9 = ?. Susun 3 kartu menjadi cerita penggabungan yang dihitung dengan rumus itu!', 3, 'Gabungan 9 kelinci putih dan kelinci cokelat berjumlah 14; hitung kelinci cokelat dengan 14 - 9.') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000404', 'A', 'Dari 14 kelinci, ada 9 kelinci yang keluar kandang.', 1),
  ('11111111-1111-1111-1111-000000000404', 'B', 'Di kandang ada 9 kelinci putih dan beberapa kelinci cokelat.', 2),
  ('11111111-1111-1111-1111-000000000404', 'C', 'Kelinci makan 9 wortel segar.', 3),
  ('11111111-1111-1111-1111-000000000404', 'D', 'Semua kelinci di kandang ada 14 ekor.', 4),
  ('11111111-1111-1111-1111-000000000404', 'E', 'Berapa banyak kelinci cokelat?', 5),
  ('11111111-1111-1111-1111-000000000404', 'F', 'Berapa kelinci yang masih di kandang?', 6)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010404', '11111111-1111-1111-1111-000000000404', 'B-D-E', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010404', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000404' and code = 'B' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010404', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000404' and code = 'D' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010404', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000404' and code = 'E' on conflict do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000020404', '11111111-1111-1111-1111-000000000404', 'D-B-E', 2) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020404', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000404' and code = 'D' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020404', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000404' and code = 'B' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020404', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000404' and code = 'E' on conflict do nothing;

-- Level 4 #5: 18 - 7 = ? (Key: F-C-A)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000405', true, 4, '18 - 7 = ?', 'Rumus hitungnya 18 - 7 = ?. Susun 3 kartu menjadi cerita penambahan yang dihitung dengan rumus itu!', 3, 'Pilih cerita jumlah anak yang bertambah dari 7 menjadi 18.') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000405', 'A', 'Berapa anak yang baru datang?', 1),
  ('11111111-1111-1111-1111-000000000405', 'B', 'Ada 7 kursi kosong di kelas.', 2),
  ('11111111-1111-1111-1111-000000000405', 'C', 'Beberapa anak datang lagi sehingga jadi 18 anak.', 3),
  ('11111111-1111-1111-1111-000000000405', 'D', 'Dari 18 anak, ada 7 anak yang pulang.', 4),
  ('11111111-1111-1111-1111-000000000405', 'E', 'Berapa anak yang tersisa di kelas?', 5),
  ('11111111-1111-1111-1111-000000000405', 'F', 'Di kelas sudah ada 7 anak.', 6)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010405', '11111111-1111-1111-1111-000000000405', 'F-C-A', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010405', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000405' and code = 'F' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010405', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000405' and code = 'C' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010405', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000405' and code = 'A' on conflict do nothing;

-- Level 4 #6: 20 - 11 = ? (Key: D-A-E, A-D-E)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000406', true, 4, '20 - 11 = ?', 'Rumus hitungnya 20 - 11 = ?. Susun 3 kartu menjadi cerita penggabungan yang dihitung dengan rumus itu!', 3, 'Total 20 adalah gabungan 11 pensil dan pulpen (?).') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000406', 'A', 'Jumlah semua alat tulis di kotak ada 20 buah.', 1),
  ('11111111-1111-1111-1111-000000000406', 'B', 'Dari 20 alat tulis, sebanyak 11 buah hilang.', 2),
  ('11111111-1111-1111-1111-000000000406', 'C', 'Berapa sisa alat tulis di kotak?', 3),
  ('11111111-1111-1111-1111-000000000406', 'D', 'Di kotak ada 11 pensil dan beberapa pulpen.', 4),
  ('11111111-1111-1111-1111-000000000406', 'E', 'Berapa banyak pulpen di dalam kotak?', 5),
  ('11111111-1111-1111-1111-000000000406', 'F', 'Dina meminjam 11 pensil warna.', 6)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010406', '11111111-1111-1111-1111-000000000406', 'D-A-E', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010406', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000406' and code = 'D' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010406', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000406' and code = 'A' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010406', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000406' and code = 'E' on conflict do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000020406', '11111111-1111-1111-1111-000000000406', 'A-D-E', 2) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020406', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000406' and code = 'A' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020406', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000406' and code = 'D' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020406', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000406' and code = 'E' on conflict do nothing;

-- Level 4 #7: 22 - 9 = ? (Key: C-F-D)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000407', true, 4, '22 - 9 = ?', 'Rumus hitungnya 22 - 9 = ?. Susun 3 kartu menjadi cerita penambahan yang dihitung dengan rumus itu!', 3, 'Fokus pada cerita ikan yang bertambah dari 9 menjadi 22.') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000407', 'A', 'Berapa sisa ikan di kolam?', 1),
  ('11111111-1111-1111-1111-000000000407', 'B', 'Ayah memberi makan 9 ikan kecil.', 2),
  ('11111111-1111-1111-1111-000000000407', 'C', 'Di kolam ada 9 ikan.', 3),
  ('11111111-1111-1111-1111-000000000407', 'D', 'Berapa ikan yang dimasukkan ayah?', 4),
  ('11111111-1111-1111-1111-000000000407', 'E', 'Dari 22 ikan di kolam, 9 ikan ditangkap.', 5),
  ('11111111-1111-1111-1111-000000000407', 'F', 'Ayah memasukkan beberapa ikan lagi sehingga jadi 22 ikan.', 6)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010407', '11111111-1111-1111-1111-000000000407', 'C-F-D', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010407', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000407' and code = 'C' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010407', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000407' and code = 'F' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010407', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000407' and code = 'D' on conflict do nothing;

-- Level 4 #8: 25 - 12 = ? (Key: E-A-C, A-E-C)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000408', true, 4, '25 - 12 = ?', 'Rumus hitungnya 25 - 12 = ?. Susun 3 kartu menjadi cerita penggabungan yang dihitung dengan rumus itu!', 3, '12 mawar ditambah melati jumlahnya 25; cari jumlah melati dengan 25 - 12.') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000408', 'A', 'Semua bunga di taman ada 25 tangkai.', 1),
  ('11111111-1111-1111-1111-000000000408', 'B', 'Berapa sisa bunga di taman?', 2),
  ('11111111-1111-1111-1111-000000000408', 'C', 'Berapa banyak bunga melati?', 3),
  ('11111111-1111-1111-1111-000000000408', 'D', 'Ibu menanam 12 pot bunga baru.', 4),
  ('11111111-1111-1111-1111-000000000408', 'E', 'Di taman ada 12 bunga mawar dan beberapa bunga melati.', 5),
  ('11111111-1111-1111-1111-000000000408', 'F', 'Sebanyak 12 bunga dipetik dari 25 bunga.', 6)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010408', '11111111-1111-1111-1111-000000000408', 'E-A-C', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010408', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000408' and code = 'E' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010408', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000408' and code = 'A' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010408', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000408' and code = 'C' on conflict do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000020408', '11111111-1111-1111-1111-000000000408', 'A-E-C', 2) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020408', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000408' and code = 'A' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020408', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000408' and code = 'E' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020408', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000408' and code = 'C' on conflict do nothing;

-- Level 4 #9: 27 - 15 = ? (Key: B-E-C)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000409', true, 4, '27 - 15 = ?', 'Rumus hitungnya 27 - 15 = ?. Susun 3 kartu menjadi cerita penambahan yang dihitung dengan rumus itu!', 3, 'Pilih cerita ibu menaruh piring tambahan hingga menjadi 27.') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000409', 'A', 'Kakak mencuci 15 piring bersih.', 1),
  ('11111111-1111-1111-1111-000000000409', 'B', 'Di rak ada 15 piring.', 2),
  ('11111111-1111-1111-1111-000000000409', 'C', 'Berapa piring yang baru ditaruh ibu?', 3),
  ('11111111-1111-1111-1111-000000000409', 'D', 'Ibu mengambil 15 piring dari 27 piring di rak.', 4),
  ('11111111-1111-1111-1111-000000000409', 'E', 'Ibu menaruh beberapa piring lagi sehingga jadi 27 piring.', 5),
  ('11111111-1111-1111-1111-000000000409', 'F', 'Berapa sisa piring di rak?', 6)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010409', '11111111-1111-1111-1111-000000000409', 'B-E-C', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010409', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000409' and code = 'B' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010409', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000409' and code = 'E' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010409', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000409' and code = 'C' on conflict do nothing;

-- Level 4 #10: 30 - 14 = ? (Key: F-B-D, B-F-D)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000410', true, 4, '30 - 14 = ?', 'Rumus hitungnya 30 - 14 = ?. Susun 3 kartu menjadi cerita penggabungan yang dihitung dengan rumus itu!', 3, 'Gabungan anak suka menggambar (14) dan suka menyanyi adalah 30 anak.') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000410', 'A', 'Dari 30 anak, ada 14 anak yang tidak masuk.', 1),
  ('11111111-1111-1111-1111-000000000410', 'B', 'Jumlah semua anak di kelas 5A ada 30 orang.', 2),
  ('11111111-1111-1111-1111-000000000410', 'C', 'Berapa anak yang masuk hari ini?', 3),
  ('11111111-1111-1111-1111-000000000410', 'D', 'Berapa anak yang suka menyanyi?', 4),
  ('11111111-1111-1111-1111-000000000410', 'E', 'Ada 14 anak membawa buku gambar.', 5),
  ('11111111-1111-1111-1111-000000000410', 'F', 'Di kelas 5A ada 14 anak suka menggambar dan sisanya suka menyanyi.', 6)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010410', '11111111-1111-1111-1111-000000000410', 'F-B-D', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010410', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000410' and code = 'F' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010410', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000410' and code = 'B' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010410', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000410' and code = 'D' on conflict do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000020410', '11111111-1111-1111-1111-000000000410', 'B-F-D', 2) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020410', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000410' and code = 'B' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020410', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000410' and code = 'F' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020410', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000410' and code = 'D' on conflict do nothing;

-- Level 5 #1: 6 + 4 = ? (Key: E-G-B, A-G-B)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000501', true, 5, '6 + 4 = ?', 'Rumus hitungnya 6 + 4 = ?. Susun 3 kartu menjadi cerita pengurangan yang dihitung dengan rumus itu!', 3, 'Meski rumusnya 6 + 4, ceritanya tentang permen yang berkurang 4 (boleh diberikan ke adik atau dimakan) lalu ditanya jumlah mula-mula!') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000501', 'A', 'Raka memakan 4 permen.', 1),
  ('11111111-1111-1111-1111-000000000501', 'B', 'Berapa permen Raka mula-mula?', 2),
  ('11111111-1111-1111-1111-000000000501', 'C', 'Raka punya 6 permen lalu membeli 4 permen lagi.', 3),
  ('11111111-1111-1111-1111-000000000501', 'D', 'Berapa permen Raka sekarang?', 4),
  ('11111111-1111-1111-1111-000000000501', 'E', 'Raka memberi 4 permen kepada adik.', 5),
  ('11111111-1111-1111-1111-000000000501', 'F', 'Adik punya 6 permen stroberi.', 6),
  ('11111111-1111-1111-1111-000000000501', 'G', 'Permen Raka sekarang tinggal 6 buah.', 7)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010501', '11111111-1111-1111-1111-000000000501', 'E-G-B', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010501', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000501' and code = 'E' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010501', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000501' and code = 'G' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010501', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000501' and code = 'B' on conflict do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000020501', '11111111-1111-1111-1111-000000000501', 'A-G-B', 2) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020501', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000501' and code = 'A' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020501', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000501' and code = 'G' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020501', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000501' and code = 'B' on conflict do nothing;

-- Level 5 #2: 8 + 5 = ? (Key: C-F-A, G-F-A)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000502', true, 5, '8 + 5 = ?', 'Rumus hitungnya 8 + 5 = ?. Susun 3 kartu menjadi cerita pengurangan yang dihitung dengan rumus itu!', 3, 'Cari cerita 5 kue berkurang (boleh dijual atau dibagikan) dan tersisa 8, lalu tanyakan jumlah mula-mula.') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000502', 'A', 'Berapa kue bolu ibu mula-mula?', 1),
  ('11111111-1111-1111-1111-000000000502', 'B', 'Ibu membuat 8 kue bolu lalu membuat 5 lagi.', 2),
  ('11111111-1111-1111-1111-000000000502', 'C', 'Ibu menjual 5 kue bolu.', 3),
  ('11111111-1111-1111-1111-000000000502', 'D', 'Adik makan 5 kue cokelat.', 4),
  ('11111111-1111-1111-1111-000000000502', 'E', 'Berapa semua kue bolu ibu sekarang?', 5),
  ('11111111-1111-1111-1111-000000000502', 'F', 'Kue bolu ibu sekarang tinggal 8 buah.', 6),
  ('11111111-1111-1111-1111-000000000502', 'G', 'Ibu membagikan 5 kue bolu kepada tetangga.', 7)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010502', '11111111-1111-1111-1111-000000000502', 'C-F-A', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010502', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000502' and code = 'C' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010502', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000502' and code = 'F' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010502', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000502' and code = 'A' on conflict do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000020502', '11111111-1111-1111-1111-000000000502', 'G-F-A', 2) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020502', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000502' and code = 'G' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020502', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000502' and code = 'F' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020502', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000502' and code = 'A' on conflict do nothing;

-- Level 5 #3: 7 + 5 = ? (Key: F-B-E, B-F-E)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000503', true, 5, '7 + 5 = ?', 'Rumus hitungnya 7 + 5 = ?. Susun 3 kartu menjadi cerita perbandingan yang dihitung dengan rumus itu!', 3, 'Kelereng Bagas (7) lebih sedikit 5 dari Riko, jadi kelereng Riko lebih banyak (7 + 5).') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000503', 'A', 'Berapa kelereng Bagas sekarang?', 1),
  ('11111111-1111-1111-1111-000000000503', 'B', 'Kelereng Bagas 5 buah lebih sedikit dari kelereng Riko.', 2),
  ('11111111-1111-1111-1111-000000000503', 'C', 'Bagas mendapat 5 kelereng baru dari Riko.', 3),
  ('11111111-1111-1111-1111-000000000503', 'D', 'Berapa jumlah kelereng mereka berdua?', 4),
  ('11111111-1111-1111-1111-000000000503', 'E', 'Berapa kelereng milik Riko?', 5),
  ('11111111-1111-1111-1111-000000000503', 'F', 'Bagas punya 7 kelereng.', 6),
  ('11111111-1111-1111-1111-000000000503', 'G', 'Kelereng Bagas 5 buah lebih banyak dari Riko.', 7)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010503', '11111111-1111-1111-1111-000000000503', 'F-B-E', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010503', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000503' and code = 'F' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010503', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000503' and code = 'B' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010503', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000503' and code = 'E' on conflict do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000020503', '11111111-1111-1111-1111-000000000503', 'B-F-E', 2) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020503', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000503' and code = 'B' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020503', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000503' and code = 'F' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020503', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000503' and code = 'E' on conflict do nothing;

-- Level 5 #4: 9 + 6 = ? (Key: D-G-C)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000504', true, 5, '9 + 6 = ?', 'Rumus hitungnya 9 + 6 = ?. Susun 3 kartu menjadi cerita pengurangan yang dihitung dengan rumus itu!', 3, 'Cari cerita burung yang terbang pergi (berkurang) dan menyisakan 9 burung.') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000504', 'A', 'Ada 6 sarang burung di pohon.', 1),
  ('11111111-1111-1111-1111-000000000504', 'B', 'Di pohon ada 9 burung lalu datang 6 burung lagi.', 2),
  ('11111111-1111-1111-1111-000000000504', 'C', 'Berapa burung di pohon mula-mula?', 3),
  ('11111111-1111-1111-1111-000000000504', 'D', 'Sebanyak 6 burung terbang dari pohon.', 4),
  ('11111111-1111-1111-1111-000000000504', 'E', 'Berapa burung yang terbang pergi?', 5),
  ('11111111-1111-1111-1111-000000000504', 'F', 'Berapa burung di pohon sekarang?', 6),
  ('11111111-1111-1111-1111-000000000504', 'G', 'Di pohon sekarang tinggal 9 burung.', 7)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010504', '11111111-1111-1111-1111-000000000504', 'D-G-C', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010504', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000504' and code = 'D' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010504', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000504' and code = 'G' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010504', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000504' and code = 'C' on conflict do nothing;

-- Level 5 #5: 10 + 4 = ? (Key: G-D-B, D-G-B)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000505', true, 5, '10 + 4 = ?', 'Rumus hitungnya 10 + 4 = ?. Susun 3 kartu menjadi cerita perbandingan yang dihitung dengan rumus itu!', 3, 'Pita merah (10 cm) lebih pendek 4 cm dari pita kuning, jadi pita kuning dihitung 10 + 4.') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000505', 'A', 'Berapa cm panjang pita merah sekarang?', 1),
  ('11111111-1111-1111-1111-000000000505', 'B', 'Berapa cm panjang pita kuning?', 2),
  ('11111111-1111-1111-1111-000000000505', 'C', 'Pita merah 4 cm lebih panjang dari pita kuning.', 3),
  ('11111111-1111-1111-1111-000000000505', 'D', 'Pita merah 4 cm lebih pendek dari pita kuning.', 4),
  ('11111111-1111-1111-1111-000000000505', 'E', 'Pita merah disambung 4 cm lagi.', 5),
  ('11111111-1111-1111-1111-000000000505', 'F', 'Berapa cm panjang kedua pita?', 6),
  ('11111111-1111-1111-1111-000000000505', 'G', 'Pita merah panjangnya 10 cm.', 7)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010505', '11111111-1111-1111-1111-000000000505', 'G-D-B', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010505', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000505' and code = 'G' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010505', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000505' and code = 'D' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010505', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000505' and code = 'B' on conflict do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000020505', '11111111-1111-1111-1111-000000000505', 'D-G-B', 2) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020505', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000505' and code = 'D' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020505', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000505' and code = 'G' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020505', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000505' and code = 'B' on conflict do nothing;

-- Level 5 #6: 12 + 7 = ? (Key: B-E-G)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000506', true, 5, '12 + 7 = ?', 'Rumus hitungnya 12 + 7 = ?. Susun 3 kartu menjadi cerita pengurangan yang dihitung dengan rumus itu!', 3, 'Buku yang dipinjam (7) dan sisanya (12) dijumlahkan untuk mencari jumlah buku awal.') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000506', 'A', 'Di rak ada 12 buku lalu ditambah 7 buku baru.', 1),
  ('11111111-1111-1111-1111-000000000506', 'B', 'Sebanyak 7 buku dipinjam siswa dari rak.', 2),
  ('11111111-1111-1111-1111-000000000506', 'C', 'Berapa sisa buku di rak?', 3),
  ('11111111-1111-1111-1111-000000000506', 'D', 'Berapa buku di rak sekarang?', 4),
  ('11111111-1111-1111-1111-000000000506', 'E', 'Di rak sekarang tinggal 12 buku.', 5),
  ('11111111-1111-1111-1111-000000000506', 'F', 'Ada 7 siswa membaca di perpustakaan.', 6),
  ('11111111-1111-1111-1111-000000000506', 'G', 'Berapa buku di rak sebelum dipinjam?', 7)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010506', '11111111-1111-1111-1111-000000000506', 'B-E-G', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010506', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000506' and code = 'B' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010506', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000506' and code = 'E' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010506', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000506' and code = 'G' on conflict do nothing;

-- Level 5 #7: 14 + 6 = ? (Key: E-A-F)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000507', true, 5, '14 + 6 = ?', 'Rumus hitungnya 14 + 6 = ?. Susun 3 kartu menjadi cerita pengurangan yang dihitung dengan rumus itu!', 3, 'Pilih cerita penumpang yang turun (berkurang), bukan yang naik.') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000507', 'A', 'Di dalam bus sekarang tinggal 14 penumpang.', 1),
  ('11111111-1111-1111-1111-000000000507', 'B', 'Bus melewati 6 halte di jalan.', 2),
  ('11111111-1111-1111-1111-000000000507', 'C', 'Di dalam bus ada 14 penumpang lalu naik 6 orang lagi.', 3),
  ('11111111-1111-1111-1111-000000000507', 'D', 'Berapa penumpang yang duduk di depan?', 4),
  ('11111111-1111-1111-1111-000000000507', 'E', 'Sebanyak 6 penumpang turun dari bus.', 5),
  ('11111111-1111-1111-1111-000000000507', 'F', 'Berapa penumpang di bus mula-mula?', 6),
  ('11111111-1111-1111-1111-000000000507', 'G', 'Berapa penumpang di bus sekarang?', 7)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010507', '11111111-1111-1111-1111-000000000507', 'E-A-F', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010507', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000507' and code = 'E' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010507', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000507' and code = 'A' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010507', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000507' and code = 'F' on conflict do nothing;

-- Level 5 #8: 15 + 8 = ? (Key: C-G-D, G-C-D)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000508', true, 5, '15 + 8 = ?', 'Rumus hitungnya 15 + 8 = ?. Susun 3 kartu menjadi cerita perbandingan yang dihitung dengan rumus itu!', 3, 'Sinta (15 tahun) lebih muda 8 tahun dari kakaknya, berarti kakaknya lebih tua (15 + 8).') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000508', 'A', 'Berapa umur Sinta 8 tahun lagi?', 1),
  ('11111111-1111-1111-1111-000000000508', 'B', 'Sinta 8 tahun lebih tua dari adiknya.', 2),
  ('11111111-1111-1111-1111-000000000508', 'C', 'Umur Sinta adalah 15 tahun.', 3),
  ('11111111-1111-1111-1111-000000000508', 'D', 'Berapa tahun umur kakak Sinta?', 4),
  ('11111111-1111-1111-1111-000000000508', 'E', 'Berapa jumlah umur Sinta dan kakaknya?', 5),
  ('11111111-1111-1111-1111-000000000508', 'F', 'Delapan tahun lagi Sinta merayakan ulang tahun.', 6),
  ('11111111-1111-1111-1111-000000000508', 'G', 'Sinta 8 tahun lebih muda dari kakaknya.', 7)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010508', '11111111-1111-1111-1111-000000000508', 'C-G-D', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010508', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000508' and code = 'C' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010508', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000508' and code = 'G' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010508', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000508' and code = 'D' on conflict do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000020508', '11111111-1111-1111-1111-000000000508', 'G-C-D', 2) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020508', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000508' and code = 'G' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020508', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000508' and code = 'C' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000020508', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000508' and code = 'D' on conflict do nothing;

-- Level 5 #9: 16 + 9 = ? (Key: F-C-G)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000509', true, 5, '16 + 9 = ?', 'Rumus hitungnya 16 + 9 = ?. Susun 3 kartu menjadi cerita pengurangan yang dihitung dengan rumus itu!', 3, 'Cari cerita semangka yang dijual (berkurang) dan tersisa 16, lalu tanya jumlah awalnya.') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000509', 'A', 'Berapa sisa semangka yang belum matang?', 1),
  ('11111111-1111-1111-1111-000000000509', 'B', 'Berapa semua semangka Pak Tani?', 2),
  ('11111111-1111-1111-1111-000000000509', 'C', 'Semangka Pak Tani sekarang tinggal 16 buah.', 3),
  ('11111111-1111-1111-1111-000000000509', 'D', 'Pak Tani memetik 16 semangka lalu memetik 9 lagi.', 4),
  ('11111111-1111-1111-1111-000000000509', 'E', 'Pak Tani menanam 9 pohon semangka.', 5),
  ('11111111-1111-1111-1111-000000000509', 'F', 'Pak Tani menjual 9 buah semangka.', 6),
  ('11111111-1111-1111-1111-000000000509', 'G', 'Berapa semangka Pak Tani mula-mula?', 7)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010509', '11111111-1111-1111-1111-000000000509', 'F-C-G', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010509', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000509' and code = 'F' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010509', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000509' and code = 'C' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010509', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000509' and code = 'G' on conflict do nothing;

-- Level 5 #10: 20 + 10 = ? (Key: D-B-F)
insert into public.questions (id, is_default, level_number, operation_expression, instruction, required_slots, hint) values ('11111111-1111-1111-1111-000000000510', true, 5, '20 + 10 = ?', 'Rumus hitungnya 20 + 10 = ?. Susun 3 kartu menjadi cerita pengurangan yang dihitung dengan rumus itu!', 3, 'Uang yang dipakai (10 ribu) dan sisanya (20 ribu) memberi tahu uang Andi mula-mula (20 + 10).') on conflict (id) do nothing;
insert into public.question_cards (question_id, code, content, position) values
  ('11111111-1111-1111-1111-000000000510', 'A', 'Andi punya 20 ribu rupiah lalu diberi 10 ribu rupiah.', 1),
  ('11111111-1111-1111-1111-000000000510', 'B', 'Uang Andi sekarang tinggal 20 ribu rupiah.', 2),
  ('11111111-1111-1111-1111-000000000510', 'C', 'Berapa sisa uang Andi di dompet?', 3),
  ('11111111-1111-1111-1111-000000000510', 'D', 'Andi memakai 10 ribu rupiah untuk membeli buku.', 4),
  ('11111111-1111-1111-1111-000000000510', 'E', 'Berapa uang Andi sekarang?', 5),
  ('11111111-1111-1111-1111-000000000510', 'F', 'Berapa ribu rupiah uang Andi mula-mula?', 6),
  ('11111111-1111-1111-1111-000000000510', 'G', 'Harga 1 buku tulis adalah 10 ribu rupiah.', 7)
on conflict (question_id, code) do nothing;
insert into public.question_answer_sequences (id, question_id, signature, position) values ('22222222-2222-2222-2222-000000010510', '11111111-1111-1111-1111-000000000510', 'D-B-F', 1) on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010510', 1, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000510' and code = 'D' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010510', 2, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000510' and code = 'B' on conflict do nothing;
insert into public.question_answer_sequence_cards (sequence_id, slot_position, card_id) select '22222222-2222-2222-2222-000000010510', 3, id from public.question_cards where question_id = '11111111-1111-1111-1111-000000000510' and code = 'F' on conflict do nothing;
