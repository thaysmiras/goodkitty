const loginPanel = document.getElementById('loginPanel');
const appPanel = document.getElementById('appPanel');
const loginError = document.getElementById('loginError');
const appError = document.getElementById('appError');

const thayScore = document.getElementById('thayScore');
const marcyScore = document.getElementById('marcyScore');

let currentUser = null;
let currentName = '';
let targetName = '';
let unsubscribeScores = [];
let pendingAmount = null;
let unsubscribeHistory = null;

function formatPoints(value) {
    return Number(value || 0).toLocaleString('pt-BR');
}

function friendlyError(error) {
    if (
    error.code === 'auth/invalid-credential' ||
    error.code === 'auth/wrong-password' ||
    error.code === 'auth/user-not-found'
    ) {
    return 'Nome ou senha incorretos.';
    }

    if (error.code === 'permission-denied') {
    return 'Acesso negado. Confira as regras do Firestore.';
    }

    if (error.code === 'auth/too-many-requests') {
    return 'Muitas tentativas. Tente novamente mais tarde.';
    }

    return error.message || 'Não foi possível concluir a operação.';
}

function showLogin() {
    stopListeners();
    loginPanel.classList.remove('hidden');
    appPanel.classList.add('hidden');
    document.getElementById('historyPanel').classList.add('hidden');
    currentUser = null;
    currentName = '';
    targetName = '';
}

function showApp() {
    loginPanel.classList.add('hidden');
    appPanel.classList.remove('hidden');
    document.getElementById('historyPanel').classList.remove('hidden');

    const displayNameEl = document.getElementById('displayName');
    const actionTitleEl = document.getElementById('actionTitle');
    const removeTitleEl = document.getElementById('removeTitle');

    if (displayNameEl) {
    displayNameEl.textContent =
        currentName.charAt(0).toUpperCase() + currentName.slice(1);
    }
    if (actionTitleEl) {
    actionTitleEl.textContent =
        '💜 DAR PONTOS PRO SEU GATINHO';
    }
    if (removeTitleEl) {
    removeTitleEl.textContent =
        '💔 REMOVER PONTOS DO SEU AMOR :(';
    }
}

function stopListeners() {
    unsubscribeScores.forEach(unsubscribe => unsubscribe());
    unsubscribeScores = [];
    if (unsubscribeHistory) {
    unsubscribeHistory();
    unsubscribeHistory = null;
    }
}

function listenScores() {
    stopListeners();

    function listenTo(name, element, statusElement) {
    const ref = db.collection('scores').doc(name);

    const unsubscribe = ref.onSnapshot(
        snapshot => {
        const points = snapshot.exists ? Number(snapshot.data().points || 0) : 0;
        element.textContent = formatPoints(points);

        if (statusElement) {
            statusElement.textContent = points > 10 ? 'bom gatinho' : 'gatinho mal';
        }
        },
        error => {
        appError.textContent = friendlyError(error);
        }
    );

    unsubscribeScores.push(unsubscribe);
    }

    listenTo('thay', thayScore, document.getElementById('thayStatus'));
    listenTo('marcy', marcyScore, document.getElementById('marcyStatus'));

    unsubscribeHistory = db.collection('history')
    .orderBy('createdAt', 'desc')
    .limit(30)
    .onSnapshot(snapshot => {
        const list = document.getElementById('historyList');
        if (!list) return;

        if (snapshot.empty) {
        list.innerHTML = '<div style="color:#777; font-size:12px;">Nenhum registro ainda.</div>';
        return;
        }

        list.innerHTML = '';
        snapshot.forEach(doc => {
        const data = doc.data();
        const isGain = data.amount > 0;
        const abs = Math.abs(data.amount);
        const sinal = isGain ? `+${data.amount}` : `${data.amount}`;
        const palavra = abs === 1 ? 'ponto' : 'pontos';
        const acao = isGain ? 'ganhou' : 'perdeu';

        const item = document.createElement('div');
        item.className = 'history-item';

        const bold = document.createElement('strong');
        bold.className = isGain ? 'gain' : 'loss';
        bold.textContent = `${data.target} ${acao} ${sinal} ${palavra}`;

        item.appendChild(bold);
        item.appendChild(document.createTextNode(` = ${data.reason}`));
        list.appendChild(item);
        });
    }, error => {
        console.error('Erro no histórico:', error);
    });
}

function iniciarApp() {
    auth.onAuthStateChanged(user => {
    if (!user) {
        showLogin();
        return;
    }

    const email = (user.email || '').toLowerCase();

    if (email === aliases.thay) {
        currentName = 'thay';
        targetName = 'marcy';
    } else if (email === aliases.marcy) {
        currentName = 'marcy';
        targetName = 'thay';
    } else {
        auth.signOut();
        return;
    }

    currentUser = user;
    appError.textContent = '';
    showApp();
    listenScores();
    });
}


document.getElementById('loginForm').addEventListener('submit', async event => {
    event.preventDefault();
    loginError.textContent = '';

    const name = document.getElementById('username').value.trim().toLowerCase();
    const password = document.getElementById('password').value;

    if (!aliases[name]) {
    loginError.textContent = 'Orra mor errou seu nome.';
    return;
    }

    const button = document.getElementById('loginButton');
    button.disabled = true;

    try {
    await auth.signInWithEmailAndPassword(aliases[name], password);
    } catch (error) {
    loginError.textContent = friendlyError(error);
    } finally {
    button.disabled = false;
    }
});

document.getElementById('logoutButton').addEventListener('click', async () => {
    await auth.signOut();
});

function spawnHearts(amount) {
    const isPositive = amount > 0;
    const abs = Math.abs(amount);

    const emojis = isPositive
    ? ['💜', '💙', '🐈', '🐈‍⬛', '💕']
    : ['💔', '🐈‍⬛'];

    let count = 8;
    let maxDelay = 0.3;
    let extraSize = 0;

    if (abs >= 1000) {
    count = 85;
    maxDelay = 1.2;
    extraSize = 10;
    } else if (abs >= 100) {
    count = 40;
    maxDelay = 0.7;
    extraSize = 5;
    } else if (abs >= 50) {
    count = 24;
    maxDelay = 0.5;
    } else if (abs >= 10) {
    count = 14;
    maxDelay = 0.4;
    }

    for (let i = 0; i < count; i++) {
    const el = document.createElement('span');
    el.className = 'heart-particle';
    el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    el.style.left = Math.random() * 95 + 'vw';
    el.style.fontSize = (18 + extraSize + Math.random() * 14) + 'px';
    el.style.animationDelay = (Math.random() * maxDelay) + 's';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3500);
    }
}

function openReasonModal(amount) {
    pendingAmount = amount;
    const modal = document.getElementById('reasonModal');
    const title = document.getElementById('modalTitle');
    const sub = document.getElementById('modalSub');
    const input = document.getElementById('reasonInput');

    const sinal = amount > 0 ? `+${amount}` : `${amount}`;
    title.textContent = `${sinal} pontos para ${targetName}`;
    sub.textContent = amount > 0
    ? 'Por que merece ganhar pontos? 💜'
    : 'O que aprontou para perder pontos? 💔';

    input.value = '';
    modal.classList.remove('hidden');
    setTimeout(() => input.focus(), 50);
}

document.getElementById('cancelReasonBtn').addEventListener('click', () => {
    pendingAmount = null;
    document.getElementById('reasonModal').classList.add('hidden');
});

document.getElementById('reasonForm').addEventListener('submit', async event => {
    event.preventDefault();
    if (pendingAmount === null) return;

    const reason = document.getElementById('reasonInput').value.trim();
    if (!reason) return;

    const amountToApply = pendingAmount;
    pendingAmount = null;
    document.getElementById('reasonModal').classList.add('hidden');

    await changePoints(amountToApply, reason);
});

async function changePoints(amount, reason) {
    if (!currentUser || !targetName) return;
    appError.textContent = '';

    const buttons = document.querySelectorAll('#addGrid button, #removeGrid button');
    buttons.forEach(button => button.disabled = true);

    try {
    const ref = db.collection('scores').doc(targetName);

    await db.runTransaction(async transaction => {
        const snapshot = await transaction.get(ref);
        const oldPoints = snapshot.exists ? Number(snapshot.data().points || 0) : 0;
        const newPoints = oldPoints + amount;

        if (!Number.isSafeInteger(newPoints)) {
        throw new Error('Pontuação máxima permitida atingida.');
        }

    transaction.set(ref, { points: newPoints });
    });

    await db.collection('history').add({
        target: targetName,
        amount: amount,
        reason: reason,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });

    spawnHearts(amount);
    } catch (error) {
    appError.textContent = friendlyError(error);
    } finally {
    buttons.forEach(button => button.disabled = false);
    }
}

function makeButtons(targetId, values, className, sign) {
    const container = document.getElementById(targetId);
    if (!container) return;

    values.forEach(value => {
    const button = document.createElement('button');
    const amount = sign * value;

    button.className = className;
    button.type = 'button';
    button.textContent =
        (amount > 0 ? '+' : '') +
        amount +
        (Math.abs(amount) === 1 ? ' Good Kitty Point' : ' Good Kitty Points') +
        (amount > 0 ? ' :)' : ' :(');

    button.addEventListener('click', () => {
        openReasonModal(amount);
    });

    container.appendChild(button);
    });
}

makeButtons('addGrid', [1, 10, 50, 100, 1000], 'add', 1);
makeButtons('removeGrid', [1, 10, 50, 100, 1000], 'remove', -1);
