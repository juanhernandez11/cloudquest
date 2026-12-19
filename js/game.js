// CloudQuest v2 — Game Engine

// ── Audio (Web Audio API — sin archivos externos) ──────────────────────
const Audio = (() => {
  let ctx = null;
  function getCtx() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    return ctx;
  }

  function beep(freq, duration, type = 'sine', gainVal = 0.18, fadeOut = true) {
    try {
      const c = getCtx();
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.connect(gain);
      gain.connect(c.destination);
      osc.type = type;
      osc.frequency.setValueAtTime(freq, c.currentTime);
      gain.gain.setValueAtTime(gainVal, c.currentTime);
      if (fadeOut) gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + duration);
      osc.start(c.currentTime);
      osc.stop(c.currentTime + duration);
    } catch {}
  }

  function chord(freqs, duration) {
    freqs.forEach((f, i) => {
      setTimeout(() => beep(f, duration, 'sine', 0.12), i * 40);
    });
  }

  return {
    tick()    { beep(880, 0.06, 'square', 0.07); },
    correct() { chord([523, 659, 784], 0.4); },
    wrong()   { beep(180, 0.4, 'sawtooth', 0.15); },
    timeout() { beep(220, 0.5, 'triangle', 0.12); },
    combo()   { chord([659, 784, 988, 1175], 0.6); },
    start()   { chord([392, 523, 659], 0.5); },
    gameOver(){ beep(130, 0.8, 'sawtooth', 0.1); },
    win()     { chord([523, 659, 784, 1047], 0.8); },
    select()  { beep(660, 0.08, 'sine', 0.1); },
  };
})();

// ── State ──────────────────────────────────────────────────────────────
const G = {
  player:          '',
  score:           0,
  lives:           3,
  streak:          0,
  bestStreak:      0,
  correct:         0,
  wrong:           0,
  totalAnswered:   0,
  totalQuestions:  15,
  round:           1,          // 1–3  (each round = 1 category)
  usedCategories:  [],
  currentCat:      null,
  currentQs:       [],
  qIndex:          0,
  timerInterval:   null,
  timeLeft:        15,
  answered:        false,
  pendingNext:     false,      // waiting for player to tap Next
  correctIdx:      null,
};

const TIMER_MAX  = 15;
const CIRCUMF    = 100;        // SVG pathLength normalized to 100
const CATEGORY_IDS = {
  cloud: 'catCloud',
  code: 'catCode',
  ai: 'catAI',
};

// ── Boot ───────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  G.player = localStorage.getItem('cq_player') || 'Player';
  document.getElementById('hudPlayer').textContent = G.player;
  renderLives();
  updateScore();
  updateProgress();
  showCategoryScreen();
  Audio.start();
  document.addEventListener('keydown', handleGameShortcut);
});

// ── Screen helpers ─────────────────────────────────────────────────────
function show(id) { document.getElementById(id).classList.remove('hidden'); }
function hide(id) { document.getElementById(id).classList.add('hidden'); }

function showCategoryScreen() {
  hide('questionScreen');
  hide('gameoverScreen');
  show('categoryScreen');
  stopTimer();
  document.body.className = 'game-page glow-none';
  document.getElementById('roundNum').textContent = G.round;

  // Disable already-used categories
  ['cloud','code','ai'].forEach(cat => {
    const btn = document.getElementById(CATEGORY_IDS[cat]);
    if (!btn) return;
    if (G.usedCategories.includes(cat)) {
      btn.disabled = true;
      btn.setAttribute('aria-disabled', 'true');
      btn.style.opacity = '0.35';
      btn.style.cursor = 'not-allowed';
    } else {
      btn.removeAttribute('aria-disabled');
    }
  });
}

// ── Category selection ─────────────────────────────────────────────────
function selectCategory(cat) {
  if (G.usedCategories.includes(cat)) return;
  Audio.select();
  G.currentCat  = cat;
  G.currentQs   = getQuestionsForCategory(cat).slice(0, 5);
  G.qIndex      = 0;
  G.answered    = false;
  G.pendingNext = false;

  G.usedCategories.push(cat);

  // Dynamic ambient glow per category
  document.body.className = `game-page glow-${cat}`;

  hide('categoryScreen');
  show('questionScreen');
  loadQuestion();
}

// ── Question ───────────────────────────────────────────────────────────
function loadQuestion() {
  const q = G.currentQs[G.qIndex];
  if (!q) { endRound(); return; }

  G.answered    = false;
  G.pendingNext = false;

  // Reset explanation + feedback FIRST (before animation)
  document.getElementById('explanationBox').className = 'explanation-box';
  document.getElementById('feedbackBar').className    = 'feedback-bar';
  document.getElementById('feedbackMsg').textContent  = '';
  document.getElementById('feedbackPts').textContent  = '';
  document.getElementById('explText').textContent     = '';

  // Animate screen in
  const screen = document.getElementById('questionScreen');
  screen.classList.remove('slide-in');
  void screen.offsetWidth;
  screen.classList.add('slide-in');

  // Meta pills
  const catInfo = {
    cloud: { label: 'Cloud AWS', cls: 'cloud' },
    code:  { label: 'Código',    cls: 'code'  },
    ai:    { label: 'IA & ML',   cls: 'ai'    },
  };
  const pill = document.getElementById('qCatPill');
  pill.textContent = catInfo[G.currentCat].label;
  pill.className   = `q-cat-pill ${catInfo[G.currentCat].cls}`;

  document.getElementById('qLevelPill').textContent = `NIV ${q.level}`;

  // Streak pill
  const streakPill = document.getElementById('qStreakPill');
  if (G.streak >= 3) {
    streakPill.textContent = `Racha ×${G.streak}`;
    streakPill.classList.remove('hidden');
  } else {
    streakPill.classList.add('hidden');
  }

  // Question text
  const globalNum = G.totalAnswered + 1;
  document.getElementById('qNumber').textContent    = `PREGUNTA ${globalNum} / ${G.totalQuestions}`;
  document.getElementById('questionText').textContent = q.text;

  // Options: shuffle while tracking correct index
  const opts = q.options.map((text, i) => ({ text, orig: i }));
  const shuffled = shuffleArray(opts);
  const correctIdx = shuffled.findIndex(o => o.orig === q.correct);
  G.correctIdx = correctIdx;

  const labels = ['A', 'B', 'C', 'D'];
  document.getElementById('optionsGrid').innerHTML = shuffled.map((opt, i) => `
    <button
      class="option-btn"
      data-label="${labels[i]}"
      data-index="${i}"
      aria-label="${labels[i]}: ${escHtml(opt.text)}"
      aria-keyshortcuts="${labels[i]} ${i + 1}"
      onclick="selectAnswer(${i}, ${correctIdx})"
    >${escHtml(opt.text)}</button>
  `).join('');

  updateProgress();
  startTimer(q, correctIdx);
}

// ── Answer ─────────────────────────────────────────────────────────────
function selectAnswer(selectedIdx, correctIdx) {
  if (G.answered) return;
  G.answered    = true;
  G.pendingNext = true;
  stopTimer();

  const q = G.currentQs[G.qIndex];
  const isCorrect = selectedIdx === correctIdx;
  const btns = document.querySelectorAll('.option-btn');

  btns.forEach(b => b.disabled = true);
  btns[selectedIdx].classList.add(isCorrect ? 'correct' : 'wrong');
  if (!isCorrect) btns[correctIdx].classList.add('reveal');

  G.totalAnswered++;

  if (isCorrect) {
    G.streak++;
    G.correct++;
    if (G.streak > G.bestStreak) G.bestStreak = G.streak;
    const pts = calcPoints(G.timeLeft, G.streak);
    G.score += pts;
    Audio.correct();
    if (G.streak >= 3) Audio.combo();
    showFeedback('correct', pts, q.explanation);
    showCombo(G.streak);
  } else {
    G.streak = 0;
    G.wrong++;
    G.lives--;
    Audio.wrong();
    showFeedback('wrong', 0, q.explanation);
  }

  updateScore();
  renderLives();
  updateProgress();

  if (G.lives <= 0) {
    // Show feedback briefly then game over
    setTimeout(() => endGame(false), 1800);
  }
  // Player must press SIGUIENTE — no auto-advance
}

function timeUp(q, correctIdx) {
  if (G.answered) return;
  G.answered    = true;
  G.pendingNext = true;
  G.streak      = 0;
  G.wrong++;
  G.lives--;
  G.totalAnswered++;

  const btns = document.querySelectorAll('.option-btn');
  btns.forEach(b => b.disabled = true);
  btns[correctIdx].classList.add('reveal');

  Audio.timeout();
  showFeedback('timeout', 0, q.explanation);
  updateScore();
  renderLives();
  updateProgress();

  if (G.lives <= 0) {
    setTimeout(() => endGame(false), 1800);
  }
  // Player must press SIGUIENTE — no auto-advance
}

function nextQuestion() {
  if (!G.pendingNext) return;
  G.pendingNext = false;
  G.qIndex++;
  if (G.qIndex >= G.currentQs.length) {
    endRound();
  } else {
    loadQuestion();
  }
}

// ── Round / game flow ──────────────────────────────────────────────────
function endRound() {
  G.round++;
  if (G.round > 3) {
    endGame(true);
  } else {
    hide('questionScreen');
    showCategoryScreen();
  }
}

function endGame(won) {
  stopTimer();
  hide('questionScreen');
  hide('categoryScreen');

  const el = document.getElementById('goEmoji');
  el.innerHTML = won
    ? `<svg viewBox="0 0 24 24" aria-hidden="true">
        <!-- cuerpo del cohete -->
        <path d="M12 2C9 5 7 9 7 13h10c0-4-2-8-5-11Z"/>
        <!-- aletas -->
        <path d="M7 13l-3 3 2 1M17 13l3 3-2 1"/>
        <!-- llama -->
        <path d="M10 17c0 2 .5 3.5 2 4 1.5-.5 2-2 2-4"/>
        <!-- ventana -->
        <circle cx="12" cy="10" r="1.5" fill="var(--amber)" stroke="none"/>
      </svg>`
    : `<svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="11" r="8"/>
        <path d="M8 9.5h.01M16 9.5h.01"/>
        <path d="M9 15c1-1.5 5-1.5 6 0"/>
      </svg>`;

  // Círculo amber para win, rojo para lose
  if (won) {
    el.style.cssText = `
      border-color: rgba(245,158,11,0.45);
      background: radial-gradient(circle, rgba(245,158,11,0.18), rgba(245,158,11,0.03) 72%);
      box-shadow: 0 0 48px rgba(245,158,11,0.3), inset 0 1px 0 rgba(255,255,255,0.1);
    `;
    el.querySelector('svg').style.stroke = 'var(--amber)';
  } else {
    el.style.cssText = `
      border-color: rgba(239,68,68,0.45);
      background: radial-gradient(circle, rgba(239,68,68,0.18), rgba(239,68,68,0.03) 72%);
      box-shadow: 0 0 48px rgba(239,68,68,0.25), inset 0 1px 0 rgba(255,255,255,0.08);
    `;
    el.querySelector('svg').style.stroke = 'var(--red)';
  }

  // Forzar re-trigger de animación iconBounce
  el.classList.remove('bounce-ready');
  void el.offsetWidth;
  el.classList.add('bounce-ready');

  document.getElementById('goTitle').textContent   = won ? '¡Misión Completada!' : 'Game Over';
  document.getElementById('goScore').textContent   = G.score.toLocaleString();
  document.getElementById('goCorrect').textContent = G.correct;
  document.getElementById('goWrong').textContent   = G.wrong;
  document.getElementById('goBestStreak').textContent = G.bestStreak;

  show('gameoverScreen');
  won ? Audio.win() : Audio.gameOver();
  submitScore();
}

function restartGame() {
  Object.assign(G, {
    score: 0, lives: 3, streak: 0, bestStreak: 0,
    correct: 0, wrong: 0, totalAnswered: 0, round: 1,
    usedCategories: [], currentCat: null,
    currentQs: [], qIndex: 0, answered: false, pendingNext: false, correctIdx: null,
  });
  renderLives();
  updateScore();
  updateProgress();
  hide('gameoverScreen');

  // Reset goEmoji styles for next game
  const goEmoji = document.getElementById('goEmoji');
  if (goEmoji) { goEmoji.style.cssText = ''; goEmoji.innerHTML = ''; }

  // Reset category buttons
  ['cloud','code','ai'].forEach(cat => {
    const btn = document.getElementById(CATEGORY_IDS[cat]);
    if (btn) {
      btn.disabled = false;
      btn.removeAttribute('aria-disabled');
      btn.style.opacity = '';
      btn.style.cursor = '';
    }
  });

  showCategoryScreen();
  Audio.start();
}

// ── Timer ──────────────────────────────────────────────────────────────
function startTimer(q, correctIdx) {
  G.timeLeft = TIMER_MAX;
  renderTimer();

  G.timerInterval = setInterval(() => {
    G.timeLeft--;
    renderTimer();
    if (G.timeLeft <= 5) Audio.tick();
    if (G.timeLeft <= 0) {
      stopTimer();
      timeUp(q, correctIdx);
    }
  }, 1000);
}

function stopTimer() {
  clearInterval(G.timerInterval);
  G.timerInterval = null;
}

function handleGameShortcut(e) {
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

  const key = e.key.toUpperCase();
  const questionScreen = document.getElementById('questionScreen');
  if (!questionScreen.classList.contains('hidden') && !G.answered) {
    let index = -1;
    if (/^[A-D]$/.test(key)) index = key.charCodeAt(0) - 65;
    if (/^[1-4]$/.test(key)) index = Number(key) - 1;

    if (index >= 0 && G.correctIdx !== null) {
      e.preventDefault();
      selectAnswer(index, G.correctIdx);
      return;
    }
  }

  if (key === 'ENTER' && G.pendingNext && !questionScreen.classList.contains('hidden')) {
    e.preventDefault();
    nextQuestion();
  }
}

function renderTimer() {
  const t = G.timeLeft;
  const timer = document.querySelector('.timer-wrap');
  document.getElementById('timerText').textContent = t;
  timer.setAttribute('aria-label', `Tiempo restante: ${t} segundos`);
  const offset = CIRCUMF * (1 - t / TIMER_MAX);
  const circle = document.getElementById('timerCircle');
  circle.style.strokeDashoffset = offset;
  circle.className = 'timer-fill' + (t <= 5 ? ' warning' : '');
}

// ── HUD ────────────────────────────────────────────────────────────────
function updateScore() {
  const el = document.getElementById('scoreDisplay');
  el.textContent = G.score.toLocaleString();
  el.classList.remove('bump');
  void el.offsetWidth;
  el.classList.add('bump');
}

function renderLives() {
  const el = document.getElementById('livesDisplay');
  const heartSVG = (lost) => `
    <div class="life-icon ${lost ? 'lost' : ''}">
      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path class="heart-fill" d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
          fill="${lost ? '#1e2535' : '#ef4444'}"
          stroke="${lost ? '#2a3347' : '#ff6b6b'}"
          stroke-width="0.5"
        />
      </svg>
    </div>`;
  el.innerHTML = [0,1,2].map(i => heartSVG(i >= G.lives)).join('');
}

function updateProgress() {
  const pct = (G.totalAnswered / G.totalQuestions) * 100;
  const track = document.getElementById('progressTrack');
  document.getElementById('progressFill').style.width = pct + '%';
  track.setAttribute('aria-valuenow', G.totalAnswered);
  track.setAttribute('aria-valuetext', `${G.totalAnswered} de ${G.totalQuestions} preguntas`);
  document.getElementById('progressLabel').textContent =
    `${G.totalAnswered} / ${G.totalQuestions}`;
}

// ── Feedback (inline — no overlay) ────────────────────────────────────
function showFeedback(type, pts, explanation) {
  const fb      = document.getElementById('feedbackBar');
  const msg     = document.getElementById('feedbackMsg');
  const ptsEl   = document.getElementById('feedbackPts');
  const expl    = document.getElementById('explanationBox');
  const explTxt = document.getElementById('explText');
  const explIcn = document.getElementById('explIcon');

  if (type === 'correct') {
    fb.className = 'feedback-bar show correct-fb';
    msg.textContent = 'Correcto';
    ptsEl.textContent = `+${pts} pts`;
    expl.className = 'explanation-box visible expl-correct';
    explIcn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M9 18h6m-5 3h4m-6-8a7 7 0 1 1 10 0c-1.2 1-2 2.2-2 4H10c0-1.8-.8-3-2-4Z"/></svg>';
  } else if (type === 'wrong') {
    fb.className = 'feedback-bar show wrong-fb';
    msg.textContent = 'Incorrecto';
    ptsEl.textContent = '';
    expl.className = 'explanation-box visible expl-wrong';
    explIcn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 5a3 3 0 0 1 3-3h5v17H7a3 3 0 0 0-3 3V5Zm16 0a3 3 0 0 0-3-3h-5v17h5a3 3 0 0 1 3 3V5Z"/></svg>';
  } else {
    fb.className = 'feedback-bar show timeout-fb';
    msg.textContent = 'Tiempo agotado';
    ptsEl.textContent = '';
    expl.className = 'explanation-box visible expl-wrong';
    explIcn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 5a3 3 0 0 1 3-3h5v17H7a3 3 0 0 0-3 3V5Zm16 0a3 3 0 0 0-3-3h-5v17h5a3 3 0 0 1 3 3V5Z"/></svg>';
  }

  explTxt.textContent = explanation || '';
}

// ── Combo ──────────────────────────────────────────────────────────────
function showCombo(streak) {
  if (streak < 3) return;
  const el = document.getElementById('comboPopup');
  const msgs = { 3:'Racha ×3', 4:'Imparable', 5:'Legendario' };
  const color = { 3:'#f97316', 4:'#3b82f6', 5:'#a855f7' };
  el.textContent = msgs[streak] || `Racha ×${streak}`;
  el.style.color = color[streak] || '#a855f7';
  el.classList.remove('show');
  void el.offsetWidth;
  el.classList.add('show');
}

// ── Score ──────────────────────────────────────────────────────────────
function calcPoints(timeLeft, streak) {
  const base        = 100;
  const timeBonus   = timeLeft * 5;                      // 0–75
  const streakBonus = Math.min(streak - 1, 4) * 25;     // 0–100
  return base + timeBonus + streakBonus;
}

// ── API ────────────────────────────────────────────────────────────────
async function submitScore() {
  const msgEl = document.getElementById('goRankMsg');
  try {
    const res = await API.saveScore({
      playerName: G.player,
      score:      G.score,
      correct:    G.correct,
      wrong:      G.wrong,
      bestStreak: G.bestStreak,
    });
    if (res.ok === false && res.reason === 'no-api') {
      msgEl.className = 'go-rank-msg pending';
      msgEl.textContent = 'Ranking offline — configura API Gateway';
    } else {
      msgEl.className = 'go-rank-msg';
      msgEl.textContent = 'Guardado en el Ranking Global';
    }
  } catch {
    msgEl.className = 'go-rank-msg pending';
    msgEl.textContent = 'No se pudo guardar — sin conexión';
  }
}

// ── Utils ──────────────────────────────────────────────────────────────
function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function escHtml(s) {
  return String(s).replace(/[&<>"']/g, c =>
    ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c])
  );
}
