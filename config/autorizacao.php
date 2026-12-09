<?php
// Valida o login do Firebase no servidor e confere se o e-mail é de administrador.
// A chave abaixo é a apiKey pública do app web do Firebase (a mesma do js/firebase.js).

const FIREBASE_API_KEY = 'AIzaSyAhOGAPjwzKegCj4hH2VyKlkY4Gt11k8Pw';

// Devolve o e-mail verificado do token, ou null se o token for inválido.
function emailDoToken($token)
{
    if (!$token) {
        return null;
    }

    $ch = curl_init('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' . FIREBASE_API_KEY);
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
        CURLOPT_POSTFIELDS => json_encode(['idToken' => $token]),
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 15
    ]);
    $resposta = curl_exec($ch);
    curl_close($ch);

    $dados = json_decode($resposta, true);
    $usuario = $dados['users'][0] ?? null;

    if (!$usuario || empty($usuario['emailVerified'])) {
        return null;
    }
    return strtolower($usuario['email']);
}

function ehAdmin($pdo, $token)
{
    $email = emailDoToken($token);
    if (!$email) {
        return false;
    }
    $stmt = $pdo->prepare("SELECT 1 FROM administradores WHERE email = ?");
    $stmt->execute([$email]);
    return (bool) $stmt->fetchColumn();
}

// Interrompe a requisição com 403 se quem chamou não for administrador.
function exigirAdmin($pdo)
{
    if (!ehAdmin($pdo, $_POST['token'] ?? '')) {
        http_response_code(403);
        echo json_encode(['erro' => 'Acesso restrito a administradores.']);
        exit;
    }
}