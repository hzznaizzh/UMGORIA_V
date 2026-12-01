-- Query 1: Menampilkan survei terbaru beserta nama UMKM dan sektor (JOIN).
SELECT u.id_umkm, u.nama_umkm, k.nama_sektor, s.tanggal, s.total_skor, s.status_kesehatan
FROM survei s
JOIN umkm u ON u.id_umkm = s.id_umkm
LEFT JOIN sektor k ON k.sektor_id = u.sektor_id
ORDER BY s.tanggal DESC, s.survei_id DESC;

-- Query 2: Rata-rata skor per sektor; hanya sektor dengan rata-rata minimal 19 (GROUP BY + HAVING).
SELECT k.nama_sektor, COUNT(*) AS jumlah_survei,
       ROUND(AVG(s.total_skor), 2) AS rata_rata_skor
FROM survei s
JOIN umkm u ON u.id_umkm = s.id_umkm
JOIN sektor k ON k.sektor_id = u.sektor_id
GROUP BY k.nama_sektor
HAVING AVG(s.total_skor) >= 19
ORDER BY rata_rata_skor DESC;

-- Query 3: Sebaran kategori kesehatan.
SELECT status_kesehatan, COUNT(*) AS jumlah
FROM survei
GROUP BY status_kesehatan
ORDER BY jumlah DESC;

-- Query 4: UMKM yang belum pernah melakukan asesmen (LEFT JOIN).
SELECT u.id_umkm, u.nama_umkm
FROM umkm u
LEFT JOIN survei s ON s.id_umkm = u.id_umkm
WHERE s.survei_id IS NULL;

-- Query 5: Klasifikasi skor dengan CASE (ambang sesuai modul).
SELECT survei_id, id_umkm, total_skor,
       CASE
         WHEN total_skor >= 25 THEN 'SANGAT_SEHAT'
         WHEN total_skor >= 19 THEN 'SEHAT'
         WHEN total_skor >= 13 THEN 'CUKUP_SEHAT'
         ELSE 'KURANG_SEHAT'
       END AS status_hitung
FROM survei
ORDER BY total_skor DESC;
