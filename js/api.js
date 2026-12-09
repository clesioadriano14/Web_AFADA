// Comunicação AJAX com o PHP (fetch)
const API_ANIMAIS = 'api/animais.php';

async function listarAnimais(filtros) {
    const parametros = new URLSearchParams(filtros);
    const resposta = await fetch(API_ANIMAIS + '?' + parametros);
    return resposta.json();
}

async function enviarAnimal(dados) {
    // Envia o token do Firebase para o PHP confirmar que o usuário é administrador
    const token = window.obterToken ? await window.obterToken() : null;
    if (token) {
        dados.set('token', token);
    }

    const resposta = await fetch(API_ANIMAIS, {
        method: 'POST',
        body: dados
    });
    return resposta.json();
}