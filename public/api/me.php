<?php
require __DIR__.'/db.php';
$u=current_user();
if (!$u) respond(['success'=>false,'user'=>null],401);
respond(['success'=>true,'user'=>$u]);
