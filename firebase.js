const firebaseConfig = {
    apiKey: "AIzaSyCy1O2amEjF52UkHpgQfUn1yQdSraOC6E0",
    authDomain: "://firebaseapp.com",
    projectId: "tharcy-73433",
    storageBucket: "tharcy-73433.firebasestorage.app",
    messagingSenderId: "545847693648",
    appId: "1:545847693648:web:4051d20eb775520a7e9c55",
    measurementId: "G-Q3MT7R99B5"
};

firebase.initializeApp(firebaseConfig);

const auth = firebase.auth();
const db = firebase.firestore();

const aliases = {
    thay: 'thay@goodkittypoints.app',
    marcy: 'marcy@goodkittypoints.app'
};
