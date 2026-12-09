// Firebase no lado cliente (sem PHP como intermediário)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
    getAuth,
    GoogleAuthProvider,
    signInWithPopup,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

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
const provedor = new GoogleAuthProvider();

const btnEntrar = document.getElementById('btnEntrar');
const nomeUsuario = document.getElementById('nomeUsuario');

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
onAuthStateChanged(auth, usuario => {
    document.body.classList.toggle('logado', !!usuario);
    nomeUsuario.textContent = usuario ? usuario.displayName : '';
    btnEntrar.textContent = usuario ? 'Sair' : 'Entrar com Google';
});