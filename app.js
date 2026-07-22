// ===== ניווט בין מסכים =====
document.querySelectorAll('[data-go]').forEach(btn => {
  btn.addEventListener('click', () => showScreen(btn.dataset.go));
});

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById('screen-' + id).classList.add('active');
  if (id === 'learn') setupLearn();
  if (id === 'memory') setupMemory();
  if (id === 'typing') setupTyping();
  if (id === 'menu') updateProgressSummary();
}

// ===== התקדמות (localStorage) =====
function loadProgress() {
  try { return JSON.parse(localStorage.getItem('hapoelProgress') || '{}'); }
  catch (e) { return {}; }
}
function saveProgress(p) { localStorage.setItem('hapoelProgress', JSON.stringify(p)); }
function getStars(number) { return loadProgress()[number] || 0; }
function setStars(number, stars) {
  const p = loadProgress();
  p[number] = Math.max(p[number] || 0, stars);
  saveProgress(p);
}
function updateProgressSummary() {
  const p = loadProgress();
  const mastered = PLAYERS.filter(pl => (p[pl.number] || 0) >= 3).length;
  document.getElementById('progress-count').textContent = mastered;
  document.getElementById('progress-fill').style.width = (mastered / PLAYERS.length * 100) + '%';
}
updateProgressSummary();

// ===== מסך: להכיר את השחקנים =====
let learnIndex = 0;
function setupLearn() {
  learnIndex = 0;
  renderLearn();
}
function renderLearn() {
  const p = PLAYERS[learnIndex];
  const card = document.getElementById('flashcard');
  card.classList.remove('flipped');
  document.getElementById('learn-number').textContent = p.number;
  document.getElementById('learn-photo-1').src = p.photos[0];
  document.getElementById('learn-photo-1').alt = p.name;
  document.getElementById('learn-photo-2').src = p.photos[1];
  document.getElementById('learn-photo-2').alt = p.name;
  document.getElementById('learn-name').textContent = p.name;
  document.getElementById('learn-counter').textContent = (learnIndex + 1) + ' / ' + PLAYERS.length;
}
document.getElementById('flashcard').addEventListener('click', function () {
  this.classList.toggle('flipped');
});
document.getElementById('learn-prev').addEventListener('click', () => {
  learnIndex = (learnIndex - 1 + PLAYERS.length) % PLAYERS.length;
  renderLearn();
});
document.getElementById('learn-next').addEventListener('click', () => {
  learnIndex = (learnIndex + 1) % PLAYERS.length;
  renderLearn();
});

// ===== מסך: משחק זיכרון =====
const MEMORY_PAIRS = 6; // מספר זוגות בכל סבב
let memOpen = [];
let memLocked = false;
let memMatchedCount = 0;

function setupMemory() {
  document.getElementById('memory-win').hidden = true;
  memOpen = [];
  memLocked = false;
  memMatchedCount = 0;

  const chosen = shuffle([...PLAYERS]).slice(0, MEMORY_PAIRS);
  let cards = [];
  chosen.forEach(p => {
    cards.push({ number: p.number, photo: p.photos[0] });
    cards.push({ number: p.number, photo: p.photos[1] });
  });
  cards = shuffle(cards);

  const grid = document.getElementById('memory-grid');
  grid.innerHTML = '';
  cards.forEach((c, i) => {
    const el = document.createElement('div');
    el.className = 'mem-card';
    el.dataset.number = c.number;
    el.dataset.index = i;
    el.innerHTML = `
      <div class="mem-back">🔴</div>
      <div class="mem-front"><img src="${c.photo}" alt=""></div>`;
    el.addEventListener('click', () => flipMemCard(el));
    grid.appendChild(el);
  });
}

function flipMemCard(el) {
  if (memLocked) return;
  if (el.classList.contains('open') || el.classList.contains('matched')) return;
  el.classList.add('open');
  memOpen.push(el);
  if (memOpen.length === 2) {
    memLocked = true;
    const [a, b] = memOpen;
    if (a.dataset.number === b.dataset.number) {
      setTimeout(() => {
        a.classList.add('matched');
        b.classList.add('matched');
        memOpen = [];
        memLocked = false;
        memMatchedCount++;
        if (memMatchedCount === MEMORY_PAIRS) {
          setTimeout(() => { document.getElementById('memory-win').hidden = false; }, 300);
        }
      }, 500);
    } else {
      setTimeout(() => {
        a.classList.remove('open');
        b.classList.remove('open');
        memOpen = [];
        memLocked = false;
      }, 800);
    }
  }
}
document.getElementById('memory-restart').addEventListener('click', setupMemory);
document.getElementById('memory-again').addEventListener('click', setupMemory);

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// ===== מסך: לכתוב את השם =====
const KEYBOARD_ROWS = [
  ['ק','ר','א','ט','ו','ן','ם','פ'],
  ['ש','ד','ג','כ','ע','י','ח','ל','ך','ף'],
  ['ז','ס','ב','ה','נ','מ','צ','ת','ץ'],
];

function buildKeyboard() {
  const kb = document.getElementById('keyboard');
  kb.innerHTML = '';
  KEYBOARD_ROWS.forEach(row => {
    const rowEl = document.createElement('div');
    rowEl.className = 'kb-row';
    row.forEach(letter => {
      const key = document.createElement('button');
      key.className = 'kb-key';
      key.textContent = letter;
      key.addEventListener('click', () => {
        typedAnswer += letter;
        renderAnswer();
      });
      rowEl.appendChild(key);
    });
    kb.appendChild(rowEl);
  });
  const spaceRow = document.createElement('div');
  spaceRow.className = 'kb-row';
  const spaceKey = document.createElement('button');
  spaceKey.className = 'kb-key space';
  spaceKey.textContent = 'רווח';
  spaceKey.addEventListener('click', () => { typedAnswer += ' '; renderAnswer(); });
  spaceRow.appendChild(spaceKey);
  kb.appendChild(spaceRow);
}
buildKeyboard();

let typingPlayer = null;
let typedAnswer = '';
let hintUsed = false;
let lastPlayerNumber = null;

function setupTyping() {
  typingPlayer = pickNextPlayer();
  typedAnswer = '';
  hintUsed = false;
  document.getElementById('type-number').textContent = typingPlayer.number;
  const photo = typingPlayer.photos[Math.floor(Math.random() * typingPlayer.photos.length)];
  document.getElementById('type-photo').src = photo;
  document.getElementById('type-photo').alt = '';
  renderAnswer();
  renderStars();
  setFeedback('', '');
}

function pickNextPlayer() {
  const weighted = [];
  PLAYERS.forEach(p => {
    if (p.number === lastPlayerNumber && PLAYERS.length > 1) return;
    const stars = getStars(p.number);
    const weight = 4 - stars; // פחות כוכבים = סיכוי גבוה יותר לחזור
    for (let i = 0; i < weight; i++) weighted.push(p);
  });
  const chosen = weighted[Math.floor(Math.random() * weighted.length)] || PLAYERS[0];
  lastPlayerNumber = chosen.number;
  return chosen;
}

function renderAnswer() {
  document.getElementById('answer-display').textContent = typedAnswer || ' ';
}
function renderStars() {
  const s = getStars(typingPlayer.number);
  document.getElementById('type-stars').textContent = '⭐'.repeat(s) + '☆'.repeat(3 - s);
}
function setFeedback(text, cls) {
  const el = document.getElementById('type-feedback');
  el.textContent = text;
  el.className = 'feedback' + (cls ? ' ' + cls : '');
}

function normalize(s) {
  return s.replace(/[\s"'׳״]/g, '');
}
function levenshtein(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1]);
    }
  }
  return dp[a.length][b.length];
}

document.getElementById('type-back').addEventListener('click', () => {
  typedAnswer = typedAnswer.slice(0, -1);
  renderAnswer();
});
document.getElementById('type-hint').addEventListener('click', () => {
  const correct = typingPlayer.name;
  if (typedAnswer.length < correct.length) {
    typedAnswer = correct.slice(0, typedAnswer.length + 1);
    hintUsed = true;
    renderAnswer();
  }
});
document.getElementById('type-skip').addEventListener('click', setupTyping);

document.getElementById('type-check').addEventListener('click', () => {
  const typed = normalize(typedAnswer);
  const correct = normalize(typingPlayer.name);
  if (!typed) { setFeedback('כתבי קודם את השם 🙂', ''); return; }

  if (typed === correct) {
    const stars = hintUsed ? 2 : 3;
    setStars(typingPlayer.number, stars);
    renderStars();
    setFeedback('מעולה! זיהית נכון! 🎉', 'good');
    setTimeout(setupTyping, 1200);
  } else {
    const dist = levenshtein(typed, correct);
    const threshold = Math.max(1, Math.floor(correct.length * 0.25));
    if (dist <= threshold) {
      setStars(typingPlayer.number, 1);
      renderStars();
      setFeedback('כמעט! תבדקי שוב את האותיות ✏️', 'close');
    } else {
      setFeedback('לא בדיוק... נסי שוב 💪', 'bad');
    }
  }
});

// ===== רישום Service Worker (עבודה אופליין) =====
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./service-worker.js').catch(() => {});
  });
}
