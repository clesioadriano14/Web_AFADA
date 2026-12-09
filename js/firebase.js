// Firebase no lado cliente (sem PHP como intermediário)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
    getAuth,
    GoogleAuthProvider,
    signInWithPopup,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
    getFirestore,
    collection,
    addDoc,
    deleteDoc,
    doc,
    query,
    orderBy,
    onSnapshot,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyAhOGAPjwzKegCj4hH2VyKlkY4Gt11k8Pw",
    authDomain: "afada-db827.firebaseapp.com",
    projectId: "afada-db827",
    storageBucket: "afada-db827.firebasestorage.app",
    messagingSenderId: "960949196456",
    appId: "1:960949196456:web:ba8938d72cc86721c0549d"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const provedor = new GoogleAuthProvider();

const btnEntrar = document.getElementById('btnEntrar');
const nomeUsuario = document.getElementById('nomeUsuario');
const formAviso = document.getElementById('formAviso');
const listaAvisos = document.getElementById('listaAvisos');

// O api.js usa esta função para enviar o token do usuário ao PHP
window.obterToken = () => auth.currentUser ? auth.currentUser.getIdToken() : Promise.resolve(null);

// Pergunta ao PHP se o usuário logado é administrador
async function verificarAdmin(usuario) {
    if (!usuario) return false;
    try {
        const dados = new FormData();
        dados.set('token', await usuario.getIdToken());
        const resposta = await fetch('api/admin.php', { method: 'POST', body: dados });
        const resultado = await resposta.json();
        return resultado.admin === true;
    } catch (erro) {
        return false;
    }
}

btnEntrar.addEventListener('click', () => {
    if (auth.currentUser) {
        signOut(auth);
    } else {
        signInWithPopup(auth, provedor).catch(erro => {
            alert('Não foi possível entrar: ' + erro.message);
        });
    }
});

// Atualiza a interface quando o usuário entra ou sai
onAuthStateChanged(auth, async usuario => {
    btnEntrar.textContent = usuario ? 'Sair' : 'Entrar com Google';
    nomeUsuario.textContent = usuario ? usuario.displayName : '';

    const admin = await verificarAdmin(usuario);
    document.body.classList.toggle('admin', admin);
    if (usuario && admin) {
        nomeUsuario.textContent = usuario.displayName + ' (administrador)';
    }
});

// Mural de avisos (Firestore): leitura pública em tempo real
const consultaAvisos = query(collection(db, 'avisos'), orderBy('criadoEm', 'desc'));

onSnapshot(consultaAvisos, resultado => {
    listaAvisos.innerHTML = '';

    if (resultado.empty) {
        listaAvisos.textContent = 'Nenhum aviso publicado.';
        return;
    }

    resultado.forEach(documento => {
        const aviso = documento.data();

        const cartao = document.createElement('article');
        cartao.className = 'aviso';

        const titulo = document.createElement('h3');
        titulo.textContent = aviso.titulo;

        const texto = document.createElement('p');
        texto.textContent = aviso.texto;

        const rodape = document.createElement('small');
        const data = aviso.criadoEm ? aviso.criadoEm.toDate().toLocaleDateString('pt-BR') : '';
        rodape.textContent = 'Publicado por ' + aviso.autor + (data ? ' em ' + data : '');

        const btnExcluir = document.createElement('button');
        btnExcluir.type = 'button';
        btnExcluir.className = 'somente-admin';
        btnExcluir.textContent = 'Excluir';
        btnExcluir.addEventListener('click', () => {
            if (confirm('Excluir este aviso?')) {
                deleteDoc(doc(db, 'avisos', documento.id));
            }
        });

        cartao.append(titulo, texto, rodape, btnExcluir);
        listaAvisos.append(cartao);
    });
}, () => {
    listaAvisos.textContent = 'Não foi possível carregar o mural.';
});

// Publicar aviso (somente administradores, garantido pelas regras do Firestore)
formAviso.addEventListener('submit', async e => {
    e.preventDefault();
    try {
        await addDoc(collection(db, 'avisos'), {
            titulo: formAviso.elements.titulo.value,
            texto: formAviso.elements.texto.value,
            autor: auth.currentUser.displayName,
            criadoEm: serverTimestamp()
        });
        formAviso.reset();
    } catch (erro) {
        alert('Não foi possível publicar o aviso: ' + erro.message);
    }
});