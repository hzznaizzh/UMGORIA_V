CREATE TABLE IF NOT EXISTS sektor (
  sektor_id SERIAL PRIMARY KEY,
  nama_sektor VARCHAR(80) NOT NULL UNIQUE
);

INSERT INTO sektor (nama_sektor) VALUES
('Kuliner'), ('Fashion'), ('Kriya')
ON CONFLICT (nama_sektor) DO NOTHING;

CREATE TABLE IF NOT EXISTS umkm (
  id_umkm VARCHAR(20) PRIMARY KEY,
  nama_umkm VARCHAR(150) NOT NULL,
  sektor_id INTEGER REFERENCES sektor(sektor_id),
  kota VARCHAR(100),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS users (
  user_id BIGSERIAL PRIMARY KEY,
  id_umkm VARCHAR(20) NOT NULL UNIQUE REFERENCES umkm(id_umkm) ON DELETE CASCADE,
  nama_pengguna VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS survei (
  survei_id BIGSERIAL PRIMARY KEY,
  id_umkm VARCHAR(20) NOT NULL REFERENCES umkm(id_umkm) ON DELETE CASCADE,
  tanggal DATE NOT NULL DEFAULT CURRENT_DATE,
  sumber_daya SMALLINT NOT NULL CHECK (sumber_daya BETWEEN 1 AND 5),
  kepemimpinan SMALLINT NOT NULL CHECK (kepemimpinan BETWEEN 1 AND 5),
  lingkungan_kerja SMALLINT NOT NULL CHECK (lingkungan_kerja BETWEEN 1 AND 5),
  nilai_organisasi SMALLINT NOT NULL CHECK (nilai_organisasi BETWEEN 1 AND 5),
  stabilitas SMALLINT NOT NULL CHECK (stabilitas BETWEEN 1 AND 5),
  kinerja SMALLINT NOT NULL CHECK (kinerja BETWEEN 1 AND 5),
  total_skor SMALLINT NOT NULL CHECK (total_skor BETWEEN 6 AND 30),
  status_kesehatan VARCHAR(20) NOT NULL CHECK (status_kesehatan IN ('SANGAT_SEHAT','SEHAT','CUKUP_SEHAT','KURANG_SEHAT')),
  sumber VARCHAR(30) NOT NULL DEFAULT 'webhook',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS prediksi_log (
  log_id BIGSERIAL PRIMARY KEY,
  id_umkm VARCHAR(20) NOT NULL REFERENCES umkm(id_umkm) ON DELETE CASCADE,
  total_skor SMALLINT NOT NULL,
  status VARCHAR(20) NOT NULL,
  sumber VARCHAR(30) NOT NULL DEFAULT 'webhook',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_survei_umkm_tanggal ON survei(id_umkm, tanggal DESC);
CREATE INDEX IF NOT EXISTS idx_survei_status ON survei(status_kesehatan);

-- Dataset mini 10 baris dari contoh pembelajaran pada modul.
-- Dataset ini hanya untuk demonstrasi skema/query; bukan 428 responden asli.
INSERT INTO umkm (id_umkm, nama_umkm, sektor_id, kota) VALUES
('UMKM001','Warung Bu Sari',(SELECT sektor_id FROM sektor WHERE nama_sektor='Kuliner'),'Jakarta'),
('UMKM002','Batik Nusa',(SELECT sektor_id FROM sektor WHERE nama_sektor='Fashion'),'Bandung'),
('UMKM003','Kopi Senja',(SELECT sektor_id FROM sektor WHERE nama_sektor='Kuliner'),'Bandung'),
('UMKM004','Anyam Karya',(SELECT sektor_id FROM sektor WHERE nama_sektor='Kriya'),'Yogyakarta'),
('UMKM005','Tenun Lestari',(SELECT sektor_id FROM sektor WHERE nama_sektor='Fashion'),'Surakarta'),
('UMKM006','Dapur Rasa',(SELECT sektor_id FROM sektor WHERE nama_sektor='Kuliner'),'Jakarta'),
('UMKM007','Keramik Pertiwi',(SELECT sektor_id FROM sektor WHERE nama_sektor='Kriya'),'Yogyakarta')
ON CONFLICT (id_umkm) DO NOTHING;

INSERT INTO survei
(id_umkm,tanggal,sumber_daya,kepemimpinan,lingkungan_kerja,nilai_organisasi,stabilitas,kinerja,total_skor,status_kesehatan,sumber)
VALUES
('UMKM001','2026-03-02',5,5,5,5,4,4,28,'SANGAT_SEHAT','seed'),
('UMKM002','2026-03-02',4,4,4,4,3,3,22,'SEHAT','seed'),
('UMKM003','2026-03-03',3,3,2,3,2,2,15,'CUKUP_SEHAT','seed'),
('UMKM004','2026-03-03',2,2,2,3,1,2,12,'KURANG_SEHAT','seed'),
('UMKM005','2026-03-04',5,4,4,5,4,4,26,'SANGAT_SEHAT','seed'),
('UMKM006','2026-03-04',3,3,3,3,3,3,18,'CUKUP_SEHAT','seed'),
('UMKM003','2026-03-10',4,3,3,3,2,2,17,'CUKUP_SEHAT','seed'),
('UMKM004','2026-03-11',3,2,2,3,2,3,15,'CUKUP_SEHAT','seed'),
('UMKM006','2026-03-12',2,2,2,2,2,3,13,'CUKUP_SEHAT','seed'),
('UMKM001','2026-03-15',5,5,5,5,5,4,29,'SANGAT_SEHAT','seed')
ON CONFLICT DO NOTHING;
