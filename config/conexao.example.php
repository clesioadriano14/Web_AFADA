<?php
// Modelo de conexão com o MySQL via PDO.
// Copie este arquivo para conexao.php e preencha com os dados do seu banco
// (XAMPP local ou painel da hospedagem). O conexao.php não vai para o GitHub.

$host = 'localhost';
$banco = 'afada';
$usuario = 'USUARIO_DO_BANCO';
$senha = 'SENHA_DO_BANCO';

try {
    $pdo = new PDO(
        "mysql:host=$host;dbname=$banco;charset=utf8mb4",
        $usuario,
        $senha,
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
    );
} catch (PDOException $e) {
    http_response_code(500);
    header('Content-Type: application/json');
    echo json_encode(['erro' => 'Falha na conexão com o banco de dados.']);
    exit;
}