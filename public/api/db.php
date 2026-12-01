<?php
declare(strict_types=1);
session_start();

function db(): PDO {
  static $pdo = null;
  if ($pdo instanceof PDO) return $pdo;

  $host = getenv('DB_HOST') ?: 'localhost';
  $name = getenv('DB_NAME') ?: 'umgoria';
  $user = getenv('DB_USER') ?: 'umgoria_admin';
  $pass = getenv('DB_PASSWORD') ?: '';
  $port = getenv('DB_PORT') ?: '5432';

  $pdo = new PDO(
    "pgsql:host={$host};port={$port};dbname={$name}",
    $user,
    $pass,
    [
      PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
      PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]
  );

  return $pdo;
}

function json_input(): array {
  $data = json_decode(file_get_contents('php://input'), true);
  return is_array($data) ? $data : [];
}

function respond(array $data, int $status=200): never {
  http_response_code($status);
  header('Content-Type: application/json; charset=utf-8');
  header('Cache-Control: no-store');
  echo json_encode($data, JSON_UNESCAPED_UNICODE);
  exit;
}

function current_user(): ?array {
  return $_SESSION['user'] ?? null;
}

function require_user(): array {
  $u = current_user();
  if (!$u) respond(['success'=>false,'message'=>'Silakan masuk terlebih dahulu.'],401);
  return $u;
}
