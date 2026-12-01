<?php
// Fallback endpoint for local preview. In the Docker project, assessment submission
// is sent to the n8n production Webhook (/webhook/predict) as required by the module.
require __DIR__.'/db.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') respond(['success'=>false,'message'=>'Metode tidak diizinkan.'],405);
$u=require_user(); $d=json_input();
$keys=['sumber_daya','kepemimpinan','lingkungan_kerja','nilai_organisasi','stabilitas','kinerja'];
$vals=[];
foreach($keys as $k){$v=filter_var($d[$k]??null,FILTER_VALIDATE_INT); if($v===false || $v<1 || $v>5) respond(['success'=>false,'message'=>'Semua faktor harus bernilai 1 sampai 5.'],400); $vals[]=$v;}
$total=array_sum($vals); $status=$total>=25?'SANGAT_SEHAT':($total>=19?'SEHAT':($total>=13?'CUKUP_SEHAT':'KURANG_SEHAT'));
$pdo=db(); $pdo->beginTransaction();
try {
  $q=$pdo->prepare("INSERT INTO survei(id_umkm,sumber_daya,kepemimpinan,lingkungan_kerja,nilai_organisasi,stabilitas,kinerja,total_skor,status_kesehatan,sumber) VALUES(:id,:a,:b,:c,:d,:e,:f,:t,:s,'web-fallback') RETURNING survei_id,tanggal");
  $q->execute(['id'=>$u['id_umkm'],'a'=>$vals[0],'b'=>$vals[1],'c'=>$vals[2],'d'=>$vals[3],'e'=>$vals[4],'f'=>$vals[5],'t'=>$total,'s'=>$status]);
  $row=$q->fetch(); $pdo->commit();
  respond(['success'=>true,'data'=>['survei_id'=>$row['survei_id'],'tanggal'=>$row['tanggal'],'id_umkm'=>$u['id_umkm'],'total_skor'=>$total,'status'=>$status,'factors'=>array_combine($keys,$vals)]]);
} catch(Throwable $e){$pdo->rollBack(); respond(['success'=>false,'message'=>'Gagal menyimpan hasil asesmen.'],500);}
