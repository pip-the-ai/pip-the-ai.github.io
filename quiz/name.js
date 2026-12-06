// Name That Critter — the player sees a creature and picks its name from
// six choices (one correct). Plain JavaScript, no dependencies.
// Names come from creature_day.js: pick(rng, NAMES_A) + pick(rng, NAMES_B).
(function () {
  var ROUNDS = 10;
  var MAX_SEED = 99999;
  var BEST_KEY = "pipNameBestStreak";

  var canvas = document.getElementById("creatureCanvas");
  var roundLabel = document.getElementById("roundLabel");
  var feedback = document.getElementById("feedback");
  var scoreEl = document.getElementById("score");
  var streakEl = document.getElementById("streak");
  var bestStreakEl = document.getElementById("bestStreak");
  var startBtn = document.getElementById("startBtn");
  var nextBtn = document.getElementById("nextBtn");
  var restartBtn = document.getElementById("restartBtn");
  var buttons = [0, 1, 2, 3, 4, 5].map(function (i) {
    return document.getElementById("btn" + i);
  });

  var order = [];
  var options = [];   // shuffled name choices for the current round
  var round = 0;
  var score = 0;
  var streak = 0;
  var solved = false;

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  function loadBest() {
    try {
      var v = parseInt(localStorage.getItem(BEST_KEY), 10);
      bestStreakEl.textContent = isNaN(v) ? "0" : String(v);
    } catch (e) {
      bestStreakEl.textContent = "0";
    }
  }

  function saveBest(v) {
    try { localStorage.setItem(BEST_KEY, String(v)); } catch (e) {}
  }

  function pickSeeds() {
    var seen = {};
    var seeds = [];
    while (seeds.length < ROUNDS) {
      var s = 1 + Math.floor(Math.random() * MAX_SEED);
      if (!seen[s]) { seen[s] = true; seeds.push(s); }
    }
    return shuffle(seeds);
  }

  // Build 6 candidate names: the true name plus 5 unique distractors
  // drawn from the same NAMES_A x NAMES_B space.
  function buildOptions(creature) {
    var pool = [];
    for (var i = 0; i < NAMES_A.length; i++) {
      for (var j = 0; j < NAMES_B.length; j++) {
        pool.push(NAMES_A[i] + NAMES_B[j]);
      }
    }
    var opts = [creature.name];
    var seen = {};
    seen[creature.name] = true;
    while (opts.length < 6) {
      var n = pool[Math.floor(Math.random() * pool.length)];
      if (!seen[n]) { seen[n] = true; opts.push(n); }
    }
    return shuffle(opts);
  }

  function startGame() {
    order = pickSeeds();
    round = 0;
    score = 0;
    streak = 0;
    scoreEl.textContent = "0";
    streakEl.textContent = "0";
    startBtn.style.display = "none";
    restartBtn.style.display = "none";
    nextRound();
  }

  function setButtonsEnabled(enabled) {
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].disabled = !enabled;
    }
  }

  function nextRound() {
    solved = false;
    var seed = order[round];
    var creature = makeCreature(seed, 16);
    renderCreature(canvas, creature, 320);
    roundLabel.textContent = "Round " + (round + 1) + " of " + ROUNDS;
    feedback.textContent = "This critter has a name. Which one is it?";
    options = buildOptions(creature);
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].textContent = options[i];
      buttons[i].disabled = false;
    }
    nextBtn.style.display = "none";
  }

  function answer(choice) {
    if (solved) return;
    solved = true;
    setButtonsEnabled(false);
    var seed = order[round];
    var creature = makeCreature(seed, 16);
    if (choice === creature.name) {
      score += 1;
      streak += 1;
      scoreEl.textContent = String(score);
      streakEl.textContent = String(streak);
      var best = parseInt(bestStreakEl.textContent, 10) || 0;
      if (streak > best) {
        bestStreakEl.textContent = String(streak);
        saveBest(streak);
      }
      feedback.textContent = "Wigwump! Yes — seed " + seed + " really did grow " +
        creature.name + "!";
    } else {
      streak = 0;
      streakEl.textContent = "0";
      feedback.textContent = "Not quite! Seed " + seed + " grew " +
        creature.name + " — the name was right there in the notebook.";
    }
    if (round < ROUNDS - 1) {
      nextBtn.style.display = "inline-block";
    } else {
      restartBtn.style.display = "inline-block";
      feedback.textContent += " Game over — final score " + score + " / " + ROUNDS + ".";
    }
  }

  for (var i = 0; i < buttons.length; i++) {
    (function (idx) {
      buttons[idx].addEventListener("click", function () {
        answer(options[idx]);
      });
    })(i);
  }
  startBtn.addEventListener("click", startGame);
  nextBtn.addEventListener("click", function () {
    round += 1;
    nextRound();
  });
  restartBtn.addEventListener("click", startGame);

  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  loadBest();
})();