-- 034_langkah_tujuan_inklusif.sql
-- Task 050 (Inclusive Pathway Experience): memperluas butir_pribadi agar mendukung
-- langkah kerja, pendidikan umum (tanpa wajib prodi_id), wirausaha, dan eksplorasi,
-- kaitan ke jalur_minat & tujuan, kode templat, catatan, status tunda, serta prioritas tujuan.
-- Kompatibel penuh dengan seluruh data mapel_tka, riset_kampus, dan tujuan existing.
-- Langkah turun ada di src/db/migrasi-turun/034_langkah_tujuan_inklusif.sql.

ALTER TABLE tujuan
  ADD COLUMN prioritas TINYINT(1) NOT NULL DEFAULT 0 AFTER target_pada;

ALTER TABLE butir_pribadi
  MODIFY COLUMN jenis ENUM('mapel_tka', 'riset_kampus', 'langkah_jalur', 'langkah_kustom') NOT NULL,
  MODIFY COLUMN prodi_id VARCHAR(64) NULL,
  ADD COLUMN jalur_minat_id VARCHAR(64) NULL AFTER prodi_id,
  ADD COLUMN tujuan_id CHAR(36) NULL AFTER jalur_minat_id,
  ADD COLUMN kode_templat VARCHAR(64) NULL AFTER judul,
  ADD COLUMN catatan VARCHAR(500) NULL AFTER kode_templat,
  ADD COLUMN ditunda_pada DATETIME NULL AFTER selesai_pada,
  ADD UNIQUE KEY uq_butir_pribadi_pengguna_templat (pengguna_id, kode_templat),
  ADD KEY idx_butir_pribadi_jalur_minat (jalur_minat_id),
  ADD KEY idx_butir_pribadi_tujuan (tujuan_id),
  ADD CONSTRAINT fk_butir_pribadi_jalur_minat
    FOREIGN KEY (jalur_minat_id) REFERENCES jalur_minat (id) ON DELETE SET NULL,
  ADD CONSTRAINT fk_butir_pribadi_tujuan
    FOREIGN KEY (tujuan_id) REFERENCES tujuan (id) ON DELETE SET NULL;

UPDATE butir_pribadi bp
  JOIN jalur_minat jm ON jm.id = 'melanjutkan'
   SET bp.jalur_minat_id = jm.id
 WHERE bp.jenis IN ('mapel_tka', 'riset_kampus')
   AND bp.jalur_minat_id IS NULL;
