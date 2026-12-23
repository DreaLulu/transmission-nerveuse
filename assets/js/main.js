/**
 * Transmission Nerveuse — JavaScript natif
 * Quiz interactif + détection hors-ligne
 * Pas de dépendances, ES6 modules non utilisés pour compatibilité max
 */

// ==========================================================================
// DONNÉES DU QUIZ
// ==========================================================================
const QUIZ_DATA = [
    {
        question: "Quelle est la première étape de la transmission de l'influx nerveux sensitif ?",
        options: [
            "Conduction le long de l'axone",
            "Réception du stimulus par un récepteur sensoriel",
            "Transmission synaptique",
            "Perception au cortex cérébral"
        ],
        answer: 1,
        explanation: "Le stimulus (chaleur, toucher, douleur) active d'abord un récepteur cutané qui génère un potentiel de récepteur."
    },
    {
        question: "Comment l'influx nerveux voyage-t-il le long d'un axone myélinisé ?",
        options: [
            "De façon continue sur toute la membrane",
            "Par sauts entre les nœuds de Ranvier (conduction saltatoire)",
            "Uniquement dans les cellules de Schwann",
            "Par diffusion des ions sodium"
        ],
        answer: 1,
        explanation: "La myéline isole l'axone ; l'influx 'saute' de nœud de Ranvier en nœud de Ranvier, ce qui est plus rapide (~100 m/s) et économe en énergie."
    },
    {
        question: "Quel est le rôle du thalamus dans la voie sensitve ?",
        options: [
            "Générer le potentiel d'action initial",
            "Myéliniser les axones sensitifs",
            "Servir de relais obligatoire vers le cortex (sauf olfaction)",
            "Produire les neurotransmetteurs"
        ],
        answer: 2,
        explanation: "Le thalamus est la 'gare de triage' : toutes les voies sensitives (sauf l'olfaction) y font relais avant d'atteindre le cortex."
    },
    {
        question: "Que se passe-t-il au niveau de la synapse chimique quand le potentiel d'action arrive ?",
        options: [
            "Les ions potassium sortent massivement",
            "L'ouverture des canaux Ca²⁺ libère des neurotransmetteurs",
            "L'axone se divise en deux",
            "La myéline se dégrade"
        ],
        answer: 1,
        explanation: "L'arrivée du potentiel d'action ouvre des canaux Ca²⁺ voltage-dépendants → entrée de Ca²⁺ → fusion des vésicules → libération de neurotransmetteurs (ex: glutamate) dans la fente synaptique."
    },
    {
        question: "Où la sensation devient-elle consciente ?",
        options: [
            "Au niveau du récepteur cutané",
            "Dans la moelle épinière",
            "Au thalamus",
            "Au cortex sensitif primaire (pariétal)"
        ],
        answer: 3,
        explanation: "Le cortex sensitif primaire (aires de Brodmann 3, 1, 2 dans le lobe pariétal) est le siège de la perception consciente : localisation, intensité, nature du stimulus."
    }
];

// ==========================================================================
// ÉTAT DE L'APPLICATION
// ==========================================================================
let currentQuestion = 0;
let userAnswers = new Array(QUIZ_DATA.length).fill(null);
let quizStarted = false;

// ==========================================================================
// ÉLÉMENTS DOM
// ==========================================================================
const elements = {
    quizIntro: document.querySelector('.quiz-intro'),
    quizContent: document.getElementById('quiz-content'),
    quizResults: document.getElementById('quiz-results'),
    questionCounter: document.getElementById('question-counter'),
    progressFill: document.getElementById('progress-fill'),
    questionText: document.getElementById('question-text'),
    optionsContainer: document.getElementById('options-container'),
    prevBtn: document.getElementById('prev-btn'),
    nextBtn: document.getElementById('next-btn'),
    submitBtn: document.getElementById('submit-btn'),
    startQuizBtn: document.getElementById('start-quiz'),
    retryQuizBtn: document.getElementById('retry-quiz'),
    scoreText: document.getElementById('score-text'),
    reviewContainer: document.getElementById('review-container'),
    fieldset: document.getElementById('question-fieldset')
};

// ==========================================================================
// FONCTIONS UTILITAIRES
// ==========================================================================
function show(el) { el.classList.remove('hidden'); }
function hide(el) { el.classList.add('hidden'); }
function setDisabled(el, disabled) { el.disabled = disabled; }

// ==========================================================================
// LOGIQUE DU QUIZ
// ==========================================================================
function startQuiz() {
    quizStarted = true;
    currentQuestion = 0;
    userAnswers.fill(null);
    hide(elements.quizIntro);
    show(elements.quizContent);
    hide(elements.quizResults);
    renderQuestion();
    updateProgress();
    updateNavButtons();
}

function renderQuestion() {
    const q = QUIZ_DATA[currentQuestion];
    elements.questionCounter.textContent = `Question ${currentQuestion + 1}/${QUIZ_DATA.length}`;
    elements.questionText.textContent = q.question;

    elements.optionsContainer.innerHTML = '';
    q.options.forEach((opt, idx) => {
        const label = document.createElement('label');
        label.className = 'option-label';
        label.setAttribute('role', 'radio');
        label.setAttribute('aria-checked', userAnswers[currentQuestion] === idx ? 'true' : 'false');

        const input = document.createElement('input');
        input.type = 'radio';
        input.name = 'answer';
        input.value = idx;
        input.checked = userAnswers[currentQuestion] === idx;
        input.addEventListener('change', () => selectAnswer(idx));

        const span = document.createElement('span');
        span.textContent = opt;

        label.appendChild(input);
        label.appendChild(span);
        elements.optionsContainer.appendChild(label);
    });

    // Focus management pour accessibilité
    const firstInput = elements.optionsContainer.querySelector('input');
    if (firstInput) firstInput.focus();
}

function selectAnswer(index) {
    userAnswers[currentQuestion] = index;
    updateNavButtons();
    // Mise à jour ARIA
    const labels = elements.optionsContainer.querySelectorAll('.option-label');
    labels.forEach((label, i) => {
        label.setAttribute('aria-checked', i === index ? 'true' : 'false');
    });
}

function updateProgress() {
    const progress = ((currentQuestion + 1) / QUIZ_DATA.length) * 100;
    elements.progressFill.style.width = `${progress}%`;
}

function updateNavButtons() {
    setDisabled(elements.prevBtn, currentQuestion === 0);
    const answered = userAnswers[currentQuestion] !== null;
    setDisabled(elements.nextBtn, currentQuestion === QUIZ_DATA.length - 1 || !answered);
    setDisabled(elements.submitBtn, currentQuestion !== QUIZ_DATA.length - 1 || !answered);

    // Visibilité boutons
    if (currentQuestion === QUIZ_DATA.length - 1) {
        hide(elements.nextBtn);
        show(elements.submitBtn);
    } else {
        show(elements.nextBtn);
        hide(elements.submitBtn);
    }
}

function nextQuestion() {
    if (currentQuestion < QUIZ_DATA.length - 1) {
        currentQuestion++;
        renderQuestion();
        updateProgress();
        updateNavButtons();
    }
}

function prevQuestion() {
    if (currentQuestion > 0) {
        currentQuestion--;
        renderQuestion();
        updateProgress();
        updateNavButtons();
    }
}

function submitQuiz() {
    if (userAnswers[currentQuestion] === null) return;
    hide(elements.quizContent);
    show(elements.quizResults);
    showResults();
}

function showResults() {
    let score = 0;
    const results = QUIZ_DATA.map((q, i) => {
        const isCorrect = userAnswers[i] === q.answer;
        if (isCorrect) score++;
        return { ...q, userAnswer: userAnswers[i], isCorrect };
    });

    elements.scoreText.textContent = `${score} / ${QUIZ_DATA.length} — ${Math.round(score / QUIZ_DATA.length * 100)}%`;

    elements.reviewContainer.innerHTML = '';
    results.forEach((r, i) => {
        const div = document.createElement('div');
        div.className = `review-item ${r.isCorrect ? 'correct' : 'incorrect'}`;
        div.innerHTML = `
            <div class="question-text">Q${i + 1}: ${r.question}</div>
            <div class="answer-text">
                Votre réponse: ${r.options[r.userAnswer] ?? '—'}<br>
                ${!r.isCorrect ? `Bonne réponse: ${r.options[r.answer]}` : '✓ Correct'}
                <br><em>${r.explanation}</em>
            </div>
        `;
        elements.reviewContainer.appendChild(div);
    });
}

function retryQuiz() {
    startQuiz();
}

// ==========================================================================
// DÉTECTION HORS-LIGNE
// ==========================================================================
function createOfflineBanner() {
    const banner = document.createElement('div');
    banner.className = 'offline-banner hidden';
    banner.setAttribute('role', 'status');
    banner.setAttribute('aria-live', 'polite');
    banner.textContent = '📴 Mode hors-ligne — Contenu mis en cache disponible';
    document.body.appendChild(banner);
    return banner;
}

const offlineBanner = createOfflineBanner();

function updateOnlineStatus() {
    if (navigator.onLine) {
        offlineBanner.classList.add('hidden');
    } else {
        offlineBanner.classList.remove('hidden');
    }
}

window.addEventListener('online', updateOnlineStatus);
window.addEventListener('offline', updateOnlineStatus);
updateOnlineStatus(); // État initial

// ==========================================================================
// GESTIONNAIRES D'ÉVÉNEMENTS
// ==========================================================================
elements.startQuizBtn.addEventListener('click', startQuiz);
elements.nextBtn.addEventListener('click', nextQuestion);
elements.prevBtn.addEventListener('click', prevQuestion);
elements.submitBtn.addEventListener('click', submitQuiz);
elements.retryQuizBtn.addEventListener('click', retryQuiz);

// Navigation clavier pour le quiz
document.addEventListener('keydown', (e) => {
    if (!quizStarted || elements.quizContent.classList.contains('hidden')) return;
    if (e.target.tagName === 'INPUT') return; // Ne pas interférer avec les radio

    if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        if (currentQuestion < QUIZ_DATA.length - 1 && userAnswers[currentQuestion] !== null) {
            nextQuestion();
        }
    } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (currentQuestion > 0) prevQuestion();
    } else if (e.key === 'Enter' && currentQuestion === QUIZ_DATA.length - 1 && userAnswers[currentQuestion] !== null) {
        submitQuiz();
    }
});

// ==========================================================================
// SERVICE WORKER - Enregistrement déjà dans le HTML
// Mise à jour automatique au rechargement
// ==========================================================================
if ('serviceWorker' in navigator) {
    let refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (refreshing) return;
        refreshing = true;
        window.location.reload();
    });
}

// ==========================================================================
// PERFORMANCE : Préchargement léger des SVG (déjà inline dans HTML)
// ==========================================================================
// Les diagrammes sont inline dans le HTML pour éviter des requêtes HTTP
// et garantir l'affichage immédiat même hors-ligne.