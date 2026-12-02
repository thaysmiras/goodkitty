const firebaseConfig = {
    apiKey: "AIzaSyCy1O2amEjF52UkHpgQfUn1yQdSraOC6E0",
    authDomain: "://firebaseapp.com",
    projectId: "tharcy-73433",
    storageBucket: "tharcy-73433.firebasestorage.app",
    messagingSenderId: "545847693648",
    appId: "1:545847693648:web:4051d20eb775520a7e9c55",
    measurementId: "G-Q3MT7R99B5"
};

const aliases = {
    thay: 'thay@goodkittypoints.app',
    marcy: 'marcy@goodkittypoints.app'
};

let auth = null;
let db = null;

function loadScript(src) {
    return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = resolve;
    s.onerror = () => reject(new Error('Falha ao baixar: ' + src));
    document.head.appendChild(s);
    });
}

async function initFirebase() {
    try {
    await loadScript('https://gstatic.com');
    await loadScript('https://gstatic.com');
    await loadScript('https://gstatic.com');

    firebase.initializeApp(firebaseConfig);
    auth = firebase.auth();
    db = firebase.firestore();

    iniciarApp(); // Só inicia o app.js depois que tudo estiver pronto!
    } catch (err) {
    console.error(err);
    document.getElementById('loginError').textContent =
        'Erro ao conectar com o Firebase. Verifique sua internet ou desative bloqueadores de anúncio.';
    }
}

initFirebase();
