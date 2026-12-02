-- Langkah turun 034_langkah_tujuan_inklusif.sql

DELETE FROM butir_pribadi
 WHERE jenis IN ('langkah_jalur', 'langkah_kustom')
    OR prodi_id IS NULL;

ALTER TABLE butir_pribadi
  DROP FOREIGN KEY fk_butir_pribadi_prodi,
  DROP FOREIGN KEY fk_butir_pribadi_jalur_minat,
  DROP FOREIGN KEY fk_butir_pribadi_tujuan,
  DROP INDEX uq_butir_pribadi_pengguna_templat,
  DROP INDEX idx_butir_pribadi_jalur_minat,
  DROP INDEX idx_butir_pribadi_tujuan,
  DROP COLUMN ditunda_pada,
  DROP COLUMN catatan,
  DROP COLUMN kode_templat,
  DROP COLUMN tujuan_id,
  DROP COLUMN jalur_minat_id,
  MODIFY COLUMN prodi_id VARCHAR(64) NOT NULL,
  MODIFY COLUMN jenis ENUM('mapel_tka', 'riset_kampus') NOT NULL;

ALTER TABLE butir_pribadi
  ADD CONSTRAINT fk_butir_pribadi_prodi
    FOREIGN KEY (prodi_id) REFERENCES prodi (id) ON DELETE CASCADE;

ALTER TABLE tujuan
  DROP COLUMN prioritas;
