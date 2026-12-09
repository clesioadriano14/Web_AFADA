// Comunicação AJAX com o PHP (fetch)
const API_ANIMAIS = 'api/animais.php';

async function listarAnimais(filtros) {
    const parametros = new URLSearchParams(filtros);
    const resposta = await fetch(API_ANIMAIS + '?' + parametros);
    return resposta.json();
}

async function enviarAnimal(dados) {
    const resposta = await fetch(API_ANIMAIS, {
        method: 'POST',
        body: dados
    });
    return resposta.json();
}