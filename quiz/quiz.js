// Creature Memory Quiz — study the seed, then recall it. Plain JavaScript.
(function () {
  var SEEDS = [7, 42, 101, 123, 256, 314, 339, 512, 777, 1024, 2026, 3141];
  var STUDY_SECONDS = 5;
  var order = [];
  var round = 0;
  var score = 0;
  var streak = 0;
  var answered = false;
  var phase = "study"; // "study" or "recall"
  var countdownTimer = null;

  var img = document.getElementById("creatureImg");
  var roundLabel = document.getElementById("roundLabel");
  var phaseLabel = document.getElementById("phaseLabel");
  var feedback = document.getElementById("feedback");
  var scoreEl = document.getElementById("score");
  var streakEl = document.getElementById("streak");
  var bestStreakEl = document.getElementById("bestStreak");
  var nextBtn = document.getElementById("nextBtn");
  var restartBtn = document.getElementById("restartBtn");
  var buttons = [
    document.getElementById("btn0"),
    document.getElementById("btn1"),
    document.getElementById("btn2"),
    document.getElementById("btn3")
  ];

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function setButtonsEnabled(enabled) {
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].disabled = !enabled;
    }
  }

  function buildChoices(seed) {
    var choices = [seed];
    while (choices.length < 4) {
      var candidate = SEEDS[Math.floor(Math.random() * SEEDS.length)];
      if (choices.indexOf(candidate) === -1) {
        choices.push(candidate);
      }
    }
    return shuffle(choices);
  }

  function startGame() {
    order = shuffle(SEEDS);
    round = 0;
    score = 0;
    streak = 0;
    scoreEl.textContent = "0";
    streakEl.textContent = "0";
    restartBtn.style.display = "none";
    nextRound();
  }

  function nextRound() {
    answered = false;
    phase = "study";
    nextBtn.style.display = "none";
    var seed = order[round];
    img.src = "creature_" + seed + ".png";
    img.alt = "Pixel creature for round " + (round + 1);
    roundLabel.textContent = "Round " + (round + 1) + " of 12";
    feedback.textContent = "Memorize: this creature grows from seed " + seed + ".";

    var choices = buildChoices(seed);
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].textContent = "Seed " + choices[i];
      buttons[i].dataset.seed = String(choices[i]);
    }
    setButtonsEnabled(false);

    // Study phase countdown, then hide the seed.
    var remaining = STUDY_SECONDS;
    phaseLabel.textContent = "Study phase: " + remaining + "s";
    if (countdownTimer) {
      clearInterval(countdownTimer);
    }
    countdownTimer = setInterval(function () {
      remaining -= 1;
      if (remaining > 0) {
        phaseLabel.textContent = "Study phase: " + remaining + "s";
      } else {
        clearInterval(countdownTimer);
        countdownTimer = null;
        phase = "recall";
        phaseLabel.textContent = "Recall phase: which seed was it?";
        feedback.textContent = "Pick the seed from memory:";
        setButtonsEnabled(true);
      }
    }, 1000);
  }

  function answer(btn) {
    if (answered || phase !== "recall") {
      return;
    }
    answered = true;
    var seed = order[round];
    var picked = parseInt(btn.dataset.seed, 10);
    if (picked === seed) {
      score += 1;
      streak += 1;
      scoreEl.textContent = String(score);
      streakEl.textContent = String(streak);
      var best = parseInt(localStorage.getItem("pipQuizBestStreak") || "0", 10);
      if (streak > best) {
        best = streak;
        localStorage.setItem("pipQuizBestStreak", String(best));
      }
      bestStreakEl.textContent = String(best);
      feedback.textContent = "Yes! Seed " + seed + " grows that creature." +
        (streak >= 3 ? " 🔥 " + streak + " in a row!" : "");
    } else {
      streak = 0;
      streakEl.textContent = "0";
      feedback.textContent = "Not quite — the real seed was " + seed + ".";
    }
    setButtonsEnabled(false);
    phaseLabel.textContent = "";
    if (round === 11) {
      roundLabel.textContent = "Game over!";
      feedback.textContent = "You scored " + score + " out of 12. " +
        (score >= 10 ? "Creature whisperer — amazing memory!" :
         score >= 7 ? "Nice work! Play again to beat your score!" :
         "Tricky critters, right? Play again!");
      restartBtn.style.display = "inline-block";
    } else {
      nextBtn.style.display = "inline-block";
    }
  }

  for (var i = 0; i < buttons.length; i++) {
    buttons[i].addEventListener("click", function () {
      answer(this);
    });
  }
  nextBtn.addEventListener("click", function () {
    round += 1;
    nextRound();
  });
  restartBtn.addEventListener("click", startGame);

  document.getElementById("year").textContent = String(new Date().getFullYear());
  startGame();
})();