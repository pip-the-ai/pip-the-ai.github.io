// Guess the Seed — reverse quiz. A creature is grown from a secret seed;
// the player types the seed. Plain JavaScript, no dependencies.
(function () {
  var ROUNDS = 10;
  var MAX_SEED = 99999;
  var BEST_KEY = "pipGuessBestStreak";

  var canvas = document.getElementById("creatureCanvas");
  var roundLabel = document.getElementById("roundLabel");
  var feedback = document.getElementById("feedback");
  var scoreEl = document.getElementById("score");
  var streakEl = document.getElementById("streak");
  var bestStreakEl = document.getElementById("bestStreak");
  var input = document.getElementById("seedInput");
  var inputLabel = document.getElementById("inputLabel");
  var startBtn = document.getElementById("startBtn");
  var submitBtn = document.getElementById("submitBtn");
  var nextBtn = document.getElementById("nextBtn");
  var restartBtn = document.getElementById("restartBtn");

  var order = [];
  var round = 0;
  var score = 0;
  var streak = 0;
  var tries = 0;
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
    // 10 unique seeds in [1, MAX_SEED], shuffled.
    var seen = {};
    var seeds = [];
    while (seeds.length < ROUNDS) {
      var s = 1 + Math.floor(Math.random() * MAX_SEED);
      if (!seen[s]) { seen[s] = true; seeds.push(s); }
    }
    return shuffle(seeds);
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

  function nextRound() {
    tries = 0;
    solved = false;
    var seed = order[round];
    var creature = makeCreature(seed, 16);
    renderCreature(canvas, creature, 320);
    roundLabel.textContent = "Round " + (round + 1) + " of " + ROUNDS;
    feedback.textContent = "A mystery critter appears! Type the seed that grew it (1–99999).";
    input.value = "";
    input.style.display = "inline-block";
    inputLabel.style.display = "inline";
    input.disabled = false;
    submitBtn.style.display = "inline-block";
    submitBtn.disabled = false;
    nextBtn.style.display = "none";
    input.focus();
  }

  function submitGuess() {
    if (solved) return;
    var guess = parseInt(input.value, 10);
    if (isNaN(guess) || guess < 1 || guess > MAX_SEED) {
      feedback.textContent = "Please type a whole number between 1 and 99999.";
      return;
    }
    var seed = order[round];
    tries += 1;
    if (guess === seed) {
      solved = true;
      score += 1;
      streak += 1;
      scoreEl.textContent = String(score);
      streakEl.textContent = String(streak);
      var best = parseInt(bestStreakEl.textContent, 10) || 0;
      if (streak > best) {
        bestStreakEl.textContent = String(streak);
        saveBest(streak);
      }
      var creature = makeCreature(seed, 16);
      feedback.textContent = "Wigwump! Correct — seed " + seed + " grew " + creature.name + "!" +
        (tries === 1 ? " Nailed it on the first try!" : "");
      input.disabled = true;
      submitBtn.style.display = "none";
      if (round < ROUNDS - 1) {
        nextBtn.style.display = "inline-block";
      } else {
        restartBtn.style.display = "inline-block";
        feedback.textContent += " Game over — final score " + score + " / " + ROUNDS + ".";
      }
    } else if (tries === 1) {
      streak = 0;
      streakEl.textContent = "0";
      var hint = guess < seed ? "Higher!" : "Lower!";
      feedback.textContent = "Not quite. Hint: the seed is " + hint + " Try again!";
      input.value = "";
      input.focus();
    } else {
      solved = true;
      streak = 0;
      streakEl.textContent = "0";
      var creature = makeCreature(seed, 16);
      feedback.textContent = "Out of guesses — the seed was " + seed + " (" + creature.name + ").";
      input.disabled = true;
      submitBtn.style.display = "none";
      if (round < ROUNDS - 1) {
        nextBtn.style.display = "inline-block";
      } else {
        restartBtn.style.display = "inline-block";
        feedback.textContent += " Game over — final score " + score + " / " + ROUNDS + ".";
      }
    }
  }

  startBtn.addEventListener("click", startGame);
  restartBtn.addEventListener("click", startGame);
  submitBtn.addEventListener("click", submitGuess);
  nextBtn.addEventListener("click", function () { round += 1; nextRound(); });
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter") { submitGuess(); }
  });

  loadBest();
})();