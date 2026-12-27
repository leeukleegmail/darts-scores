const state = {
  players: [],
  currentUser: null,
  playerSelectionSearch: "",
  playerManagerSearch: "",
  selectedPlayerIds: new Set(),
  orderedPlayerIds: [],
  game: null,
  gameType: null,
  halveItVariant: "standard",
  playToPlaces: 1,
  teamMode: "solo",
  teamAssignments: {},
  teamNames: { team_a: "Team A", team_b: "Team B" },
  cricketPendingMarks: 0,
  cricketSelectedMarks: [],
  cricketStartingBattingTeam: "team_a",
  x01StartingScore: 501,
  x01MatchType: "best_of",
  x01LegsValue: 3,
  x01StartingEntity: "random",
  hiLowUseCustom: false,
  hiLowLow: 26,
  hiLowHigh: 45,
  hiLowMatchType: "best_of",
  hiLowLegsValue: 1,
  killerStartingLives: 5,
  pendingNoughtsCellIndex: null,
  playerStats: null,
  loadingPlayerStatsId: null,
  expandedAdminUserIds: new Set(),
  x01CheckoutAnnouncementKey: null,
  x01MatchAnnouncementKey: null,
  x01TurnAnnouncementKey: null,
  x01LegStartAnnouncementKey: null,
  suppressX01CheckoutAnnouncementOnce: false,
};

const appShellEl = document.querySelector(".app-shell");
const heroTitleEl = document.getElementById("hero-title");
const heroSubtitleEl = document.getElementById("hero-subtitle");
const gameSelectionPanelEl = document.getElementById("game-selection-panel");
const setupPanelEl = document.getElementById("setup-panel");
const livePanelEl = document.getElementById("live-panel");
const messageEl = document.getElementById("message");
const playersListEl = document.getElementById("players-list");
const playerManagerOverlayEl = document.getElementById("player-manager-overlay");
const playerManagerOpenEl = document.getElementById("player-manager-open");
const playerManagerCloseEl = document.getElementById("player-manager-close");
const playerManagerScrollUpEl = document.getElementById("player-manager-scroll-up");
const playerManagerScrollDownEl = document.getElementById("player-manager-scroll-down");
const playerStatsOverlayEl = document.getElementById("player-stats-overlay");
const playerStatsPanelEl = document.getElementById("player-stats-panel");
const potdOverlayEl = document.getElementById("potd-overlay");
const potdOpenEl = document.getElementById("potd-open");
const potdCloseEl = document.getElementById("potd-close");
const potdDateEl = document.getElementById("potd-date");
const potdContentEl = document.getElementById("potd-content");
const potdNewerEl = document.getElementById("potd-newer");
const potdOlderEl = document.getElementById("potd-older");
let potdToday = null;
let potdSelectedDate = null;
let potdRequestId = 0;
const playerSelectionSearchEl = document.getElementById("player-selection-search");
const playerManagerSearchEl = document.getElementById("player-manager-search");
const selectablePlayersEl = document.getElementById("selectable-players");
const orderListEl = document.getElementById("order-list");
const orderSectionEl = document.getElementById("order-section");
const shuffleOrderBtnEl = document.getElementById("shuffle-order-btn");
const activeGameMetaEl = document.getElementById("active-game-meta");
const matchStatusSummaryEl = document.getElementById("match-status-summary");
const scoreboardEl = document.getElementById("scoreboard");
const historyListEl = document.getElementById("history-list");
const turnInputEl = document.getElementById("turn-input");
const standardTurnControlsEl = document.getElementById("standard-turn-controls");
const sharedTurnActionsEl = document.querySelector(".shared-actions");
const cricketUndoTurnEl = document.getElementById("cricket-undo-turn");
const standardScoreKeypadEl = document.getElementById("standard-score-keypad");
const bullHitEl = document.getElementById("bull-hit");
const selectedGameLabelEl = document.getElementById("selected-game-label");
const halveItVariantEl = document.getElementById("halve-it-variant");
const halveItVariantLabelEl = document.getElementById("halve-it-variant-label");
const teamAssignmentEl = document.getElementById("team-assignment");
const cricketStartOverlayEl = document.getElementById("cricket-start-overlay");
const cricketStartPromptEl = document.getElementById("cricket-start-prompt");
const cricketStartOptionsEl = document.getElementById("cricket-start-options");
const cricketStartGameEl = document.getElementById("cricket-start-game");
const cricketStartCancelEl = document.getElementById("cricket-start-cancel");
const x01StartOverlayEl = document.getElementById("x01-start-overlay");
const x01StartGameEl = document.getElementById("x01-start-game");
const x01StartCancelEl = document.getElementById("x01-start-cancel");
const x01MatchTypeEl = document.getElementById("x01-match-type");
const x01LegsValueEl = document.getElementById("x01-legs-value");
const x01StartingEntityEl = document.getElementById("x01-starting-entity");
const hiLowStartOverlayEl = document.getElementById("hi-low-start-overlay");
const hiLowStartGameEl = document.getElementById("hi-low-start-game");
const hiLowStartCancelEl = document.getElementById("hi-low-start-cancel");
const hiLowCustomToggleEl = document.getElementById("hi-low-custom-toggle");
const hiLowCustomTargetInputsEl = document.getElementById("hi-low-custom-target-inputs");
const hiLowLowInputEl = document.getElementById("hi-low-low-input");
const hiLowHighInputEl = document.getElementById("hi-low-high-input");
const hiLowMatchTypeEl = document.getElementById("hi-low-match-type");
const hiLowLegsValueEl = document.getElementById("hi-low-legs-value");
const killerStartOverlayEl = document.getElementById("killer-start-overlay");
const placesStartOverlayEl = document.getElementById("places-start-overlay");
const placesSliderEl = document.getElementById("places-slider");
const placesSliderLabelEl = document.getElementById("places-slider-label");
const killerStartGameEl = document.getElementById("killer-start-game");
const killerStartCancelEl = document.getElementById("killer-start-cancel");
const killerStartingLivesEl = document.getElementById("killer-starting-lives");
const killerStartingLivesValueEl = document.getElementById("killer-starting-lives-value");
const x01TurnPanelEl = document.getElementById("x01-turn-panel");
const x01ActiveRemainingEl = document.getElementById("x01-active-remaining");
const x01CheckoutHintEl = document.getElementById("x01-checkout-hint");
const roundTargetTurnPanelEl = document.getElementById("round-target-turn-panel");
const roundTargetTurnSummaryEl = document.getElementById("round-target-turn-summary");
const roundTargetSinglePillEl = document.getElementById("round-target-single-pill");
const roundTargetCurrentEl = document.getElementById("round-target-current");
const hiLowTargetsEl = document.getElementById("hi-low-targets");
const hiLowCurrentLowEl = document.getElementById("hi-low-current-low");
const hiLowCurrentHighEl = document.getElementById("hi-low-current-high");
const turnPlayerPanelEl = document.getElementById("turn-player-panel");
const turnPlayerNameEl = document.getElementById("turn-player-name");
const x01PreviousScoresEl = document.getElementById("x01-previous-scores");
const teamAListEl = document.getElementById("team-a-list");
const teamBListEl = document.getElementById("team-b-list");
const teamANameInputEl = document.getElementById("team-a-name");
const teamBNameInputEl = document.getElementById("team-b-name");
const turnInputLabelEl = document.getElementById("turn-input-label");
const cricketDashboardEl = document.getElementById("cricket-dashboard");
const cricketBowlingPanelEl = document.getElementById("cricket-bowling-panel");
const cricketBattingPanelEl = document.getElementById("cricket-batting-panel");
const noughtsDashboardEl = document.getElementById("noughts-dashboard");
const noughtsMarkOverlayEl = document.getElementById("noughts-mark-overlay");
const noughtsMarkPromptEl = document.getElementById("noughts-mark-prompt");
const noughtsMarkOptionsEl = document.getElementById("noughts-mark-options");
const noughtsMarkCancelEl = document.getElementById("noughts-mark-cancel");
const scoreboardSectionEl = document.getElementById("standard-scoreboard-section");
const historyPanelEl = document.getElementById("history-panel");
const winnerOverlayEl = document.getElementById("winner-overlay");
const turnFireworksOverlayEl = document.getElementById("turn-fireworks-overlay");
const turnFireworksCanvasEl = document.getElementById("turn-fireworks-canvas");
const gameSummaryOverlayEl = document.getElementById("game-summary-overlay");
const gameSummaryBodyEl = document.getElementById("game-summary-body");
const bustBannerEl = document.getElementById("bust-banner");
const scoreWarningBannerEl = document.getElementById("score-warning-banner");
const currentUserEl = document.getElementById("current-user");
const logoutFormEl = document.querySelector(".logout-form");
const adminPanelEl = document.getElementById("admin-panel");
const clearHistoryEl = document.getElementById("clear-history");
const userAccountsListEl = document.getElementById("user-accounts-list");
const helpButtonEl = document.getElementById("help-button");
const helpOverlayEl = document.getElementById("help-overlay");
const helpCloseEl = document.getElementById("help-close");
const helpNavEl = document.getElementById("help-nav");
const helpPrevEl = document.getElementById("help-prev");
const helpNextEl = document.getElementById("help-next");
const helpSections = Array.from(document.querySelectorAll(".help-section"));
const helpSectionOrder = helpSections
  .map((section) => section.getAttribute("data-help-section"))
  .filter(Boolean);
const SESSION_IDLE_TIMEOUT_MS = 30 * 60 * 1000;
const LOBBY_AVAILABILITY_REFRESH_MS = 2500;
const MAX_SCOREPAD_TOTAL = 180;

let bustBannerTimeoutId = null;
let scoreWarningTimeoutId = null;
let pendingTurnSubmission = Promise.resolve();
let activeHelpSection = helpSectionOrder[0] || "quick-start";
let inactivityLogoutTimeoutId = null;
let idleLogoutInProgress = false;
let lobbyAvailabilityIntervalId = null;
let lobbyAvailabilityRefreshInFlight = false;
let preferredSpeechVoice = null;
let speechContextUnlocked = false;
let speechPrimerPending = false;
let speechPrimerTimeoutId = null;
let pendingSpeechRequest = null;
let pendingSpeechRequestSeq = 0;
let lastSpeechDedupeKey = null;
let lastSpeechDedupeAt = 0;
let speechBridgeRunning = false;
let speechBridgeTimeoutId = null;
let sfxAudioContext = null;
const BUST_SOUND_FILE_URL = "/static/assets/sfx/bust.mp3";
const BUST_POST_SOUND_DELAY_MS = 150;
const TURN_180_FIREWORK_MS = 5000;
const AUTO_SUMMARY_DELAY_MS = 500;
const SPEECH_DEDUPE_WINDOW_MS = 1000;
let bustSoundFilePlayable = null;
let bustSoundFileChecked = false;
let stopTurnFireworks = null;
let turnFireworksTimeoutId = null;
let winnerSummaryTimeoutId = null;

if (clearHistoryEl) {
  clearHistoryEl.classList.add("hidden");
  clearHistoryEl.disabled = true;
  clearHistoryEl.setAttribute("aria-hidden", "true");
}

const SPEECH_PREFERRED_UK_PATTERNS = [
  /yorkshire/i,
  /uk english/i,
  /google uk english/i,
  /en-gb/i,
];

const SPEECH_PREFERRED_MALE_PATTERNS = [
  /male/i,
  /man/i,
  /daniel/i,
  /arthur/i,
  /thomas/i,
  /george/i,
  /fred/i,
  /gordon/i,
  /lee/i,
];

function flushPendingSpeechRequest() {
  if (!pendingSpeechRequest) return;
  const queued = pendingSpeechRequest;
  pendingSpeechRequest = null;
  speakText(queued.text, { interrupt: queued.interrupt, dedupeKey: queued.dedupeKey });
}

function showBustBanner(text) {
  if (!bustBannerEl) return;
  bustBannerEl.textContent = text;
  bustBannerEl.classList.add("visible");
  if (bustBannerTimeoutId) {
    clearTimeout(bustBannerTimeoutId);
  }
  bustBannerTimeoutId = window.setTimeout(() => {
    bustBannerEl.classList.remove("visible");
  }, 3000);
}

function showScoreWarningBanner(text) {
  if (!scoreWarningBannerEl) return;
  scoreWarningBannerEl.textContent = text;
  scoreWarningBannerEl.classList.add("visible");
  if (scoreWarningTimeoutId) {
    clearTimeout(scoreWarningTimeoutId);
  }
  scoreWarningTimeoutId = window.setTimeout(() => {
    scoreWarningBannerEl.classList.remove("visible");
  }, 3000);
}

function playGeneratedBustSound() {
  const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextCtor) return 0;

  try {
    if (!sfxAudioContext) {
      sfxAudioContext = new AudioContextCtor();
    }
    if (sfxAudioContext.state === "suspended") {
      sfxAudioContext.resume();
    }

    const now = sfxAudioContext.currentTime + 0.01;
    const notes = [230, 185, 145];
    notes.forEach((freq, index) => {
      const start = now + (index * 0.13);
      const end = start + 0.16;
      const osc = sfxAudioContext.createOscillator();
      const gain = sfxAudioContext.createGain();

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.exponentialRampToValueAtTime(Math.max(95, freq * 0.7), end);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.18, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, end);

      osc.connect(gain);
      gain.connect(sfxAudioContext.destination);
      osc.start(start);
      osc.stop(end + 0.01);
    });
    return 460;
  } catch (_err) {
    // Ignore audio errors and continue without SFX.
    return 0;
  }
}

function ensureBustSoundFile() {
  if (bustSoundFileChecked) {
    return bustSoundFilePlayable;
  }

  bustSoundFileChecked = true;
  try {
    const candidate = new Audio(BUST_SOUND_FILE_URL);
    candidate.preload = "auto";
    const canPlay = candidate.canPlayType("audio/wav") || candidate.canPlayType("audio/mpeg") || candidate.canPlayType("audio/ogg");
    if (canPlay) {
      bustSoundFilePlayable = candidate;
    }
  } catch (_err) {
    bustSoundFilePlayable = null;
  }

  return bustSoundFilePlayable;
}

function playBustSound() {
  const audio = ensureBustSoundFile();
  if (audio) {
    return new Promise((resolve) => {
      let finished = false;
      const resolveOnce = () => {
        if (finished) return;
        finished = true;
        audio.removeEventListener("ended", onEnded);
        audio.removeEventListener("error", onError);
        resolve();
      };
      const onEnded = () => {
        resolveOnce();
      };
      const onError = () => {
        const fallbackMs = playGeneratedBustSound();
        if (fallbackMs > 0) {
          window.setTimeout(resolveOnce, fallbackMs);
          return;
        }
        resolveOnce();
      };

      audio.addEventListener("ended", onEnded, { once: true });
      audio.addEventListener("error", onError, { once: true });

      try {
        audio.currentTime = 0;
        const playAttempt = audio.play();
        if (playAttempt && typeof playAttempt.catch === "function") {
          playAttempt.catch(() => {
            onError();
          });
        }
      } catch (_err) {
        onError();
      }
    });
  }

  const fallbackMs = playGeneratedBustSound();
  return new Promise((resolve) => {
    if (fallbackMs > 0) {
      window.setTimeout(resolve, fallbackMs);
      return;
    }
    resolve();
  });
}

function delay(ms) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function launchFireworks(canvas) {
  const ctx = canvas.getContext("2d");
  const COLORS = ["#ff6b6b", "#ffd93d", "#6bcb77", "#4d96ff", "#ff922b", "#cc5de8", "#f06595", "#ffffff"];
  const particles = [];
  let animId;
  let frame = 0;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener("resize", resize);

  function burst(x, y) {
    const count = 70 + Math.floor(Math.random() * 40);
    const baseColor = COLORS[Math.floor(Math.random() * COLORS.length)];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.3;
      const speed = 2 + Math.random() * 7;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1,
        alpha: 1,
        color: Math.random() < 0.7 ? baseColor : COLORS[Math.floor(Math.random() * COLORS.length)],
        size: 2 + Math.random() * 4,
      });
    }
  }

  function tick() {
    animId = requestAnimationFrame(tick);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    frame++;
    if (frame % 38 === 0) {
      burst(
        canvas.width * (0.15 + Math.random() * 0.7),
        canvas.height * (0.05 + Math.random() * 0.5)
      );
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vy += 0.07;
      p.vx *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= 0.013;
      if (p.alpha <= 0) { particles.splice(i, 1); continue; }
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  burst(canvas.width * 0.3, canvas.height * 0.3);
  burst(canvas.width * 0.7, canvas.height * 0.25);
  burst(canvas.width * 0.5, canvas.height * 0.4);
  tick();

  return function stop() {
    cancelAnimationFrame(animId);
    window.removeEventListener("resize", resize);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };
}

let stopFireworks = null;

function clearWinnerSummaryTimeout() {
  if (!winnerSummaryTimeoutId) return;
  window.clearTimeout(winnerSummaryTimeoutId);
  winnerSummaryTimeoutId = null;
}

function hideTurnFireworksCelebration() {
  if (turnFireworksTimeoutId) {
    window.clearTimeout(turnFireworksTimeoutId);
    turnFireworksTimeoutId = null;
  }
  if (stopTurnFireworks) {
    stopTurnFireworks();
    stopTurnFireworks = null;
  }
  if (turnFireworksOverlayEl) {
    turnFireworksOverlayEl.classList.remove("visible");
  }
}

function showTurnFireworksCelebration() {
  if (!turnFireworksOverlayEl || !turnFireworksCanvasEl) return;
  hideTurnFireworksCelebration();
  turnFireworksOverlayEl.classList.add("visible");
  stopTurnFireworks = launchFireworks(turnFireworksCanvasEl);
  turnFireworksTimeoutId = window.setTimeout(() => {
    hideTurnFireworksCelebration();
  }, TURN_180_FIREWORK_MS);
}

function showWinnerOverlay(winnerName, game = null, options = {}) {
  const winnerNameEl = document.getElementById("winner-name");
  const fireworksCanvas = document.getElementById("fireworks-canvas");
  if (!winnerOverlayEl || !winnerNameEl || !fireworksCanvas) {
    return;
  }
  winnerNameEl.textContent = winnerName;
  const placed = placedPlayersInOrder(game);
  if (placed.length > 1) {
    winnerNameEl.replaceChildren();
    placed.forEach((player) => {
      const line = document.createElement("div");
      line.className = placeClass(player.place);
      line.textContent = `${placeLabel(player.place)} ${player.name}`;
      winnerNameEl.appendChild(line);
    });
  }
  winnerOverlayEl.classList.add("visible");
  stopFireworks = launchFireworks(fireworksCanvas);
  clearWinnerSummaryTimeout();
  if (options.autoShowSummary && game?.game_type === "english_cricket") {
    winnerSummaryTimeoutId = window.setTimeout(() => {
      winnerSummaryTimeoutId = null;
      showGameSummaryOverlay();
    }, AUTO_SUMMARY_DELAY_MS);
  }
}

function stripElementIds(root) {
  if (root.id) {
    root.removeAttribute("id");
  }
  root.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
}

function prioritizeSummaryWinnerRows(root, game) {
  const tbody = root.querySelector("tbody");
  if (!tbody) return;

  const rows = Array.from(tbody.rows);
  if (game.team_mode !== "teams") {
    const placed = placedPlayersInOrder(game);
    if (placed.length > 1) {
      const fragment = document.createDocumentFragment();
      placed.forEach((player) => {
        const row = rows.find((r) => r.cells[0]?.textContent.trim() === player.name);
        if (row) {
          row.classList.add(placeClass(player.place));
          fragment.appendChild(row);
        }
      });
      tbody.insertBefore(fragment, tbody.firstChild);
      return;
    }
  }
  if (game.team_mode === "teams" && game.winner_team) {
    const members = game.players.filter((player) => player.team === game.winner_team);
    const winnerTeamLabel = teamInitialsLabel(
      teamDisplayName(game.winner_team, game.team_names),
      members
    );
    const winnerTeamIndex = rows.findIndex((row) =>
      row.classList.contains("team-header-row") && row.cells[0]?.textContent.trim() === winnerTeamLabel
    );
    if (winnerTeamIndex < 0) return;

    const winnerRows = [rows[winnerTeamIndex]];
    winnerRows[0].classList.add("place-1");
    for (let index = winnerTeamIndex + 1; index < rows.length; index += 1) {
      if (rows[index].classList.contains("team-header-row")) break;
      winnerRows.push(rows[index]);
    }

    const runnerUpTeamRow = rows.find((row) => row.classList.contains("team-header-row") && row !== rows[winnerTeamIndex]);
    runnerUpTeamRow?.classList.add("place-2");

    const fragment = document.createDocumentFragment();
    winnerRows.forEach((row) => fragment.appendChild(row));
    tbody.insertBefore(fragment, tbody.firstChild);
    return;
  }

  const winner = game.players.find((player) => player.id === game.winner_player_id);
  if (!winner) return;
  const winnerRow = rows.find((row) =>
    !row.classList.contains("team-header-row") && row.cells[0]?.textContent.trim() === winner.name
  );
  if (!winnerRow) return;

  winnerRow.classList.add("place-1");
  let runnerUp = null;
  if (game.game_type === "55by5") {
    runnerUp = game.players
      .filter((player) => player.id !== winner.id)
      .sort((left, right) => right.fives - left.fives)[0];
  } else if (game.game_type === "x01") {
    runnerUp = game.players
      .filter((player) => player.id !== winner.id)
      .sort((left, right) => left.x01_remaining - right.x01_remaining)[0];
  } else if (game.game_type === "hi_low") {
    const eliminated = game.hi_low_state?.eliminated_players || [];
    const runnerUpId = eliminated[eliminated.length - 1];
    runnerUp = game.players.find((player) => player.id === runnerUpId);
  }

  let runnerUpRow = null;
  if (runnerUp) {
    runnerUpRow = rows.find((row) =>
      !row.classList.contains("team-header-row") && row.cells[0]?.textContent.trim() === runnerUp.name
    );
    runnerUpRow?.classList.add("place-2");
  }
  tbody.insertBefore(winnerRow, tbody.firstChild);
  if (runnerUpRow) tbody.insertBefore(runnerUpRow, winnerRow.nextSibling);
}

function cricketWinnerTeamKey(game) {
  if (game.winner_team === "team_a" || game.winner_team === "team_b") {
    return game.winner_team;
  }

  const winnerPlayer = game.players?.find(
    (player) => String(player.id) === String(game.winner_player_id),
  );
  if (!winnerPlayer) return null;

  const assignedTeam = winnerPlayer.team || game.team_assignments?.[String(winnerPlayer.id)];
  if (assignedTeam === "team_a" || assignedTeam === "team_b") return assignedTeam;

  const orderedIndex = game.players.findIndex((player) => player.id === winnerPlayer.id);
  return orderedIndex === 1 ? "team_b" : orderedIndex === 0 ? "team_a" : null;
}

function showGameSummaryOverlay() {
  const game = state.game;
  if (!gameSummaryOverlayEl || !gameSummaryBodyEl || !game) return;

  gameSummaryBodyEl.innerHTML = "";

  if (game.game_type === "english_cricket") {
    const table = document.createElement("table");
    table.className = "cricket-summary-table";
    const thead = document.createElement("thead");
    const headingRow = document.createElement("tr");
    ["Side", "Runs", "Wickets"].forEach((label) => {
      const heading = document.createElement("th");
      heading.textContent = label;
      headingRow.appendChild(heading);
    });
    thead.appendChild(headingRow);
    table.appendChild(thead);

    const tbody = document.createElement("tbody");
    const grouped = groupPlayersByTeam(game.players || []);
    const cricketState = game.cricket_state || {};
    const winnerTeamKey = cricketWinnerTeamKey(game);
    const teamOrder = winnerTeamKey
      ? [winnerTeamKey, oppositeTeam(winnerTeamKey)]
      : ["team_a", "team_b"];
    teamOrder.forEach((teamKey, index) => {
      const teamInfo = getCricketTeamInfo(game, teamKey, grouped, teamKey === "team_b" ? 1 : 0);
      const row = document.createElement("tr");
      if (winnerTeamKey) row.classList.add(index === 0 ? "place-1" : "place-2");

      const side = document.createElement("td");
      side.textContent = teamInfo.roleName;
      const runs = document.createElement("td");
      runs.textContent = String(cricketState.runs?.[teamKey] || 0);
      const wickets = document.createElement("td");
      wickets.textContent = String(cricketState.wickets?.[teamKey] || 0);
      row.append(side, runs, wickets);
      tbody.appendChild(row);
    });
    table.appendChild(tbody);
    gameSummaryBodyEl.appendChild(table);
  }

  const sourceEl = game.game_type === "english_cricket"
    ? null
    : game.game_type === "noughts_and_crosses"
    ? noughtsDashboardEl
    : scoreboardSectionEl;

  if (sourceEl) {
    const clone = sourceEl.cloneNode(true);
    clone.classList.remove("hidden");
    stripElementIds(clone);
    const cloneHeading = clone.querySelector("h3");
    if (cloneHeading && sourceEl === scoreboardSectionEl) cloneHeading.remove();
    prioritizeSummaryWinnerRows(clone, game);
    gameSummaryBodyEl.appendChild(clone);
  }

  gameSummaryOverlayEl.classList.add("visible");
}

function hideGameSummaryOverlay() {
  if (!gameSummaryOverlayEl) return;
  gameSummaryOverlayEl.classList.remove("visible");
}

async function showHistoryGameSummary(gameId) {
  const previousState = { ...state };
  try {
    const response = await api(`/api/games/${gameId}/history`);
    syncStateFromGame(response.game);
    renderGame();
    showGameSummaryOverlay();
  } catch (err) {
    showMessage(err.message, true);
  } finally {
    Object.assign(state, previousState);
    setTeamNames(previousState.teamNames);
    syncHalveItVariantControls(state.halveItVariant);
    syncHiLowStartControls();
    renderGame();
  }
}

function setupGameSummaryOverlay() {
  const viewSummaryBtn = document.getElementById("winner-view-summary");
  const closeBtn = document.getElementById("game-summary-close");
  if (viewSummaryBtn) {
    viewSummaryBtn.addEventListener("click", showGameSummaryOverlay);
  }
  if (closeBtn) {
    closeBtn.addEventListener("click", hideGameSummaryOverlay);
  }
  if (gameSummaryOverlayEl) {
    gameSummaryOverlayEl.addEventListener("click", (event) => {
      if (event.target === gameSummaryOverlayEl) {
        hideGameSummaryOverlay();
      }
    });
  }
}

function showMessage(text, isError = false) {
  messageEl.textContent = text;
  messageEl.className = isError ? "message error" : "message";
}

function clearMessage() {
  messageEl.textContent = "";
  messageEl.className = "message";
}

// Keeps a speech-event context alive across the async API call so that the
// real announcement can be delivered from an onend callback (which iOS treats
// as a valid speech context, unlike async callbacks after await).
function startSpeechBridge() {
  if (typeof window.speechSynthesis === "undefined") return;
  if (!speechContextUnlocked) return; // not yet primed; primer path handles it
  if (speechBridgeRunning) return; // already bridging
  speechBridgeRunning = true;
  if (speechBridgeTimeoutId) {
    window.clearTimeout(speechBridgeTimeoutId);
  }
  // Safety auto-stop: any reasonable API response arrives well under 4s.
  speechBridgeTimeoutId = window.setTimeout(() => {
    speechBridgeRunning = false;
    speechBridgeTimeoutId = null;
    flushPendingSpeechRequest();
  }, 4000);
  runBridgeTick();
}

function runBridgeTick() {
  if (!speechBridgeRunning) return;
  if (pendingSpeechRequest) {
    // The async callback has set the text we need to announce; deliver it now
    // from this speech-event context, which iOS accepts.
    speechBridgeRunning = false;
    if (speechBridgeTimeoutId) {
      window.clearTimeout(speechBridgeTimeoutId);
      speechBridgeTimeoutId = null;
    }
    flushPendingSpeechRequest();
    return;
  }
  try {
    const tick = new SpeechSynthesisUtterance("hmm");
    tick.volume = 0.001; // near-inaudible; must be non-zero/non-empty for iPhone
    tick.rate = 1;
    tick.onend = runBridgeTick;
    tick.onerror = () => {
      speechBridgeRunning = false;
      if (speechBridgeTimeoutId) {
        window.clearTimeout(speechBridgeTimeoutId);
        speechBridgeTimeoutId = null;
      }
    };
    window.speechSynthesis.speak(tick);
  } catch (_err) {
    speechBridgeRunning = false;
    if (speechBridgeTimeoutId) {
      window.clearTimeout(speechBridgeTimeoutId);
      speechBridgeTimeoutId = null;
    }
  }
}

function primeSpeechSynthesisIfNeeded() {
  // iOS (Safari and Chrome/WKWebView) blocks speechSynthesis.speak() from async
  // callbacks unless the context has been unlocked by a call within a user-gesture
  // handler. A non-empty, nearly-inaudible utterance is used because iPhone
  // (unlike iPad) discards volume=0 / empty-string utterances without actually
  // claiming the audio session, so the subsequent async speak() stays silent.
  if (speechContextUnlocked || speechPrimerPending || typeof window.speechSynthesis === "undefined") return;
  try {
    let primerCompleted = false;
    const completePrimer = () => {
      if (primerCompleted) return;
      primerCompleted = true;
      speechContextUnlocked = true;
      speechPrimerPending = false;
      if (speechPrimerTimeoutId) {
        window.clearTimeout(speechPrimerTimeoutId);
        speechPrimerTimeoutId = null;
      }
      flushPendingSpeechRequest();
    };

    const primer = new SpeechSynthesisUtterance("audio ready");
    primer.volume = 0.001; // nearly inaudible but non-zero — required on iPhone
    primer.rate = 1;
    primer.onstart = completePrimer;
    primer.onend = () => {
      // Some iOS builds intermittently miss onstart for near-silent primers.
      // If onend fires first, the utterance ran and the context can be treated as unlocked.
      completePrimer();
    };
    primer.onerror = () => {
      speechContextUnlocked = false;
      speechPrimerPending = false;
      if (speechPrimerTimeoutId) {
        window.clearTimeout(speechPrimerTimeoutId);
        speechPrimerTimeoutId = null;
      }
    };
    speechPrimerPending = true;
    window.speechSynthesis.speak(primer);
    if (speechPrimerTimeoutId) {
      window.clearTimeout(speechPrimerTimeoutId);
    }
    speechPrimerTimeoutId = window.setTimeout(() => {
      speechPrimerTimeoutId = null;
      if (!speechContextUnlocked) {
        speechPrimerPending = false;
        // iOS can ignore primer events while still allowing a follow-up speak()
        // on the next interaction. Fall back to best-effort unlock and flush.
        speechContextUnlocked = true;
        flushPendingSpeechRequest();
      }
    }, 1500);
  } catch (_err) {
    // Ignore — best-effort unlock only.
    speechPrimerPending = false;
    if (speechPrimerTimeoutId) {
      window.clearTimeout(speechPrimerTimeoutId);
      speechPrimerTimeoutId = null;
    }
  }
}

function createScoreKeypadMarkup({
  submitButtonId,
  submitLabel = "Submit Score",
  noScoreButtonId,
  noScoreLabel = "No Score",
  disabled = false,
  showUndo = true,
}) {
  const disabledAttr = disabled ? "disabled" : "";
  const digitButtons = Array.from({ length: 9 }, (_, index) => {
    const value = String(index + 1);
    return `
      <button type="button" class="score-key score-key--digit" data-keypad-value="${value}" ${disabledAttr}>${value}</button>
    `;
  }).join("");

  const toolbarButtons = [
    `<button type="button" class="score-key score-key--backspace" data-keypad-action="backspace" aria-label="Backspace" title="Backspace" ${disabledAttr}>⌫</button>`,
    showUndo
      ? `<button type="button" class="score-key score-key--undo" data-keypad-action="undo" aria-label="Undo last turn" title="Undo last turn" ${disabledAttr}>↺</button>`
      : "",
  ].join("");

  return `
    <div class="score-keypad-toolbar${showUndo ? "" : " score-keypad-toolbar--single"}">
      ${toolbarButtons}
    </div>
    ${digitButtons}
    <button id="${noScoreButtonId}" type="button" class="score-key score-key--danger" data-keypad-action="no-score" ${disabledAttr}>${noScoreLabel}</button>
    <button type="button" class="score-key score-key--digit score-key--zero" data-keypad-value="0" ${disabledAttr}>0</button>
    <button id="${submitButtonId}" type="button" class="score-key score-key--submit" data-keypad-action="submit" ${disabledAttr}>${submitLabel}</button>
  `;
}

function renderStandardScoreKeypad() {
  if (!standardScoreKeypadEl) return;
  standardScoreKeypadEl.innerHTML = createScoreKeypadMarkup({
    submitButtonId: "submit-turn",
    noScoreButtonId: "no-score",
  });
}

function appendDigitToScoreInput(input, digit) {
  if (!(input instanceof HTMLInputElement) || input.disabled) return;
  const currentValue = input.value === "0" ? "" : input.value.trim();
  input.value = `${currentValue}${digit}`.slice(0, 3);
}

function isOverScorepadLimit(input) {
  if (!(input instanceof HTMLInputElement)) return false;
  const raw = input.value.trim();
  if (!raw) return false;
  const numeric = Number(raw);
  return Number.isFinite(numeric) && numeric > MAX_SCOREPAD_TOTAL;
}

function refreshScorepadSubmitDisabled(keypad, input) {
  if (!(keypad instanceof HTMLElement)) return;
  const submitButton = keypad.querySelector('[data-keypad-action="submit"]');
  if (!(submitButton instanceof HTMLButtonElement)) return;
  if (submitButton.dataset.baseDisabled === "true") {
    submitButton.disabled = true;
    return;
  }
  submitButton.disabled = isOverScorepadLimit(input);
}

async function undoLastTurn() {
  if (!state.game || state.game.status !== "active") return;
  try {
    const response = await api(`/api/games/${state.game.id}/turn`, { method: "DELETE" });
    syncStateFromGame(response.game);
    // Clear any in-progress cricket mark selection so the board doesn't show
    // stale marks after the undo.
    state.cricketSelectedMarks = [];
    state.cricketPendingMarks = 0;
    renderGame();
    clearMessage();
  } catch (err) {
    showMessage(err.message, true);
  }
}

function setupScoreKeypad() {
  renderStandardScoreKeypad();

  document.addEventListener("click", async (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    const button = target.closest(".score-key");
    if (!(button instanceof HTMLButtonElement)) return;

    const keypad = button.closest(".score-keypad");
    if (!(keypad instanceof HTMLElement) || button.disabled) return;

    const targetId = keypad.getAttribute("data-keypad-target");
    const input = targetId ? document.getElementById(targetId) : null;
    const digit = button.getAttribute("data-keypad-value");

    if (digit !== null) {
      appendDigitToScoreInput(input, digit);
      refreshScorepadSubmitDisabled(keypad, input);
      return;
    }

    const action = button.getAttribute("data-keypad-action");
    if (action === "backspace") {
      if (input instanceof HTMLInputElement) {
        input.value = input.value.slice(0, -1);
      }
      refreshScorepadSubmitDisabled(keypad, input);
      return;
    }

    if (action === "undo") {
      await undoLastTurn();
      return;
    }

    if (action === "no-score") {
      if (input instanceof HTMLInputElement) {
        input.value = "0";
      }
      refreshScorepadSubmitDisabled(keypad, input);
      primeSpeechSynthesisIfNeeded();
      startSpeechBridge();
      await submitScore(0);
      return;
    }

    if (action === "submit") {
      if (isOverScorepadLimit(input)) {
        refreshScorepadSubmitDisabled(keypad, input);
        return;
      }
      const total = Number(input instanceof HTMLInputElement ? input.value : 0);
      primeSpeechSynthesisIfNeeded();
      startSpeechBridge();
      await submitScore(total);
    }
  });

  document.querySelectorAll(".score-keypad").forEach((keypad) => {
    if (!(keypad instanceof HTMLElement)) return;
    const submitButton = keypad.querySelector('[data-keypad-action="submit"]');
    if (!(submitButton instanceof HTMLButtonElement)) return;
    submitButton.dataset.baseDisabled = submitButton.disabled ? "true" : "false";

    const targetId = keypad.getAttribute("data-keypad-target");
    const input = targetId ? document.getElementById(targetId) : null;
    if (input instanceof HTMLInputElement) {
      const update = () => refreshScorepadSubmitDisabled(keypad, input);
      input.addEventListener("input", update);
      input.addEventListener("change", update);
      update();
    }
  });

  const turnTotalInput = document.getElementById("turn-total");
  if (turnTotalInput) {
    turnTotalInput.addEventListener("keydown", async (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        if (isOverScorepadLimit(turnTotalInput)) return;
        await submitScore(Number(turnTotalInput.value || 0));
      }
    });
  }
}

function confirmLogoutIfNeeded() {
  if (!state.game || state.game.status !== "active") {
    return true;
  }

  return window.confirm("Logging out will also quit the current game. Continue?");
}

async function logoutForInactivity() {
  if (idleLogoutInProgress) return;
  idleLogoutInProgress = true;

  try {
    await fetch("/logout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    // Ignore network issues and continue to the login screen.
  }

  window.location.assign("/login");
}

function resetInactivityTimer() {
  if (idleLogoutInProgress) return;

  if (inactivityLogoutTimeoutId) {
    window.clearTimeout(inactivityLogoutTimeoutId);
  }

  inactivityLogoutTimeoutId = window.setTimeout(() => {
    logoutForInactivity();
  }, SESSION_IDLE_TIMEOUT_MS);
}

function setHelpSection(sectionName) {
  if (!helpSections.length) return;

  const nextSection = helpSectionOrder.includes(sectionName)
    ? sectionName
    : helpSectionOrder[0];

  if (!nextSection) return;
  activeHelpSection = nextSection;

  helpSections.forEach((section) => {
    const isActive = section.getAttribute("data-help-section") === nextSection;
    section.classList.toggle("active", isActive);
  });

  if (helpNavEl) {
    helpNavEl.querySelectorAll("[data-help-section]").forEach((button) => {
      const isActive = button.getAttribute("data-help-section") === nextSection;
      button.classList.toggle("active", isActive);
    });
  }

  const currentIndex = helpSectionOrder.indexOf(nextSection);
  if (helpPrevEl) {
    helpPrevEl.disabled = currentIndex <= 0;
  }
  if (helpNextEl) {
    helpNextEl.textContent = currentIndex >= helpSectionOrder.length - 1 ? "Done" : "Next";
  }
}

function openHelpOverlay(sectionName = activeHelpSection) {
  if (!helpOverlayEl) return;
  setHelpSection(sectionName);
  helpOverlayEl.classList.add("visible");
}

function openPlayerManager() {
  if (!playerManagerOverlayEl) return;
  playerManagerOverlayEl.classList.add("visible");
  updatePlayerManagerScrollButtons();
}

function updatePlayerManagerScrollButtons() {
  if (!playersListEl || !playerManagerScrollUpEl || !playerManagerScrollDownEl) return;
  const maxScroll = playersListEl.scrollHeight - playersListEl.clientHeight;
  playerManagerScrollUpEl.disabled = playersListEl.scrollTop <= 0;
  playerManagerScrollDownEl.disabled = playersListEl.scrollTop >= maxScroll - 1;
}

function scrollPlayerManager(direction) {
  playersListEl.scrollBy({ top: direction * Math.max(playersListEl.clientHeight * 0.8, 44), behavior: "auto" });
  updatePlayerManagerScrollButtons();
}

function closePlayerManager() {
  if (!playerManagerOverlayEl) return;
  playerManagerOverlayEl.classList.remove("visible");
}

function closeHelpOverlay() {
  if (!helpOverlayEl) return;
  helpOverlayEl.classList.remove("visible");
}

function closePlayerStats() {
  state.playerStats = null;
  state.loadingPlayerStatsId = null;
  if (playerStatsOverlayEl) {
    playerStatsOverlayEl.classList.remove("visible");
  }
  renderPlayers();
}

function stepHelpSection(direction) {
  if (!helpSectionOrder.length) return;

  const currentIndex = helpSectionOrder.indexOf(activeHelpSection);
  const nextIndex = Math.min(
    helpSectionOrder.length - 1,
    Math.max(0, currentIndex + direction),
  );

  if (direction > 0 && nextIndex === currentIndex && currentIndex === helpSectionOrder.length - 1) {
    closeHelpOverlay();
    return;
  }

  setHelpSection(helpSectionOrder[nextIndex]);
}

function renderAdminUsers(users) {
  if (!userAccountsListEl) return;

  if (!users.length) {
    userAccountsListEl.innerHTML = '<li class="hint">No user accounts found.</li>';
    return;
  }

  userAccountsListEl.innerHTML = users
    .map((user) => `
      <li class="admin-user-item">
        <button
          type="button"
          class="admin-user-toggle"
          data-admin-user-toggle="${user.id}"
          aria-expanded="${state.expandedAdminUserIds.has(user.id) ? "true" : "false"}"
        >
          <span class="admin-user-meta">
            <strong>${user.username}</strong>
            <span class="admin-user-badges">
              ${user.is_admin ? '<span class="chip chip-static">Admin</span>' : '<span class="chip chip-static">User</span>'}
            </span>
          </span>
          <span class="admin-user-toggle-icon" aria-hidden="true">${state.expandedAdminUserIds.has(user.id) ? "−" : "+"}</span>
        </button>
        <div class="admin-user-details${state.expandedAdminUserIds.has(user.id) ? "" : " hidden"}">
          <form class="admin-user-password-form" data-user-id="${user.id}">
            <input type="password" name="password" minlength="8" placeholder="New password" required />
            <button type="submit">Update Password</button>
          </form>
        </div>
      </li>
    `)
    .join("");
}

async function loadAdminUsers() {
  if (!userAccountsListEl) return;
  const users = await api("/api/auth/users");
  renderAdminUsers(users);
}

async function submitScore(totalPoints) {
  const executeSubmission = async () => {
    if (!state.game || state.game.status !== "active") return;

    const numericTotal = Number.isFinite(Number(totalPoints)) ? Number(totalPoints) : 0;
    if (state.game.game_type === "55by5" && numericTotal % 5 !== 0) {
      showScoreWarningBanner("Total scored must be divisible by 5.");
    }

    try {
      const response = await api(`/api/games/${state.game.id}/turn`, {
        method: "POST",
        body: JSON.stringify({
          player_id: state.game.active_player_id,
          total_points: numericTotal,
        }),
      });
      syncStateFromGame(response.game);
      state.cricketPendingMarks = 0;
      state.cricketSelectedMarks = [];
      resetX01TurnFlags();

      const turnTotalInput = document.getElementById("turn-total");
      if (turnTotalInput) {
        turnTotalInput.value = "";
      }
      const cricketBattingInput = document.getElementById("cricket-batting-total");
      if (cricketBattingInput) {
        cricketBattingInput.value = "";
      }

      if (response.game.status === "finished") {
        state.gameType = null;
        resetTeamNames();
      }
      const t = response.turn;
      if (Number(t.total_points) === 180) {
        showTurnFireworksCelebration();
      }
      const is55By5Bust = response.game.game_type === "55by5" && !t.counted && t.total_points % 5 === 0;
      const isX01Bust = response.game.game_type === "x01"
        && (t.x01_result === "bust_overshoot" || t.x01_result === "bust_leave_one");
      if (is55By5Bust || isX01Bust) {
        showBustBanner("Bust");
        if (isX01Bust) {
          resetX01TurnFlags();
        }
        await playBustSound();
        await delay(BUST_POST_SOUND_DELAY_MS);
      }

      state.suppressX01CheckoutAnnouncementOnce = response.game.game_type === "x01" && response.game.status === "active";
      renderGame();
      clearMessage();
      // History only lists finished games; skip the round-trip while the game is
      // still active and only refresh it once the game ends.
      if (response.game.status === "finished") {
        await loadHistory();
      }

      if (response.game.status === "finished") {
        announceX01MatchWinIfNeeded(t, response.game);
        const winnerName = winnerDisplayName(response.game, "Tie");
        showWinnerOverlay(winnerName, response.game, { autoShowSummary: true });
        return;
      }

      if (is55By5Bust || isX01Bust) {
        if (isX01Bust) {
          announceX01CheckoutIfNeeded(response.game);
        }
        return;
      }

      if (response.game.game_type === "x01") {
        announceX01TurnResult(t, response.game);
        resetX01TurnFlags();
        if (t.x01_leg_won) {
          announceX01LegStartIfNeeded(response.game);
        } else {
          announceX01CheckoutIfNeeded(response.game);
        }
        return;
      }

      if (response.game.game_type === "english_cricket") {
        return;
      }

      if (response.game.game_type === "noughts_and_crosses") {
        return;
      }

      if (response.game.game_type === "halve_it") {
        return;
      }

      if (response.game.game_type === "hi_low") {
        return;
      }
    } catch (err) {
      showMessage(err.message, true);
    }
  };

  pendingTurnSubmission = pendingTurnSubmission.then(executeSubmission, executeSubmission);
  return pendingTurnSubmission;
}

async function submitNoughtsMove(cellIndex, marker) {
  const executeSubmission = async () => {
    if (!state.game || state.game.status !== "active") return;

    try {
      const response = await api(`/api/games/${state.game.id}/turn`, {
        method: "POST",
        body: JSON.stringify({
          player_id: state.game.active_player_id,
          total_points: cellIndex,
          noughts_marker: marker,
        }),
      });

      closeNoughtsMarkOverlay();
      syncStateFromGame(response.game);
      renderGame();
      clearMessage();
      if (response.game.status === "finished") {
        await loadHistory();
      }

      if (response.game.status === "finished") {
        const winnerName = winnerDisplayName(response.game, "Tie");
        showWinnerOverlay(winnerName, response.game, { autoShowSummary: true });
        return;
      }

    } catch (err) {
      showMessage(err.message, true);
    }
  };

  pendingTurnSubmission = pendingTurnSubmission.then(executeSubmission, executeSubmission);
  return pendingTurnSubmission;
}

async function api(url, options = {}) {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) {
    if (res.status === 401) {
      window.location.assign("/login");
    }
    throw new Error(data.error || "Request failed");
  }
  return data;
}

function renderPlayers() {
  if (state.playerStats && !state.players.some((player) => player.id === state.playerStats.player.id)) {
    state.playerStats = null;
  }

  const availablePlayerIds = new Set(
    state.players.filter((player) => !player.is_busy).map((player) => player.id)
  );
  state.selectedPlayerIds = new Set(
    [...state.selectedPlayerIds].filter((playerId) => availablePlayerIds.has(playerId))
  );
  state.orderedPlayerIds = state.orderedPlayerIds.filter((playerId) => availablePlayerIds.has(playerId));
  Object.keys(state.teamAssignments).forEach((playerId) => {
    if (!availablePlayerIds.has(Number(playerId))) {
      delete state.teamAssignments[playerId];
    }
  });

  playersListEl.innerHTML = "";
  selectablePlayersEl.innerHTML = "";
  const selectedStatsId = state.playerStats?.player?.id ?? state.loadingPlayerStatsId;
  const managerSearch = state.playerManagerSearch.trim().toLowerCase();

  const filteredSelectablePlayers = state.players
    .filter((player) => {
      const search = state.playerSelectionSearch.trim().toLowerCase();
      if (!search) return true;
      return player.name.toLowerCase().includes(search);
    })
    .sort((left, right) => {
      const leftName = left.name.toLowerCase();
      const rightName = right.name.toLowerCase();
      if (left.is_busy !== right.is_busy) {
        return Number(left.is_busy) - Number(right.is_busy);
      }
      return leftName.localeCompare(rightName);
    });

  const showDeleteButton = Boolean(state.currentUser?.is_admin);

  const filteredManagerPlayers = state.players.filter((player) => {
    if (!managerSearch) return true;
    return player.name.toLowerCase().includes(managerSearch);
  });

  if (!filteredManagerPlayers.length) {
    playersListEl.innerHTML = '<li class="hint">No players match the current search.</li>';
  }

  for (const player of filteredManagerPlayers) {
    const li = document.createElement("li");
    if (selectedStatsId === player.id) {
      li.classList.add("player-selected");
    }
    li.innerHTML = `
      <div class="player-row-main">
        <button type="button" class="player-name-btn" data-stats-id="${player.id}" aria-label="Show stats for ${player.name}">${player.name}</button>
      </div>
      ${showDeleteButton ? `<button type="button" data-delete-id="${player.id}" aria-label="Delete ${player.name}">Delete</button>` : ""}
    `;
    playersListEl.appendChild(li);

  }

  updatePlayerManagerScrollButtons();

  if (!filteredSelectablePlayers.length) {
    selectablePlayersEl.innerHTML = '<p class="hint selectable-players-empty">No players match the current search.</p>';
  }

  for (const player of filteredSelectablePlayers) {
    const chip = document.createElement("label");
    chip.className = `chip${player.is_busy ? " chip-busy" : ""}`;
    chip.innerHTML = `
      <input type="checkbox" data-select-id="${player.id}" ${
      state.selectedPlayerIds.has(player.id) ? "checked" : ""
    } ${player.is_busy ? "disabled" : ""} />
      <span>${player.name}</span>
      ${player.is_busy ? '<span class="mode-btn-sticker chip-busy-sticker">Busy</span>' : ""}
    `;
    selectablePlayersEl.appendChild(chip);
  }

  renderTeamAssignment();
  renderPlayerStats();
}

function labelForGameType(gameType) {
  if (gameType === "x01") return "X01";
  if (gameType === "hi_low") return "Hi/Low";
  if (gameType === "english_cricket") return "English Cricket";
  if (gameType === "halve_it") return "Halve It";
  if (gameType === "noughts_and_crosses") return "Noughts and Crosses";
  if (gameType === "55by5") return "55 by 5";
  return "55 by 5";
}

function playerStatsTitle(name) {
  const safeName = typeof name === "string" && name.trim() ? name.trim() : "Player";
  return `${safeName}'s Stats`;
}

function renderPlayerStats() {
  if (!playerStatsPanelEl || !playerStatsOverlayEl) return;

  const loadingPlayer = state.players.find((player) => player.id === state.loadingPlayerStatsId);
  if (state.loadingPlayerStatsId) {
    playerStatsOverlayEl.classList.add("visible");
    playerStatsPanelEl.innerHTML = `
      <div class="panel-header">
        <h3 id="player-stats-title">${playerStatsTitle(loadingPlayer?.name)}</h3>
        <button type="button" class="btn-ghost" data-close-player-stats aria-label="Close player stats">Close</button>
      </div>
      <div class="player-stats-body">
        <p class="hint">Loading stats...</p>
      </div>
    `;
    return;
  }

  if (!state.playerStats) {
    playerStatsOverlayEl.classList.remove("visible");
    playerStatsPanelEl.innerHTML = "";
    return;
  }

  const { player, stats } = state.playerStats;
  const winRate = Number(stats.win_rate || 0).toFixed(1);
  const breakdown = Array.isArray(stats.by_game_type)
    ? stats.by_game_type.map((item) => {
        const itemRate = item.played ? ((item.won / item.played) * 100).toFixed(1) : "0.0";
        return `
          <li class="player-stats-breakdown-row">
            <strong>${item.label}</strong>
            <span>${item.played}</span>
            <span>${item.won}</span>
            <span>${item.lost}</span>
            <span>${item.drawn || 0}</span>
            <span>${itemRate}%</span>
          </li>
        `;
      }).join("")
    : "";

  playerStatsOverlayEl.classList.add("visible");
  playerStatsPanelEl.innerHTML = `
    <div class="panel-header">
      <h3 id="player-stats-title">${playerStatsTitle(player.name)}</h3>
      <button type="button" class="btn-ghost" data-close-player-stats aria-label="Close player stats">Close</button>
    </div>
    <div class="player-stats-body">
      <div class="player-stats-summary player-stats-summary-header" aria-label="Player win loss summary">
        <div class="player-stat-tile"><span>P</span><strong>${stats.games_played}</strong></div>
        <div class="player-stat-tile"><span>W</span><strong>${stats.games_won}</strong></div>
        <div class="player-stat-tile"><span>L</span><strong>${stats.games_lost}</strong></div>
        <div class="player-stat-tile"><span>D</span><strong>${stats.games_drawn || 0}</strong></div>
        <div class="player-stat-tile"><span>%</span><strong>${winRate}%</strong></div>
      </div>
      <div>
        <p class="hint">${stats.games_played ? "Results by game type" : "No completed games recorded for this player yet."}</p>
        <div class="player-stats-breakdown-wrap">
          ${stats.games_played ? `
            <div class="player-stats-breakdown-head" aria-hidden="true">
              <span>Game</span>
              <span>P</span>
              <span>W</span>
              <span>L</span>
              <span>D</span>
              <span>%</span>
            </div>
          ` : ""}
          <ul class="player-stats-breakdown">${breakdown}</ul>
        </div>
      </div>
    </div>
  `;
}

async function loadPlayerStats(playerId) {
  state.loadingPlayerStatsId = playerId;
  renderPlayers();

  try {
    state.playerStats = await api(`/api/players/${playerId}/stats`);
  } catch (err) {
    state.playerStats = null;
    showMessage(err.message, true);
  } finally {
    state.loadingPlayerStatsId = null;
    renderPlayers();
  }
}

function createPotdRecord(title, record, suffix = "") {
  const card = document.createElement("section");
  card.className = "potd-record";
  const label = document.createElement("h4");
  label.textContent = title;
  card.appendChild(label);

  if (record && Number.isFinite(Number(record.value))) {
    const value = document.createElement("strong");
    value.className = "potd-record-value";
    value.textContent = `${record.value}${suffix}`;
    const detail = document.createElement("span");
    detail.textContent = [record.player_name, record.game_type].filter(Boolean).join(" · ");
    card.appendChild(value);
    if (detail.textContent) {
      card.appendChild(detail);
    }
  } else {
    const empty = document.createElement("span");
    empty.className = "hint";
    empty.textContent = "No record yet";
    card.appendChild(empty);
  }

  return card;
}

function renderPlayerOfTheDay(data) {
  if (!potdDateEl || !potdContentEl) return;
  const date = new Date(`${data.date}T00:00:00Z`);
  potdDateEl.textContent = `${date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  })}`;
  potdContentEl.innerHTML = "";

  if (!data.games_played) {
    const empty = document.createElement("p");
    empty.className = "hint potd-empty";
    empty.textContent = data.date === potdToday
      ? "No completed games today yet."
      : "No completed games on this day.";
    potdContentEl.appendChild(empty);
  } else {
    const tableWrap = document.createElement("div");
    tableWrap.className = "potd-table-wrap";
    const table = document.createElement("table");
    table.className = "potd-table";
    table.innerHTML = `
      <thead><tr><th>Rank</th><th>Player</th><th>Games</th><th>Won</th><th>Win rate</th></tr></thead>
      <tbody></tbody>
    `;
    const body = table.querySelector("tbody");
    const topPlayerIds = new Set(data.top_player_ids || []);

    data.players.forEach((player, index) => {
      const row = document.createElement("tr");
      const rank = document.createElement("td");
      rank.textContent = String(index + 1);
      const name = document.createElement("td");
      name.textContent = player.name;
      if (topPlayerIds.has(player.id)) {
        row.classList.add("potd-top-player");
        const badge = document.createElement("span");
        badge.className = "potd-badge";
        badge.textContent = "👑";
        badge.setAttribute("role", "img");
        badge.setAttribute("aria-label", "Stats Of The Day leader");
        badge.title = "Stats Of The Day leader";
        name.append(" ", badge);
      }
      const played = document.createElement("td");
      played.textContent = String(player.games_played);
      const won = document.createElement("td");
      won.textContent = String(player.games_won);
      const rate = document.createElement("td");
      rate.textContent = `${Number(player.win_rate).toFixed(1)}%`;
      row.append(rank, name, played, won, rate);
      body.appendChild(row);
    });

    tableWrap.appendChild(table);
    potdContentEl.appendChild(tableWrap);
  }

  const records = data.records || {};
  const recordGrid = document.createElement("div");
  recordGrid.className = "potd-records";
  recordGrid.append(
    createPotdRecord("Highest individual score", records.highest_score),
    createPotdRecord("Lowest individual score", records.lowest_score),
    createPotdRecord("Highest X01 checkout", records.highest_checkout, " points")
  );
  potdContentEl.appendChild(recordGrid);
}

function shiftPotdDate(dateString, days) {
  const date = new Date(`${dateString}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

async function loadPlayerOfTheDay(date = null) {
  if (!potdDateEl || !potdContentEl || !potdNewerEl || !potdOlderEl) return;
  const requestId = ++potdRequestId;
  potdNewerEl.disabled = true;
  potdOlderEl.disabled = true;
  potdContentEl.textContent = "Loading results...";
  try {
    const data = await api(date ? `/api/games/potd?date=${encodeURIComponent(date)}` : "/api/games/potd");
    if (requestId !== potdRequestId) return;
    if (!date) potdToday = data.date;
    potdSelectedDate = data.date;
    potdNewerEl.hidden = potdSelectedDate === potdToday;
    potdOlderEl.hidden = potdSelectedDate === shiftPotdDate(potdToday, -29);
    renderPlayerOfTheDay(data);
  } catch (err) {
    if (requestId !== potdRequestId) return;
    potdContentEl.textContent = err.message;
  } finally {
    if (requestId === potdRequestId) {
      potdNewerEl.disabled = false;
      potdOlderEl.disabled = false;
    }
  }
}

async function openPlayerOfTheDay() {
  if (!potdOverlayEl || !potdDateEl || !potdContentEl || !potdNewerEl || !potdOlderEl) return;
  potdOverlayEl.classList.add("visible");
  potdToday = null;
  potdSelectedDate = null;
  potdNewerEl.hidden = true;
  potdOlderEl.hidden = true;
  potdDateEl.textContent = "Loading today's results...";
  await loadPlayerOfTheDay();
}

function selectedGameName() {
  return state.gameType ? labelForGameType(state.gameType) : "";
}

function updateHeroCopy(game) {
  if (!heroTitleEl || !heroSubtitleEl) return;

  const activeGameType = game && game.status === "active" ? game.game_type : null;
  if (activeGameType === "x01") {
    const startingScore = Number(game?.x01_state?.starting_score);
    heroTitleEl.textContent = Number.isFinite(startingScore) && startingScore > 0
      ? String(startingScore)
      : "X01";
    heroSubtitleEl.textContent = "";
    return;
  }

  if (activeGameType === "55by5") {
    heroTitleEl.textContent = "55 by 5";
    heroSubtitleEl.textContent = "Score in multiples of 5 and reach exactly 55 fives to win the game.";
    return;
  }

  if (activeGameType === "english_cricket") {
    heroTitleEl.textContent = "English Cricket";
    heroSubtitleEl.textContent = "Batting scores runs above 40 while bowling hunts 10 bull hits to finish the innings.";
    return;
  }

  if (activeGameType === "halve_it") {
    heroTitleEl.textContent = "Halve It";
    heroSubtitleEl.textContent = "Hit each round target to score, or miss completely and your running total is halved.";
    return;
  }

  if (activeGameType === "hi_low") {
    heroTitleEl.textContent = "Hi/Low";
    heroSubtitleEl.textContent = "Hit below low or above high to survive, and keep pushing the targets apart.";
    return;
  }

  if (activeGameType === "noughts_and_crosses") {
    heroTitleEl.textContent = "Noughts and Crosses";
    heroSubtitleEl.textContent = "Click a dart target square and assign it to X or O to build three in a row.";
    return;
  }

  heroTitleEl.textContent = "Set Up Your Darts Game";
  heroSubtitleEl.textContent = "Pick your players, sort out teams and order, then choose a game to start scoring.";
}

function getTeamMode() {
  const checked = document.querySelector("input[name='team-mode']:checked");
  if (!(checked instanceof HTMLInputElement)) {
    return "solo";
  }
  return checked.value === "teams" ? "teams" : "solo";
}

function normalizeHalveItVariant(rawValue) {
  return rawValue === "hardcore" ? "hardcore" : "standard";
}

function halveItVariantFromSlider() {
  if (!(halveItVariantEl instanceof HTMLInputElement)) {
    return "standard";
  }
  return halveItVariantEl.value === "1" ? "hardcore" : "standard";
}

function syncHalveItVariantControls(variant = state.halveItVariant) {
  const normalized = normalizeHalveItVariant(variant);
  state.halveItVariant = normalized;

  if (halveItVariantEl instanceof HTMLInputElement) {
    halveItVariantEl.value = normalized === "hardcore" ? "1" : "0";
    halveItVariantEl.classList.toggle("is-hardcore", normalized === "hardcore");
    const shellEl = halveItVariantEl.closest(".halve-it-variant-switch-shell");
    if (shellEl) {
      shellEl.classList.toggle("is-hardcore", normalized === "hardcore");
    }
  }
  if (halveItVariantLabelEl) {
    halveItVariantLabelEl.textContent = normalized === "hardcore" ? "Hardcore" : "Standard";
  }
}

function updateTeamModeAvailability() {
  const teamModeSoloEl = document.getElementById("team-mode-solo");
  const teamModeTeamsEl = document.getElementById("team-mode-teams");
  const teamsChip = teamModeTeamsEl instanceof HTMLInputElement ? teamModeTeamsEl.closest(".chip") : null;
  const disableTeams = state.gameType === "halve_it" || state.gameType === "killer";

  if (teamModeTeamsEl instanceof HTMLInputElement) {
    teamModeTeamsEl.disabled = disableTeams;
    if (disableTeams && teamModeTeamsEl.checked && teamModeSoloEl instanceof HTMLInputElement) {
      teamModeSoloEl.checked = true;
      state.teamMode = "solo";
    }
  }

  if (teamModeSoloEl instanceof HTMLInputElement) {
    teamModeSoloEl.disabled = false;
  }

  if (teamsChip instanceof HTMLElement) {
    teamsChip.classList.toggle("chip-disabled", disableTeams);
  }
}

function normalizeTeamNames(rawNames = {}) {
  const names = rawNames && typeof rawNames === "object" ? rawNames : {};
  const fallback = { team_a: "Team A", team_b: "Team B" };
  return {
    team_a: typeof names.team_a === "string" && names.team_a.trim() ? names.team_a.trim().slice(0, 40) : fallback.team_a,
    team_b: typeof names.team_b === "string" && names.team_b.trim() ? names.team_b.trim().slice(0, 40) : fallback.team_b,
  };
}

function setTeamNames(rawNames = state.teamNames, { syncInputs = true } = {}) {
  state.teamNames = normalizeTeamNames(rawNames);
  if (syncInputs && teamANameInputEl) {
    teamANameInputEl.value = state.teamNames.team_a;
  }
  if (syncInputs && teamBNameInputEl) {
    teamBNameInputEl.value = state.teamNames.team_b;
  }
  return state.teamNames;
}

function resetTeamNames() {
  setTeamNames({});
}

function normalizeEditingTeamName(teamKey, rawValue) {
  const defaultName = teamKey === "team_b" ? "Team B" : "Team A";
  const currentName = normalizeTeamNames(state.teamNames)[teamKey];
  let nextValue = rawValue.slice(0, 40);

  if (currentName === defaultName && nextValue.startsWith(defaultName) && nextValue.length > defaultName.length) {
    nextValue = nextValue.slice(defaultName.length).trimStart();
  }

  return nextValue;
}

function syncStateFromGame(game) {
  state.game = game;
  state.pendingNoughtsCellIndex = null;
  if (!game) {
    resetX01TurnFlags();
    return;
  }

  state.gameType = game.game_type || "55by5";
  state.teamMode = game.team_mode || "solo";
  state.teamAssignments = game.team_assignments || {};
  setTeamNames(game.team_names || {}, { syncInputs: true });
  state.cricketStartingBattingTeam = game.cricket_state?.starting_batting_team || game.cricket_state?.batting_team || "team_a";
  state.x01StartingScore = game.x01_state?.starting_score || 501;
  state.x01MatchType = game.x01_state?.match_type || "best_of";
  state.x01LegsValue = Number(game.x01_state?.legs_value) || 1;
  state.x01StartingEntity = game.x01_state?.starting_entity || null;
  state.hiLowUseCustom = Boolean(game.hi_low_state && (
    Number(game.hi_low_state.start_low) !== 26 || Number(game.hi_low_state.start_high) !== 45
  ));
  state.hiLowLow = Number(game.hi_low_state?.start_low) || 26;
  state.hiLowHigh = Number(game.hi_low_state?.start_high) || 45;
  state.hiLowMatchType = game.hi_low_state?.match_type === "first_to" ? "first_to" : "best_of";
  state.hiLowLegsValue = Number(game.hi_low_state?.legs_value) || 1;
  state.killerStartingLives = game.killer_state?.starting_lives === 10 ? 10 : 5;
  state.halveItVariant = normalizeHalveItVariant(game.halve_it_state?.variant || state.halveItVariant);
  syncHalveItVariantControls(state.halveItVariant);
  syncHiLowStartControls();
}

function restoreLobbyStateFromGame(game) {
  if (!game) return;

  const orderedPlayerIds = Array.isArray(game.players)
    ? game.players.map((player) => player.id).filter(Boolean)
    : [];

  state.selectedPlayerIds = new Set(orderedPlayerIds);
  state.orderedPlayerIds = [...orderedPlayerIds];
  state.teamMode = game.team_mode || "solo";
  state.teamAssignments = { ...(game.team_assignments || {}) };
  setTeamNames(game.team_names || {}, { syncInputs: true });
  state.cricketStartingBattingTeam = game.cricket_state?.starting_batting_team || game.cricket_state?.batting_team || "team_a";
  state.x01StartingScore = game.x01_state?.starting_score || 501;
  state.x01MatchType = game.x01_state?.match_type || "best_of";
  state.x01LegsValue = Number(game.x01_state?.legs_value) || 1;
  state.x01StartingEntity = game.x01_state?.starting_entity || null;
  state.hiLowUseCustom = Boolean(game.hi_low_state && (
    Number(game.hi_low_state.start_low) !== 26 || Number(game.hi_low_state.start_high) !== 45
  ));
  state.hiLowLow = Number(game.hi_low_state?.start_low) || 26;
  state.hiLowHigh = Number(game.hi_low_state?.start_high) || 45;
  state.hiLowMatchType = game.hi_low_state?.match_type === "first_to" ? "first_to" : "best_of";
  state.hiLowLegsValue = Number(game.hi_low_state?.legs_value) || 1;
  state.halveItVariant = normalizeHalveItVariant(game.halve_it_state?.variant || state.halveItVariant);
  syncHalveItVariantControls(state.halveItVariant);
  syncHiLowStartControls();

  const teamModeSoloEl = document.getElementById("team-mode-solo");
  const teamModeTeamsEl = document.getElementById("team-mode-teams");
  if (teamModeSoloEl instanceof HTMLInputElement) {
    teamModeSoloEl.checked = state.teamMode !== "teams";
  }
  if (teamModeTeamsEl instanceof HTMLInputElement) {
    teamModeTeamsEl.checked = state.teamMode === "teams";
  }
}

function teamDisplayName(teamKey, rawNames = state.teamNames) {
  const names = normalizeTeamNames(rawNames);
  return teamKey === "team_b" ? names.team_b : names.team_a;
}

function teamInitialsLabel(teamName, members) {
  if (teamName !== "Team A" && teamName !== "Team B") return teamName;
  if (!members || !members.length) return teamName;
  const initials = members.map((p) => (p.name || "?")[0].toUpperCase()).join(" & ");
  return `${teamName} (${initials})`;
}

function winnerDisplayName(game, fallback = "Tie") {
  if (!game) return fallback;
  const winnerPlayer = game.players.find((player) => String(player.id) === String(game.winner_player_id));
  const winnerPlayerName = winnerPlayer?.name || null;
  if (game.game_type === "english_cricket" && game.team_mode !== "teams") {
    if (winnerPlayerName) return winnerPlayerName;

    const winnerTeamKey = cricketWinnerTeamKey(game);
    if (winnerTeamKey) {
      const grouped = groupPlayersByTeam(game.players || []);
      return getCricketTeamInfo(
        game,
        winnerTeamKey,
        grouped,
        winnerTeamKey === "team_b" ? 1 : 0,
      ).roleName;
    }
  }
  const baseWinnerName = game.team_mode === "teams"
    ? (game.winner_team_name || winnerPlayerName || fallback)
    : (winnerPlayerName || game.winner_team_name || fallback);
  if (game.game_type !== "noughts_and_crosses" || game.team_mode !== "teams" || !game.winner_team) {
    return baseWinnerName;
  }

  const grouped = groupPlayersByTeam([...(game.players || [])]);
  const members = game.winner_team === "team_b" ? grouped.team_b : grouped.team_a;
  return teamInitialsLabel(baseWinnerName, members);
}

function inferHistoryTeamMembers(game, teamKey) {
  if (!game || game.team_mode !== "teams") return [];
  const ordered = [...(game.participants || [])].sort((a, b) => (a.position || 0) - (b.position || 0));
  if (game.team_assignments) {
    return ordered.filter((player) => game.team_assignments[String(player.id)] === teamKey);
  }
  return ordered.filter((_, index) => (teamKey === "team_b" ? index % 2 === 1 : index % 2 === 0));
}

function oppositeTeam(teamKey) {
  return teamKey === "team_b" ? "team_a" : "team_b";
}

function getSelectedPlayersInOrder() {
  return state.orderedPlayerIds
    .map((id) => state.players.find((player) => player.id === id))
    .filter(Boolean);
}

function getCricketStartContext() {
  const selectedPlayers = getSelectedPlayersInOrder();

  if (state.teamMode === "teams") {
    syncTeamAssignments();
    const teamAPlayers = selectedPlayers.filter((player) => state.teamAssignments[player.id] === "team_a");
    const teamBPlayers = selectedPlayers.filter((player) => state.teamAssignments[player.id] === "team_b");

    if (!teamAPlayers.length || !teamBPlayers.length) {
      return {
        canStart: false,
        error: "Assign at least one player to each team before starting English Cricket.",
      };
    }

    const teamALabel = teamInitialsLabel(teamDisplayName("team_a"), teamAPlayers);
    const teamBLabel = teamInitialsLabel(teamDisplayName("team_b"), teamBPlayers);
    return {
      canStart: true,
      teamALabel,
      teamBLabel,
      chooserLabel: `${teamALabel} Will`,
    };
  }

  if (selectedPlayers.length !== 2) {
    return {
      canStart: false,
      error: "Select exactly two players or teams to play English Cricket.",
    };
  }

  const [firstPlayer, secondPlayer] = selectedPlayers;
  return {
    canStart: true,
    teamALabel: firstPlayer.name,
    teamBLabel: secondPlayer.name,
    chooserLabel: `${firstPlayer.name} Will`,
  };
}

function closeCricketStartOverlay() {
  if (cricketStartOverlayEl) {
    cricketStartOverlayEl.classList.remove("visible");
  }
}

function closeX01StartOverlay() {
  if (x01StartOverlayEl) {
    x01StartOverlayEl.classList.remove("visible");
  }
}

function normalizeHiLowBoundValue(rawValue, fallback) {
  const numeric = Number(rawValue);
  if (!Number.isFinite(numeric)) return fallback;
  return Math.max(0, Math.min(180, Math.trunc(numeric)));
}

function syncHiLowStartControls() {
  if (hiLowCustomToggleEl instanceof HTMLInputElement) {
    hiLowCustomToggleEl.value = state.hiLowUseCustom ? "1" : "0";
    hiLowCustomToggleEl.classList.toggle("is-custom", state.hiLowUseCustom);
  }

  const lowValue = normalizeHiLowBoundValue(state.hiLowLow, 26);
  const highValue = normalizeHiLowBoundValue(state.hiLowHigh, 45);
  state.hiLowLow = lowValue;
  state.hiLowHigh = highValue;

  if (hiLowLowInputEl instanceof HTMLInputElement) {
    hiLowLowInputEl.value = String(lowValue);
    hiLowLowInputEl.disabled = !state.hiLowUseCustom;
  }
  if (hiLowHighInputEl instanceof HTMLInputElement) {
    hiLowHighInputEl.value = String(highValue);
    hiLowHighInputEl.disabled = !state.hiLowUseCustom;
  }
  if (hiLowCustomTargetInputsEl instanceof HTMLElement) {
    hiLowCustomTargetInputsEl.classList.toggle("hidden", !state.hiLowUseCustom);
  }

  const safeLegsValue = Math.max(1, Math.min(9, Number(state.hiLowLegsValue) || 1));
  state.hiLowLegsValue = safeLegsValue;
  state.hiLowMatchType = state.hiLowMatchType === "first_to" ? "first_to" : "best_of";
  if (hiLowMatchTypeEl instanceof HTMLSelectElement) {
    hiLowMatchTypeEl.value = state.hiLowMatchType;
  }
  if (hiLowLegsValueEl instanceof HTMLInputElement) {
    hiLowLegsValueEl.value = String(safeLegsValue);
  }
}

function openHiLowStartOverlay() {
  syncHiLowStartControls();
  if (hiLowStartOverlayEl) {
    hiLowStartOverlayEl.classList.add("visible");
  }
}

function closeHiLowStartOverlay() {
  if (hiLowStartOverlayEl) {
    hiLowStartOverlayEl.classList.remove("visible");
  }
}

function syncPlacesSlider() {
  const threePlaces = state.playToPlaces === 3;
  if (placesSliderEl instanceof HTMLInputElement) {
    placesSliderEl.value = threePlaces ? "1" : "0";
    placesSliderEl.classList.toggle("is-hardcore", threePlaces);
    placesSliderEl.closest(".halve-it-variant-switch-shell")?.classList.toggle("is-hardcore", threePlaces);
  }
  if (placesSliderLabelEl) {
    placesSliderLabelEl.textContent = threePlaces ? "Play to 3 places" : "Play to a winner";
  }
}

function openPlacesStartOverlay() {
  state.playToPlaces = 1;
  syncPlacesSlider();
  placesStartOverlayEl?.classList.add("visible");
}

function closePlacesStartOverlay() {
  placesStartOverlayEl?.classList.remove("visible");
}

const PLACE_LABELS = { 1: "1st", 2: "2nd", 3: "3rd" };

function placeClass(place) {
  const numericPlace = Number(place);
  return numericPlace >= 1 && numericPlace <= 3 ? `place-${numericPlace}` : "place-other";
}

function placeLabel(place) {
  return PLACE_LABELS[place] || `${place}th`;
}

function placedPlayersInOrder(game) {
  return (game?.players || [])
    .filter((player) => player.place)
    .sort((a, b) => a.place - b.place);
}

function placeNamesElement(placed) {
  const wrapper = document.createElement("span");
  placed.forEach((player, index) => {
    if (index > 0) wrapper.append(", ");
    const span = document.createElement("span");
    span.className = placeClass(player.place);
    span.textContent = player.name;
    wrapper.appendChild(span);
  });
  return wrapper;
}

function syncKillerStartControls() {
  state.killerStartingLives = state.killerStartingLives === 10 ? 10 : 5;
  if (killerStartingLivesEl instanceof HTMLInputElement) {
    killerStartingLivesEl.value = String(state.killerStartingLives);
  }
  if (killerStartingLivesValueEl) {
    killerStartingLivesValueEl.textContent = String(state.killerStartingLives);
  }
}

function openKillerStartOverlay() {
  syncKillerStartControls();
  killerStartOverlayEl?.classList.add("visible");
}

function closeKillerStartOverlay() {
  killerStartOverlayEl?.classList.remove("visible");
}

function resetX01TurnFlags() {
  state.x01CheckoutAnnouncementKey = null;
}

function currentX01LegNumber(game) {
  const legsWon = game?.x01_state?.legs_won;
  const completedLegs = legsWon && typeof legsWon === "object"
    ? Object.values(legsWon).reduce((sum, value) => sum + (Number(value) || 0), 0)
    : 0;
  return completedLegs + (game?.status === "active" ? 1 : 0);
}

function announceX01LegStartIfNeeded(game) {
  if (!game || game.game_type !== "x01" || game.status !== "active") return;

  const activePlayer = game.players.find((player) => player.id === game.active_player_id);
  if (!activePlayer) return;

  const legNumber = currentX01LegNumber(game);
  const key = `${game.id}:${legNumber}:${activePlayer.id}:leg-start`;
  if (state.x01LegStartAnnouncementKey === key) return;
  state.x01LegStartAnnouncementKey = key;

  speakText(`Leg ${legNumber}, ${activePlayer.name} to throw first, game on`, { interrupt: false, dedupeKey: key });
}

function announceX01MatchWinIfNeeded(turn, game) {
  if (!turn || !game || game.game_type !== "x01" || game.status !== "finished") return;
  if (turn.x01_result !== "scored") return;

  const key = `${game.id}:${turn.turn_number || game.turns?.length || 0}:match`;
  if (state.x01MatchAnnouncementKey === key) return;
  state.x01MatchAnnouncementKey = key;

  speakText(`${turn.total_points}, and the match`, { interrupt: false, dedupeKey: key });
}

function choosePreferredSpeechVoice() {
  if (typeof window.speechSynthesis === "undefined") return null;

  const voices = window.speechSynthesis.getVoices();
  if (!Array.isArray(voices) || !voices.length) return null;

  const ukVoices = voices.filter((voice) => typeof voice.lang === "string" && voice.lang.toLowerCase().startsWith("en-gb"));
  const maleUkVoices = ukVoices.filter((voice) => SPEECH_PREFERRED_MALE_PATTERNS.some((pattern) => pattern.test(voice.name)));

  for (const pattern of SPEECH_PREFERRED_UK_PATTERNS) {
    const matchedMaleUk = maleUkVoices.find((voice) => pattern.test(voice.name) || pattern.test(voice.lang));
    if (matchedMaleUk) return matchedMaleUk;
  }

  if (maleUkVoices.length) {
    return maleUkVoices[0];
  }

  for (const pattern of SPEECH_PREFERRED_UK_PATTERNS) {
    const matchedUk = ukVoices.find((voice) => pattern.test(voice.name) || pattern.test(voice.lang));
    if (matchedUk) return matchedUk;
  }

  if (ukVoices.length) {
    return ukVoices[0];
  }

  return voices.find((voice) => typeof voice.lang === "string" && voice.lang.toLowerCase().startsWith("en")) || voices[0] || null;
}

function ensurePreferredSpeechVoice() {
  if (preferredSpeechVoice) return preferredSpeechVoice;
  preferredSpeechVoice = choosePreferredSpeechVoice();
  return preferredSpeechVoice;
}

function speakText(text, { interrupt = true, dedupeKey = null } = {}) {
  if (!text) {
    return;
  }
  if (typeof window.speechSynthesis === "undefined") {
    return;
  }

  if (dedupeKey && lastSpeechDedupeKey === dedupeKey && (Date.now() - lastSpeechDedupeAt) < SPEECH_DEDUPE_WINDOW_MS) {
    return;
  }

  if (!speechContextUnlocked) {
    pendingSpeechRequest = { text, interrupt, dedupeKey };
    primeSpeechSynthesisIfNeeded();
    return;
  }

  // iOS silently drops speak() called from async callbacks (e.g. after await
  // api(...)). Store the request so the next touchstart gesture can flush it
  // if iOS rejected the speak() below. The onstart callback clears it if iOS
  // accepted the call, preventing a double-announce on the next touchstart.
  const seq = ++pendingSpeechRequestSeq;
  pendingSpeechRequest = { text, interrupt, dedupeKey, seq };
  if (dedupeKey) {
    lastSpeechDedupeKey = dedupeKey;
    lastSpeechDedupeAt = Date.now();
  }

  try {
    // On iOS (Safari and Chrome/WKWebView) the synthesis engine can silently
    // pause after the tab loses focus or after cancel(). Always call resume()
    // before speak() to unblock it.
    window.speechSynthesis.resume();
    // Retry voice selection if getVoices() was empty at init time (common on
    // iOS Chrome where voiceschanged fires late or not at all).
    const voice = ensurePreferredSpeechVoice();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onstart = () => {
      // iOS accepted the speak() — clear the pending fallback so touchstart
      // doesn't repeat the same announcement.
      if (pendingSpeechRequest?.seq === seq) {
        pendingSpeechRequest = null;
      }
    };
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang || "en-GB";
    } else {
      utterance.lang = "en-GB";
    }
    utterance.rate = 0.94;
    utterance.pitch = 1;
    utterance.volume = 1;
    if (interrupt) {
      window.speechSynthesis.cancel();
      // After cancel(), iOS needs another resume() before speak() will fire.
      window.speechSynthesis.resume();
    }
    window.speechSynthesis.speak(utterance);
  } catch (_err) {
    // Ignore speech synthesis errors; checkout text remains visible in the UI.
  }
}

function buildX01CheckoutAnnouncement(game) {
  if (!game || game.game_type !== "x01" || game.status !== "active") return null;

  const x01State = game.x01_state || {};
  const checkout = x01State.active_checkout;
  const remaining = Number(x01State.active_remaining);
  const startingScore = Number(x01State.starting_score);
  const activePlayer = game.players.find((player) => player.id === game.active_player_id);

  // For 101, keep the opening leg call as "<name> ... game on" without
  // an immediate remaining-score announcement. This also applies to new legs
  // where remaining has just reset to the starting score.
  if (startingScore === 101 && remaining === startingScore) {
    return null;
  }

  const shouldAnnounce = Boolean(checkout) || (Number.isFinite(remaining) && remaining >= 2 && remaining <= 40);

  if (!activePlayer || !shouldAnnounce) {
    return null;
  }

  return {
    key: `${game.id}:${game.turns.length}:${activePlayer.id}:${remaining}`,
    text: `${activePlayer.name}, you require ${remaining}`,
  };
}

function announceX01CheckoutIfNeeded(game) {
  const announcement = buildX01CheckoutAnnouncement(game);
  if (!announcement) return;
  if (announcement.key === state.x01CheckoutAnnouncementKey) return;

  state.x01CheckoutAnnouncementKey = announcement.key;
  speakText(announcement.text, { interrupt: false, dedupeKey: announcement.key });
}

function announceX01TurnResult(turn, game) {
  if (!turn || !game || game.game_type !== "x01") return;

  if (turn.x01_result === "bust_overshoot") {
    return;
  }
  if (turn.x01_result === "bust_leave_one") {
    return;
  }

  const key = `${game.id}:${turn.turn_number || game.turns?.length || 0}:turn`;
  if (state.x01TurnAnnouncementKey === key) return;
  state.x01TurnAnnouncementKey = key;

  if (turn.x01_leg_won && game.status === "active") {
    const wonLegNumber = Math.max(1, currentX01LegNumber(game) - 1);
    speakText(`${turn.total_points}, and the ${ordinalSuffix(wonLegNumber)} leg`, { dedupeKey: key });
    return;
  }

  speakText(Number(turn.total_points) === 0 ? "No score" : String(turn.total_points), { dedupeKey: key });
}

function ordinalSuffix(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return "first";
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) {
    return `${n}th`;
  }
  const mod10 = n % 10;
  if (mod10 === 1) return `${n}st`;
  if (mod10 === 2) return `${n}nd`;
  if (mod10 === 3) return `${n}rd`;
  return `${n}th`;
}

function renderX01StartSelection() {
  const selectedScore = String(state.x01StartingScore || 501);
  document.querySelectorAll('input[name="x01-starting-score"]').forEach((input) => {
    if (input instanceof HTMLInputElement) {
      input.checked = input.value === selectedScore;
    }
  });

  const safeLegsValue = Math.max(1, Math.min(9, Number(state.x01LegsValue) || 3));
  if (x01MatchTypeEl instanceof HTMLSelectElement) {
    x01MatchTypeEl.value = state.x01MatchType === "first_to" ? "first_to" : "best_of";
  }
  if (x01LegsValueEl instanceof HTMLInputElement) {
    x01LegsValueEl.value = String(safeLegsValue);
  }

  if (!(x01StartingEntityEl instanceof HTMLSelectElement)) {
    return;
  }

  const options = [];
  if (state.teamMode === "teams") {
    syncTeamAssignments();
    const selectedPlayers = getSelectedPlayersInOrder();
    const teamAPlayers = selectedPlayers.filter((player) => state.teamAssignments[player.id] === "team_a");
    const teamBPlayers = selectedPlayers.filter((player) => state.teamAssignments[player.id] === "team_b");

    if (teamAPlayers.length) {
      options.push({ value: "team_a", label: teamInitialsLabel(teamDisplayName("team_a"), teamAPlayers) });
    }
    if (teamBPlayers.length) {
      options.push({ value: "team_b", label: teamInitialsLabel(teamDisplayName("team_b"), teamBPlayers) });
    }
  } else {
    const selectedPlayers = getSelectedPlayersInOrder();
    for (const player of selectedPlayers) {
      options.push({ value: String(player.id), label: player.name });
    }
  }

  options.push({ value: "random", label: "Random" });
  x01StartingEntityEl.innerHTML = options
    .map((option) => `<option value="${option.value}">${option.label}</option>`)
    .join("");

  const desiredValue = state.x01StartingEntity ? String(state.x01StartingEntity) : "";
  const selectedValue = options.some((option) => option.value === desiredValue)
    ? desiredValue
    : "random";
  x01StartingEntityEl.value = selectedValue;
  state.x01StartingEntity = selectedValue;
}

function openX01StartOverlay() {
  renderX01StartSelection();
  if (x01StartOverlayEl) {
    x01StartOverlayEl.classList.add("visible");
  }
}

function closeNoughtsMarkOverlay() {
  state.pendingNoughtsCellIndex = null;
  if (noughtsMarkOverlayEl) {
    noughtsMarkOverlayEl.classList.remove("visible");
  }
}

function openNoughtsMarkOverlay(cellIndex, label) {
  if (!noughtsMarkOverlayEl || !noughtsMarkPromptEl || !noughtsMarkOptionsEl || !state.game) return;

  const activePlayer = state.game.players.find((player) => player.id === state.game.active_player_id);
  const defaultMarker = activePlayer?.team === "team_b" ? "O" : "X";
  const noughtsState = state.game.noughts_and_crosses_state || {};
  const xName = noughtsState.x_name || "X";
  const oName = noughtsState.o_name || "O";

  state.pendingNoughtsCellIndex = cellIndex;
  noughtsMarkPromptEl.textContent = `Assign ${label} to:`;
  noughtsMarkOptionsEl.innerHTML = `
    <button type="button" class="noughts-mark-choice${defaultMarker === "X" ? " is-default" : ""}" data-noughts-mark="X">
      <strong>X</strong>
      <span>${xName}</span>
    </button>
    <button type="button" class="noughts-mark-choice${defaultMarker === "O" ? " is-default" : ""}" data-noughts-mark="O">
      <strong>O</strong>
      <span>${oName}</span>
    </button>
  `;

  noughtsMarkOptionsEl.querySelectorAll("[data-noughts-mark]").forEach((button) => {
    button.addEventListener("click", async () => {
      const marker = button.getAttribute("data-noughts-mark") || defaultMarker;
      await submitNoughtsMove(cellIndex, marker);
    });
  });

  noughtsMarkOverlayEl.classList.add("visible");
}

function renderCricketRoleSelection() {
  if (!cricketStartOverlayEl || !cricketStartPromptEl || !cricketStartOptionsEl) return;

  const show = state.gameType === "english_cricket";
  if (!show) {
    closeCricketStartOverlay();
    cricketStartPromptEl.textContent = "";
    cricketStartOptionsEl.innerHTML = "";
    return;
  }

  const context = getCricketStartContext();
  if (!context.canStart) {
    if (cricketStartOverlayEl.classList.contains("visible")) {
      closeCricketStartOverlay();
      showBustBanner(context.error);
    }
    cricketStartPromptEl.textContent = "";
    cricketStartOptionsEl.innerHTML = "";
    return;
  }

  const selectedChoice = state.cricketStartingBattingTeam === "team_b" ? "bowl" : "bat";
  cricketStartPromptEl.textContent = context.chooserLabel;
  cricketStartOptionsEl.innerHTML = `
    <label class="cricket-role-choice">
      <input
        type="radio"
        name="cricket-start-choice"
        value="bat"
        ${selectedChoice === "bat" ? "checked" : ""}
      />
      <span>
        <strong>Bat (Score)</strong>
      </span>
    </label>
    <label class="cricket-role-choice">
      <input
        type="radio"
        name="cricket-start-choice"
        value="bowl"
        ${selectedChoice === "bowl" ? "checked" : ""}
      />
      <span>
        <strong>Bowl (Bulls)</strong>
      </span>
    </label>
  `;

  cricketStartOptionsEl.querySelectorAll('input[name="cricket-start-choice"]').forEach((input) => {
    input.addEventListener("change", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLInputElement)) return;
      state.cricketStartingBattingTeam = target.value === "bowl" ? "team_b" : "team_a";
    });
  });
}

function openCricketStartOverlay() {
  const context = getCricketStartContext();
  if (!context.canStart) {
    showBustBanner(context.error);
    return false;
  }

  renderCricketRoleSelection();
  if (cricketStartOverlayEl) {
    cricketStartOverlayEl.classList.add("visible");
  }
  return true;
}

function syncTeamAssignments() {
  const selected = state.orderedPlayerIds;
  const selectedSet = new Set(selected);
  for (const key of Object.keys(state.teamAssignments)) {
    if (!selectedSet.has(Number(key))) {
      delete state.teamAssignments[key];
    }
  }

  let teamACount = 0;
  let teamBCount = 0;
  for (const id of selected) {
    const team = state.teamAssignments[id];
    if (team === "team_a") teamACount += 1;
    if (team === "team_b") teamBCount += 1;
  }

  for (const id of selected) {
    if (state.teamAssignments[id]) continue;
    if (teamACount <= teamBCount) {
      state.teamAssignments[id] = "team_a";
      teamACount += 1;
    } else {
      state.teamAssignments[id] = "team_b";
      teamBCount += 1;
    }
  }
}

function interleaveTeamOrder(teamAIds, teamBIds) {
  const ordered = [];
  const maxLen = Math.max(teamAIds.length, teamBIds.length);
  for (let index = 0; index < maxLen; index += 1) {
    if (index < teamAIds.length) {
      ordered.push(teamAIds[index]);
    }
    if (index < teamBIds.length) {
      ordered.push(teamBIds[index]);
    }
  }
  return ordered;
}

function uniqueIdsInOrder(ids) {
  const seen = new Set();
  const unique = [];
  for (const id of ids) {
    if (!id || seen.has(id)) continue;
    seen.add(id);
    unique.push(id);
  }
  return unique;
}

function updateOrderFromTeamLists() {
  if (!teamAListEl || !teamBListEl) return;
  const teamAIds = Array.from(teamAListEl.querySelectorAll("li"))
    .map((li) => Number(li.dataset.playerId))
    .filter(Boolean);
  const teamBIds = Array.from(teamBListEl.querySelectorAll("li"))
    .map((li) => Number(li.dataset.playerId))
    .filter(Boolean);

  for (const id of teamAIds) {
    state.teamAssignments[id] = "team_a";
  }
  for (const id of teamBIds) {
    state.teamAssignments[id] = "team_b";
  }

  state.orderedPlayerIds = uniqueIdsInOrder(interleaveTeamOrder(teamAIds, teamBIds));
  renderOrderList();
  renderCricketRoleSelection();
}

function renderTeamAssignment() {
  if (!teamAssignmentEl || !teamAListEl || !teamBListEl) return;
  const show = state.teamMode === "teams";
  setTeamNames(state.teamNames);
  teamAssignmentEl.classList.toggle("hidden", !show);
  if (orderSectionEl) {
    orderSectionEl.classList.toggle("hidden", show);
  }
  if (!show) {
    renderCricketRoleSelection();
    return;
  }

  syncTeamAssignments();
  teamAListEl.innerHTML = "";
  teamBListEl.innerHTML = "";

  for (const id of state.orderedPlayerIds) {
    const player = state.players.find((p) => p.id === id);
    if (!player) continue;
    const team = state.teamAssignments[id] || "team_a";
    const li = document.createElement("li");
    li.draggable = true;
    li.dataset.playerId = String(id);
    li.innerHTML = `
      <span class="sortable-player-name">${player.name}</span>
      <span class="sortable-controls" aria-label="Reorder controls for ${player.name}">
        <button type="button" class="sortable-btn" data-team-action="up" aria-label="Move ${player.name} up">↑</button>
        <button type="button" class="sortable-btn" data-team-action="down" aria-label="Move ${player.name} down">↓</button>
        <button
          type="button"
          class="sortable-btn"
          data-team-action="swap"
          data-team-target="${team === "team_b" ? "team_a" : "team_b"}"
          aria-label="Move ${player.name} to ${team === "team_b" ? "Team A" : "Team B"}"
        >⇄</button>
      </span>
    `;
    if (team === "team_b") {
      teamBListEl.appendChild(li);
    } else {
      teamAListEl.appendChild(li);
    }
  }

  updateOrderFromTeamLists();
  renderCricketRoleSelection();
}

function setupSortableLists(lists, onDrop) {
  let dragging = null;

  lists.forEach((list) => {
    if (!(list instanceof HTMLElement)) return;

    list.addEventListener("dragstart", (event) => {
      if (!(event.target instanceof HTMLElement)) return;
      dragging = event.target.closest("li");
      if (!dragging) {
        event.preventDefault();
        return;
      }
      if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = "move";
        const dragId = dragging.dataset.playerId || dragging.dataset.id || "";
        event.dataTransfer.setData("text/plain", dragId);
      }
      dragging.classList.add("dragging");
    });

    list.addEventListener("dragend", (event) => {
      const target = event.target instanceof HTMLElement ? event.target.closest("li") : null;
      if (target) {
        target.classList.remove("dragging");
      }
      dragging = null;
    });

    list.addEventListener("dragover", (event) => {
      event.preventDefault();
      if (!dragging) return;
      if (event.dataTransfer) {
        event.dataTransfer.dropEffect = "move";
      }

      const target = event.target instanceof HTMLElement ? event.target.closest("li") : null;
      if (!target || target === dragging) {
        if (event.currentTarget instanceof HTMLElement && event.target === event.currentTarget) {
          event.currentTarget.appendChild(dragging);
        }
        return;
      }

      const rect = target.getBoundingClientRect();
      const shouldInsertBefore = event.clientY < rect.top + rect.height / 2;
      list.insertBefore(dragging, shouldInsertBefore ? target : target.nextSibling);
    });

    list.addEventListener("drop", (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (typeof onDrop === "function") {
        onDrop(list);
      }
    });
  });
}

function setupTeamDragAndDrop() {
  if (!teamAListEl || !teamBListEl) return;

  setupSortableLists([teamAListEl, teamBListEl], (list) => {
    const teamName = list === teamBListEl ? "team_b" : "team_a";
    const ids = Array.from(list.querySelectorAll("li"))
      .map((li) => Number(li.dataset.playerId))
      .filter(Boolean);

    for (const id of ids) {
      state.teamAssignments[id] = teamName;
    }
    updateOrderFromTeamLists();
  });
}

function setupTeamTouchOrderingControls() {
  const moveWithinList = (list, item, direction) => {
    if (!(list instanceof HTMLElement) || !(item instanceof HTMLElement)) return;

    if (direction < 0) {
      const previous = item.previousElementSibling;
      if (previous) {
        list.insertBefore(item, previous);
      }
      return;
    }

    const next = item.nextElementSibling;
    if (next) {
      list.insertBefore(next, item);
    }
  };

  [teamAListEl, teamBListEl].forEach((list) => {
    if (!(list instanceof HTMLElement)) return;

    list.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;

      const button = target.closest("[data-team-action]");
      if (!(button instanceof HTMLButtonElement)) return;

      event.preventDefault();
      event.stopPropagation();

      const listItem = button.closest("li");
      if (!(listItem instanceof HTMLLIElement)) return;

      const action = button.getAttribute("data-team-action");
      if (action === "up") {
        moveWithinList(list, listItem, -1);
      } else if (action === "down") {
        moveWithinList(list, listItem, 1);
      } else if (action === "swap") {
        const targetTeam = button.getAttribute("data-team-target") === "team_b" ? teamBListEl : teamAListEl;
        if (targetTeam instanceof HTMLElement && targetTeam !== list) {
          targetTeam.appendChild(listItem);
        }
      }

      updateOrderFromTeamLists();
    });
  });
}

function rebuildOrder() {
  const validSelection = new Set(state.selectedPlayerIds);
  const preservedOrder = state.orderedPlayerIds.filter((id) => validSelection.has(id));
  for (const id of validSelection) {
    if (!preservedOrder.includes(id)) {
      preservedOrder.push(id);
    }
  }
  state.orderedPlayerIds = preservedOrder;
  renderOrderList();
  renderTeamAssignment();
}

function renderOrderList() {
  orderListEl.innerHTML = "";
  const selectedPlayers = state.orderedPlayerIds
    .map((id) => state.players.find((p) => p.id === id))
    .filter(Boolean);

  selectedPlayers.forEach((player) => {
    const li = document.createElement("li");
    li.draggable = true;
    li.dataset.id = String(player.id);
    li.innerHTML = `
      <span class="sortable-player-name">${player.name}</span>
      <span class="sortable-controls" aria-label="Reorder controls for ${player.name}">
        <button type="button" class="sortable-btn" data-order-action="up" aria-label="Move ${player.name} up">↑</button>
        <button type="button" class="sortable-btn" data-order-action="down" aria-label="Move ${player.name} down">↓</button>
      </span>
    `;
    orderListEl.appendChild(li);
  });
}

function setupOrderTouchControls() {
  if (!orderListEl) return;

  orderListEl.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    const button = target.closest("[data-order-action]");
    if (!(button instanceof HTMLButtonElement)) return;

    event.preventDefault();
    event.stopPropagation();

    const listItem = button.closest("li");
    if (!(listItem instanceof HTMLLIElement)) return;

    const playerId = Number(listItem.dataset.id);
    if (!playerId) return;

    const currentIndex = state.orderedPlayerIds.indexOf(playerId);
    if (currentIndex < 0) return;

    const action = button.getAttribute("data-order-action");
    const targetIndex = action === "up" ? currentIndex - 1 : currentIndex + 1;
    if (targetIndex < 0 || targetIndex >= state.orderedPlayerIds.length) return;

    const reordered = [...state.orderedPlayerIds];
    const [moved] = reordered.splice(currentIndex, 1);
    reordered.splice(targetIndex, 0, moved);
    state.orderedPlayerIds = reordered;

    renderOrderList();
    renderCricketRoleSelection();
  });
}

function setupDragAndDrop() {
  setupSortableLists([orderListEl], (list) => {
    state.orderedPlayerIds = uniqueIdsInOrder(
      Array.from(list.querySelectorAll("li"))
        .map((li) => Number(li.dataset.id))
    );
    renderOrderList();
    renderCricketRoleSelection();
  });
}

function shuffleOrderedPlayerIds() {
  const shuffled = [...state.orderedPlayerIds];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  state.orderedPlayerIds = shuffled;
  renderOrderList();
  renderCricketRoleSelection();
}

function setupShuffleOrderControl() {
  if (!shuffleOrderBtnEl) return;
  shuffleOrderBtnEl.addEventListener("click", () => {
    if (state.orderedPlayerIds.length < 2) return;
    shuffleOrderedPlayerIds();
  });
}

function groupPlayersByTeam(players) {
  return {
    team_a: players.filter((player) => player.team === "team_a"),
    team_b: players.filter((player) => player.team === "team_b"),
    unassigned: players.filter((player) => !player.team),
  };
}

function getCricketTeamInfo(game, teamKey, grouped, fallbackStart = 0) {
  const fallbackMembers = grouped.unassigned.slice(fallbackStart, fallbackStart + 1);
  const members = grouped[teamKey].length ? grouped[teamKey] : fallbackMembers;
  const teamName = teamInitialsLabel(teamDisplayName(teamKey, game.team_names), members);
  const memberNames = members.map((player) => player.name).join(", ") || "No players selected";
  const isTeamMode = game.team_mode === "teams";
  return {
    key: teamKey,
    teamName,
    members,
    memberNames,
    roleName: isTeamMode ? teamName : memberNames,
    title: isTeamMode ? memberNames : "",
    subtitle: "",
  };
}

function getCricketContext(game) {
  const cs = game.cricket_state || {};
  const grouped = groupPlayersByTeam(game.players);
  const battingTeam = cs.batting_team === "team_b" ? "team_b" : "team_a";
  const bowlingTeam = cs.bowling_team === "team_a" ? "team_a" : "team_b";
  const battingFallbackIndex = battingTeam === "team_b" ? 1 : 0;
  const bowlingFallbackIndex = bowlingTeam === "team_b" ? 1 : 0;
  const battingInfo = getCricketTeamInfo(game, battingTeam, grouped, battingFallbackIndex);
  const bowlingInfo = getCricketTeamInfo(game, bowlingTeam, grouped, bowlingFallbackIndex);
  const activePlayer = game.players.find((player) => player.id === game.active_player_id);
  const activeTeam = activePlayer?.team || battingTeam;
  return {
    cs,
    battingTeam,
    bowlingTeam,
    battingInfo,
    bowlingInfo,
    activePlayer,
    isBattingTurn: activeTeam === battingTeam && game.status === "active",
    isBowlingTurn: activeTeam === bowlingTeam && game.status === "active",
  };
}

function renderStandardScoreboard(game) {
  scoreboardEl.innerHTML = "";
  const players = [...game.players];
  if (game.status === "finished" && players.some((player) => player.place)) {
    players.sort((a, b) => (a.place || 99) - (b.place || 99));
  }
  if (game.team_mode === "teams") {
    const grouped = groupPlayersByTeam(players);
    for (const teamKey of ["team_a", "team_b"]) {
      const members = grouped[teamKey];
      if (!members.length) continue;
      const label = teamInitialsLabel(teamDisplayName(teamKey, game.team_names), members);
      const teamRow = document.createElement("tr");
      teamRow.className = "team-header-row";
      const teamTotal = members.reduce((sum, player) => sum + player.fives, 0);
      const teamRequired = Math.max((55 - teamTotal) * 5, 0);
      teamRow.innerHTML = `
        <td><strong>${label}</strong></td>
        <td><strong>${teamTotal}</strong></td>
        <td><strong>${teamRequired}</strong></td>
      `;
      scoreboardEl.appendChild(teamRow);

      for (const player of members) {
        const tr = document.createElement("tr");
        if (player.id === game.active_player_id && game.status === "active") {
          tr.classList.add("active-row");
        }
        const pointsRequired = Math.max((55 - player.fives) * 5, 0);
        tr.innerHTML = `
          <td class="scoreboard-member">${player.name}</td>
          <td>${player.fives}</td>
          <td>${pointsRequired}</td>
        `;
        scoreboardEl.appendChild(tr);
      }
    }
    return;
  }

  for (const player of players) {
    const tr = document.createElement("tr");
    if (player.id === game.active_player_id && game.status === "active") {
      tr.classList.add("active-row");
    }
    const pointsRequired = Math.max((55 - player.fives) * 5, 0);
    tr.innerHTML = `
      <td${player.place ? ` class="${placeClass(player.place)}"` : ""}>${player.name}</td>
      <td>${player.fives}</td>
      <td>${pointsRequired}</td>
    `;
    scoreboardEl.appendChild(tr);
  }
}

function renderX01TurnPanel(game) {
  if (!x01TurnPanelEl || !x01ActiveRemainingEl || !x01CheckoutHintEl) return;

  const x01State = game.x01_state || {};
  const remaining = x01State.active_remaining ?? x01State.starting_score ?? 501;

  x01TurnPanelEl.classList.toggle("hidden", game.game_type !== "x01");
  x01ActiveRemainingEl.textContent = String(remaining);
  x01CheckoutHintEl.textContent = x01State.active_checkout || "No checkout";
}

function renderX01PreviousScores(game) {
  if (!x01PreviousScoresEl) return;
  x01PreviousScoresEl.replaceChildren();
  if (game?.game_type !== "x01" || game.status !== "active") return;

  for (let index = game.turns.length - 1; index >= 0; index--) {
    const turn = game.turns[index];
    if (turn.x01_leg_won) break;
    if (turn.player_id !== game.active_player_id) continue;
    const item = document.createElement("li");
    item.textContent = turn.x01_result === "scored" ? String(turn.total_points) : "Bust";
    x01PreviousScoresEl.appendChild(item);
  }
}

function renderRoundTargetTurnPanel(game) {
  if (!roundTargetTurnPanelEl || !roundTargetCurrentEl) return;

  const isHalveIt = game?.game_type === "halve_it";
  const isHiLow = game?.game_type === "hi_low";
  const is55By5 = game?.game_type === "55by5";
  const isKiller = game?.game_type === "killer";
  const isRoundTargetGame = isHalveIt || isHiLow || is55By5 || isKiller;
  roundTargetTurnPanelEl.classList.toggle("hidden", !isRoundTargetGame);
  if (!isRoundTargetGame) return;

  if (roundTargetTurnSummaryEl) {
    roundTargetTurnSummaryEl.classList.toggle("is-hi-low", isHiLow);
  }
  if (roundTargetSinglePillEl) {
    roundTargetSinglePillEl.classList.toggle("hidden", !isHalveIt && !is55By5 && !isKiller);
    // Update label for 55by5
    const labelSpan = roundTargetSinglePillEl.querySelector("span");
    if (labelSpan) {
      labelSpan.textContent = is55By5 ? "Points Required" : isKiller ? "Score To Beat" : "Target";
    }
  }
  if (hiLowTargetsEl) {
    hiLowTargetsEl.classList.toggle("hidden", !isHiLow);
  }

  if (isHiLow) {
    const hiLowState = game.hi_low_state || {};
    const low = Number.isFinite(Number(hiLowState.current_low))
      ? Number(hiLowState.current_low)
      : (Number(hiLowState.start_low) || 26);
    const high = Number.isFinite(Number(hiLowState.current_high))
      ? Number(hiLowState.current_high)
      : (Number(hiLowState.start_high) || 45);
    if (hiLowCurrentLowEl) hiLowCurrentLowEl.textContent = String(low);
    if (hiLowCurrentHighEl) hiLowCurrentHighEl.textContent = String(high);
    return;
  }

  if (is55By5) {
    const activePlayer = game.players.find((p) => p.id === game.active_player_id);
    const currentFives = activePlayer?.fives || 0;
    const pointsRequired = Math.max((55 - currentFives) * 5, 0);
    roundTargetCurrentEl.textContent = String(pointsRequired);
    return;
  }

  if (isKiller) {
    roundTargetCurrentEl.textContent = String(game.killer_state?.current_target || 26);
    return;
  }

  const currentTarget = String(game.halve_it_state?.current_target || "20");
  roundTargetCurrentEl.textContent = currentTarget;
}

function renderHalveItScoreboard(game) {
  scoreboardEl.innerHTML = "";
  const halveState = game.halve_it_state || {};
  const roundsTotal = Number(halveState.total_rounds || 9);
  const roundsByPlayer = halveState.player_rounds || {};

  for (const player of game.players) {
    const tr = document.createElement("tr");
    if (player.id === game.active_player_id && game.status === "active") {
      tr.classList.add("active-row");
    }

    const roundsCompleted = Number(roundsByPlayer[String(player.id)] || 0);
    tr.innerHTML = `
      <td>${player.name}</td>
      <td>${player.fives}</td>
      <td>R${Math.min(roundsCompleted + 1, roundsTotal)}/${roundsTotal}</td>
    `;
    scoreboardEl.appendChild(tr);
  }
}

function renderHiLowScoreboard(game) {
  scoreboardEl.innerHTML = "";
  const hiLowState = game.hi_low_state || {};
  const eliminated = new Set(Array.isArray(hiLowState.eliminated_players) ? hiLowState.eliminated_players : []);
  const requiredLegs = Number(hiLowState.required_legs || 1);
  const legsWon = hiLowState.legs_won || {};

  if (game.team_mode === "teams") {
    const grouped = groupPlayersByTeam(game.players);
    for (const teamKey of ["team_a", "team_b"]) {
      const members = grouped[teamKey];
      if (!members.length) continue;

      const label = teamInitialsLabel(teamDisplayName(teamKey, game.team_names), members);
      const activeMembers = members.filter((player) => !eliminated.has(player.id)).length;
      const teamRow = document.createElement("tr");
      teamRow.className = "team-header-row";
      teamRow.innerHTML = `
        <td><strong>${label}</strong></td>
        <td><strong>Active ${activeMembers}/${members.length}</strong></td>
        <td><strong>${Number(legsWon[teamKey] || 0)}</strong></td>
        <td><strong>${requiredLegs}</strong></td>
      `;
      scoreboardEl.appendChild(teamRow);

      for (const player of members) {
        const tr = document.createElement("tr");
        const isEliminated = eliminated.has(player.id) || Boolean(player.hi_low_eliminated);
        if (player.id === game.active_player_id && game.status === "active") {
          tr.classList.add("active-row");
        }
        if (isEliminated) {
          tr.classList.add("eliminated-row");
        }

        const statusLabel = isEliminated ? "Eliminated" : "Active";

        tr.innerHTML = `
          <td class="scoreboard-member">${player.name}</td>
          <td>${statusLabel}</td>
          <td></td>
          <td></td>
        `;
        scoreboardEl.appendChild(tr);
      }
    }
    return;
  }

  for (const player of game.players) {
    const tr = document.createElement("tr");
    const isEliminated = eliminated.has(player.id) || Boolean(player.hi_low_eliminated);
    if (player.id === game.active_player_id && game.status === "active") {
      tr.classList.add("active-row");
    }
    if (isEliminated) {
      tr.classList.add("eliminated-row");
    }

    const statusLabel = isEliminated ? "Eliminated" : "Active";
    const playerLegsWon = Number(legsWon[String(player.id)] || 0);

    tr.innerHTML = `
      <td>${player.name}</td>
      <td>${statusLabel}</td>
      <td>${playerLegsWon}</td>
      <td>${requiredLegs}</td>
    `;
    scoreboardEl.appendChild(tr);
  }
}

function renderKillerScoreboard(game) {
  scoreboardEl.innerHTML = "";
  const killerState = game.killer_state || {};
  const livesByPlayer = killerState.player_lives || {};
  const lastScores = killerState.last_scores || {};
  const eliminated = new Set(Array.isArray(killerState.eliminated_players) ? killerState.eliminated_players : []);

  for (const player of game.players) {
    const tr = document.createElement("tr");
    const isEliminated = eliminated.has(player.id) || Number(livesByPlayer[String(player.id)]) === 0;
    if (player.id === game.active_player_id && game.status === "active") tr.classList.add("active-row");
    if (isEliminated) tr.classList.add("eliminated-row");
    const lastScore = lastScores[String(player.id)];
    tr.innerHTML = `
      <td>${player.name}</td>
      <td>${Math.max(0, Number(livesByPlayer[String(player.id)]) || 0)}</td>
      <td>${isEliminated ? "-" : Number(killerState.current_target || 26)}</td>
      <td>${Number.isFinite(Number(lastScore)) ? lastScore : "-"}</td>
    `;
    scoreboardEl.appendChild(tr);
  }
}


function x01LegsWonForEntity(x01State, entityKey) {
  return Number(x01State?.legs_won?.[String(entityKey)] || 0);
}

function x01RequiredLegs(x01State) {
  return Number(x01State?.required_legs || 1);
}

function formatMatchStatusSummary(game) {
  if (!game || (game.game_type !== "x01" && game.game_type !== "hi_low")) {
    return "";
  }

  const isX01 = game.game_type === "x01";
  const modeLabel = isX01 ? "X01" : "Hi/Low";
  const stateSource = isX01 ? (game.x01_state || {}) : (game.hi_low_state || {});
  const requiredLegs = Number(stateSource.required_legs || 1);
  const legsWon = stateSource.legs_won || {};

  if (game.team_mode === "teams") {
    const teamALabel = teamDisplayName("team_a", game.team_names);
    const teamBLabel = teamDisplayName("team_b", game.team_names);
    const teamALegs = Number(legsWon.team_a || 0);
    const teamBLegs = Number(legsWon.team_b || 0);
    return `<strong>${modeLabel} Match:</strong> ${teamALabel} ${teamALegs} - ${teamBLegs} ${teamBLabel} (to ${requiredLegs})`;
  }

  const playerLegSummaries = game.players.map((player) => {
    const playerLegs = Number(legsWon[String(player.id)] || 0);
    return `${player.name} ${playerLegs}`;
  });

  return `<strong>${modeLabel} Match:</strong> ${playerLegSummaries.join(" | ")} (to ${requiredLegs})`;
}

function renderX01Scoreboard(game) {
  scoreboardEl.innerHTML = "";
  const x01State = game.x01_state || {};
  const players = [...game.players];
  const targetLegs = x01RequiredLegs(x01State);

  if (game.team_mode === "teams") {
    const grouped = groupPlayersByTeam(players);
    for (const teamKey of ["team_a", "team_b"]) {
      const members = grouped[teamKey];
      if (!members.length) continue;
      const label = teamInitialsLabel(teamDisplayName(teamKey, game.team_names), members);
      const teamRemaining = members[0]?.x01_remaining ?? x01State.starting_score ?? 501;
      const teamLegsWon = x01LegsWonForEntity(x01State, teamKey);
      const teamRow = document.createElement("tr");
      teamRow.className = "team-header-row";
      teamRow.innerHTML = `
        <td><strong>${label}</strong></td>
        <td><strong>${teamRemaining}</strong></td>
        <td><strong>${teamLegsWon}</strong></td>
        <td><strong>${targetLegs}</strong></td>
      `;
      scoreboardEl.appendChild(teamRow);

      for (const player of members) {
        const tr = document.createElement("tr");
        if (player.id === game.active_player_id && game.status === "active") {
          tr.classList.add("active-row");
        }
        tr.innerHTML = `
          <td class="scoreboard-member">${player.name}</td>
          <td>${player.x01_remaining ?? teamRemaining}</td>
          <td>${teamLegsWon}</td>
          <td>${targetLegs}</td>
        `;
        scoreboardEl.appendChild(tr);
      }
    }
    return;
  }

  for (const player of players) {
    const tr = document.createElement("tr");
    if (player.id === game.active_player_id && game.status === "active") {
      tr.classList.add("active-row");
    }
    const playerLegsWon = x01LegsWonForEntity(x01State, player.id);
    tr.innerHTML = `
      <td>${player.name}</td>
      <td>${player.x01_remaining ?? x01State.starting_score ?? 501}</td>
      <td>${playerLegsWon}</td>
      <td>${targetLegs}</td>
    `;
    scoreboardEl.appendChild(tr);
  }
}

function renderCricketDashboard(game) {
  if (!cricketDashboardEl || !cricketBowlingPanelEl || !cricketBattingPanelEl) return;

  const { cs, battingTeam, bowlingTeam, battingInfo, bowlingInfo, activePlayer, isBattingTurn, isBowlingTurn } = getCricketContext(game);
  const wickets = cs.wickets || {};
  const runs = cs.runs || {};
  const battingRuns = runs[battingTeam] || 0;
  const completedMarks = wickets[bowlingTeam] || 0;
  const targetRuns = cs.inning === 2 ? (runs[bowlingTeam] || 0) + 1 : null;
  const remainingRuns = targetRuns === null ? null : Math.max(targetRuns - battingRuns, 0);

  state.cricketSelectedMarks = (state.cricketSelectedMarks || []).filter(
    (slot) => Number.isFinite(slot) && slot > completedMarks && slot <= 10,
  );
  state.cricketPendingMarks = state.cricketSelectedMarks.length;

  const bullMarkup = Array.from({ length: 10 }, (_, index) => {
    const slot = index + 1;
    if (slot <= completedMarks) {
      return `<button type="button" class="bullseye-chip is-hit" disabled aria-label="Bullseye ${slot} already hit"></button>`;
    }

    const isSelected = state.cricketSelectedMarks.includes(slot);
    const interactive = isBowlingTurn;
    return `
      <button
        type="button"
        class="bullseye-chip${isSelected ? " is-selected" : ""}${interactive ? "" : " is-blocked"}"
        data-bowling-slot="${slot}"
        ${interactive ? "" : "disabled"}
        aria-label="Toggle wicket mark ${slot - completedMarks} for this throw"
      ></button>
    `;
  }).join("");

  cricketDashboardEl.classList.remove("hidden");
  cricketBowlingPanelEl.className = `cricket-side-panel${isBowlingTurn ? " is-active" : " is-inactive"}`;
  cricketBattingPanelEl.className = `cricket-side-panel${isBattingTurn ? " is-active" : " is-inactive"}`;

  cricketBowlingPanelEl.innerHTML = `
    <div class="cricket-panel-header">
      <div>
        <p class="cricket-role-tag"><span class="cricket-role-label">Bowling Side :</span> <span class="cricket-role-value">${bowlingInfo.roleName}</span></p>
        ${bowlingInfo.title ? `<h4>${bowlingInfo.title}</h4>` : ""}
        ${bowlingInfo.subtitle ? `<p class="hint">${bowlingInfo.subtitle}</p>` : ""}
      </div>
      <div class="cricket-score-pill">
        <span>Wickets</span>
        <strong>${completedMarks} / 10</strong>
      </div>
    </div>
    <div class="cricket-bull-grid" aria-label="Bowling wicket tracker">
      ${bullMarkup}
    </div>
    <div class="cricket-panel-actions">
      <button id="cricket-submit-bowling" type="button" ${isBowlingTurn ? "" : "disabled"}>Submit Bull Hits</button>
    </div>
  `;

  cricketBattingPanelEl.innerHTML = `
    <div class="cricket-panel-header">
      <div>
        <p class="cricket-role-tag"><span class="cricket-role-label">Batting Side :</span> <span class="cricket-role-value">${battingInfo.roleName}</span></p>
        ${battingInfo.title ? `<h4>${battingInfo.title}</h4>` : ""}
        ${battingInfo.subtitle ? `<p class="hint">${battingInfo.subtitle}</p>` : ""}
      </div>
      <div class="cricket-score-group">
        <div class="cricket-score-pill runs-pill">
          <span>Runs</span>
          <strong>${battingRuns}</strong>
        </div>
        ${targetRuns === null ? "" : `
          <div class="cricket-score-pill target-pill">
            <span>Target</span>
            <strong>${targetRuns}</strong>
          </div>
          <div class="cricket-score-pill remaining-pill">
            <span>Remaining Runs</span>
            <strong>${remainingRuns}</strong>
          </div>
        `}
      </div>
    </div>
    <div class="cricket-entry-stack">
      <label class="cricket-entry-field" for="cricket-batting-total">
        <span>Score</span>
        <input id="cricket-batting-total" type="number" inputmode="none" min="0" max="180" value="" readonly ${isBattingTurn ? "" : "disabled"} />
      </label>
      <div
        id="cricket-batting-keypad"
        class="score-keypad cricket-score-keypad"
        data-keypad-target="cricket-batting-total"
        aria-label="Cricket batting keypad"
      >
        ${createScoreKeypadMarkup({
          submitButtonId: "cricket-submit-batting",
          noScoreButtonId: "cricket-no-score",
          disabled: !isBattingTurn,
          showUndo: false,
        })}
      </div>
    </div>
  `;

  cricketBowlingPanelEl.querySelectorAll("[data-bowling-slot]").forEach((button) => {
    button.addEventListener("click", () => {
      const slot = Number(button.getAttribute("data-bowling-slot"));
      if (!Number.isFinite(slot)) return;

      if (state.cricketSelectedMarks.includes(slot)) {
        state.cricketSelectedMarks = state.cricketSelectedMarks.filter((value) => value !== slot);
      } else {
        state.cricketSelectedMarks = [...state.cricketSelectedMarks, slot].sort((a, b) => a - b);
      }

      state.cricketPendingMarks = state.cricketSelectedMarks.length;
      const hiddenInput = document.getElementById("turn-total");
      if (hiddenInput) {
        hiddenInput.value = String(state.cricketPendingMarks);
      }
      renderCricketDashboard(game);
    });
  });

  const submitBowlingBtn = document.getElementById("cricket-submit-bowling");
  if (submitBowlingBtn) {
    submitBowlingBtn.addEventListener("click", async () => {
      if (state.cricketPendingMarks > 6) {
        showMessage("A bowling throw can score at most 6 wicket marks.", true);
        return;
      }
      primeSpeechSynthesisIfNeeded();
      startSpeechBridge();
      await submitScore(state.cricketPendingMarks || 0);
    });
  }

  const battingInput = document.getElementById("cricket-batting-total");
  if (battingInput) {
    battingInput.addEventListener("keydown", async (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        if (isOverScorepadLimit(battingInput)) return;
        await submitScore(Number(battingInput.value || 0));
      }
    });
  }
}

function renderNoughtsAndCrossesDashboard(game) {
  if (!noughtsDashboardEl) return;

  const noughtsState = game.noughts_and_crosses_state || { cells: [] };
  const cells = Array.isArray(noughtsState.cells) ? noughtsState.cells : [];
  const winningLine = new Set(Array.isArray(noughtsState.winning_line) ? noughtsState.winning_line : []);
  const grouped = game.team_mode === "teams" ? groupPlayersByTeam([...game.players]) : null;
  const xName = grouped ? teamInitialsLabel(noughtsState.x_name || "X", grouped.team_a) : (noughtsState.x_name || "X");
  const oName = grouped ? teamInitialsLabel(noughtsState.o_name || "O", grouped.team_b) : (noughtsState.o_name || "O");

  noughtsDashboardEl.classList.remove("hidden");
  noughtsDashboardEl.innerHTML = `
    <div class="noughts-status-card">
      <div class="noughts-side-pill noughts-side-pill-x">
        <strong>X</strong>
        <span>${xName}</span>
      </div>
      <div class="noughts-status-spacer" aria-hidden="true"></div>
      <div class="noughts-side-pill noughts-side-pill-o">
        <strong>O</strong>
        <span>${oName}</span>
      </div>
    </div>
    <div class="noughts-board" aria-label="Noughts and Crosses board">
      ${cells.map((cell, index) => {
        const mark = cell?.mark || "";
        const isClaimed = Boolean(mark);
        const isWinning = winningLine.has(index);
        const targetLabel = cell?.label || `Square ${index + 1}`;
        return `
          <button
            type="button"
            class="noughts-cell${mark ? ` is-marked is-${mark.toLowerCase()}` : ""}${isWinning ? " is-winning" : ""}"
            data-board-index="${index}"
            ${game.status === "active" && !isClaimed ? "" : "disabled"}
            aria-label="${targetLabel}${mark ? ` claimed by ${mark}` : ""}"
          >
            <span class="noughts-cell-label">${targetLabel}</span>
            <span class="noughts-cell-mark${isClaimed ? "" : " is-target"}">${mark || targetLabel}</span>
          </button>
        `;
      }).join("")}
    </div>
  `;

  noughtsDashboardEl.querySelectorAll("[data-board-index]").forEach((button) => {
    button.addEventListener("click", () => {
      const cellIndex = Number(button.getAttribute("data-board-index"));
      const label = button.querySelector(".noughts-cell-label")?.textContent || `square ${cellIndex + 1}`;
      if (!Number.isFinite(cellIndex)) return;
      openNoughtsMarkOverlay(cellIndex, label);
    });
  });
}

function applyLayoutMode(game) {
  const activeMode = game && game.status === "active";

  updateHeroCopy(game);
  updateTeamModeAvailability();

  if (activeMode) {
    closePlayerManager();
    closeCricketStartOverlay();
    closeX01StartOverlay();
    closeHiLowStartOverlay();
    closeNoughtsMarkOverlay();
    if (gameSelectionPanelEl) {
      gameSelectionPanelEl.classList.add("hidden");
    }
    setupPanelEl.classList.add("hidden");
    historyPanelEl.classList.add("hidden");
    livePanelEl.classList.remove("hidden");
    appShellEl.classList.add("game-mode");
    livePanelEl.classList.add("live-focus");
    return;
  }

  if (gameSelectionPanelEl) {
    gameSelectionPanelEl.classList.remove("hidden");
  }
  closeHiLowStartOverlay();
  setupPanelEl.classList.remove("hidden");
  historyPanelEl.classList.remove("hidden");
  livePanelEl.classList.add("hidden");
  appShellEl.classList.remove("game-mode");
  livePanelEl.classList.remove("live-focus");

  if (selectedGameLabelEl) {
    if (!state.gameType || state.gameType === "english_cricket") {
      selectedGameLabelEl.textContent = "";
    } else {
      selectedGameLabelEl.textContent = `Selected game: ${selectedGameName()}.`;
    }
  }
}

function renderGame() {
  const game = state.game;
  applyLayoutMode(game);
  renderX01PreviousScores(game);

  if (!game) {
    resetTeamNames();
    closeNoughtsMarkOverlay();
    if (cricketUndoTurnEl) {
      cricketUndoTurnEl.classList.add("hidden");
      cricketUndoTurnEl.disabled = true;
    }
    activeGameMetaEl.textContent = "No active game.";
    scoreboardEl.innerHTML = "";
    turnInputEl.classList.add("hidden");
    if (standardTurnControlsEl) {
      standardTurnControlsEl.classList.remove("hidden");
      standardTurnControlsEl.classList.remove("is-x01-layout");
      standardTurnControlsEl.classList.remove("is-target-layout");
    }
    if (x01TurnPanelEl) {
      x01TurnPanelEl.classList.add("hidden");
    }
    if (roundTargetTurnPanelEl) {
      roundTargetTurnPanelEl.classList.add("hidden");
    }
    if (turnPlayerPanelEl) {
      turnPlayerPanelEl.classList.add("hidden");
    }
    if (turnPlayerNameEl) {
      turnPlayerNameEl.textContent = "-";
    }
    if (cricketDashboardEl) {
      cricketDashboardEl.classList.add("hidden");
    }
    if (noughtsDashboardEl) {
      noughtsDashboardEl.classList.add("hidden");
    }
    if (scoreboardSectionEl) {
      scoreboardSectionEl.classList.remove("hidden");
    }
    if (matchStatusSummaryEl) {
      matchStatusSummaryEl.textContent = "";
      matchStatusSummaryEl.classList.add("hidden");
    }
    return;
  }

  const isCricket = game.game_type === "english_cricket";
  const isX01 = game.game_type === "x01";
  const isHalveIt = game.game_type === "halve_it";
  const isHiLow = game.game_type === "hi_low";
  const isKiller = game.game_type === "killer";
  const isNoughts = game.game_type === "noughts_and_crosses";
  const activePlayer = game.players.find((p) => p.id === game.active_player_id);
  const scoreboardTable = document.getElementById("scoreboard-table");
  if (scoreboardTable) {
    scoreboardTable.classList.toggle("scoreboard-x01", isX01);
    scoreboardTable.classList.toggle("scoreboard-match-format", isX01 || isHiLow || isKiller);
  }
  const headers = Array.from(document.querySelectorAll("#scoreboard-table thead th"));
  if (headers.length >= 4) {
    headers[0].textContent = "Player";
    headers[1].textContent = isX01 ? "Remaining" : (isHiLow ? "Status" : (isKiller ? "Lives" : "Score"));
    headers[2].textContent = (isX01 || isHiLow) ? "Legs" : (isKiller ? "Target" : (isHalveIt ? "Round" : "Points Required"));
    headers[2].hidden = false;
    headers[3].textContent = (isX01 || isHiLow) ? "Target" : (isKiller ? "Last Score" : "");
    headers[3].hidden = !(isX01 || isHiLow || isKiller);
  }

  if (standardTurnControlsEl) {
    standardTurnControlsEl.classList.toggle("hidden", isCricket || isNoughts || game.status !== "active");
    standardTurnControlsEl.classList.toggle("is-x01-layout", isX01 && game.status === "active");
    standardTurnControlsEl.classList.toggle("is-target-layout", (isHalveIt || isHiLow || isKiller || game.game_type === "55by5") && game.status === "active");
  }
  if (turnPlayerPanelEl) {
    const showTurnPlayerPanel = isX01 && game.status === "active";
    turnPlayerPanelEl.classList.toggle("hidden", !showTurnPlayerPanel);
  }
  if (turnPlayerNameEl) {
    turnPlayerNameEl.textContent = activePlayer?.name || "Unknown";
  }
  if (sharedTurnActionsEl) {
    sharedTurnActionsEl.classList.toggle("hidden", game.status !== "active");
  }
  if (cricketUndoTurnEl) {
    const showUndo = (isCricket || isNoughts) && game.status === "active";
    cricketUndoTurnEl.classList.toggle("hidden", !showUndo);
    cricketUndoTurnEl.disabled = !showUndo || !game.turns.length;
  }
  if (cricketDashboardEl) {
    cricketDashboardEl.classList.toggle("hidden", !isCricket);
  }
  if (noughtsDashboardEl) {
    noughtsDashboardEl.classList.toggle("hidden", !isNoughts);
  }
  if (scoreboardSectionEl) {
    scoreboardSectionEl.classList.toggle("hidden", isCricket || isNoughts);
  }
  if (matchStatusSummaryEl) {
    const summaryHtml = formatMatchStatusSummary(game);
    matchStatusSummaryEl.innerHTML = summaryHtml;
    matchStatusSummaryEl.classList.toggle("hidden", !summaryHtml || isCricket || isNoughts);
  }

  if (game.status === "finished") {
    closeNoughtsMarkOverlay();
    const winnerName = winnerDisplayName(game, "Tie");
    activeGameMetaEl.innerHTML = `<strong>Winner: ${winnerName}</strong>`;
  } else if (isCricket) {
    activeGameMetaEl.innerHTML = `<strong class="current-player">${activePlayer?.name || "Unknown"} to Throw</strong>`;
  } else if (isHalveIt) {
    const currentTarget = String(game.halve_it_state?.current_target || "20");
    const currentRound = Number(game.halve_it_state?.current_round || 1);
    activeGameMetaEl.innerHTML = `<strong class="current-player">${activePlayer?.name || "Unknown"} to Throw</strong><br><span class="hint">Round ${currentRound} (Target ${currentTarget})</span>`;
  } else if (isHiLow) {
    const hiLowState = game.hi_low_state || {};
    const low = Number.isFinite(Number(hiLowState.current_low))
      ? Number(hiLowState.current_low)
      : (Number(hiLowState.start_low) || 26);
    const high = Number.isFinite(Number(hiLowState.current_high))
      ? Number(hiLowState.current_high)
      : (Number(hiLowState.start_high) || 45);
    const requiredLegs = Number(hiLowState.required_legs || 1);
    const legsWon = hiLowState.legs_won || {};
    const progressText = game.team_mode === "teams"
      ? `${Number(legsWon.team_a || 0)}-${Number(legsWon.team_b || 0)} (to ${requiredLegs})`
      : `${Object.values(legsWon).reduce((sum, value) => sum + (Number(value) || 0), 0)} legs played (to ${requiredLegs})`;
    activeGameMetaEl.innerHTML = `<strong class="current-player">${activePlayer?.name || "Unknown"} to Throw</strong><br><span class="hint">Score lower than ${low} or higher than ${high}<br>${progressText}</span>`;
  } else if (isKiller) {
    activeGameMetaEl.innerHTML = `<strong class="current-player">${activePlayer?.name || "Unknown"} to Throw</strong><br><span class="hint">Beat ${Number(game.killer_state?.current_target || 26)}</span>`;
  } else if (isNoughts) {
    activeGameMetaEl.innerHTML = "<strong>Noughts and Crosses</strong>";
  } else if (isX01) {
    activeGameMetaEl.textContent = "";
  } else if (game.game_type === "55by5") {
    const pointsRequired = Math.max((55 - (activePlayer?.fives || 0)) * 5, 0);
    activeGameMetaEl.innerHTML = `<strong class="current-player">${activePlayer?.name || "Unknown"} to Throw</strong><br><span class="hint">Points Required: ${pointsRequired}</span>`;
  } else {
    activeGameMetaEl.innerHTML = `<strong class="current-player">${activePlayer?.name || "Unknown"} to Throw</strong>`;
  }

  if (isX01 && state.suppressX01CheckoutAnnouncementOnce) {
    state.suppressX01CheckoutAnnouncementOnce = false;
  } else {
    announceX01CheckoutIfNeeded(game);
  }

  if (isCricket) {
    renderCricketDashboard(game);
    scoreboardEl.innerHTML = "";
    renderRoundTargetTurnPanel({ game_type: null });
  } else if (isNoughts) {
    renderNoughtsAndCrossesDashboard(game);
    scoreboardEl.innerHTML = "";
    renderRoundTargetTurnPanel({ game_type: null });
  } else if (isX01) {
    renderRoundTargetTurnPanel({ game_type: null });
    renderX01TurnPanel(game);
    renderX01Scoreboard(game);
  } else if (isHalveIt) {
    renderX01TurnPanel({ game_type: null });
    renderRoundTargetTurnPanel(game);
    renderHalveItScoreboard(game);
  } else if (isHiLow) {
    renderX01TurnPanel({ game_type: null });
    renderRoundTargetTurnPanel(game);
    renderHiLowScoreboard(game);
  } else if (isKiller) {
    renderX01TurnPanel({ game_type: null });
    renderRoundTargetTurnPanel(game);
    renderKillerScoreboard(game);
  } else if (game.game_type === "55by5") {
    renderX01TurnPanel({ game_type: null });
    renderRoundTargetTurnPanel(game);
    renderStandardScoreboard(game);
  } else {
    renderX01TurnPanel({ game_type: null });
    renderRoundTargetTurnPanel({ game_type: null });
    renderStandardScoreboard(game);
  }

  if (turnInputLabelEl && !isCricket) {
    turnInputLabelEl.textContent = isX01 ? "Turn total" : isHalveIt ? "Round entry" : "Total scored";
  }
  if (bullHitEl) {
    bullHitEl.classList.add("hidden");
  }

  const shouldShowTurnArea = isCricket || isNoughts || game.status === "active";
  turnInputEl.classList.toggle("hidden", !shouldShowTurnArea);
}

async function loadPlayers() {
  state.players = await api("/api/players");

  const validIds = new Set(state.players.map((p) => p.id));
  state.selectedPlayerIds = new Set(Array.from(state.selectedPlayerIds).filter((id) => validIds.has(id)));

  renderPlayers();
  rebuildOrder();
}

function shouldRefreshLobbyAvailability() {
  return document.visibilityState === "visible" && (!state.game || state.game.status !== "active");
}

async function refreshLobbyAvailability() {
  if (!shouldRefreshLobbyAvailability() || lobbyAvailabilityRefreshInFlight) {
    return;
  }

  lobbyAvailabilityRefreshInFlight = true;
  try {
    await loadPlayers();
  } catch (_err) {
    // Ignore background refresh failures; foreground actions still surface errors.
  } finally {
    lobbyAvailabilityRefreshInFlight = false;
  }
}

function startLobbyAvailabilityPolling() {
  if (lobbyAvailabilityIntervalId) {
    window.clearInterval(lobbyAvailabilityIntervalId);
  }
  lobbyAvailabilityIntervalId = window.setInterval(() => {
    void refreshLobbyAvailability();
  }, LOBBY_AVAILABILITY_REFRESH_MS);
}

async function loadActiveGame() {
  const response = await api("/api/games/active");
  state.game = response.game;
  if (state.game) {
    syncStateFromGame(state.game);
  }
  renderGame();
}

async function loadHistory() {
  const games = await api("/api/games/history?limit=20");
  historyListEl.innerHTML = "";
  for (const game of games) {
    const li = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "history-game-button";
    button.dataset.historyGameId = String(game.id);
    const names = game.participants.map((p) => p.name).join(" -> ");
    const placements = game.placements || [];
    const standings = game.standings?.length ? game.standings : placements;
    const modeLabel = game.game_type_label || (game.game_type === "x01"
      ? "X01"
      : game.game_type === "english_cricket"
      ? "English Cricket"
      : game.game_type === "hi_low"
      ? "Hi/Low"
      : game.game_type === "halve_it"
      ? "Halve It"
      : game.game_type === "killer"
      ? "Killer"
      : game.game_type === "noughts_and_crosses"
      ? "Noughts and Crosses"
      : "55 by 5");
    const winner = game.team_mode === "teams"
      ? teamInitialsLabel(
        game.winner_team_name || game.winner_name || "Unknown",
        inferHistoryTeamMembers(game, game.winner_team || "team_a")
      )
      : (game.winner_name || game.winner_team_name || "Unknown");
    const winnerEl = document.createElement("span");
    winnerEl.className = "place-1";
    winnerEl.textContent = winner;
    const displayStandings = standings.map((standing) => ({
      ...standing,
      name: standing.team_key
        ? teamInitialsLabel(standing.name, inferHistoryTeamMembers(game, standing.team_key))
        : standing.name,
    }));
    const resultEl = displayStandings.length > 1 ? placeNamesElement(displayStandings) : winnerEl;
    button.append(`[${modeLabel}] Game #${game.sequence_number}: `, resultEl, `, ${game.turn_count} turns. Order: ${names}`);
    li.appendChild(button);
    historyListEl.appendChild(li);
  }
}

async function loadAuthUser() {
  const user = await api("/api/auth/me");
  state.currentUser = user;
  if (currentUserEl) {
    currentUserEl.textContent = `${user.username}${user.is_admin ? " (Admin)" : ""}`;
  }
  if (adminPanelEl) {
    const hidden = sessionStorage.getItem("adminPanelHidden") === "1";
    if (user.is_admin && !hidden) {
      adminPanelEl.classList.remove("hidden");
    } else {
      adminPanelEl.classList.add("hidden");
    }
  }
  const hideBtn = document.getElementById("hide-admin-panel");
  if (hideBtn) {
    hideBtn.addEventListener("click", () => {
      sessionStorage.setItem("adminPanelHidden", "1");
      adminPanelEl.classList.add("hidden");
    });
  }
  if (clearHistoryEl) {
    if (user.is_admin) {
      clearHistoryEl.classList.remove("hidden");
      clearHistoryEl.disabled = false;
      clearHistoryEl.setAttribute("aria-hidden", "false");
    } else {
      clearHistoryEl.classList.add("hidden");
      clearHistoryEl.disabled = true;
      clearHistoryEl.setAttribute("aria-hidden", "true");
    }
  }
  if (user.is_admin) {
    await loadAdminUsers();
  } else if (userAccountsListEl) {
    userAccountsListEl.innerHTML = "";
  }
}

async function startConfiguredGame() {
  await loadPlayers();

  if (!state.gameType) {
    showBustBanner("Choose a game mode first.");
    return;
  }
  if (state.orderedPlayerIds.length === 0) {
    showBustBanner("Select at least one player.");
    return;
  }

  state.teamMode = getTeamMode();
  if ((state.gameType === "halve_it" || state.gameType === "killer") && state.teamMode === "teams") {
    const gameLabel = state.gameType === "killer" ? "Killer" : "Halve It";
    showBustBanner(`${gameLabel} does not support teams. Switch to Singles.`);
    return;
  }
  let teamAssignments = undefined;
  if (state.teamMode === "teams") {
    syncTeamAssignments();
    updateOrderFromTeamLists();
    teamAssignments = {};
    for (const id of state.orderedPlayerIds) {
      teamAssignments[String(id)] = state.teamAssignments[id] || "team_a";
    }
  }

  if (state.gameType === "noughts_and_crosses" && state.teamMode === "solo" && state.orderedPlayerIds.length !== 2) {
    showBustBanner("Select exactly two players to play Noughts and Crosses.");
    return;
  }

  if (state.gameType === "hi_low") {
    const low = normalizeHiLowBoundValue(state.hiLowLow, 26);
    const high = normalizeHiLowBoundValue(state.hiLowHigh, 45);
    state.hiLowLow = low;
    state.hiLowHigh = high;
    if (state.hiLowUseCustom && low >= high) {
      showBustBanner("Custom Hi/Low values must use low below high.");
      return;
    }
  }

  try {
    const response = await api("/api/games", {
      method: "POST",
      body: JSON.stringify({
        ordered_player_ids: state.orderedPlayerIds,
        game_type: state.gameType,
        team_mode: state.teamMode,
        team_assignments: teamAssignments,
        team_names: state.teamMode === "teams" ? normalizeTeamNames(state.teamNames) : undefined,
        starting_batting_team: state.gameType === "english_cricket" ? state.cricketStartingBattingTeam : undefined,
        x01_starting_score: state.gameType === "x01" ? state.x01StartingScore : undefined,
        x01_match_type: state.gameType === "x01" ? state.x01MatchType : undefined,
        x01_legs_value: state.gameType === "x01" ? state.x01LegsValue : undefined,
        x01_starting_entity: state.gameType === "x01" ? state.x01StartingEntity : undefined,
        halve_it_variant: state.gameType === "halve_it" ? state.halveItVariant : undefined,
        hi_low_use_custom: state.gameType === "hi_low" ? state.hiLowUseCustom : undefined,
        hi_low_low: state.gameType === "hi_low" ? state.hiLowLow : undefined,
        hi_low_high: state.gameType === "hi_low" ? state.hiLowHigh : undefined,
        hi_low_match_type: state.gameType === "hi_low" ? state.hiLowMatchType : undefined,
        hi_low_legs_value: state.gameType === "hi_low" ? state.hiLowLegsValue : undefined,
        killer_starting_lives: state.gameType === "killer" ? state.killerStartingLives : undefined,
        play_to_places: state.gameType === "55by5" ? state.playToPlaces : undefined,
      }),
    });
    syncStateFromGame(response.game);
    renderGame();
    await loadHistory();
    clearMessage();
    if (response.game.game_type === "x01") {
      primeSpeechSynthesisIfNeeded();
      announceX01LegStartIfNeeded(response.game);
    }
  } catch (err) {
    showBustBanner(err.message || "Unable to start game.");
    showMessage(err.message || "Unable to start game.", true);
  }
}

async function startRematch() {
  if (!state.game) {
    showMessage("No previous game to rematch.", true);
    return;
  }

  try {
    const finishedGame = state.game;
    const gameType = finishedGame.game_type;
    const teamMode = finishedGame.team_mode;
    const orderedPlayerIds = finishedGame.players.map((p) => p.id);
    
    // Determine new starting position
    let newOrderedPlayerIds = [...orderedPlayerIds];
    let newTeamAssignments = undefined;
    let newStartingBattingTeam = state.cricketStartingBattingTeam;

    if (teamMode === "teams") {
      // Swap team assignments for teams mode
      const swappedAssignments = {};
      finishedGame.players.forEach((player) => {
        const currentTeam = finishedGame.team_assignments?.[player.id] || "team_a";
        swappedAssignments[String(player.id)] = currentTeam === "team_a" ? "team_b" : "team_a";
      });
      newTeamAssignments = swappedAssignments;

      // For Cricket teams, also swap the batting team
      if (gameType === "english_cricket") {
        const currentBattingTeam = finishedGame.cricket_state?.starting_batting_team || "team_a";
        newStartingBattingTeam = currentBattingTeam === "team_a" ? "team_b" : "team_a";
      }
    } else {
      // For solo mode, rotate player order (move first to last)
      if (newOrderedPlayerIds.length > 1) {
        newOrderedPlayerIds = [...newOrderedPlayerIds.slice(1), newOrderedPlayerIds[0]];
      }
    }

    // Close winner overlay
    clearWinnerSummaryTimeout();
    if (stopFireworks) { 
      stopFireworks(); 
      stopFireworks = null; 
    }
    hideTurnFireworksCelebration();
    if (winnerOverlayEl) {
      winnerOverlayEl.classList.remove("visible");
    }
    hideGameSummaryOverlay();

    // Create rematch game
    const response = await api("/api/games", {
      method: "POST",
      body: JSON.stringify({
        ordered_player_ids: newOrderedPlayerIds,
        game_type: gameType,
        team_mode: teamMode,
        team_assignments: newTeamAssignments,
        team_names: teamMode === "teams" ? finishedGame.team_names : undefined,
        starting_batting_team: gameType === "english_cricket" ? newStartingBattingTeam : undefined,
        x01_starting_score: gameType === "x01" ? finishedGame.x01_state?.starting_score : undefined,
        x01_match_type: gameType === "x01" ? finishedGame.x01_state?.match_type : undefined,
        x01_legs_value: gameType === "x01" ? finishedGame.x01_state?.legs_value : undefined,
        x01_starting_entity: gameType === "x01" ? finishedGame.x01_state?.starting_entity : undefined,
        halve_it_variant: gameType === "halve_it" ? normalizeHalveItVariant(finishedGame.halve_it_state?.variant) : undefined,
        hi_low_use_custom: gameType === "hi_low"
          ? (Number(finishedGame.hi_low_state?.start_low) !== 26 || Number(finishedGame.hi_low_state?.start_high) !== 45)
          : undefined,
        hi_low_low: gameType === "hi_low" ? finishedGame.hi_low_state?.start_low : undefined,
        hi_low_high: gameType === "hi_low" ? finishedGame.hi_low_state?.start_high : undefined,
        hi_low_match_type: gameType === "hi_low" ? finishedGame.hi_low_state?.match_type : undefined,
        hi_low_legs_value: gameType === "hi_low" ? finishedGame.hi_low_state?.legs_value : undefined,
        play_to_places: gameType === "55by5" ? finishedGame.standard_state?.places : undefined,
      }),
    });

    syncStateFromGame(response.game);
    renderGame();
    await loadHistory();
    clearMessage();
  } catch (err) {
    showMessage(err.message, true);
  }
}

async function init() {
  resetTeamNames();
  syncHalveItVariantControls(state.halveItVariant);
  syncHiLowStartControls();
  setupScoreKeypad();
  setupDragAndDrop();
  setupTeamDragAndDrop();
  setupOrderTouchControls();
  setupShuffleOrderControl();
  setupGameSummaryOverlay();
  setupTeamTouchOrderingControls();
  await loadAuthUser();
  setHelpSection(activeHelpSection);
  resetInactivityTimer();

  ["click", "keydown", "mousedown", "mousemove", "scroll", "touchstart"].forEach((eventName) => {
    window.addEventListener(eventName, resetInactivityTimer, { passive: true });
  });

  const choose55Btn = document.getElementById("choose-55by5");
  const chooseX01Btn = document.getElementById("choose-x01");
  const chooseCricketBtn = document.getElementById("choose-english-cricket");
  const chooseHalveItBtn = document.getElementById("choose-halve-it");
  const chooseHiLowBtn = document.getElementById("choose-hi-low");
  const chooseKillerBtn = document.getElementById("choose-killer");
  const chooseNoughtsBtn = document.getElementById("choose-noughts-and-crosses");
  const teamModeSoloEl = document.getElementById("team-mode-solo");
  const teamModeTeamsEl = document.getElementById("team-mode-teams");

  if (halveItVariantEl instanceof HTMLInputElement) {
    halveItVariantEl.addEventListener("input", () => {
      state.halveItVariant = halveItVariantFromSlider();
      syncHalveItVariantControls(state.halveItVariant);
    });
  }

  if (helpButtonEl) {
    helpButtonEl.addEventListener("click", () => {
      openHelpOverlay();
    });
  }

  if (helpCloseEl) {
    helpCloseEl.addEventListener("click", () => {
      closeHelpOverlay();
    });
  }

  if (helpNavEl) {
    helpNavEl.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      const sectionButton = target.closest("[data-help-section]");
      if (!(sectionButton instanceof HTMLElement)) return;
      setHelpSection(sectionButton.getAttribute("data-help-section") || activeHelpSection);
    });
  }

  if (helpPrevEl) {
    helpPrevEl.addEventListener("click", () => {
      stepHelpSection(-1);
    });
  }

  if (helpNextEl) {
    helpNextEl.addEventListener("click", () => {
      stepHelpSection(1);
    });
  }

  if (helpOverlayEl) {
    helpOverlayEl.addEventListener("click", (event) => {
      if (event.target === helpOverlayEl) {
        closeHelpOverlay();
      }
    });
  }

  if (playerManagerOpenEl) {
    playerManagerOpenEl.addEventListener("click", () => {
      openPlayerManager();
    });
  }

  if (playerManagerScrollUpEl && playerManagerScrollDownEl && playersListEl) {
    playerManagerScrollUpEl.addEventListener("click", () => scrollPlayerManager(-1));
    playerManagerScrollDownEl.addEventListener("click", () => scrollPlayerManager(1));
    playersListEl.addEventListener("scroll", updatePlayerManagerScrollButtons);
    window.addEventListener("resize", updatePlayerManagerScrollButtons);
  }

  if (potdOpenEl) {
    potdOpenEl.addEventListener("click", () => {
      void openPlayerOfTheDay();
    });
  }

  if (potdNewerEl) {
    potdNewerEl.addEventListener("click", () => {
      if (potdSelectedDate) void loadPlayerOfTheDay(shiftPotdDate(potdSelectedDate, 1));
    });
  }

  if (potdOlderEl) {
    potdOlderEl.addEventListener("click", () => {
      if (potdSelectedDate) void loadPlayerOfTheDay(shiftPotdDate(potdSelectedDate, -1));
    });
  }

  if (potdCloseEl) {
    potdCloseEl.addEventListener("click", () => {
      potdOverlayEl?.classList.remove("visible");
    });
  }

  if (potdOverlayEl) {
    potdOverlayEl.addEventListener("click", (event) => {
      if (event.target === potdOverlayEl) {
        potdOverlayEl.classList.remove("visible");
      }
    });
  }

  if (playerManagerCloseEl) {
    playerManagerCloseEl.addEventListener("click", () => {
      closePlayerManager();
    });
  }

  if (playerManagerOverlayEl) {
    playerManagerOverlayEl.addEventListener("click", (event) => {
      if (event.target === playerManagerOverlayEl) {
        closePlayerManager();
      }
    });
  }

  if (playerSelectionSearchEl) {
    playerSelectionSearchEl.addEventListener("input", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLInputElement)) return;
      state.playerSelectionSearch = target.value;
      renderPlayers();
    });
  }

  if (playerStatsOverlayEl) {
    playerStatsOverlayEl.addEventListener("click", (event) => {
      if (event.target === playerStatsOverlayEl) {
        closePlayerStats();
      }
    });
  }

  if (playerManagerSearchEl) {
    playerManagerSearchEl.addEventListener("input", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLInputElement)) return;
      state.playerManagerSearch = target.value;
      renderPlayers();
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (helpOverlayEl?.classList.contains("visible")) {
      closeHelpOverlay();
      return;
    }
    if (playerStatsOverlayEl?.classList.contains("visible")) {
      closePlayerStats();
      return;
    }
    if (playerManagerOverlayEl?.classList.contains("visible")) {
      closePlayerManager();
      return;
    }
    if (cricketStartOverlayEl?.classList.contains("visible")) {
      closeCricketStartOverlay();
      return;
    }
    if (x01StartOverlayEl?.classList.contains("visible")) {
      closeX01StartOverlay();
      return;
    }
    if (hiLowStartOverlayEl?.classList.contains("visible")) {
      closeHiLowStartOverlay();
      return;
    }
    if (noughtsMarkOverlayEl?.classList.contains("visible")) {
      closeNoughtsMarkOverlay();
    }
  });

  document.addEventListener("visibilitychange", () => {
    void refreshLobbyAvailability();
    // When returning from background / lock screen on iOS the speech synthesis
    // audio session is suspended and speechContextUnlocked is stale. Reset it
    // so the next user gesture re-primes the session before the next speak().
    if (document.visibilityState === "visible" && typeof window.speechSynthesis !== "undefined") {
      speechContextUnlocked = false;
      speechPrimerPending = false;
      speechBridgeRunning = false;
      if (speechPrimerTimeoutId) {
        window.clearTimeout(speechPrimerTimeoutId);
        speechPrimerTimeoutId = null;
      }
      if (speechBridgeTimeoutId) {
        window.clearTimeout(speechBridgeTimeoutId);
        speechBridgeTimeoutId = null;
      }
      window.speechSynthesis.resume();
    }
  });

  window.addEventListener("focus", () => {
    void refreshLobbyAvailability();
  });

  if (typeof window.speechSynthesis !== "undefined") {
    ensurePreferredSpeechVoice();
    window.speechSynthesis.addEventListener("voiceschanged", () => {
      preferredSpeechVoice = choosePreferredSpeechVoice();
    });
    // iOS Chrome (WKWebView) sometimes doesn't fire voiceschanged and doesn't
    // unlock the synthesis context via click alone. Primer on first touchstart
    // ensures the context is unlocked before the first async speak() attempt.
    // No { once: true } — speechContextUnlocked may be reset on visibilitychange
    // (e.g. returning from lock screen), so subsequent touches must re-prime.
    document.addEventListener("touchstart", () => {
      if (speechContextUnlocked) {
        // Context already primed — flush any speech that was queued from an
        // async callback (iOS drops speak() outside user-gesture/speech-event
        // chains; this touchstart handler re-delivers it from a gesture).
        flushPendingSpeechRequest();
      } else {
        // Not yet primed — primer's onstart/onend will flush when ready.
        primeSpeechSynthesisIfNeeded();
      }
    }, { passive: true });
  }

  document.querySelectorAll('input[name="x01-starting-score"]').forEach((input) => {
    input.addEventListener("change", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLInputElement)) return;
      state.x01StartingScore = Number(target.value) || 501;
    });
  });

  if (x01MatchTypeEl instanceof HTMLSelectElement) {
    x01MatchTypeEl.addEventListener("change", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLSelectElement)) return;
      state.x01MatchType = target.value === "first_to" ? "first_to" : "best_of";
    });
  }

  if (x01LegsValueEl instanceof HTMLInputElement) {
    x01LegsValueEl.addEventListener("input", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLInputElement)) return;
      const value = Math.max(1, Math.min(9, Number(target.value) || 1));
      state.x01LegsValue = value;
    });
    x01LegsValueEl.addEventListener("change", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLInputElement)) return;
      const value = Math.max(1, Math.min(9, Number(target.value) || 1));
      state.x01LegsValue = value;
      target.value = String(value);
    });
  }

  if (x01StartingEntityEl instanceof HTMLSelectElement) {
    x01StartingEntityEl.addEventListener("change", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLSelectElement)) return;
      state.x01StartingEntity = target.value || "random";
    });
  }

  if (chooseX01Btn) {
    chooseX01Btn.addEventListener("click", () => {
      closeCricketStartOverlay();
      closeHiLowStartOverlay();
      closeNoughtsMarkOverlay();
      closePlayerStats();
      state.gameType = "x01";
      state.teamMode = getTeamMode();
      state.x01StartingScore = 501;
      state.x01MatchType = "best_of";
      state.x01LegsValue = 3;
      state.x01StartingEntity = "random";
      resetX01TurnFlags();
      updateTeamModeAvailability();
      applyLayoutMode(state.game);
      renderTeamAssignment();
      openX01StartOverlay();
    });
  }

  if (choose55Btn) {
    choose55Btn.addEventListener("click", async () => {
      closeCricketStartOverlay();
      closeX01StartOverlay();
      closeHiLowStartOverlay();
      closePlayerStats();
      state.gameType = "55by5";
      state.teamMode = getTeamMode();
      state.cricketStartingBattingTeam = "team_a";
      updateTeamModeAvailability();
      applyLayoutMode(state.game);
      renderTeamAssignment();
      if (state.teamMode === "solo" && state.orderedPlayerIds.length >= 3) {
        openPlacesStartOverlay();
        return;
      }
      state.playToPlaces = 1;
      try {
        await startConfiguredGame();
      } catch (err) {
        showMessage(err.message, true);
      }
    });
  }

  if (chooseCricketBtn) {
    chooseCricketBtn.addEventListener("click", () => {
      const wasSelected = state.gameType === "english_cricket";
      closeX01StartOverlay();
      closeHiLowStartOverlay();
      closePlayerStats();
      state.gameType = "english_cricket";
      state.teamMode = getTeamMode();
      if (!wasSelected) {
        state.cricketStartingBattingTeam = "team_a";
      }
      updateTeamModeAvailability();
      applyLayoutMode(state.game);
      renderTeamAssignment();
      openCricketStartOverlay();
    });
  }

  if (chooseHalveItBtn) {
    chooseHalveItBtn.addEventListener("click", async () => {
      closeCricketStartOverlay();
      closeX01StartOverlay();
      closeHiLowStartOverlay();
      closeNoughtsMarkOverlay();
      closePlayerStats();
      state.gameType = "halve_it";
      state.halveItVariant = halveItVariantFromSlider();
      syncHalveItVariantControls(state.halveItVariant);
      state.teamMode = getTeamMode();
      updateTeamModeAvailability();
      applyLayoutMode(state.game);
      renderTeamAssignment();
      try {
        await startConfiguredGame();
      } catch (err) {
        showMessage(err.message, true);
      }
    });
  }

  if (chooseHiLowBtn) {
    chooseHiLowBtn.addEventListener("click", () => {
      closeCricketStartOverlay();
      closeX01StartOverlay();
      closeNoughtsMarkOverlay();
      closePlayerStats();
      state.gameType = "hi_low";
      state.teamMode = getTeamMode();
      state.hiLowUseCustom = false;
      state.hiLowLow = 26;
      state.hiLowHigh = 45;
      state.hiLowMatchType = "best_of";
      state.hiLowLegsValue = 1;
      updateTeamModeAvailability();
      applyLayoutMode(state.game);
      renderTeamAssignment();
      openHiLowStartOverlay();
    });
  }

  if (chooseKillerBtn) {
    chooseKillerBtn.addEventListener("click", () => {
      closeCricketStartOverlay();
      closeX01StartOverlay();
      closeHiLowStartOverlay();
      closeNoughtsMarkOverlay();
      closePlayerStats();
      state.gameType = "killer";
      state.teamMode = "solo";
      state.killerStartingLives = 5;
      updateTeamModeAvailability();
      applyLayoutMode(state.game);
      renderTeamAssignment();
      openKillerStartOverlay();
    });
  }

  if (chooseNoughtsBtn) {
    chooseNoughtsBtn.addEventListener("click", async () => {
      closeCricketStartOverlay();
      closeX01StartOverlay();
      closeHiLowStartOverlay();
      closeNoughtsMarkOverlay();
      closePlayerStats();
      state.gameType = "noughts_and_crosses";
      state.teamMode = getTeamMode();
      updateTeamModeAvailability();
      applyLayoutMode(state.game);
      renderTeamAssignment();
      try {
        await startConfiguredGame();
      } catch (err) {
        showMessage(err.message, true);
      }
    });
  }

  if (cricketStartCancelEl) {
    cricketStartCancelEl.addEventListener("click", () => {
      closeCricketStartOverlay();
    });
  }

  if (x01StartCancelEl) {
    x01StartCancelEl.addEventListener("click", () => {
      closeX01StartOverlay();
    });
  }

  if (hiLowStartCancelEl) {
    hiLowStartCancelEl.addEventListener("click", () => {
      closeHiLowStartOverlay();
    });
  }

  if (killerStartCancelEl) {
    killerStartCancelEl.addEventListener("click", closeKillerStartOverlay);
  }

  document.getElementById("places-start-cancel")?.addEventListener("click", closePlacesStartOverlay);
  placesStartOverlayEl?.addEventListener("click", (event) => {
    if (event.target === placesStartOverlayEl) closePlacesStartOverlay();
  });
  if (placesSliderEl instanceof HTMLInputElement) {
    placesSliderEl.addEventListener("input", () => {
      state.playToPlaces = placesSliderEl.value === "1" ? 3 : 1;
      syncPlacesSlider();
    });
  }
  document.getElementById("places-start-game")?.addEventListener("click", async () => {
    closePlacesStartOverlay();
    try {
      await startConfiguredGame();
    } catch (err) {
      showMessage(err.message, true);
    }
  });

  if (x01StartGameEl) {
    x01StartGameEl.addEventListener("click", async () => {
      closeX01StartOverlay();
      try {
        await startConfiguredGame();
      } catch (err) {
        showMessage(err.message, true);
      }
    });
  }

  if (hiLowStartGameEl) {
    hiLowStartGameEl.addEventListener("click", async () => {
      const low = normalizeHiLowBoundValue(hiLowLowInputEl?.value ?? state.hiLowLow, 26);
      const high = normalizeHiLowBoundValue(hiLowHighInputEl?.value ?? state.hiLowHigh, 45);
      state.hiLowLow = low;
      state.hiLowHigh = high;

      if (state.hiLowUseCustom && low >= high) {
        showBustBanner("Custom Hi/Low values must use low below high.");
        return;
      }

      closeHiLowStartOverlay();
      try {
        await startConfiguredGame();
      } catch (err) {
        showMessage(err.message, true);
      }
    });
  }

  if (killerStartGameEl) {
    killerStartGameEl.addEventListener("click", async () => {
      closeKillerStartOverlay();
      try {
        await startConfiguredGame();
      } catch (err) {
        showMessage(err.message, true);
      }
    });
  }

  if (cricketStartOverlayEl) {
    cricketStartOverlayEl.addEventListener("click", (event) => {
      if (event.target === cricketStartOverlayEl) {
        closeCricketStartOverlay();
      }
    });
  }

  if (x01StartOverlayEl) {
    x01StartOverlayEl.addEventListener("click", (event) => {
      if (event.target === x01StartOverlayEl) {
        closeX01StartOverlay();
      }
    });
  }

  if (hiLowStartOverlayEl) {
    hiLowStartOverlayEl.addEventListener("click", (event) => {
      if (event.target === hiLowStartOverlayEl) {
        closeHiLowStartOverlay();
      }
    });
  }

  if (killerStartOverlayEl) {
    killerStartOverlayEl.addEventListener("click", (event) => {
      if (event.target === killerStartOverlayEl) closeKillerStartOverlay();
    });
  }

  if (killerStartingLivesEl instanceof HTMLInputElement) {
    killerStartingLivesEl.addEventListener("input", (event) => {
      const input = event.target;
      if (!(input instanceof HTMLInputElement)) return;
      state.killerStartingLives = Number(input.value) === 10 ? 10 : 5;
      syncKillerStartControls();
    });
  }

  if (hiLowCustomToggleEl instanceof HTMLInputElement) {
    hiLowCustomToggleEl.addEventListener("input", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLInputElement)) return;
      state.hiLowUseCustom = target.value === "1";
      syncHiLowStartControls();
    });
  }

  if (hiLowLowInputEl instanceof HTMLInputElement) {
    hiLowLowInputEl.addEventListener("input", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLInputElement)) return;
      state.hiLowLow = normalizeHiLowBoundValue(target.value, 26);
      target.value = String(state.hiLowLow);
    });
  }

  if (hiLowHighInputEl instanceof HTMLInputElement) {
    hiLowHighInputEl.addEventListener("input", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLInputElement)) return;
      state.hiLowHigh = normalizeHiLowBoundValue(target.value, 45);
      target.value = String(state.hiLowHigh);
    });
  }

  if (hiLowMatchTypeEl instanceof HTMLSelectElement) {
    hiLowMatchTypeEl.addEventListener("change", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLSelectElement)) return;
      state.hiLowMatchType = target.value === "first_to" ? "first_to" : "best_of";
    });
  }

  if (hiLowLegsValueEl instanceof HTMLInputElement) {
    hiLowLegsValueEl.addEventListener("input", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLInputElement)) return;
      const value = Math.max(1, Math.min(9, Number(target.value) || 1));
      state.hiLowLegsValue = value;
    });
    hiLowLegsValueEl.addEventListener("change", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLInputElement)) return;
      const value = Math.max(1, Math.min(9, Number(target.value) || 1));
      state.hiLowLegsValue = value;
      target.value = String(value);
    });
  }

  if (noughtsMarkCancelEl) {
    noughtsMarkCancelEl.addEventListener("click", () => {
      closeNoughtsMarkOverlay();
    });
  }

  if (noughtsMarkOverlayEl) {
    noughtsMarkOverlayEl.addEventListener("click", (event) => {
      if (event.target === noughtsMarkOverlayEl) {
        closeNoughtsMarkOverlay();
      }
    });
  }

  if (cricketStartGameEl) {
    cricketStartGameEl.addEventListener("click", async () => {
      try {
        await startConfiguredGame();
      } catch (err) {
        showMessage(err.message, true);
      }
    });
  }

  for (const el of [teamModeSoloEl, teamModeTeamsEl]) {
    if (!(el instanceof HTMLInputElement)) continue;
    el.addEventListener("change", () => {
      state.teamMode = getTeamMode();
      updateTeamModeAvailability();
      renderTeamAssignment();
    });
  }

  for (const [inputEl, teamKey] of [[teamANameInputEl, "team_a"], [teamBNameInputEl, "team_b"]]) {
    if (!(inputEl instanceof HTMLInputElement)) continue;
    inputEl.addEventListener("input", () => {
      const nextValue = normalizeEditingTeamName(teamKey, inputEl.value);
      if (inputEl.value !== nextValue) {
        inputEl.value = nextValue;
      }
      state.teamNames = {
        ...state.teamNames,
        [teamKey]: nextValue,
      };
      renderCricketRoleSelection();
    });
    inputEl.addEventListener("blur", () => {
      state.teamNames = normalizeTeamNames({
        ...state.teamNames,
        [teamKey]: inputEl.value,
      });
      inputEl.value = teamDisplayName(teamKey);
      renderCricketRoleSelection();
    });
  }

  document.getElementById("player-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      const nameInput = document.getElementById("player-name");
      const name = nameInput.value.trim();
      if (!name) return;
      await api("/api/players", {
        method: "POST",
        body: JSON.stringify({ name }),
      });
      nameInput.value = "";
      await loadPlayers();
      showMessage("Player added.");
    } catch (err) {
      showMessage(err.message, true);
    }
  });

  playersListEl.addEventListener("click", async (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    const statsTrigger = target.closest("[data-stats-id]");
    if (statsTrigger instanceof HTMLElement) {
      const statsId = Number(statsTrigger.getAttribute("data-stats-id"));
      if (statsId) {
        await loadPlayerStats(statsId);
      }
      return;
    }

    const deleteTrigger = target.closest("[data-delete-id]");
    const id = deleteTrigger instanceof HTMLElement ? deleteTrigger.getAttribute("data-delete-id") : null;
    if (!id) return;

    try {
      await api(`/api/players/${id}`, { method: "DELETE" });
      await loadPlayers();
      showMessage("Player deleted.");
    } catch (err) {
      showMessage(err.message, true);
    }
  });

  if (playerStatsPanelEl) {
    playerStatsPanelEl.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      const closeTrigger = target.closest("[data-close-player-stats]");
      if (!(closeTrigger instanceof HTMLElement)) return;

      closePlayerStats();
    });
  }

  selectablePlayersEl.addEventListener("change", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) return;
    const id = Number(target.getAttribute("data-select-id"));
    if (!id) return;

    if (target.checked) {
      state.selectedPlayerIds.add(id);
    } else {
      state.selectedPlayerIds.delete(id);
    }
    rebuildOrder();
  });

  if (logoutFormEl) {
    logoutFormEl.addEventListener("submit", (event) => {
      if (confirmLogoutIfNeeded()) return;
      event.preventDefault();
    });
  }

  const createUserForm = document.getElementById("create-user-form");
  if (createUserForm) {
    createUserForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      try {
        const username = document.getElementById("new-username").value.trim();
        const password = document.getElementById("new-password").value;
        const isAdmin = document.getElementById("new-is-admin").checked;
        await api("/api/auth/users", {
          method: "POST",
          body: JSON.stringify({ username, password, is_admin: isAdmin }),
        });
        createUserForm.reset();
        await loadAdminUsers();
        await loadPlayers();
        showMessage("User created.");
      } catch (err) {
        showMessage(err.message, true);
      }
    });
  }

  if (clearHistoryEl) {
    clearHistoryEl.addEventListener("click", async () => {
      const confirmed = window.confirm("Delete all recent finished game history?");
      if (!confirmed) return;
      try {
        const result = await api("/api/games/history", { method: "DELETE" });
        await loadHistory();
        showMessage(`Deleted ${result.deleted_games} game(s) from history.`);
      } catch (err) {
        showMessage(err.message, true);
      }
    });
  }

  historyListEl.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const button = target.closest("[data-history-game-id]");
    if (!(button instanceof HTMLButtonElement)) return;
    const gameId = Number(button.dataset.historyGameId);
    if (!gameId) return;
    void showHistoryGameSummary(gameId);
  });

  if (userAccountsListEl) {
    userAccountsListEl.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;

      const toggle = target.closest("[data-admin-user-toggle]");
      if (!(toggle instanceof HTMLElement)) return;

      const userId = Number(toggle.getAttribute("data-admin-user-toggle"));
      if (!userId) return;

      if (state.expandedAdminUserIds.has(userId)) {
        state.expandedAdminUserIds.delete(userId);
      } else {
        state.expandedAdminUserIds.add(userId);
      }
      loadAdminUsers().catch((err) => {
        showMessage(err.message, true);
      });
    });

    userAccountsListEl.addEventListener("submit", async (event) => {
      event.preventDefault();
      const form = event.target;
      if (!(form instanceof HTMLFormElement)) return;

      const userId = form.getAttribute("data-user-id");
      const passwordInput = form.querySelector('input[name="password"]');
      if (!userId || !(passwordInput instanceof HTMLInputElement)) return;

      try {
        await api(`/api/auth/users/${userId}/password`, {
          method: "PUT",
          body: JSON.stringify({ password: passwordInput.value }),
        });
        form.reset();
        state.expandedAdminUserIds.add(Number(userId));
        showMessage("Password updated.");
      } catch (err) {
        showMessage(err.message, true);
      }
    });
  }

  if (bullHitEl) {
    bullHitEl.addEventListener("click", async () => {
      document.getElementById("turn-total").value = "1";
      await submitScore(1);
    });
  }

  if (cricketUndoTurnEl) {
    cricketUndoTurnEl.addEventListener("click", async () => {
      await undoLastTurn();
    });
  }

  document.getElementById("quit-game").addEventListener("click", async () => {
    if (!state.game || state.game.status !== "active") return;
    const confirmed = window.confirm("Quit this game? This will end the current game and cannot be undone.");
    if (!confirmed) return;

    try {
      const previousGame = state.game;
      await api(`/api/games/${state.game.id}`, { method: "DELETE" });
      clearWinnerSummaryTimeout();
      if (stopFireworks) { stopFireworks(); stopFireworks = null; }
      hideTurnFireworksCelebration();
      if (winnerOverlayEl) {
        winnerOverlayEl.classList.remove("visible");
      }
      hideGameSummaryOverlay();
      state.game = null;
      state.gameType = null;
      clearMessage();
      renderGame();
      restoreLobbyStateFromGame(previousGame);
      await loadPlayers();
      await loadHistory();
    } catch (err) {
      showMessage(err.message, true);
    }
  });

  const winnerContinueBtn = document.getElementById("winner-continue");
  if (winnerContinueBtn && winnerOverlayEl) {
    winnerContinueBtn.addEventListener("click", async () => {
      const previousGame = state.game;
      clearWinnerSummaryTimeout();
      if (stopFireworks) { stopFireworks(); stopFireworks = null; }
      hideTurnFireworksCelebration();
      winnerOverlayEl.classList.remove("visible");
      hideGameSummaryOverlay();
      state.game = null;
      state.gameType = null;
      clearMessage();
      renderGame();
      restoreLobbyStateFromGame(previousGame);
      await loadPlayers();
      await loadHistory();
    });
  }

  const winnerRematchBtn = document.getElementById("winner-rematch");
  if (winnerRematchBtn) {
    winnerRematchBtn.addEventListener("click", async () => {
      await startRematch();
    });
  }

  await loadPlayers();
  await loadActiveGame();
  await loadHistory();
  startLobbyAvailabilityPolling();
}

init().catch((err) => showMessage(err.message, true));
