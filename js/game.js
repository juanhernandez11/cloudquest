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
  timerMax:        15,
  missedQs:        [],
};

const TIMER_MAX  = 15;
const CIRCUMF    = 113;        // 2π × r=18

// ── Boot ───────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  G.player = localStorage.getItem('cq_player') || 'Player';
  document.getElementById('hudPlayer').textContent = G.player;
  renderLives();
  updateScore();
  updateProgress();
  showCategoryScreen();
  Audio.start();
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
    const btn = document.getElementById('cat' + cat.charAt(0).toUpperCase() + cat.slice(1));
    if (!btn) return;
    if (G.usedCategories.includes(cat)) {
      btn.disabled = true;
      btn.style.opacity = '0.35';
      btn.style.cursor = 'not-allowed';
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
    cloud: { label: '☁️ Cloud AWS', cls: 'cloud' },
    code:  { label: '💻 Código',    cls: 'code'  },
    ai:    { label: '🤖 IA & ML',   cls: 'ai'    },
  };
  const pill = document.getElementById('qCatPill');
  pill.textContent = catInfo[G.currentCat].label;
  pill.className   = `q-cat-pill ${catInfo[G.currentCat].cls}`;

  document.getElementById('qLevelPill').textContent = `NIV ${q.level}`;

  // Streak pill
  const streakPill = document.getElementById('qStreakPill');
  if (G.streak >= 3) {
    streakPill.textContent = `🔥 Racha ×${G.streak}`;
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

  const labels = ['A', 'B', 'C', 'D'];
  document.getElementById('optionsGrid').innerHTML = shuffled.map((opt, i) => `
    <button
      class="option-btn"
      data-label="${labels[i]}"
      data-index="${i}"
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
    G.missedQs.push({ cat: G.currentCat, text: q.text, explanation: q.explanation });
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
  G.missedQs.push({ cat: G.currentCat, text: q.text, explanation: q.explanation });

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

  document.getElementById('goEmoji').textContent   = won ? '🚀' : '💀';
  document.getElementById('goTitle').textContent   = won ? '¡Misión Completada!' : 'Game Over';
  document.getElementById('goScore').textContent   = G.score.toLocaleString();
  document.getElementById('goCorrect').textContent = G.correct;
  document.getElementById('goWrong').textContent   = G.wrong;
  document.getElementById('goBestStreak').textContent = G.bestStreak;

  // Render missed questions
  const missedContainer = document.getElementById('goMissedQs');
  if (G.missedQs.length > 0) {
    missedContainer.innerHTML = `
      <div class="go-missed-title">📋 Preguntas fallidas (${G.missedQs.length})</div>
      ${G.missedQs.map(q => `
        <div class="go-missed-item">
          <div class="go-missed-q">${escHtml(q.text)}</div>
          <div class="go-missed-exp">💡 ${escHtml(q.explanation)}</div>
        </div>
      `).join('')}
    `;
    missedContainer.classList.remove('hidden');
  } else {
    missedContainer.classList.add('hidden');
  }

  show('gameoverScreen');
  won ? Audio.win() : Audio.gameOver();
  submitScore();
}

function restartGame() {
  Object.assign(G, {
    score: 0, lives: 3, streak: 0, bestStreak: 0,
    correct: 0, wrong: 0, totalAnswered: 0, round: 1,
    usedCategories: [], currentCat: null,
    currentQs: [], qIndex: 0, answered: false, pendingNext: false,
    timerMax: 15, missedQs: [],
  });
  renderLives();
  updateScore();
  updateProgress();
  hide('gameoverScreen');

  // Reset category buttons
  ['cloud','code','ai'].forEach(cat => {
    const id = 'cat' + cat.charAt(0).toUpperCase() + cat.slice(1);
    const btn = document.getElementById(id);
    if (btn) { btn.disabled = false; btn.style.opacity = ''; btn.style.cursor = ''; }
  });

  showCategoryScreen();
  Audio.start();
}

// ── Timer ──────────────────────────────────────────────────────────────
function startTimer(q, correctIdx) {
  const timerMax = 15 + (q.level - 1) * 3; // 15s niv1 → 27s niv5
  G.timeLeft  = timerMax;
  G.timerMax  = timerMax;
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

function renderTimer() {
  const t = G.timeLeft;
  document.getElementById('timerText').textContent = t;
  const offset = CIRCUMF * (1 - t / G.timerMax);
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
  document.getElementById('progressFill').style.width = pct + '%';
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
    msg.textContent = '✅  ¡Correcto!';
    ptsEl.textContent = `+${pts} pts`;
    expl.className = 'explanation-box visible expl-correct';
    explIcn.textContent = '💡';
  } else if (type === 'wrong') {
    fb.className = 'feedback-bar show wrong-fb';
    msg.textContent = '❌  Incorrecto';
    ptsEl.textContent = '';
    expl.className = 'explanation-box visible expl-wrong';
    explIcn.textContent = '📖';
  } else {
    fb.className = 'feedback-bar show timeout-fb';
    msg.textContent = '⏰  ¡Tiempo!';
    ptsEl.textContent = '';
    expl.className = 'explanation-box visible expl-wrong';
    explIcn.textContent = '📖';
  }

  explTxt.textContent = explanation || '';
}

// ── Combo ──────────────────────────────────────────────────────────────
function showCombo(streak) {
  if (streak < 3) return;
  const el = document.getElementById('comboPopup');
  const msgs = { 3:'🔥 RACHA', 4:'⚡ IMPARABLE', 5:'💥 LEGENDARIO' };
  const color = { 3:'#f97316', 4:'#3b82f6', 5:'#a855f7' };
  el.textContent = msgs[streak] || `🚀 ×${streak}`;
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
      msgEl.textContent = '⚠️ Ranking offline — configura API Gateway';
    } else {
      msgEl.className = 'go-rank-msg';
      msgEl.textContent = '✅ Guardado en el Ranking Global';
    }
  } catch {
    msgEl.className = 'go-rank-msg pending';
    msgEl.textContent = '⚠️ No se pudo guardar — sin conexión';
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
