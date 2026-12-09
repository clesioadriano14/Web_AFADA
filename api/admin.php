<?php
require_once __DIR__ . '/../config/conexao.php';
require_once __DIR__ . '/../config/autorizacao.php';

header('Content-Type: application/json');

// Informa à interface se o usuário logado é administrador
echo json_encode(['admin' => ehAdmin($pdo, $_POST['token'] ?? '')]);