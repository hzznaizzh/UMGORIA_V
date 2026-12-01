<?php
require __DIR__.'/db.php';
$_SESSION=[]; session_destroy(); respond(['success'=>true]);
