<?php
require __DIR__.'/db.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') respond(['success'=>false,'message'=>'Metode tidak diizinkan.'],405);
$d=json_input(); $email=strtolower(trim((string)($d['email']??''))); $pass=(string)($d['password']??'');
$q=db()->prepare('SELECT u.user_id,u.id_umkm,u.nama_pengguna,u.email,u.password_hash,m.nama_umkm FROM users u JOIN umkm m ON m.id_umkm=u.id_umkm WHERE u.email=:email');
$q->execute(['email'=>$email]); $u=$q->fetch();
if (!$u || !password_verify($pass,$u['password_hash'])) respond(['success'=>false,'message'=>'Email atau password tidak sesuai.'],401);
session_regenerate_id(true); unset($u['password_hash']); $_SESSION['user']=$u;
respond(['success'=>true,'redirect'=>'dashboard.html']);
