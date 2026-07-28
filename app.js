// ===== מצב כהה / בהיר =====
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  document.getElementById('theme-toggle').textContent = theme === 'dark' ? '☀️' : '🌙';
  localStorage.setItem('hapoelTheme', theme);
}
function initTheme() {
  const saved = localStorage.getItem('hapoelTheme');
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(saved || (prefersDark ? 'dark' : 'light'));
}
document.getElementById('theme-toggle').addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  applyTheme(current === 'dark' ? 'light' : 'dark');
});
initTheme();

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
  if (id === 'match') setupMatch();
  if (id === 'lineup') setupLineup();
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

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function setFeedbackText(elId, text, cls) {
  const el = document.getElementById(elId);
  el.textContent = text;
  el.className = 'feedback' + (cls ? ' ' + cls : '');
}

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
let memoryMode = localStorage.getItem('hapoelMemoryMode') || 'photos';

document.querySelectorAll('#memory-mode-row .mode-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    memoryMode = btn.dataset.mode;
    localStorage.setItem('hapoelMemoryMode', memoryMode);
    setupMemory();
  });
});

function updateMemoryModeUi() {
  document.querySelectorAll('#memory-mode-row .mode-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.mode === memoryMode);
  });
}

function memCardFrontHtml(c) {
  if (c.kind === 'photo') return `<img src="${c.content}" alt="">`;
  if (c.kind === 'number') return `<div class="mem-text mem-num">#${c.content}</div>`;
  return `<div class="mem-text">${c.content}</div>`;
}

function buildMemoryCards(chosen) {
  let cards = [];
  chosen.forEach(p => {
    if (memoryMode === 'number-name') {
      cards.push({ number: p.number, kind: 'number', content: String(p.number) });
      cards.push({ number: p.number, kind: 'text', content: p.name });
    } else if (memoryMode === 'first-last') {
      const { first, last } = splitName(p.name);
      cards.push({ number: p.number, kind: 'text', content: first });
      cards.push({ number: p.number, kind: 'text', content: last });
    } else {
      cards.push({ number: p.number, kind: 'photo', content: p.photos[0] });
      cards.push({ number: p.number, kind: 'photo', content: p.photos[1] });
    }
  });
  return shuffle(cards);
}

function setupMemory() {
  updateMemoryModeUi();
  document.getElementById('memory-win').hidden = true;
  memOpen = [];
  memLocked = false;
  memMatchedCount = 0;

  const chosen = shuffle([...PLAYERS]).slice(0, MEMORY_PAIRS);
  const cards = buildMemoryCards(chosen);

  const grid = document.getElementById('memory-grid');
  grid.innerHTML = '';
  cards.forEach((c, i) => {
    const el = document.createElement('div');
    el.className = 'mem-card';
    el.dataset.number = c.number;
    el.dataset.index = i;
    el.innerHTML = `
      <div class="mem-back">🔴</div>
      <div class="mem-front">${memCardFrontHtml(c)}</div>`;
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

// ===== מסך: לכתוב את השם =====
const KEYBOARD_ROWS = [
  ['ק','ר','א','ט','ו','ן','ם','פ'],
  ['ש','ד','ג','כ','ע','י','ח','ל','ך','ף'],
  ['ז','ס','ב','ה','נ','מ','צ','ת','ץ'],
];
const ALL_LETTERS = KEYBOARD_ROWS.flat();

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

function updateKeyboardHints() {
  const target = typingLevel === 2 ? normalize(typingPlayer.name) : '';
  document.querySelectorAll('#keyboard .kb-key').forEach(k => {
    if (k.classList.contains('space')) { k.classList.remove('kb-in-name'); return; }
    if (target && target.includes(k.textContent)) k.classList.add('kb-in-name');
    else k.classList.remove('kb-in-name');
  });
}

let typingPlayer = null;
let typedAnswer = '';
let hintUsed = false;
let lastPlayerNumber = null;
let typingLevel = Number(localStorage.getItem('hapoelTypingLevel')) || 1;

document.querySelectorAll('#type-level-row .level-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    typingLevel = Number(btn.dataset.level);
    localStorage.setItem('hapoelTypingLevel', String(typingLevel));
    setupTyping();
  });
});

function updateTypingLevelUi() {
  document.querySelectorAll('#type-level-row .level-btn').forEach(b => {
    b.classList.toggle('active', Number(b.dataset.level) === typingLevel);
  });
  document.getElementById('letter-choices').classList.toggle('show', typingLevel === 1);
  document.getElementById('record-row').classList.toggle('show', typingLevel === 1);
  document.getElementById('keyboard').style.display = typingLevel === 1 ? 'none' : '';
  document.getElementById('type-hint').style.display = typingLevel === 1 ? 'none' : '';
  document.getElementById('type-check').style.display = typingLevel === 1 ? 'none' : '';
}

function setupTyping() {
  typingPlayer = pickNextPlayer();
  typedAnswer = '';
  hintUsed = false;
  document.getElementById('type-number').textContent = typingPlayer.number;
  const photo = typingPlayer.photos[Math.floor(Math.random() * typingPlayer.photos.length)];
  document.getElementById('type-photo').src = photo;
  document.getElementById('type-photo').alt = '';
  updateTypingLevelUi();
  updateKeyboardHints();
  resetRecording();
  renderAnswer();
  renderStars();
  setFeedback('', '');
  if (typingLevel === 1) generateLetterChoices();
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

// ===== רמה 1: בחירת אותיות =====
function generateLetterChoices() {
  const container = document.getElementById('letter-choices');
  container.innerHTML = '';
  const target = normalize(typingPlayer.name);
  const idx = typedAnswer.length;
  if (idx >= target.length) return;
  const correctLetter = target[idx];
  const pool = ALL_LETTERS.filter(l => l !== correctLetter);
  const distractors = shuffle([...pool]).slice(0, 4);
  const options = shuffle([correctLetter, ...distractors]);
  options.forEach(letter => {
    const btn = document.createElement('button');
    btn.className = 'letter-choice-btn';
    btn.textContent = letter;
    btn.addEventListener('click', () => {
      if (letter === correctLetter) {
        typedAnswer += letter;
        renderAnswer();
        if (typedAnswer.length >= target.length) {
          setTimeout(() => document.getElementById('type-check').click(), 150);
        } else {
          generateLetterChoices();
        }
      } else {
        btn.classList.add('wrong-flash');
        setTimeout(() => btn.classList.remove('wrong-flash'), 300);
      }
    });
    container.appendChild(btn);
  });
}

// ===== רמה 1: הקלטת קול (תרגול הגייה, ללא בדיקה) =====
let mediaRecorder = null;
let recordedChunks = [];
let recordedUrl = null;
let audioEl = null;

function resetRecording() {
  if (recordedUrl) { URL.revokeObjectURL(recordedUrl); recordedUrl = null; }
  recordedChunks = [];
  if (mediaRecorder && mediaRecorder.state !== 'inactive') { try { mediaRecorder.stop(); } catch (e) {} }
  mediaRecorder = null;
  const recordBtn = document.getElementById('record-btn');
  const playBtn = document.getElementById('play-btn');
  recordBtn.classList.remove('recording');
  recordBtn.textContent = '🎤 להקליט את עצמי אומר/ת את השם';
  playBtn.disabled = true;
}

document.getElementById('record-btn').addEventListener('click', async function () {
  if (this.classList.contains('recording')) {
    mediaRecorder && mediaRecorder.stop();
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    recordedChunks = [];
    mediaRecorder = new MediaRecorder(stream);
    mediaRecorder.ondataavailable = e => { if (e.data.size > 0) recordedChunks.push(e.data); };
    mediaRecorder.onstop = () => {
      if (recordedUrl) URL.revokeObjectURL(recordedUrl);
      const blob = new Blob(recordedChunks, { type: 'audio/webm' });
      recordedUrl = URL.createObjectURL(blob);
      document.getElementById('play-btn').disabled = false;
      document.getElementById('record-btn').classList.remove('recording');
      document.getElementById('record-btn').textContent = '🎤 להקליט שוב';
      stream.getTracks().forEach(t => t.stop());
    };
    mediaRecorder.start();
    this.classList.add('recording');
    this.textContent = '⏹ עצירה';
  } catch (err) {
    setFeedback('אין גישה למיקרופון 🎤', 'bad');
  }
});
document.getElementById('play-btn').addEventListener('click', () => {
  if (!recordedUrl) return;
  if (!audioEl) audioEl = new Audio();
  audioEl.src = recordedUrl;
  audioEl.play().catch(() => {});
});

function renderAnswer() {
  const el = document.getElementById('answer-display');
  if (typingLevel === 2 && typedAnswer) {
    const target = normalize(typingPlayer.name);
    let html = '';
    let ni = 0;
    for (let i = 0; i < typedAnswer.length; i++) {
      const c = typedAnswer[i];
      if (/[\s"'׳״]/.test(c)) { html += c; continue; }
      const isHit = c === target[ni];
      html += `<span class="letter ${isHit ? 'hit' : 'miss'}">${c}</span>`;
      ni++;
    }
    el.innerHTML = html || '&nbsp;';
  } else {
    el.textContent = typedAnswer || ' ';
  }
}
function renderStars() {
  const s = getStars(typingPlayer.number);
  document.getElementById('type-stars').textContent = '⭐'.repeat(s) + '☆'.repeat(3 - s);
}
function setFeedback(text, cls) { setFeedbackText('type-feedback', text, cls); }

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
  if (typingLevel === 1) generateLetterChoices();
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

function starsForCorrect() {
  if (typingLevel === 1) return 1;
  if (typingLevel === 2) return hintUsed ? 1 : 2;
  return hintUsed ? 2 : 3;
}

document.getElementById('type-check').addEventListener('click', () => {
  const typed = normalize(typedAnswer);
  const correct = normalize(typingPlayer.name);
  if (!typed) { setFeedback('כתבי קודם את השם 🙂', ''); return; }

  if (typed === correct) {
    const stars = starsForCorrect();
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

// ===== מסך: משחק התאמה =====
const MATCH_TYPES = ['numberToName', 'numberToPhoto', 'photoToName', 'photoToNumber', 'nameToNumber', 'nameToPhoto'];
let matchScore = 0;
let matchCurrent = null;

function setupMatch() {
  matchScore = 0;
  document.getElementById('match-score').textContent = matchScore;
  nextMatchRound();
}

function nextMatchRound() {
  setFeedbackText('match-feedback', '', '');
  const type = MATCH_TYPES[Math.floor(Math.random() * MATCH_TYPES.length)];
  const target = PLAYERS[Math.floor(Math.random() * PLAYERS.length)];
  const distractors = shuffle(PLAYERS.filter(p => p.number !== target.number)).slice(0, 3);
  const options = shuffle([target, ...distractors]);
  matchCurrent = { type, target };

  const qEl = document.getElementById('match-question');
  const visualEl = document.getElementById('match-prompt-visual');
  const optsEl = document.getElementById('match-options');
  optsEl.innerHTML = '';

  let renderOption;
  switch (type) {
    case 'numberToName':
      qEl.textContent = 'מי השחקן עם המספר הזה?';
      visualEl.innerHTML = `<div class="match-big-number">#${target.number}</div>`;
      renderOption = (p, btn) => { btn.textContent = p.name; };
      break;
    case 'numberToPhoto':
      qEl.textContent = 'איזו תמונה שייכת למספר הזה?';
      visualEl.innerHTML = `<div class="match-big-number">#${target.number}</div>`;
      renderOption = (p, btn) => { btn.innerHTML = `<img src="${p.photos[0]}" alt="">`; };
      break;
    case 'photoToName':
      qEl.textContent = 'מי השחקן בתמונה?';
      visualEl.innerHTML = `<img src="${target.photos[Math.floor(Math.random() * target.photos.length)]}" alt="">`;
      renderOption = (p, btn) => { btn.textContent = p.name; };
      break;
    case 'photoToNumber':
      qEl.textContent = 'מה המספר של השחקן בתמונה?';
      visualEl.innerHTML = `<img src="${target.photos[Math.floor(Math.random() * target.photos.length)]}" alt="">`;
      renderOption = (p, btn) => { btn.textContent = '#' + p.number; };
      break;
    case 'nameToNumber':
      qEl.textContent = 'מה המספר של השחקן הזה?';
      visualEl.innerHTML = `<div class="match-big-name">${target.name}</div>`;
      renderOption = (p, btn) => { btn.textContent = '#' + p.number; };
      break;
    case 'nameToPhoto':
      qEl.textContent = 'איזו תמונה שייכת לשחקן הזה?';
      visualEl.innerHTML = `<div class="match-big-name">${target.name}</div>`;
      renderOption = (p, btn) => { btn.innerHTML = `<img src="${p.photos[0]}" alt="">`; };
      break;
  }

  options.forEach(p => {
    const btn = document.createElement('button');
    btn.className = 'match-opt';
    btn.dataset.number = p.number;
    renderOption(p, btn);
    btn.addEventListener('click', () => onMatchAnswer(p, btn));
    optsEl.appendChild(btn);
  });
}

function onMatchAnswer(chosen, btn) {
  const buttons = document.querySelectorAll('#match-options .match-opt');
  buttons.forEach(b => b.disabled = true);
  const correct = chosen.number === matchCurrent.target.number;
  btn.classList.add(correct ? 'correct' : 'wrong');
  if (!correct) {
    buttons.forEach(b => {
      if (Number(b.dataset.number) === matchCurrent.target.number) b.classList.add('correct');
    });
    setFeedbackText('match-feedback', 'לא בדיוק... נסי שוב בסיבוב הבא 💪', 'bad');
  } else {
    matchScore++;
    document.getElementById('match-score').textContent = matchScore;
    setFeedbackText('match-feedback', 'מעולה! 🎉', 'good');
  }
  setTimeout(nextMatchRound, 1300);
}

// ===== מסך: בניית הרכב =====
const LINEUP_SLOTS = [
  { id: 'gk',   label: 'שוער',       role: 'GK',  top: '92%', left: '50%' },
  { id: 'lb',   label: 'מגן',        role: 'DEF', top: '74%', left: '15%' },
  { id: 'cb1',  label: 'בלם',        role: 'DEF', top: '80%', left: '38%' },
  { id: 'cb2',  label: 'בלם',        role: 'DEF', top: '80%', left: '62%' },
  { id: 'rb',   label: 'מגן',        role: 'DEF', top: '74%', left: '85%' },
  { id: 'dm1',  label: 'קשר הגנתי',  role: 'MID', top: '56%', left: '38%' },
  { id: 'dm2',  label: 'קשר הגנתי',  role: 'MID', top: '56%', left: '62%' },
  { id: 'lw',   label: 'כנף',        role: 'MID', top: '32%', left: '15%' },
  { id: 'am10', label: '10',         role: 'MID', top: '30%', left: '50%' },
  { id: 'rw',   label: 'כנף',        role: 'MID', top: '32%', left: '85%' },
  { id: 'st',   label: 'חלוץ',       role: 'FWD', top: '10%', left: '50%' },
];

function loadLineup() {
  try { return JSON.parse(localStorage.getItem('hapoelLineup') || '{}'); }
  catch (e) { return {}; }
}
function saveLineup() { localStorage.setItem('hapoelLineup', JSON.stringify(lineupAssignments)); }
let lineupAssignments = loadLineup();

function setupLineup() { renderPitch(); }

function renderPitch() {
  const pitch = document.getElementById('pitch');
  pitch.innerHTML = '';
  LINEUP_SLOTS.forEach(slot => {
    const assignedNum = lineupAssignments[slot.id];
    const player = assignedNum ? PLAYERS.find(p => p.number === assignedNum) : null;
    const el = document.createElement('div');
    el.className = 'slot' + (player ? ' filled' : '');
    el.style.top = slot.top;
    el.style.left = slot.left;
    el.innerHTML = `
      <div class="slot-circle">${player ? `<img src="${player.photos[0]}" alt="">` : `<span class="slot-placeholder">➕</span>`}</div>
      <div class="slot-label">${slot.label}</div>
      ${player ? `<div class="slot-name">${player.name}</div>` : ''}
    `;
    el.addEventListener('click', () => openPicker(slot));
    pitch.appendChild(el);
  });
  const filledCount = LINEUP_SLOTS.filter(s => lineupAssignments[s.id]).length;
  document.getElementById('lineup-complete').hidden = filledCount < LINEUP_SLOTS.length;
}

function openPicker(slot) {
  const overlay = document.getElementById('picker-overlay');
  const list = document.getElementById('picker-list');
  document.getElementById('picker-title').textContent = 'בחר/י ' + slot.label;
  list.innerHTML = '';

  const usedNumbers = new Set(Object.values(lineupAssignments));
  const eligible = PLAYERS.filter(p => p.roles.includes(slot.role));

  if (lineupAssignments[slot.id]) {
    const removeBtn = document.createElement('button');
    removeBtn.className = 'picker-remove';
    removeBtn.style.gridColumn = '1 / -1';
    removeBtn.textContent = '✕ הסר שחקן מהעמדה';
    removeBtn.addEventListener('click', () => {
      delete lineupAssignments[slot.id];
      saveLineup();
      renderPitch();
      closePicker();
    });
    list.appendChild(removeBtn);
  }

  eligible.forEach(p => {
    const takenElsewhere = usedNumbers.has(p.number) && lineupAssignments[slot.id] !== p.number;
    const item = document.createElement('div');
    item.className = 'picker-item' + (takenElsewhere ? ' taken' : '') + (lineupAssignments[slot.id] === p.number ? ' current' : '');
    item.innerHTML = `<img src="${p.photos[0]}" alt=""><div class="picker-item-name">#${p.number} ${p.name}</div>`;
    if (!takenElsewhere) {
      item.addEventListener('click', () => {
        Object.keys(lineupAssignments).forEach(sid => {
          if (lineupAssignments[sid] === p.number) delete lineupAssignments[sid];
        });
        lineupAssignments[slot.id] = p.number;
        saveLineup();
        renderPitch();
        closePicker();
      });
    }
    list.appendChild(item);
  });

  if (!eligible.length) {
    const empty = document.createElement('div');
    empty.className = 'picker-empty';
    empty.textContent = 'אין שחקנים מתאימים';
    list.appendChild(empty);
  }

  overlay.hidden = false;
}
function closePicker() { document.getElementById('picker-overlay').hidden = true; }
document.getElementById('picker-close').addEventListener('click', closePicker);
document.getElementById('picker-overlay').addEventListener('click', (e) => {
  if (e.target.id === 'picker-overlay') closePicker();
});
document.getElementById('lineup-reset').addEventListener('click', () => {
  lineupAssignments = {};
  saveLineup();
  renderPitch();
});

// ===== רישום Service Worker (עבודה אופליין) =====
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./service-worker.js').catch(() => {});
  });
}
