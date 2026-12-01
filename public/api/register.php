<?php
require __DIR__.'/db.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') respond(['success'=>false,'message'=>'Metode tidak diizinkan.'],405);
$d=json_input();
$nama=trim((string)($d['nama_pengguna']??''));
$email=strtolower(trim((string)($d['email']??'')));
$pass=(string)($d['password']??'');
$id=strtoupper(trim((string)($d['id_umkm']??'')));
$usaha=trim((string)($d['nama_umkm']??''));
$sektor=trim((string)($d['sektor']??''));
$kota=trim((string)($d['kota']??''));
if ($nama==='' || !filter_var($email,FILTER_VALIDATE_EMAIL) || strlen($pass)<8 || !preg_match('/^UMKM[0-9]{3,}$/',$id) || $usaha==='' || $sektor==='' || $kota==='') respond(['success'=>false,'message'=>'Periksa kembali data. Password minimal 8 karakter dan ID harus berformat UMKM001.'],422);
try {
  $pdo=db(); $pdo->beginTransaction();
  $s=$pdo->prepare('SELECT sektor_id FROM sektor WHERE nama_sektor=:s'); $s->execute(['s'=>$sektor]); $sector=$s->fetchColumn();
  if (!$sector) { $s=$pdo->prepare('INSERT INTO sektor(nama_sektor) VALUES(:s) RETURNING sektor_id'); $s->execute(['s'=>$sektor]); $sector=$s->fetchColumn(); }
  $q=$pdo->prepare('INSERT INTO umkm(id_umkm,nama_umkm,sektor_id,kota) VALUES(:id,:nama,:sektor,:kota)');
  $q->execute(['id'=>$id,'nama'=>$usaha,'sektor'=>$sector,'kota'=>$kota]);
  $q=$pdo->prepare('INSERT INTO users(id_umkm,nama_pengguna,email,password_hash) VALUES(:id,:nama,:email,:hash) RETURNING user_id');
  $q->execute(['id'=>$id,'nama'=>$nama,'email'=>$email,'hash'=>password_hash($pass,PASSWORD_DEFAULT)]);
  $pdo->commit();
  session_regenerate_id(true);
  $_SESSION['user']=['user_id'=>(int)$q->fetchColumn(),'id_umkm'=>$id,'nama_pengguna'=>$nama,'nama_umkm'=>$usaha,'email'=>$email];
  respond(['success'=>true,'message'=>'Akun berhasil dibuat.','redirect'=>'dashboard.html']);
} catch (Throwable $e) {
  if (isset($pdo) && $pdo->inTransaction()) {
    $pdo->rollBack();
  }

  // Catat error asli di Railway Deploy Logs
  error_log('UMGORIA REGISTER ERROR: ' . $e->getMessage());

  $msg = 'Pendaftaran gagal. Silakan coba kembali.';

  if ($e instanceof PDOException && $e->getCode() === '23505') {
    $msg = 'Email atau ID UMKM sudah terdaftar.';
  }

  respond([
    'success' => false,
    'message' => $msg
  ], 500);
}
