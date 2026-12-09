const ROTULOS = {
    especie: { cachorro: 'Cachorro', gato: 'Gato', outro: 'Outro' },
    porte: { pequeno: 'Pequeno', medio: 'Médio', grande: 'Grande' },
    sexo: { macho: 'Macho', femea: 'Fêmea' },
    status: { disponivel: 'Disponível', em_tratamento: 'Em tratamento', adotado: 'Adotado' }
};

const WHATSAPP_AFADA = '5533987139813';

const formFiltros = document.getElementById('filtros');
const lista = document.getElementById('lista');
const mensagem = document.getElementById('mensagem');
const dialogo = document.getElementById('dialogo');
const formAnimal = document.getElementById('formAnimal');
const tituloForm = document.getElementById('tituloForm');

let animais = [];

function esc(texto) {
    const div = document.createElement('div');
    div.textContent = texto ?? '';
    return div.innerHTML;
}

function blocoFoto(a) {
    if (a.foto) {
        return `<img class="foto" src="uploads/${esc(a.foto)}" alt="Foto de ${esc(a.nome)}" loading="lazy">`;
    }
    return '<div class="foto sem-foto">Sem foto</div>';
}

// Botão que abre o WhatsApp da AFADA com uma mensagem pronta sobre o animal
function botaoWhatsapp(a) {
    if (a.status === 'adotado') return '';

    const artigo = a.sexo === 'femea' ? 'a' : 'o';
    const disponivel = a.status === 'disponivel';
    const mensagem = disponivel
        ? `Olá! Tenho interesse em adotar ${artigo} ${a.nome}, que vi no site da AFADA.`
        : `Olá! Vi ${artigo} ${a.nome} no site da AFADA e gostaria de saber como está e como posso ajudar.`;
    const link = `https://wa.me/${WHATSAPP_AFADA}?text=${encodeURIComponent(mensagem)}`;

    return `<a class="whatsapp" href="${link}" target="_blank" rel="noopener">${disponivel ? 'Quero adotar' : 'Saber mais'}</a>`;
}

async function carregar() {
    const filtros = Object.fromEntries(new FormData(formFiltros));
    try {
        const resultado = await listarAnimais(filtros);
        if (!Array.isArray(resultado)) {
            throw new Error(resultado.erro);
        }
        animais = resultado;
        mostrar();
    } catch (erro) {
        lista.innerHTML = '';
        mensagem.textContent = 'Não foi possível carregar os animais. Verifique a conexão com o servidor.';
    }
}

function mostrar() {
    mensagem.textContent = animais.length ? '' : 'Nenhum animal encontrado. Use "Novo animal" para cadastrar.';

    lista.innerHTML = animais.map(a => `
        <article class="cartao">
            ${blocoFoto(a)}
            <div class="cartao-topo">
                <h2>${esc(a.nome)}</h2>
                <span class="status status-${a.status}">${ROTULOS.status[a.status]}</span>
            </div>
            <dl>
                <dt>Espécie</dt><dd>${ROTULOS.especie[a.especie]}</dd>
                <dt>Porte</dt><dd>${ROTULOS.porte[a.porte]}</dd>
                <dt>Sexo</dt><dd>${ROTULOS.sexo[a.sexo]}</dd>
            </dl>
            <p>${esc(a.descricao)}</p>
            ${botaoWhatsapp(a)}
            <div class="acoes somente-admin">
                <button type="button" data-acao="editar" data-id="${a.id}">Editar</button>
                <button type="button" data-acao="excluir" data-id="${a.id}">Excluir</button>
            </div>
        </article>
    `).join('');
}

function abrirFormulario(animal) {
    formAnimal.reset();
    // O reset não limpa o campo oculto alterado por script, então o id é zerado aqui
    formAnimal.elements.id.value = '';
    if (animal) {
        tituloForm.textContent = 'Editar animal';
        for (const campo of ['id', 'nome', 'especie', 'porte', 'sexo', 'status', 'descricao']) {
            formAnimal.elements[campo].value = animal[campo] ?? '';
        }
    } else {
        tituloForm.textContent = 'Novo animal';
    }
    dialogo.showModal();
}

// Filtros: recarrega a lista a cada alteração
formFiltros.addEventListener('input', carregar);
formFiltros.addEventListener('submit', e => e.preventDefault());

document.getElementById('btnNovo').addEventListener('click', () => abrirFormulario(null));
document.getElementById('btnCancelar').addEventListener('click', () => dialogo.close());

// Botões Editar e Excluir dos cards
lista.addEventListener('click', async e => {
    const botao = e.target.closest('button[data-acao]');
    if (!botao) return;

    const id = botao.dataset.id;

    if (botao.dataset.acao === 'editar') {
        abrirFormulario(animais.find(a => a.id == id));
    }

    if (botao.dataset.acao === 'excluir') {
        if (!confirm('Excluir este animal?')) return;
        const dados = new FormData();
        dados.set('acao', 'excluir');
        dados.set('id', id);
        await enviarAnimal(dados);
        carregar();
    }
});

// Salvar (cadastro ou alteração)
formAnimal.addEventListener('submit', async e => {
    e.preventDefault();

    const foto = formAnimal.elements.foto.files[0];
    if (foto && foto.size > 2 * 1024 * 1024) {
        alert('A foto deve ter no máximo 2 MB.');
        return;
    }

    const dados = new FormData(formAnimal);
    dados.set('acao', dados.get('id') ? 'editar' : 'criar');

    const resposta = await enviarAnimal(dados);
    if (resposta.sucesso) {
        dialogo.close();
        carregar();
    } else {
        alert(resposta.erro || 'Não foi possível salvar.');
    }
});

carregar(); 