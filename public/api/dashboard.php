<?php
require __DIR__.'/db.php';
$u=require_user(); $pdo=db(); $id=$u['id_umkm'];
$q=$pdo->prepare("SELECT COUNT(*)::int AS total, ROUND(AVG(total_skor),1) AS rata, MAX(tanggal) AS terakhir FROM survei WHERE id_umkm=:id");
$q->execute(['id'=>$id]); $summary=$q->fetch();
$q=$pdo->prepare("SELECT sumber_daya,kepemimpinan,lingkungan_kerja,nilai_organisasi,stabilitas,kinerja,total_skor,status_kesehatan,tanggal FROM survei WHERE id_umkm=:id ORDER BY tanggal DESC,survei_id DESC LIMIT 1");
$q->execute(['id'=>$id]); $latest=$q->fetch();
$q=$pdo->prepare("SELECT survei_id,tanggal,total_skor,status_kesehatan FROM survei WHERE id_umkm=:id ORDER BY tanggal DESC,survei_id DESC LIMIT 10");
$q->execute(['id'=>$id]); $history=$q->fetchAll();
respond(['success'=>true,'user'=>$u,'summary'=>$summary,'latest'=>$latest,'history'=>$history]);
