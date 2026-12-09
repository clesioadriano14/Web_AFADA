<?php
require_once __DIR__ . '/../config/conexao.php';
require_once __DIR__ . '/../config/autorizacao.php';

header('Content-Type: application/json');

// Consulta com pesquisa e filtros (GET)
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $sql = "SELECT * FROM animais WHERE 1=1";
    $params = [];

    if (!empty($_GET['busca'])) {
        $sql .= " AND nome LIKE ?";
        $params[] = '%' . $_GET['busca'] . '%';
    }
    if (!empty($_GET['especie'])) {
        $sql .= " AND especie = ?";
        $params[] = $_GET['especie'];
    }
    if (!empty($_GET['porte'])) {
        $sql .= " AND porte = ?";
        $params[] = $_GET['porte'];
    }
    if (!empty($_GET['status'])) {
        $sql .= " AND status = ?";
        $params[] = $_GET['status'];
    }

    $sql .= " ORDER BY id DESC";

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
    exit;
}

// Cadastro, alteração e exclusão (POST)
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    exigirAdmin($pdo);

    $acao = $_POST['acao'] ?? '';

    if ($acao === 'criar') {
        $stmt = $pdo->prepare(
            "INSERT INTO animais (nome, especie, porte, sexo, descricao, status)
             VALUES (?, ?, ?, ?, ?, ?)"
        );
        $stmt->execute([
            $_POST['nome'],
            $_POST['especie'],
            $_POST['porte'],
            $_POST['sexo'],
            $_POST['descricao'] ?? '',
            $_POST['status'] ?? 'disponivel'
        ]);
        echo json_encode(['sucesso' => true, 'id' => $pdo->lastInsertId()]);
        exit;
    }

    if ($acao === 'editar') {
        $stmt = $pdo->prepare(
            "UPDATE animais
             SET nome = ?, especie = ?, porte = ?, sexo = ?, descricao = ?, status = ?
             WHERE id = ?"
        );
        $stmt->execute([
            $_POST['nome'],
            $_POST['especie'],
            $_POST['porte'],
            $_POST['sexo'],
            $_POST['descricao'] ?? '',
            $_POST['status'],
            $_POST['id']
        ]);
        echo json_encode(['sucesso' => true]);
        exit;
    }

    if ($acao === 'excluir') {
        $stmt = $pdo->prepare("DELETE FROM animais WHERE id = ?");
        $stmt->execute([$_POST['id']]);
        echo json_encode(['sucesso' => true]);
        exit;
    }
}

http_response_code(400);
echo json_encode(['erro' => 'Requisição inválida.']);