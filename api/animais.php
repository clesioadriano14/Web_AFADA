<?php
require_once __DIR__ . '/../config/conexao.php';
require_once __DIR__ . '/../config/autorizacao.php';

header('Content-Type: application/json');

const PASTA_FOTOS = __DIR__ . '/../uploads/';
const TAMANHO_MAXIMO_FOTO = 2 * 1024 * 1024;

function responderErro($mensagem)
{
    http_response_code(400);
    echo json_encode(['erro' => $mensagem]);
    exit;
}

// Salva a foto enviada e devolve o nome do arquivo (ou null se nenhuma foi enviada)
function salvarFoto()
{
    if (!isset($_FILES['foto']) || $_FILES['foto']['error'] === UPLOAD_ERR_NO_FILE) {
        return null;
    }

    $arquivo = $_FILES['foto'];

    if ($arquivo['error'] !== UPLOAD_ERR_OK) {
        responderErro('Não foi possível enviar a foto.');
    }
    if ($arquivo['size'] > TAMANHO_MAXIMO_FOTO) {
        responderErro('A foto deve ter no máximo 2 MB.');
    }

    $info = getimagesize($arquivo['tmp_name']);
    $extensoes = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
    if (!$info || !isset($extensoes[$info['mime']])) {
        responderErro('A foto deve ser JPG, PNG ou WebP.');
    }

    $nome = bin2hex(random_bytes(8)) . '.' . $extensoes[$info['mime']];
    move_uploaded_file($arquivo['tmp_name'], PASTA_FOTOS . $nome);
    return $nome;
}

function apagarFoto($nome)
{
    $caminho = PASTA_FOTOS . basename($nome);
    if ($nome && is_file($caminho)) {
        unlink($caminho);
    }
}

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

    $sql .= " ORDER BY FIELD(status, 'disponivel', 'em_tratamento', 'adotado'), id DESC";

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
        $foto = salvarFoto();

        $stmt = $pdo->prepare(
            "INSERT INTO animais (nome, especie, porte, sexo, descricao, foto, status)
             VALUES (?, ?, ?, ?, ?, ?, ?)"
        );
        $stmt->execute([
            $_POST['nome'],
            $_POST['especie'],
            $_POST['porte'],
            $_POST['sexo'],
            $_POST['descricao'] ?? '',
            $foto,
            $_POST['status'] ?? 'disponivel'
        ]);
        echo json_encode(['sucesso' => true, 'id' => $pdo->lastInsertId()]);
        exit;
    }

    if ($acao === 'editar') {
        $stmt = $pdo->prepare("SELECT foto FROM animais WHERE id = ?");
        $stmt->execute([$_POST['id']]);
        $fotoAntiga = $stmt->fetchColumn();

        $fotoNova = salvarFoto();
        $foto = $fotoNova ?? $fotoAntiga;

        $stmt = $pdo->prepare(
            "UPDATE animais
             SET nome = ?, especie = ?, porte = ?, sexo = ?, descricao = ?, foto = ?, status = ?
             WHERE id = ?"
        );
        $stmt->execute([
            $_POST['nome'],
            $_POST['especie'],
            $_POST['porte'],
            $_POST['sexo'],
            $_POST['descricao'] ?? '',
            $foto,
            $_POST['status'],
            $_POST['id']
        ]);

        if ($fotoNova && $fotoAntiga) {
            apagarFoto($fotoAntiga);
        }
        echo json_encode(['sucesso' => true]);
        exit;
    }

    if ($acao === 'excluir') {
        $stmt = $pdo->prepare("SELECT foto FROM animais WHERE id = ?");
        $stmt->execute([$_POST['id']]);
        $foto = $stmt->fetchColumn();

        $stmt = $pdo->prepare("DELETE FROM animais WHERE id = ?");
        $stmt->execute([$_POST['id']]);

        apagarFoto($foto);
        echo json_encode(['sucesso' => true]);
        exit;
    }
}

http_response_code(400);
echo json_encode(['erro' => 'Requisição inválida.']);