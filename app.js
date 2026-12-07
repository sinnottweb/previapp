/**
 * PreviAPP - app.js
 * Lógica completa de la SPA: navegación, localStorage, Web Audio API,
 * vibración y los 5 juegos (Pass & Play).
 * 100% offline, sin dependencias externas.
 */

'use strict';

// ============================================================================
// ESTADO GLOBAL
// ============================================================================
const STORAGE_KEY = 'previapp_v1';

const AVATARS = [
  '😎','🥸','🤪','🧐','🤓','🤠','🥳','😈','👻','🤡',
  '💩','👹','👺','🤖','🎃','😺','🐸','🐵','🦊','🐻',
  '🐯','🦁','🐮','🐷','🐔','🐥','🦆','🦅','🦉','🦇',
];

// Paleta arcoíris para la ruleta (estilo Preguntados)
const RAINBOW = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899'];

const DEFAULTS = {
  impostor: { count: 1, place: null, impostors: [], current: 0, phase: 'setup', votes: {}, votedBy: [], debateEnd: 0, debateRunning: false, debateStart: 0, debatePausedAt: 0 },
  bomba: { phase: 'idle', prompt: null, currentHolder: 0, endTime: 0, startTime: 0, timerId: null, tickId: null, loser: null },
  probable: { phase: 'idle', question: null, current: 0, votes: {}, votedBy: [] },
  mimica: { phase: 'setup', teamA: [], teamB: [], scoreA: 0, scoreB: 0, turn: 'A', cardIndex: 0, cards: [], timerId: null, timeLeft: 60 },
  verdad: { phase: 'idle', selected: null, choice: null },
  trivia: { phase: 'setup', teamA: [], teamB: [], scoreA: 0, scoreB: 0, turn: 'A', round: 'A', category: 'mix', difficulty: 'mix', pool: [], queue: [], index: 0, selected: null, answered: false, roundTimeLeft: 60, timerId: null, advanceId: null, readyLockUntil: 0, lastPoints: 0 },
};

let state = {
  players: [],
  audioReady: false,
  games: JSON.parse(JSON.stringify(DEFAULTS)),
};

// Modo de La Bomba: 'normal' o 'turbina'. Se recuerda entre sesiones.
let bombaMode = 'normal';
try {
  if (localStorage.getItem('previapp_bomba_mode') === 'turbina') bombaMode = 'turbina';
} catch (e) { /* localStorage no disponible */ }

// Token para cancelar la animación de la ruleta al salir de la pantalla.
let rouletteSpinToken = 0;

// ============================================================================
// REFERENCIAS DOM
// ============================================================================
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

const screens = $$('.screen');

// Lobby
const $inputNewPlayer = $('#input-new-player');
const $btnAddPlayer = $('#btn-add-player');
const $listPlayers = $('#list-players');
const $emptyPlayers = $('#empty-players');
const $btnLobbyToHub = $('#btn-lobby-to-hub');
const $btnLobbyReset = $('#btn-lobby-reset');
const $btnLobbyRules = $('#btn-lobby-rules');

// Hub
const $btnHubBack = $('#btn-hub-back');
const $btnHubScoreboard = $('#btn-hub-scoreboard');
const $listGames = $('#list-games');

// Impostor
const $impSetup = $('#impostor-setup');
const $impReveal = $('#impostor-reveal');
const $impDebate = $('#impostor-debate');
const $impVote = $('#impostor-vote');
const $impResult = $('#impostor-result');
const $impCount = $('#impostor-count');
const $btnImpStart = $('#btn-impostor-start');
const $btnImpReveal = $('#btn-impostor-reveal');
const $btnImpRevealDone = $('#btn-impostor-reveal-done');
const $btnImpDebatePause = $('#btn-impostor-debate-pause');
const $btnImpDebateEnd = $('#btn-impostor-debate-end');
const $btnImpVote = $('#btn-impostor-vote');
const $btnImpPlayAgain = $('#btn-impostor-playagain');
const $btnImpMenu = $('#btn-impostor-menu');
const $revealPlayerName = $('#reveal-player-name span');
const $revealInstruction = $('#reveal-instruction');
const $revealRole = $('#reveal-role');
const $impDebateTime = $('#impostor-debate-time');
const $impVoteList = $('#list-impostor-votes');
const $impVoteProgress = $('#impostor-vote-progress');
const $impVoteTitle = $('#impostor-vote-title');
const $impResultBanner = $('#impostor-result-banner');
const $impResultTitle = $('#impostor-result-title');
const $impResultSecret = $('#impostor-result-secret');

// Bomba
const $btnBombaStart = $('#btn-bomba-start');
const $btnBombaNext = $('#btn-bomba-next');
const $bombaPrompt = $('#bomba-prompt');
const $bombaTimer = $('#bomba-timer');
const $bombaHint = $('#bomba-hint');
const $bombaBomb = $('#bomba-emoji');
const $bombaHolder = $('#bomba-holder');
const $bombaResult = $('#bomba-result');
const $bombaResultBanner = $('#bomba-result-banner');
const $bombaResultTitle = $('#bomba-result-title');
const $bombaResultLoser = $('#bomba-result-loser');
const $bombaExploded = $('#bomba-exploded');
const $bombaModeSelect = $('#bomba-mode-select');
const $bombaModeBadge = $('#bomba-mode-badge');
const $bombaModeNote = $('#bomba-mode-note');
const $btnBombaModeNormal = $('#btn-bomba-mode-normal');
const $btnBombaModeTurbina = $('#btn-bomba-mode-turbina');

// Probable
const $probQuestion = $('#probable-question-stage');
const $probVote = $('#probable-vote-stage');
const $probResult = $('#probable-result-stage');
const $probQuestionText = $('#probable-question-text');
const $probVotePlayer = $('#probable-vote-player');
const $probVoteList = $('#list-probable-votes');
const $probVoteProgress = $('#probable-vote-progress');
const $probPodium = $('#probable-podium');
const $probResultText = $('#probable-result-text');
const $btnProbStartVote = $('#btn-probable-start-vote');
const $btnProbNext = $('#btn-probable-next');
const $btnProbMenu = $('#btn-probable-menu');

// Mimica
const $mimSetup = $('#mimica-setup');
const $mimPlay = $('#mimica-play');
const $mimResult = $('#mimica-result');
const $mimTeams = $('#mimica-teams');
const $mimConcept = $('#mimica-concept');
const $mimRestriction = $('#mimica-restriction');
const $mimTimer = $('#mimica-timer');
const $mimTurnLabel = $('#mimica-turn-label');
const $btnMimShuffle = $('#btn-mimica-shuffle');
const $btnMimStart = $('#btn-mimica-start');
const $btnMimCorrect = $('#btn-mimica-correct');
const $btnMimPass = $('#btn-mimica-pass');
const $btnMimNext = $('#btn-mimica-next');
const $btnMimMenu = $('#btn-mimica-menu');
const $mimScoreA = $('#mimica .team-score-a');
const $mimScoreB = $('#mimica .team-score-b');
const $mimWinner = $('#mimica-winner-text');

// Verdad / Reto / Trago
const $rouletteCanvas = $('#roulette-canvas');
const $btnRouletteSpin = $('#btn-roulette-spin');
const $rouletteSelected = $('#roulette-selected');
const $verdadOptions = $('#verdad-options');
const $verdadOptionsTitle = $('#verdad-options-title');
const $verdadSelectedName = $('#verdad-selected-name');
const $btnVerdadTruth = $('#btn-verdad-truth');
const $btnVerdadDare = $('#btn-verdad-dare');
const $btnVerdadDrink = $('#btn-verdad-drink');
const $btnVerdadReset = $('#btn-verdad-reset');
const $verdadContent = $('#verdad-content');
const $verdadContentTitle = $('#verdad-content-title');
const $verdadContentText = $('#verdad-content-text');
const $btnVerdadDone = $('#btn-verdad-done');

// Duelo de Cerebros (trivia)
const $triviaSetup = $('#trivia-setup');
const $triviaPlay = $('#trivia-play');
const $triviaResult = $('#trivia-result');
const $triviaTeams = $('#trivia-teams');
const $triviaCats = $('#trivia-categories');
const $triviaDiffs = $('#trivia-difficulties');
const $triviaTurnLabel = $('#trivia-turn-label');
const $triviaScoreA = $('#trivia-score-a');
const $triviaScoreB = $('#trivia-score-b');
const $triviaProgress = $('#trivia-progress-text');
const $triviaTimer = $('#trivia-timer');
const $triviaType = $('#trivia-type');
const $triviaQuestion = $('#trivia-question');
const $triviaOptions = $('#trivia-options');
const $triviaFeedback = $('#trivia-feedback');
const $triviaRoundIntro = $('#trivia-round-intro');
const $triviaQuestionStage = $('#trivia-question-stage');
const $triviaRoundBadge = $('#trivia-round-badge');
const $triviaRoundTitle = $('#trivia-round-title');
const $triviaRoundDesc = $('#trivia-round-desc');
const $triviaRoundScore = $('#trivia-round-score');
const $btnTriviaRoundStart = $('#btn-trivia-round-start');
const $triviaResultA = $('#trivia-result-a');
const $triviaResultB = $('#trivia-result-b');
const $triviaWinner = $('#trivia-winner-text');
const $btnTriviaShuffle = $('#btn-trivia-shuffle');
const $btnTriviaStart = $('#btn-trivia-start');
const $btnTriviaPlayAgain = $('#btn-trivia-playagain');
const $btnTriviaMenu = $('#btn-trivia-menu');

// Modal
const $modalRules = $('#modal-rules');
const $modalClose = $('#btn-modal-close');
const $modalTitle = $('#modal-rules-title');
const $modalContent = $('#modal-rules-content');

// ============================================================================
// AUDIO (Web Audio API sintetizador nativo)
// ============================================================================
let audioCtx = null;

function ensureAudio() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  state.audioReady = true;
}

function playTone(freq, type = 'sine', duration = 0.15, volume = 0.12, when = null) {
  if (!audioCtx) return;
  const startTime = when || audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);
  gain.gain.setValueAtTime(volume, startTime);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration);
}

function playNoise(duration = 0.6, volume = 0.08) {
  if (!audioCtx) return;
  const startTime = audioCtx.currentTime;
  const bufferSize = audioCtx.sampleRate * duration;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(volume, startTime);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
  noise.connect(gain);
  gain.connect(audioCtx.destination);
  noise.start(startTime);
  noise.stop(startTime + duration);
}

function playTick() { ensureAudio(); playTone(900, 'square', 0.04, 0.06); }
function playTack() { ensureAudio(); playTone(600, 'square', 0.04, 0.06); }
// Tic-tac de urgencia: sube de tono y volumen a medida que se acerca el final.
function playUrgentTick(intensity = 0) {
  ensureAudio();
  if (!audioCtx) return;
  const freq = 780 + intensity * 950;
  playTone(freq, 'square', 0.07, 0.12 + intensity * 0.05);
  playTone(freq * 1.5, 'square', 0.05, 0.06, audioCtx.currentTime + 0.07);
}
function playCorrect() { ensureAudio(); playTone(880, 'sine', 0.12); setTimeout(() => playTone(1320, 'sine', 0.2), 100); }
function playError() { ensureAudio(); playTone(180, 'sawtooth', 0.4, 0.15); }
function playGong() { ensureAudio(); playTone(110, 'sine', 1.2, 0.18); setTimeout(() => playTone(82, 'sine', 1.2, 0.12), 150); playNoise(1.2, 0.05); }
function playExplosion() { ensureAudio(); playTone(100, 'sawtooth', 0.6, 0.2); setTimeout(() => playTone(60, 'sawtooth', 0.8, 0.25), 100); playNoise(1.2, 0.12); }

function vibrate(ms) {
  if (navigator.vibrate) navigator.vibrate(ms);
}

// ============================================================================
// PERSISTENCIA localStorage
// ============================================================================
function savePlayers() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.players));
  } catch (e) {
    console.warn('No se pudo guardar en localStorage', e);
  }
}

function loadPlayers() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      state.players = JSON.parse(raw);
      // asegurar campos
      state.players = state.players.map((p, i) => ({
        id: p.id != null ? p.id : i,
        name: p.name || 'Jugador',
        emoji: p.emoji || pickRandomAvatar(),
        score: p.score != null ? p.score : 0,
        punish: p.punish != null ? p.punish : 0,
      }));
    }
  } catch (e) {
    console.warn('No se pudo leer localStorage', e);
    state.players = [];
  }
}

function pickRandomAvatar() {
  return AVATARS[Math.floor(Math.random() * AVATARS.length)];
}

// ============================================================================
// NAVEGACIÓN DE PANTALLAS
// ============================================================================
function showScreen(id) {
  screens.forEach((s) => s.classList.remove('active'));
  const target = $(`#screen-${id}`);
  if (target) target.classList.add('active');
  // scroll al inicio
  window.scrollTo(0, 0);
  document.body.scrollTop = 0;
}

function navigate(id) {
  // Al volver al menú, reiniciar por completo el juego que estaba abierto
  // (detiene temporizadores, animaciones y borra el estado de la partida).
  if (id === 'hub' && state.currentGame) resetCurrentGame();
  state.currentScreen = id;
  showScreen(id);
}

function resetCurrentGame() {
  const key = state.currentGame;
  if (!key || !state.games[key]) return;
  const g = state.games[key];
  // Detener temporizadores / animaciones activas
  if (g.timerId) { clearInterval(g.timerId); g.timerId = null; }
  if (g.advanceId) { clearTimeout(g.advanceId); g.advanceId = null; }
  if (key === 'bomba') g.phase = 'idle';
  if (key === 'impostor') g.debateRunning = false;
  if (key === 'verdad') rouletteSpinToken++;
  // Resetear solo ese juego a sus valores iniciales
  state.games[key] = JSON.parse(JSON.stringify(DEFAULTS[key]));
  state.currentGame = null;
}

// ============================================================================
// LOBBY: GESTOR DE PARTICIPANTES
// ============================================================================
function renderLobby() {
  $listPlayers.innerHTML = '';
  if (state.players.length === 0) {
    $emptyPlayers.classList.remove('hidden');
  } else {
    $emptyPlayers.classList.add('hidden');
    state.players.forEach((p, idx) => {
      const el = document.createElement('div');
      el.className = 'player-item';
      el.innerHTML = `
        <div class="player-info">
          <div class="player-avatar">${p.emoji}</div>
          <div>
            <div class="player-name">${escapeHtml(p.name)}</div>
          </div>
        </div>
        <div class="player-score">${p.score} pts${p.punish ? ` · ${p.punish} castigo` : ''}</div>
        <div class="player-actions">
          <button class="icon-btn" data-action="edit" data-idx="${idx}" title="Editar">✏️</button>
          <button class="icon-btn" data-action="delete" data-idx="${idx}" title="Eliminar">🗑️</button>
        </div>
      `;
      $listPlayers.appendChild(el);
    });
  }
  $btnLobbyToHub.disabled = state.players.length < 3;
  if (state.players.length < 3) {
    $btnLobbyToHub.classList.add('btn-outline');
    $btnLobbyToHub.classList.remove('btn-primary');
    $btnLobbyToHub.textContent = 'Agregá al menos 3 jugadores';
  } else {
    $btnLobbyToHub.classList.remove('btn-outline');
    $btnLobbyToHub.classList.add('btn-primary');
    $btnLobbyToHub.textContent = 'Ir a Elegir Juego';
  }
}

function addPlayer(name) {
  const trimmed = name.trim();
  if (!trimmed) return;
  if (state.players.length >= 15) return;
  state.players.push({
    id: Date.now(),
    name: trimmed,
    emoji: pickRandomAvatar(),
    score: 0,
    punish: 0,
  });
  savePlayers();
  renderLobby();
}

function editPlayer(idx, newName) {
  const trimmed = newName.trim();
  if (!trimmed) return;
  state.players[idx].name = trimmed;
  state.players[idx].emoji = pickRandomAvatar();
  savePlayers();
  renderLobby();
}

function deletePlayer(idx) {
  state.players.splice(idx, 1);
  savePlayers();
  renderLobby();
}

// ============================================================================
// HUB: SELECTOR DE JUEGOS
// ============================================================================
function renderHub() {
  $listGames.innerHTML = '';
  const games = [
    { key: 'impostor', ...PREVIAPP_DATA.impostor },
    { key: 'bomba', ...PREVIAPP_DATA.bomba },
    { key: 'probable', ...PREVIAPP_DATA.probable },
    { key: 'mimica', ...PREVIAPP_DATA.mimica },
    { key: 'verdad', ...PREVIAPP_DATA.verdad },
    { key: 'trivia', ...PREVIAPP_DATA.trivia },
  ];
  games.forEach((g) => {
    const el = document.createElement('div');
    el.className = 'game-card';
    el.dataset.key = g.key;
    el.innerHTML = `
      <div class="game-header">
        <div class="game-icon">${g.icon}</div>
        <div class="game-meta">${g.minPlayers}+ jugadores</div>
      </div>
      <h3>${escapeHtml(g.title)}</h3>
      <p>${getGameOneLiner(g.key)}</p>
    `;
    el.addEventListener('click', () => openGame(g.key));
    $listGames.appendChild(el);
  });
}

function getGameOneLiner(key) {
  const lines = {
    impostor: 'Roles ocultos: inocentes conocen el lugar, el impostor no.',
    bomba: 'Pasá rápido diciendo palabras antes de que explote.',
    probable: 'Votá en secreto quién encaja más con la pregunta.',
    mimica: 'Equipos A vs B: mímica y sonidos contra el reloj.',
    verdad: 'Ruleta: elegí entre verdad, reto o trago.',
    trivia: 'Trivia por equipos: 60 segundos cada uno, temáticas y dificultad.',
  };
  return lines[key] || '';
}

// ============================================================================
// TABLA DE POSICIONES GENERAL
// ============================================================================
function showScoreboard() {
  const sorted = [...state.players].sort((a, b) => b.score - a.score);
  let html = '<div class="label">Tabla de posiciones de la noche</div>';
  html += '<h2>Posiciones</h2>';
  html += '<div style="flex:1; overflow-y:auto;">';
  sorted.forEach((p, i) => {
    const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`;
    html += `
      <div class="score-row">
        <div style="display:flex; align-items:center; gap:10px; flex:1;">
          <span style="font-size:1.5rem;">${medal}</span>
          <span class="score-name">${escapeHtml(p.name)}</span>
        </div>
        <div style="display:flex; gap:12px;">
          <span class="score-value">${p.score}</span>
          <span class="score-punish">${p.punish > 0 ? p.punish + ' castigo' : ''}</span>
        </div>
      </div>
    `;
  });
  html += '</div>';
  $modalTitle.textContent = 'Tabla de posiciones';
  $modalContent.innerHTML = html;
  $modalRules.classList.add('active');
}

// ============================================================================
// UTILIDADES
// ============================================================================
function escapeHtml(t) {
  const d = document.createElement('div');
  d.textContent = t;
  return d.innerHTML;
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

// ============================================================================
// JUEGO 1: EL IMPOSTOR
// ============================================================================
function openGame(key) {
  ensureAudio();
  resetGameState(key);
  state.currentGame = key;

  if (key === 'impostor') {
    renderImpostorSetup();
    navigate('impostor');
  } else if (key === 'bomba') {
    renderBombaIdle();
    navigate('bomba');
  } else if (key === 'probable') {
    navigate('probable');
    showProbableQuestion();
  } else if (key === 'mimica') {
    setupMimicaTeams();
    navigate('mimica');
  } else if (key === 'verdad') {
    navigate('verdad');
    resetVerdadUI();
  } else if (key === 'trivia') {
    setupTriviaTeams();
    navigate('trivia');
  }
}

function resetGameState(key) {
  state.games = JSON.parse(JSON.stringify(DEFAULTS));
}

// ---------- Impostor: setup ----------
function renderImpostorSetup() {
  $impSetup.classList.remove('hidden');
  $impReveal.classList.add('hidden');
  $impDebate.classList.add('hidden');
  $impVote.classList.add('hidden');
  $impResult.classList.add('hidden');
}

// ---------- Impostor: iniciar ----------
function startImpostor() {
  const count = parseInt($impCount.value, 10) || 1;
  const data = PREVIAPP_DATA.impostor;
  const place = pickRandom(data.places);
  const g = state.games.impostor;
  g.count = count;
  g.place = place;
  g.phase = 'reveal';
  g.current = 0;
  g.votes = {};
  g.votedBy = [];

  // asignar impostores al azar
  const idxs = state.players.map((_, i) => i);
  shuffleInPlace(idxs);
  g.impostors = idxs.slice(0, count);

  renderImpostorReveal();
}

function renderImpostorReveal() {
  const g = state.games.impostor;

  $impSetup.classList.add('hidden');
  $impReveal.classList.remove('hidden');
  $impDebate.classList.add('hidden');
  $impVote.classList.add('hidden');
  $impResult.classList.add('hidden');

  const player = state.players[g.current];
  $revealPlayerName.textContent = player.name;
  $revealInstruction.textContent = 'Tocá "Ver mi rol" para descubrirlo. Después tocá "Siguiente jugador" para pasarle el celular.';
  $revealRole.classList.remove('innocent', 'impostor');
  $revealRole.style.display = 'none';
  $btnImpReveal.classList.remove('hidden');
  $btnImpReveal.textContent = 'Ver mi rol';
  $btnImpRevealDone.classList.add('hidden');

  // Un toque revela el rol y lo deja fijo en pantalla.
  $btnImpReveal.onclick = () => {
    revealImpostorRole();
  };

  // Botón separado, debajo, para pasar al siguiente jugador.
  $btnImpRevealDone.onclick = () => {
    hideImpostorRole();
    nextImpostorReveal();
  };
}

function revealImpostorRole() {
  const g = state.games.impostor;
  const isImp = g.impostors.includes(g.current);
  const gdata = PREVIAPP_DATA.impostor;
  $revealRole.style.display = 'block';
  if (isImp) {
    $revealRole.classList.add('impostor');
    $revealRole.innerHTML = 'SOS EL IMPOSTOR<br><span style="opacity:0.85;font-size:0.9em;">(Categoría: ' + escapeHtml(g.place.category) + ')</span>';
  } else {
    $revealRole.classList.add('innocent');
    $revealRole.innerHTML = escapeHtml(g.place.name) + '<br><span style="opacity:0.85;font-size:0.9em;">(' + escapeHtml(g.place.category) + ')</span>';
  }
  $btnImpReveal.classList.add('hidden');
  $btnImpRevealDone.classList.remove('hidden');
  playCorrect();
  vibrate(80);
}

function hideImpostorRole() {
  $revealRole.style.display = 'none';
  $revealRole.classList.remove('innocent', 'impostor');
  $btnImpReveal.classList.remove('hidden');
  $btnImpRevealDone.classList.add('hidden');
}

function nextImpostorReveal() {
  const g = state.games.impostor;
  g.current++;
  if (g.current < state.players.length) {
    renderImpostorReveal();
  } else {
    startImpostorDebate();
  }
}

// ---------- Impostor: debate ----------
function startImpostorDebate() {
  const g = state.games.impostor;
  g.phase = 'debate';
  g.debateRunning = true;
  const now = Date.now();
  g.debateStart = now;
  g.debatePausedAt = 0;
  g.debateEnd = now + 4 * 60 * 1000; // 4 minutos

  $impReveal.classList.add('hidden');
  $impDebate.classList.remove('hidden');
  $impVote.classList.add('hidden');
  $impResult.classList.add('hidden');

  $btnImpDebatePause.textContent = 'Pausar';
  playGong();
  runImpostorDebateTimer();
}

function runImpostorDebateTimer() {
  const g = state.games.impostor;
  if (!g.debateRunning) return;
  const now = Date.now();
  const remaining = Math.max(0, g.debateEnd - now);
  $impDebateTime.textContent = formatTime(remaining / 1000);
  if (remaining <= 0) {
    g.debateRunning = false;
    $impDebateTime.textContent = '0:00';
    playError();
    vibrate(200);
    return;
  }
  requestAnimationFrame(runImpostorDebateTimer);
}

$btnImpDebatePause.addEventListener('click', () => {
  const g = state.games.impostor;
  if (g.debateRunning) {
    g.debateRunning = false;
    g.debatePausedAt = Date.now();
    $btnImpDebatePause.textContent = 'Reanudar';
  } else {
    const pausedFor = Date.now() - g.debatePausedAt;
    g.debateEnd += pausedFor;
    g.debatePausedAt = 0;
    g.debateRunning = true;
    $btnImpDebatePause.textContent = 'Pausar';
    runImpostorDebateTimer();
  }
});

$btnImpDebateEnd.addEventListener('click', () => {
  const g = state.games.impostor;
  g.debateRunning = false;
  openImpostorVote();
});

function openImpostorVote() {
  const g = state.games.impostor;
  g.phase = 'vote';
  g.votes = {};
  g.votedBy = [];

  $impDebate.classList.add('hidden');
  $impVote.classList.remove('hidden');
  $impResult.classList.add('hidden');

  $impVoteTitle.textContent = '¿Quién es el impostor?';
  renderImpostorVoteList();
}

function renderImpostorVoteList() {
  const g = state.games.impostor;
  $impVoteList.innerHTML = '';
  const votantes = state.players.map((_, i) => i);
  const pendientes = votantes.filter((i) => !g.votedBy.includes(i));
  if (pendientes.length === 0) {
    showImpostorResult();
    return;
  }
  const currentVoter = pendientes[0];
  const currentVote = g.votes[currentVoter];
  state.players.forEach((p, idx) => {
    const selected = currentVote === idx;
    const el = document.createElement('div');
    el.className = 'vote-item' + (selected ? ' selected' : '');
    el.innerHTML = `
      <div class="vote-avatar">${p.emoji}</div>
      <div class="vote-name">${escapeHtml(p.name)}</div>
    `;
    el.onclick = () => {
      // seleccionar candidato (se resalta); se confirma con el botón
      g.votes[currentVoter] = idx;
      savePlayers();
      renderImpostorVoteList();
    };
    $impVoteList.appendChild(el);
  });
  const done = g.votedBy.length;
  $impVoteProgress.textContent = `Vota ${escapeHtml(state.players[currentVoter].name)} (${done} de ${state.players.length} votaron)`;

  // botón confirmar (solo si ya seleccionó a alguien)
  let conf = $('#impostor-confirm');
  if (!conf) {
    conf = document.createElement('button');
    conf.id = 'impostor-confirm';
    conf.className = 'btn btn-primary btn-lg mt-12';
    conf.textContent = 'Confirmar y pasar al siguiente';
    $impVote.appendChild(conf);
  }
  if (currentVote == null) {
    conf.classList.add('hidden');
    conf.onclick = null;
  } else {
    conf.classList.remove('hidden');
    conf.onclick = () => {
      g.votedBy.push(currentVoter);
      savePlayers();
      renderImpostorVoteList();
    };
  }
}

function showImpostorResult() {
  const g = state.games.impostor;
  const gdata = PREVIAPP_DATA.impostor;

  // contar votos por candidato
  const tally = {};
  state.players.forEach((_, i) => (tally[i] = 0));
  Object.values(g.votes).forEach((c) => tally[c]++);

  const maxVotes = Math.max(...Object.values(tally));
  const chosen = Object.entries(tally)
    .filter(([, v]) => v === maxVotes)
    .map(([k]) => parseInt(k, 10));

  const caught = chosen.includes(g.impostors[0]) || (g.count === 2 && chosen.includes(g.impostors[1]) && chosen.length === g.count);

  $impVote.classList.add('hidden');
  $impResult.classList.remove('hidden');

  if (caught) {
    $impResultBanner.className = 'result-banner innocents-won';
    $impResultTitle.textContent = '¡Los inocentes ganaron!';
    $impResultSecret.textContent = `El impostor era ${state.players[g.impostors[0]].name}.`;
    // puntos: inocentes +1
    state.players.forEach((p, i) => {
      if (!g.impostors.includes(i)) p.score += 1;
    });
  } else {
    $impResultBanner.className = 'result-banner impostor-won';
    $impResultTitle.textContent = '¡El impostor se salvó!';
    $impResultSecret.textContent = `El impostor era ${state.players[g.impostors[0]].name}.`;
    g.impostors.forEach((i) => { state.players[i].score += 2; });
  }
  savePlayers();

  playGong();
  vibrate(150);
}

// ============================================================================
// JUEGO 2: LA BOMBA
// ============================================================================
function renderBombaModeUI() {
  const isTurbina = bombaMode === 'turbina';
  if ($btnBombaModeNormal) $btnBombaModeNormal.classList.toggle('active', !isTurbina);
  if ($btnBombaModeTurbina) $btnBombaModeTurbina.classList.toggle('active', isTurbina);
  if ($bombaModeNote) {
    $bombaModeNote.classList.toggle('hidden', !isTurbina);
    $bombaModeNote.innerHTML = '🔥 <strong>Modo Turbina:</strong> humor negro y consignas bizarras. Si alguien se ofende, cambien a Normal.';
  }
  if ($bombaModeBadge) {
    $bombaModeBadge.textContent = isTurbina ? '🌪️ Turbina' : '😌 Normal';
    $bombaModeBadge.classList.toggle('turbina', isTurbina);
  }
}

function setBombaMode(mode) {
  bombaMode = mode === 'turbina' ? 'turbina' : 'normal';
  try { localStorage.setItem('previapp_bomba_mode', bombaMode); } catch (e) { /* ignore */ }
  renderBombaModeUI();
  const g = state.games.bomba;
  if (g.phase !== 'playing') {
    $bombaPrompt.textContent = bombaMode === 'turbina'
      ? 'Modo Turbina: preparate para lo peor'
      : 'Tocá "Iniciar bomba" para empezar';
  }
}

function renderBombaIdle() {
  if ($bombaModeSelect) $bombaModeSelect.classList.remove('hidden');
  if ($bombaModeBadge) $bombaModeBadge.classList.add('hidden');
  $bombaPrompt.textContent = bombaMode === 'turbina'
    ? 'Modo Turbina: preparate para lo peor'
    : 'Tocá "Iniciar bomba" para empezar';
  $bombaTimer.textContent = '--:--';
  $bombaTimer.classList.remove('urgent');
  $bombaBomb.textContent = '💣';
  $bombaHolder.textContent = '';
  $bombaHint.textContent = 'Pasá el celular rápido diciendo una palabra válida cada uno.';
  $btnBombaStart.classList.remove('hidden');
  $btnBombaStart.textContent = 'Iniciar bomba';
  $bombaResult.classList.add('hidden');
  renderBombaModeUI();
  const expl = $('#bomba-exploded');
  if (expl) expl.classList.remove('active');
  const passBtn = $('#bomba-pass-btn');
  if (passBtn) passBtn.classList.add('hidden');
}

function startBomba() {
  ensureAudio();
  const g = state.games.bomba;
  const data = PREVIAPP_DATA.bomba;
  const normalPrompts = data.prompts || [];
  const turbinaPrompts = data.promptsTurbina || [];
  const prompts = (bombaMode === 'turbina' && turbinaPrompts.length)
    ? turbinaPrompts
    : normalPrompts;
  const prev = g.prompt;
  let p;
  do { p = prompts[Math.floor(Math.random() * prompts.length)]; } while (p === prev && prompts.length > 1);
  g.prompt = p;
  g.phase = 'playing';
  g.currentHolder = Math.floor(Math.random() * state.players.length);
  const endMs = 15000 + Math.random() * 30000; // 15-45s
  g.startTime = Date.now();
  g.endTime = g.startTime + endMs;

  $bombaPrompt.textContent = p;
  $bombaBomb.textContent = '💣';
  $bombaTimer.classList.remove('urgent');
  if ($bombaModeSelect) $bombaModeSelect.classList.add('hidden');
  if ($bombaModeBadge) {
    $bombaModeBadge.textContent = bombaMode === 'turbina' ? '🌪️ Turbina' : '😌 Normal';
    $bombaModeBadge.classList.toggle('turbina', bombaMode === 'turbina');
    $bombaModeBadge.classList.remove('hidden');
  }
  $bombaHolder.textContent = `La bomba está con: ${state.players[g.currentHolder].name}`;
  $bombaResult.classList.add('hidden');
  $btnBombaStart.classList.add('hidden');
  const expl = $('#bomba-exploded');
  if (expl) expl.classList.remove('active');
  const passBtn = $('#bomba-pass-btn');
  if (passBtn) passBtn.classList.remove('hidden');

  // volver arriba al iniciar una ronda nueva
  const bombaStage = $('#screen-bomba .bomba-stage');
  if (bombaStage) bombaStage.scrollTop = 0;

  runBombaTimer();

  // cada vez que pasa de jugador (se hace desde la UI con un botón "siguiente")
  // Pero la bomba no tiene botón de pasar visible por defecto; lo agregamos:
  renderBombaPassButton();
}

function renderBombaPassButton() {
  // si ya existe no lo recreemos
  if ($('#bomba-pass-btn')) return;
  const btn = document.createElement('button');
  btn.id = 'bomba-pass-btn';
  btn.className = 'btn btn-cyan btn-lg mt-12';
  btn.textContent = 'Pasar la bomba a otro jugador';
  btn.onclick = () => nextBombaHolder();
  const stage = $('#screen-bomba .bomba-stage');
  stage.appendChild(btn);
}

function nextBombaHolder() {
  const g = state.games.bomba;
  if (g.phase !== 'playing') return;
  const total = state.players.length;
  if (total > 1) {
    // elegir un jugador al azar distinto del actual
    let next = g.currentHolder;
    while (next === g.currentHolder) {
      next = Math.floor(Math.random() * total);
    }
    g.currentHolder = next;
  }
  $bombaHolder.textContent = `La bomba está con: ${state.players[g.currentHolder].name}`;
  playTick();
  vibrate(40);
}

function runBombaTimer() {
  const g = state.games.bomba;
  const tick = () => {
    if (g.phase !== 'playing') return;
    const now = Date.now();
    const remaining = g.endTime - now;
    if (remaining <= 0) {
      explodeBomba();
      return;
    }
    $bombaTimer.textContent = formatTime(Math.ceil(remaining / 1000));
    // En los últimos 5 segundos el reloj se pone rojo y late.
    if (remaining <= 5000) {
      $bombaTimer.classList.add('urgent');
    } else {
      $bombaTimer.classList.remove('urgent');
    }
    requestAnimationFrame(tick);
  };
  // sonido de tictac periódico que se acelera y se vuelve dramático al final
  let lastTick = Date.now();
  function soundLoop() {
    if (g.phase !== 'playing') return;
    const now = Date.now();
    const remaining = g.endTime - now;
    if (remaining <= 0) return;
    // progreso 0..1
    const progress = 1 - remaining / (g.endTime - g.startTime);
    const remainingSec = remaining / 1000;
    let interval;
    if (remainingSec <= 5) {
      // beeps urgentes cada vez más rápidos
      interval = Math.max(140, 260 - (5 - remainingSec) * 24);
    } else {
      interval = Math.max(300, 900 - progress * 600);
    }
    if (now - lastTick >= interval) {
      if (remainingSec <= 5) {
        playUrgentTick((5 - remainingSec) / 5);
      } else {
        playTick();
      }
      lastTick = now;
    }
    requestAnimationFrame(soundLoop);
  }
  requestAnimationFrame(tick);
  requestAnimationFrame(soundLoop);
}

function explodeBomba() {
  const g = state.games.bomba;
  g.phase = 'exploded';
  g.loser = g.currentHolder;
  const p = state.players[g.loser];
  p.punish = (p.punish || 0) + 1;
  savePlayers();

  $bombaTimer.textContent = '0:00';
  $bombaTimer.classList.remove('urgent');
  $bombaBomb.textContent = '💥';
  $bombaHolder.textContent = `¡Le explotó a ${p.name}!`;
  $bombaHint.textContent = '¡Explosionó!';

  // Overlay de explosión (muestra claramente quién perdió)
  const expl = $('#bomba-exploded');
  if (expl) {
    const explText = $('#bomba-exploded-text');
    if (explText) explText.innerHTML = `💥 <strong>${escapeHtml(p.name)}</strong> toma un castigo/trago.`;
    expl.classList.add('active');
    setTimeout(() => expl.classList.remove('active'), 1600);
  }

  // Panel de resultado persistente
  $bombaResultBanner.className = 'result-banner impostor-won';
  $bombaResultTitle.textContent = `💥 ¡Le explotó a ${p.name}!`;
  $bombaResultLoser.textContent = `${p.emoji} ${escapeHtml(p.name)} pierde la ronda → castigo o trago.`;
  $bombaResult.classList.remove('hidden');
  // permitir cambiar de modo antes de la próxima ronda
  if ($bombaModeSelect) $bombaModeSelect.classList.remove('hidden');

  // ocultar botón de pasar: la ronda terminó
  const passBtn = $('#bomba-pass-btn');
  if (passBtn) passBtn.classList.add('hidden');

  // Sonido/vibración al final, para que un fallo de audio no oculte el resultado
  try { playExplosion(); } catch (e) { /* audio opcional */ }
  vibrate(500);

  // asegurar que el botón "Jugar otra ronda" quede a la vista en el celular
  const stage = $('#screen-bomba .bomba-stage');
  if (stage) setTimeout(() => { stage.scrollTop = stage.scrollHeight; }, 120);
}

function nextBombaRound() {
  // reinicia el juego con una nueva consigna y nuevo tiempo aleatorio
  startBomba();
}

// ============================================================================
// JUEGO 3: ¿QUIÉN ES MÁS PROBABLE...?
// ============================================================================
function showProbableQuestion() {
  const g = state.games.probable;
  const qs = PREVIAPP_DATA.probable.questions;
  const prev = g.question;
  let q;
  do { q = qs[Math.floor(Math.random() * qs.length)]; } while (q === prev && qs.length > 1);
  g.question = q;
  g.phase = 'question';
  g.current = 0;
  g.votes = {};
  g.votedBy = [];

  $probQuestion.classList.remove('hidden');
  $probVote.classList.add('hidden');
  $probResult.classList.add('hidden');
  $probQuestionText.textContent = q;
}

function startProbableVote() {
  const g = state.games.probable;
  g.phase = 'vote';
  g.current = 0;
  g.votes = {};
  g.votedBy = [];

  $probQuestion.classList.add('hidden');
  $probVote.classList.remove('hidden');
  $probResult.classList.add('hidden');
  renderProbableVote();
}

function renderProbableVote() {
  const g = state.games.probable;
  const votantes = state.players.map((_, i) => i);
  const pendientes = votantes.filter((i) => !g.votedBy.includes(i));
  if (pendientes.length === 0) {
    showProbableResult();
    return;
  }
  const votante = pendientes[0];
  g.current = votante;
  $probVotePlayer.textContent = `Vota: ${state.players[votante].name}`;
  $probVoteList.innerHTML = '';
  state.players.forEach((p, idx) => {
    if (idx === votante) return; // no se vota a sí mismo
    const selected = g.votes[votante] === idx;
    const el = document.createElement('div');
    el.className = 'vote-item' + (selected ? ' selected' : '');
    el.innerHTML = `
      <div class="vote-avatar">${p.emoji}</div>
      <div class="vote-name">${escapeHtml(p.name)}</div>
    `;
    el.onclick = () => {
      g.votes[votante] = idx;
      renderProbableVote();
    };
    $probVoteList.appendChild(el);
  });
  // botón confirmar (dentro de la tarjeta de voto para ocultarse con el resultado)
  let conf = $('#probable-confirm');
  if (!conf) {
    conf = document.createElement('button');
    conf.id = 'probable-confirm';
    conf.className = 'btn btn-primary btn-lg mt-12';
    conf.textContent = 'Confirmar y pasar al siguiente';
    $probVote.appendChild(conf);
  }
  conf.onclick = () => {
    if (g.votes[g.current] == null) return;
    g.votedBy.push(g.current);
    savePlayers();
    renderProbableVote();
  };
  conf.style.display = g.votes[g.current] == null ? 'none' : 'inline-flex';
  const done = g.votedBy.length;
  $probVoteProgress.textContent = `Votaron ${done} de ${state.players.length}`;
}

function showProbableResult() {
  const g = state.games.probable;
  const tally = {};
  state.players.forEach((_, i) => (tally[i] = 0));
  Object.values(g.votes).forEach((c) => tally[c]++);

  const maxVotes = Math.max(...Object.values(tally));
  const winners = Object.entries(tally)
    .filter(([, v]) => v === maxVotes)
    .map(([k]) => parseInt(k, 10));

  // puntos a quienes recibieron votos (proporcional simple: +1 a los más votados)
  winners.forEach((i) => { state.players[i].score += 1; });
  savePlayers();

  $probVote.classList.add('hidden');
  $probResult.classList.remove('hidden');

  // podio: top 3
  const ranking = [...state.players.keys()].sort((a, b) => tally[b] - tally[a]);
  $probPodium.innerHTML = '';
  ['🥇', '🥈', '🥉'].forEach((medal, i) => {
    const idx = ranking[i];
    const p = state.players[idx];
    const pct = state.players.length ? ((tally[idx] || 0) / state.players.length * 100).toFixed(0) : 0;
    const el = document.createElement('div');
    el.className = 'podium-slot';
    el.innerHTML = `
      <div class="podium-medal">${medal}</div>
      <div class="podium-avatar ${i === 0 ? 'winner' : ''}">${p.emoji}</div>
      <div class="podium-name">${escapeHtml(p.name)}</div>
      <div class="podium-pct">${pct}% de los votos</div>
    `;
    $probPodium.appendChild(el);
  });

  const wname = winners.map((i) => state.players[i].name).join(', ');
  $probResultText.textContent = `${wname} se llevó la mayoría de los votos.`;
  playGong();
  vibrate(120);
}

function nextProbable() {
  showProbableQuestion();
}

// ============================================================================
// JUEGO 4: DUELO DE MÍMICA Y SONIDOS
// ============================================================================
function setupMimicaTeams() {
  const g = state.games.mimica;
  const teams = splitIntoTeams(state.players);
  g.teamA = teams.teamA;
  g.teamB = teams.teamB;
  g.scoreA = 0;
  g.scoreB = 0;
  g.turn = 'A';
  g.cardIndex = 0;
  g.cards = shuffle(PREVIAPP_DATA.mimica.cards);
  g.phase = 'setup';
  g.timeLeft = 60;
  if (g.timerId) clearInterval(g.timerId);

  renderMimicaTeams();
  $mimSetup.classList.remove('hidden');
  $mimPlay.classList.add('hidden');
  $mimResult.classList.add('hidden');
}

function renderMimicaTeams() {
  const g = state.games.mimica;
  const renderTeam = (letter, arr) => `
    <div class="team-chip" style="border-color:${letter === 'A' ? 'var(--cyan)' : 'var(--amber)'};">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <span style="font-weight:700; color:${letter === 'A' ? 'var(--cyan)' : 'var(--amber)'}">Equipo ${letter}</span>
        <span class="score-value team-score-${letter.toLowerCase()}" style="color:${letter === 'A' ? 'var(--cyan)' : 'var(--amber)'}; font-size:1.5rem;">${letter === 'A' ? g.scoreA : g.scoreB}</span>
      </div>
      <div class="team-list">${arr.map((p) => `${p.emoji} ${escapeHtml(p.name)}`).join(' · ')}</div>
    </div>
  `;
  $mimTeams.innerHTML = renderTeam('A', g.teamA) + renderTeam('B', g.teamB);
  $mimTurnLabel.textContent = 'Turno del Equipo ' + g.turn;
  const liveA = $('#mimica-live-a');
  const liveB = $('#mimica-live-b');
  if (liveA) liveA.textContent = g.scoreA;
  if (liveB) liveB.textContent = g.scoreB;
}

function startMimicaTurn() {
  const g = state.games.mimica;
  if (g.cardIndex >= g.cards.length) {
    showMimicaResult();
    return;
  }
  g.phase = 'play';
  g.timeLeft = 60;
  if (g.timerId) clearInterval(g.timerId);
  g.timerId = setInterval(() => {
    g.timeLeft--;
    $mimTimer.textContent = g.timeLeft;
    if (g.timeLeft <= 0) {
      clearInterval(g.timerId);
      g.timerId = null;
      endMimicaCard();
    }
  }, 1000);

  const card = g.cards[g.cardIndex];
  $mimConcept.textContent = card.concept;
  $mimRestriction.textContent = card.restriction;
  $mimTimer.textContent = '60';

  $mimSetup.classList.add('hidden');
  $mimPlay.classList.remove('hidden');
  $mimResult.classList.add('hidden');
}

function endMimicaCard() {
  const g = state.games.mimica;
  if (g.timerId) { clearInterval(g.timerId); g.timerId = null; }
  g.cardIndex++;
  // alternar equipo cada tarjeta
  g.turn = g.turn === 'A' ? 'B' : 'A';
  $mimTurnLabel.textContent = 'Turno del Equipo ' + g.turn;
  renderMimicaTeams();

  if (g.cardIndex >= g.cards.length) {
    showMimicaResult();
  } else {
    $mimPlay.classList.add('hidden');
    $mimResult.classList.remove('hidden');
    updateMimicaResultUI();
  }
}

function updateMimicaResultUI() {
  const g = state.games.mimica;
  // actualizar ambos paneles (setup y resultado) que comparten la clase
  $$('#screen-mimica .team-score-a').forEach((el) => (el.textContent = g.scoreA));
  $$('#screen-mimica .team-score-b').forEach((el) => (el.textContent = g.scoreB));
  const winnerText = g.scoreA > g.scoreB ? '¡Ganó el Equipo A!' : g.scoreB > g.scoreA ? '¡Ganó el Equipo B!' : '¡Empate!';
  $mimWinner.textContent = winnerText;
}

function showMimicaResult() {
  const g = state.games.mimica;
  $mimPlay.classList.add('hidden');
  $mimResult.classList.remove('hidden');
  updateMimicaResultUI();
  playGong();
  vibrate(120);
}

function mimicaCorrect() {
  const g = state.games.mimica;
  if (g.phase !== 'play') return;
  playCorrect();
  if (g.turn === 'A') g.scoreA++; else g.scoreB++;
  renderMimicaTeams();
  endMimicaCard();
}

function mimicaPass() {
  const g = state.games.mimica;
  if (g.phase !== 'play') return;
  playTack();
  g.timeLeft = Math.max(0, g.timeLeft - 5);
  $mimTimer.textContent = g.timeLeft;
  vibrate(40);
}

function nextMimicaCard() {
  startMimicaTurn();
}

function shuffleMimicaTeams() {
  setupMimicaTeams();
}

// ============================================================================
// JUEGO 6: DUELO DE CEREBROS (trivia por equipos)
// ============================================================================
function setupTriviaTeams() {
  const g = state.games.trivia;
  if (g.timerId) { clearInterval(g.timerId); g.timerId = null; }
  if (g.advanceId) { clearTimeout(g.advanceId); g.advanceId = null; }
  const teams = splitIntoTeams(state.players);
  g.teamA = teams.teamA;
  g.teamB = teams.teamB;
  g.scoreA = 0;
  g.scoreB = 0;
  g.turn = 'A';
  g.round = 'A';
  g.pool = [];
  g.queue = [];
  g.index = 0;
  g.phase = 'setup';
  g.selected = null;
  g.answered = false;
  g.roundTimeLeft = 60;
  g.lastPoints = 0;
  if (!g.category) g.category = 'mix';
  if (!g.difficulty) g.difficulty = 'mix';

  renderTriviaTeams();
  renderTriviaCategories();
  renderTriviaDifficulties();
  $triviaSetup.classList.remove('hidden');
  $triviaPlay.classList.add('hidden');
  $triviaResult.classList.add('hidden');
}

function renderTriviaTeams() {
  const g = state.games.trivia;
  const color = (letter) => letter === 'A' ? 'var(--cyan)' : 'var(--amber)';
  const renderTeam = (letter, arr) => `
    <div class="team-chip" style="border-color:${color(letter)};">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <span style="font-weight:700; color:${color(letter)}">Equipo ${letter}</span>
        <span class="score-value" style="color:${color(letter)}; font-size:1.5rem;">${letter === 'A' ? g.scoreA : g.scoreB}</span>
      </div>
      <div class="team-list">${arr.map((p) => `${p.emoji} ${escapeHtml(p.name)}`).join(' · ')}</div>
    </div>
  `;
  $triviaTeams.innerHTML = renderTeam('A', g.teamA) + renderTeam('B', g.teamB);
  $triviaScoreA.textContent = g.scoreA;
  $triviaScoreB.textContent = g.scoreB;
  $triviaResultA.textContent = g.scoreA;
  $triviaResultB.textContent = g.scoreB;
}

function shuffleTriviaTeams() {
  const g = state.games.trivia;
  const teams = splitIntoTeams(state.players);
  g.teamA = teams.teamA;
  g.teamB = teams.teamB;
  renderTriviaTeams();
}

function renderTriviaCategories() {
  const g = state.games.trivia;
  const cats = PREVIAPP_DATA.trivia.categories;
  $triviaCats.innerHTML = cats.map((c) => `
    <button type="button" class="trivia-cat ${g.category === c.key ? 'active' : ''}" data-cat="${c.key}">
      <span class="trivia-cat-emoji">${c.emoji}</span>
      <span>${escapeHtml(c.name)}</span>
    </button>
  `).join('');
}

function setTriviaCategory(key) {
  const g = state.games.trivia;
  g.category = key;
  renderTriviaCategories();
}

function renderTriviaDifficulties() {
  const g = state.games.trivia;
  const diffs = [
    { key: 'normal', name: 'Normal', emoji: '😌' },
    { key: 'hard', name: 'Difícil', emoji: '🔥' },
    { key: 'mix', name: 'Mix', emoji: '🎲' },
  ];
  $triviaDiffs.innerHTML = diffs.map((d) => `
    <button type="button" class="trivia-cat trivia-diff ${g.difficulty === d.key ? 'active' : ''}" data-diff="${d.key}">
      <span class="trivia-cat-emoji">${d.emoji}</span>
      <span>${escapeHtml(d.name)}</span>
    </button>
  `).join('');
}

function setTriviaDifficulty(key) {
  const g = state.games.trivia;
  g.difficulty = key;
  renderTriviaDifficulties();
}

function buildTriviaQueue() {
  const g = state.games.trivia;
  const all = PREVIAPP_DATA.trivia.questions;
  let pool = g.category === 'mix' ? Object.values(all).flat() : (all[g.category] || []);
  if (pool.length === 0) pool = Object.values(all).flat();

  const diff = g.difficulty || 'mix';
  if (diff === 'hard') {
    pool = shuffle(pool.filter((q) => q.d === 2)).concat(shuffle(pool.filter((q) => q.d !== 2)));
  } else if (diff === 'normal') {
    pool = shuffle(pool.filter((q) => q.d !== 2)).concat(shuffle(pool.filter((q) => q.d === 2)));
  } else {
    pool = shuffle(pool);
  }
  g.pool = pool;
  g.queue = pool.slice();
  g.index = 0;
}

function startTrivia() {
  const g = state.games.trivia;
  buildTriviaQueue();
  g.scoreA = 0;
  g.scoreB = 0;
  g.turn = 'A';
  g.round = 'A';
  g.index = 0;
  g.selected = null;
  g.answered = false;
  g.roundTimeLeft = 60;
  $triviaSetup.classList.add('hidden');
  $triviaResult.classList.add('hidden');
  $triviaPlay.classList.remove('hidden');
  renderTriviaTeams();
  startTriviaRound('A');
}

function updateTriviaTeamTheme() {
  const g = state.games.trivia;
  $triviaPlay.classList.remove('team-a', 'team-b');
  $triviaPlay.classList.add(g.round === 'A' ? 'team-a' : 'team-b');
  $triviaTurnLabel.textContent = 'Turno del Equipo ' + g.round;
}

function startTriviaRound(team, lock) {
  const g = state.games.trivia;
  if (g.timerId) { clearInterval(g.timerId); g.timerId = null; }
  if (g.advanceId) { clearTimeout(g.advanceId); g.advanceId = null; }
  g.round = team;
  g.turn = team;
  g.phase = 'ready';
  g.readyLockUntil = lock ? Date.now() + 400 : 0;
  g.answered = false;
  g.selected = null;
  g.roundTimeLeft = 60;
  updateTriviaTeamTheme();
  renderTriviaTeams();
  $triviaRoundIntro.classList.remove('hidden');
  $triviaQuestionStage.classList.add('hidden');
  $triviaRoundBadge.textContent = 'Equipo ' + team;
  $triviaRoundTitle.textContent = 'Turno del Equipo ' + team;
  $triviaRoundDesc.textContent = '60 segundos para responder la mayor cantidad de preguntas.';
  $triviaRoundScore.textContent = (team === 'A' ? g.scoreA : g.scoreB) + ' pts';
  $btnTriviaRoundStart.textContent = 'Empezar turno';
}

function beginTriviaRound() {
  const g = state.games.trivia;
  if (g.phase !== 'ready') return;
  g.phase = 'playing';
  g.roundTimeLeft = 60;
  $triviaRoundIntro.classList.add('hidden');
  $triviaQuestionStage.classList.remove('hidden');
  updateTriviaTeamTheme();
  renderTriviaTeams();
  startTriviaTimer();
  renderTriviaQuestion();
}

function renderTriviaRoundEnd() {
  const g = state.games.trivia;
  g.phase = 'roundEnd';
  updateTriviaTeamTheme();
  $triviaQuestionStage.classList.add('hidden');
  $triviaRoundIntro.classList.remove('hidden');
  const score = g.round === 'A' ? g.scoreA : g.scoreB;
  const nextTeam = g.round === 'A' ? 'B' : 'A';
  $triviaRoundBadge.textContent = 'Equipo ' + g.round;
  $triviaRoundTitle.textContent = 'Fin del turno del Equipo ' + g.round;
  $triviaRoundScore.textContent = score + ' pts';
  if (g.round === 'A') {
    $triviaRoundDesc.textContent = `Sumaron ${score} puntos. Pasá el celular al Equipo ${nextTeam}.`;
    $btnTriviaRoundStart.textContent = 'Empezar turno del Equipo ' + nextTeam;
  } else {
    $triviaRoundDesc.textContent = `Sumaron ${score} puntos. ¡A ver quién ganó!`;
    $btnTriviaRoundStart.textContent = 'Ver resultados';
  }
}

function handleTriviaRoundButton() {
  const g = state.games.trivia;
  if (Date.now() < (g.readyLockUntil || 0)) return;
  if (g.phase === 'ready') {
    beginTriviaRound();
  } else if (g.phase === 'roundEnd') {
    if (g.round === 'A') startTriviaRound('B', true);
    else endTrivia();
  }
}

function triviaTypeLabel(type) {
  return {
    choice: 'Elegí la opción correcta',
    tf: '¿Verdadero o falso?',
    emoji: 'Adiviná por los emojis',
    clue: 'Adiviná con la pista',
  }[type] || 'Elegí la opción correcta';
}

function renderTriviaQuestion() {
  const g = state.games.trivia;
  if (g.phase !== 'playing') return;
  if (g.index >= g.queue.length) {
    g.queue = g.queue.concat(shuffle(g.pool));
  }
  const q = g.queue[g.index];
  if (!q) { endTriviaRound(); return; }
  g.selected = null;
  g.answered = false;

  $triviaProgress.textContent = `Equipo ${g.round} · Pregunta ${g.index + 1}`;
  $triviaTimer.textContent = formatTime(g.roundTimeLeft);
  $triviaTimer.classList.toggle('urgent', g.roundTimeLeft <= 10);
  updateTriviaTeamTheme();
  $triviaType.textContent = triviaTypeLabel(q.type);
  $triviaQuestion.textContent = q.q;
  $triviaFeedback.classList.add('hidden');
  $triviaFeedback.innerHTML = '';

  $triviaOptions.innerHTML = '';
  q.options.forEach((opt, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'trivia-opt';
    b.dataset.idx = i;
    b.innerHTML = `<span class="trivia-opt-letter">${String.fromCharCode(65 + i)}</span><span>${escapeHtml(opt)}</span>`;
    b.addEventListener('click', () => answerTrivia(i));
    $triviaOptions.appendChild(b);
  });
}

function startTriviaTimer() {
  const g = state.games.trivia;
  if (g.timerId) clearInterval(g.timerId);
  $triviaTimer.textContent = formatTime(g.roundTimeLeft);
  $triviaTimer.classList.toggle('urgent', g.roundTimeLeft <= 10);
  g.timerId = setInterval(() => {
    g.roundTimeLeft--;
    $triviaTimer.textContent = formatTime(Math.max(0, g.roundTimeLeft));
    if (g.roundTimeLeft <= 10) $triviaTimer.classList.add('urgent');
    if (g.roundTimeLeft <= 0) endTriviaRound();
  }, 1000);
}

function answerTrivia(choice) {
  const g = state.games.trivia;
  if (g.answered || g.phase !== 'playing') return;
  const q = g.queue[g.index];
  if (!q) return;
  g.answered = true;

  const correct = choice === q.answer;
  let pts = 0;
  if (correct) {
    pts = 10;
    if (g.round === 'A') g.scoreA += pts; else g.scoreB += pts;
    playCorrect();
    vibrate(60);
  } else {
    playError();
    vibrate([60, 40, 60]);
  }
  g.selected = choice;
  g.lastPoints = pts;

  $$('#trivia-options .trivia-opt').forEach((b) => {
    const i = parseInt(b.dataset.idx, 10);
    b.disabled = true;
    if (i === q.answer) b.classList.add('correct');
    else if (i === choice) b.classList.add('wrong');
  });

  $triviaFeedback.classList.remove('hidden');
  if (correct) {
    $triviaFeedback.innerHTML = `<div class="trivia-fb-title ok">✅ ¡Correcto! +${pts} pts</div>`;
  } else {
    const chosen = choice >= 0 ? q.options[choice] : 'sin respuesta';
    $triviaFeedback.innerHTML = `<div class="trivia-fb-title bad">❌ ${choice >= 0 ? 'Incorrecto' : '¡Tiempo!'} · Elegiste: ${escapeHtml(chosen)}</div><div class="trivia-fb-answer">Era: <strong>${escapeHtml(q.options[q.answer])}</strong></div>`;
  }
  renderTriviaTeams();

  if (g.advanceId) clearTimeout(g.advanceId);
  g.advanceId = setTimeout(() => {
    g.advanceId = null;
    if (g.phase !== 'playing') return;
    g.index++;
    renderTriviaQuestion();
  }, 1100);
}

function endTriviaRound() {
  const g = state.games.trivia;
  if (g.timerId) { clearInterval(g.timerId); g.timerId = null; }
  if (g.advanceId) { clearTimeout(g.advanceId); g.advanceId = null; }
  if (g.phase !== 'playing') return;
  playTack();
  vibrate(80);
  renderTriviaRoundEnd();
}

function endTrivia() {
  const g = state.games.trivia;
  if (g.timerId) { clearInterval(g.timerId); g.timerId = null; }
  if (g.advanceId) { clearTimeout(g.advanceId); g.advanceId = null; }
  g.phase = 'result';
  $triviaPlay.classList.add('hidden');
  $triviaSetup.classList.add('hidden');
  $triviaResult.classList.remove('hidden');
  renderTriviaTeams();
  const winner = g.scoreA > g.scoreB ? 'A' : g.scoreB > g.scoreA ? 'B' : null;
  $triviaWinner.textContent = winner ? `¡Ganó el Equipo ${winner}!` : '¡Empate!';
  playGong();
  vibrate(140);
}

function triviaPlayAgain() {
  startTrivia();
}

// ============================================================================
// JUEGO 5: VERDAD, RETO O TRAGO (ruleta Canvas)
// ============================================================================
function resetVerdadUI() {
  rouletteSpinToken++;
  const g = state.games.verdad;
  g.phase = 'idle';
  g.selected = null;
  g.choice = null;
  drawRoulette();
  $rouletteSelected.classList.add('hidden');
  $verdadOptions.classList.add('hidden');
  $verdadContent.classList.add('hidden');
  $btnRouletteSpin.disabled = false;
}

function drawRoulette() {
  const canvas = $rouletteCanvas;
  const ctx = canvas.getContext('2d');
  const size = 300;
  canvas.width = size;
  canvas.height = size;
  const cx = size / 2;
  const cy = size / 2;
  const radius = size / 2 - 10;

  const players = state.players;
  const n = players.length;
  if (n === 0) return;

  const slice = (2 * Math.PI) / n;
  ctx.clearRect(0, 0, size, size);

  for (let i = 0; i < n; i++) {
    const angle = i * slice;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, angle, angle + slice);
    ctx.closePath();
    ctx.fillStyle = RAINBOW[i % RAINBOW.length];
    ctx.fill();
    ctx.strokeStyle = 'rgba(43,21,102,0.85)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // texto del nombre
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle + slice / 2);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(players[i].name, radius - 14, 6);
    ctx.restore();
  }
  // centro (círculo blanco estilo mascota)
  ctx.beginPath();
  ctx.arc(cx, cy, 36, 0, 2 * Math.PI);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#7c3aed';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('🍸', cx, cy + 7);
}

function spinRoulette() {
  ensureAudio();
  if (state.players.length === 0) return;
  const myToken = ++rouletteSpinToken;
  const g = state.games.verdad;
  const n = state.players.length;
  const selectedIdx = Math.floor(Math.random() * n);
  g.selected = selectedIdx;

  const canvas = $rouletteCanvas;
  const size = 300;
  const cx = size / 2;
  const cy = size / 2;
  const slice = (2 * Math.PI) / n;
  // El puntero está arriba (ángulo -PI/2). Queremos que el slice ganador quede arriba.
  // Ángulo del slice: centro del slice i es i*slice + slice/2.
  // Para que quede arriba: ángulo = -PI/2 (mod 2PI)
  let targetAngle = -Math.PI / 2 - (selectedIdx * slice + slice / 2);
  // girar varias vueltas extra
  const extra = 5 * 2 * Math.PI;
  const startAngle = 0;
  const endAngle = startAngle + extra + targetAngle;

  const ctx = canvas.getContext('2d');
  let start = null;
  const duration = 3200;

  function animate(timestamp) {
    if (myToken !== rouletteSpinToken) return;
    if (!start) start = timestamp;
    const t = Math.min(1, (timestamp - start) / duration);
    // ease-out
    const ease = 1 - Math.pow(1 - t, 3);
    const angle = startAngle + (endAngle - startAngle) * ease;
    drawRouletteRotated(angle);
    if (t < 1) {
      requestAnimationFrame(animate);
    } else {
      playGong();
      vibrate(200);
      finishRouletteSpin();
      $btnRouletteSpin.textContent = 'Girar ruleta';
    }
  }
  $btnRouletteSpin.disabled = true;
  $btnRouletteSpin.textContent = 'Girando...';
  $verdadOptions.classList.add('hidden');
  $verdadContent.classList.add('hidden');
  $rouletteSelected.classList.add('hidden');
  requestAnimationFrame(animate);
}

function drawRouletteRotated(angle) {
  const canvas = $rouletteCanvas;
  const ctx = canvas.getContext('2d');
  const size = 300;
  const cx = size / 2;
  const cy = size / 2;
  const radius = size / 2 - 10;
  const players = state.players;
  const n = players.length;
  const slice = (2 * Math.PI) / n;

  ctx.clearRect(0, 0, size, size);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);

  for (let i = 0; i < n; i++) {
    const a = i * slice;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, radius, a, a + slice);
    ctx.closePath();
    ctx.fillStyle = RAINBOW[i % RAINBOW.length];
    ctx.fill();
    ctx.strokeStyle = 'rgba(43,21,102,0.85)';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.save();
    ctx.rotate(a + slice / 2);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(players[i].name, radius - 12, 5);
    ctx.restore();
  }

  // centro (círculo blanco estilo mascota)
  ctx.beginPath();
  ctx.arc(0, 0, 36, 0, 2 * Math.PI);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#7c3aed';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('🍸', 0, 7);

  ctx.restore();
}

function finishRouletteSpin() {
  const g = state.games.verdad;
  const p = state.players[g.selected];
  $rouletteSelected.classList.remove('hidden');
  $rouletteSelected.innerHTML = `Salió: ${p.emoji} <strong>${escapeHtml(p.name)}</strong>`;
  $verdadOptions.classList.remove('hidden');
  $verdadSelectedName.textContent = escapeHtml(p.name);
  // permitir girar de nuevo apenas se frena la ruleta
  $btnRouletteSpin.disabled = false;
  $btnRouletteSpin.textContent = 'Girar ruleta';
}

function showVerdadContent(kind) {
  const g = state.games.verdad;
  g.choice = kind;
  const p = state.players[g.selected];

  $verdadOptions.classList.add('hidden');
  $verdadContent.classList.remove('hidden');

  let title, text;
  if (kind === 'truth') {
    title = 'Verdad';
    const truths = PREVIAPP_DATA.verdad.truths;
    const prev = null;
    text = pickRandom(truths);
    $verdadContentTitle.textContent = title;
    $verdadContentTitle.style.color = 'var(--cyan)';
  } else if (kind === 'dare') {
    title = 'Reto';
    const dares = PREVIAPP_DATA.verdad.dares;
    text = pickRandom(dares);
    $verdadContentTitle.textContent = title;
    $verdadContentTitle.style.color = 'var(--amber)';
  } else {
    title = 'Trago';
    text = 'Se tomó un trago. ¡Salud, che!';
    $verdadContentTitle.textContent = title;
    $verdadContentTitle.style.color = 'var(--red)';
  }

  $verdadContentText.textContent = text;
  if (kind === 'truth' || kind === 'dare') {
    playCorrect();
  } else {
    playGong();
  }
}

function doneVerdad() {
  const g = state.games.verdad;
  g.choice = null;
  g.selected = null;
  $verdadContent.classList.add('hidden');
  $verdadOptions.classList.add('hidden');
  $rouletteSelected.classList.add('hidden');
  drawRoulette();
  $btnRouletteSpin.disabled = false;
  $btnRouletteSpin.textContent = 'Girar ruleta';
}

// ============================================================================
// EVENT LISTENERS GLOBALES
// ============================================================================
function initListeners() {
  // Inicializar audio en cualquier interacción
  document.body.addEventListener('pointerdown', ensureAudio, { once: true });
  document.body.addEventListener('touchstart', ensureAudio, { once: true });

  // Lobby
  $btnAddPlayer.addEventListener('click', () => addPlayer($inputNewPlayer.value));
  $inputNewPlayer.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') addPlayer($inputNewPlayer.value);
  });
  $inputNewPlayer.addEventListener('input', () => {
    $inputNewPlayer.value = $inputNewPlayer.value.trim();
  });
  $listPlayers.addEventListener('click', (e) => {
    const btn = e.target.closest('.icon-btn');
    if (!btn) return;
    const idx = parseInt(btn.dataset.idx, 10);
    const action = btn.dataset.action;
    if (action === 'delete') {
      if (confirm(`¿Eliminar a ${escapeHtml(state.players[idx].name)}?`)) deletePlayer(idx);
    } else if (action === 'edit') {
      const nuevo = prompt('Nuevo nombre:', state.players[idx].name);
      if (nuevo !== null) editPlayer(idx, nuevo);
    }
  });
  $btnLobbyToHub.addEventListener('click', () => {
    if (state.players.length < 3) return;
    renderHub();
    navigate('hub');
  });
  $btnLobbyReset.addEventListener('click', () => {
    if (confirm('¿Borrar toda la lista y los puntajes?')) {
      localStorage.removeItem(STORAGE_KEY);
      state.players = [];
      savePlayers();
      renderLobby();
    }
  });
  $btnLobbyRules.addEventListener('click', () => {
    $modalTitle.textContent = 'Cómo usar PreviAPP';
    $modalContent.innerHTML = `
      <p>1. Cargá los jugadores en el lobby.</p>
      <p>2. Elegí un juego del hub.</p>
      <p>3. Pasá el celular entre todos (Pass & Play).</p>
      <p>4. Los puntajes y castigos se guardan solos.</p>
      <p>5. Usá "Reiniciar todo" para empezar una nueva noche.</p>
    `;
    $modalRules.classList.add('active');
  });

  // Hub
  $btnHubBack.addEventListener('click', () => navigate('lobby'));
  $btnHubScoreboard.addEventListener('click', showScoreboard);

  // Impostor
  $btnImpStart.addEventListener('click', startImpostor);
  $btnImpVote.addEventListener('click', openImpostorVote);
  $btnImpPlayAgain.addEventListener('click', () => openGame('impostor'));
  $btnImpMenu.addEventListener('click', () => navigate('hub'));
  $btnImpDebateEnd.addEventListener('click', () => {
    state.games.impostor.debateRunning = false;
    openImpostorVote();
  });

  // Bomba
  $btnBombaStart.addEventListener('click', startBomba);
  $btnBombaNext.addEventListener('click', nextBombaRound);
  $btnBombaModeNormal.addEventListener('click', () => setBombaMode('normal'));
  $btnBombaModeTurbina.addEventListener('click', () => setBombaMode('turbina'));
  $('#btn-bomba-back').addEventListener('click', () => navigate('hub'));

  // Probable
  $btnProbStartVote.addEventListener('click', startProbableVote);
  $btnProbNext.addEventListener('click', nextProbable);
  $btnProbMenu.addEventListener('click', () => navigate('hub'));

  // Mimica
  $btnMimStart.addEventListener('click', startMimicaTurn);
  $btnMimShuffle.addEventListener('click', shuffleMimicaTeams);
  $btnMimCorrect.addEventListener('click', mimicaCorrect);
  $btnMimPass.addEventListener('click', mimicaPass);
  $btnMimNext.addEventListener('click', nextMimicaCard);
  $btnMimMenu.addEventListener('click', () => navigate('hub'));

  // Verdad
  $btnRouletteSpin.addEventListener('click', spinRoulette);
  $btnVerdadTruth.addEventListener('click', () => showVerdadContent('truth'));
  $btnVerdadDare.addEventListener('click', () => showVerdadContent('dare'));
  $btnVerdadDrink.addEventListener('click', () => showVerdadContent('drink'));
  $btnVerdadDone.addEventListener('click', doneVerdad);
  if ($btnVerdadReset) $btnVerdadReset.addEventListener('click', spinRoulette);

  // Duelo de Cerebros (trivia)
  $btnTriviaShuffle.addEventListener('click', shuffleTriviaTeams);
  $btnTriviaStart.addEventListener('click', startTrivia);
  $btnTriviaRoundStart.addEventListener('click', handleTriviaRoundButton);
  $btnTriviaPlayAgain.addEventListener('click', triviaPlayAgain);
  $btnTriviaMenu.addEventListener('click', () => navigate('hub'));
  $triviaCats.addEventListener('click', (e) => {
    const btn = e.target.closest('.trivia-cat');
    if (btn) setTriviaCategory(btn.dataset.cat);
  });
  $triviaDiffs.addEventListener('click', (e) => {
    const btn = e.target.closest('.trivia-diff');
    if (btn) setTriviaDifficulty(btn.dataset.diff);
  });

  // Reglas por juego (abren modal)
  $$('[id$="-rules"]').forEach((btn) => {
    // #modal-rules también termina en "-rules": no lo treat como botón
    if (btn.id === 'modal-rules') return;
    btn.addEventListener('click', () => {
      const key = btn.id.replace(/^btn-/, '').replace(/-rules$/, '');
      const titles = {
        impostor: 'El Impostor - Reglas',
        bomba: 'La Bomba - Reglas',
        probable: '¿Quién es más probable? - Reglas',
        mimica: 'Duelo de Mímica - Reglas',
        verdad: 'Verdad, Reto o Trago - Reglas',
        trivia: 'Duelo de Cerebros - Reglas',
        lobby: 'Cómo usar PreviAPP',
      };
      const contents = {
        impostor: '<ul><li>Elegí 1 o 2 impostores.</li><li>Pasá el celu: cada uno ve su rol en secreto.</li><li>Los inocentes ven el lugar secreto; el impostor ve "SOS EL IMPOSTOR".</li><li>Debatí 4 minutos y votá quién es el impostor.</li></ul>',
        bomba: '<ul><li>Elegí el modo: <strong>Normal</strong> (consignas clásicas) o <strong>Turbina</strong> (bizarro y humor negro).</li><li>Tocá Iniciar. Aparece una consigna.</li><li>Pasá rápido el celular diciendo una palabra válida cada uno.</li><li>El temporizador es oculto (15-45s). ¡Acelera!</li><li>Al que le explota, suma un castigo/trago.</li></ul>',
        probable: '<ul><li>Aparece una pregunta.</li><li>Pasá el celu jugador por jugador.</li><li>Cada uno vota en secreto a quién elige.</li><li>Al terminar se muestra el podio con porcentajes.</li></ul>',
        mimica: '<ul><li>Los equipos se dividen al azar (A y B).</li><li>Un representante hace mímica con la tarjeta (concepto + restricción).</li><li>Tienen 60 segundos. ¡Adivinó! suma +1, Pasar resta 5 segundos.</li><li>Gana el equipo con más puntos.</li></ul>',
        verdad: '<ul><li>Girá la ruleta para elegir a un jugador.</li><li>Elegí entre Verdad, Reto o Trago.</li><li>Cumplí el desafío y seguí jugando.</li></ul>',
        trivia: '<ul><li>Se arman dos equipos al azar (A y B).</li><li>Elegí temática y dificultad: Normal, Difícil o Mix.</li><li>Cada equipo tiene 60 segundos para responder la mayor cantidad de preguntas.</li><li>Correcto suma +10. No hay penalidad por fallar.</li><li>Gana el equipo con más puntos después de los dos turnos.</li></ul>',
      };
      $modalTitle.textContent = titles[key] || 'Reglas';
      $modalContent.innerHTML = contents[key] || '<p>Sin reglas definidas.</p>';
      $modalRules.classList.add('active');
    });
  });

  // Cerrar modal
  $modalClose.addEventListener('click', () => {
    $modalRules.classList.remove('active');
  });
  $modalRules.addEventListener('click', (e) => {
    if (e.target === $modalRules) $modalRules.classList.remove('active');
  });

  // Volver de juegos al hub
  $('#btn-impostor-back').addEventListener('click', () => navigate('hub'));
  $('#btn-probable-back').addEventListener('click', () => navigate('hub'));
  $('#btn-mimica-back').addEventListener('click', () => navigate('hub'));
  $('#btn-verdad-back').addEventListener('click', () => navigate('hub'));
  $('#btn-trivia-back').addEventListener('click', () => navigate('hub'));
}

// ============================================================================
// INICIALIZACIÓN
// ============================================================================
function init() {
  loadPlayers();
  renderLobby();
  initListeners();
  // asegurar pantalla inicial
  showScreen('lobby');
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

// ============================================================================
// FUNCIONES AUXILIARES (shuffleInPlace, pickRandom usadas arriba)
// ============================================================================
function shuffleInPlace(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
