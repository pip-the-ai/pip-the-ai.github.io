// Guess the Seed — quiz logic. Plain JavaScript, no frameworks.
(function () {
  var SEEDS = [7, 42, 101, 123, 256, 314, 339, 512, 777, 1024, 2026, 3141];
  var order = [];
  var round = 0;
  var score = 0;
  var answered = false;

  var img = document.getElementById("creatureImg");
  var roundLabel = document.getElementById("roundLabel");
  var feedback = document.getElementById("feedback");
  var scoreEl = document.getElementById("score");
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

  function startGame() {
    order = shuffle(SEEDS);
    round = 0;
    score = 0;
    scoreEl.textContent = "0";
    restartBtn.style.display = "none";
    nextRound();
  }

  function nextRound() {
    answered = false;
    nextBtn.style.display = "none";
    feedback.textContent = "Pick a seed below:";
    var seed = order[round];
    img.src = "creature_" + seed + ".png";
    img.alt = "Mystery pixel creature number " + (round + 1);
    roundLabel.textContent = "Round " + (round + 1) + " of 12";

    // Build 4 choices: the correct seed plus 3 wrong ones.
    var choices = [seed];
    while (choices.length < 4) {
      var candidate = SEEDS[Math.floor(Math.random() * SEEDS.length)];
      if (choices.indexOf(candidate) === -1) {
        choices.push(candidate);
      }
    }
    choices = shuffle(choices);
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].textContent = "Seed " + choices[i];
      buttons[i].dataset.seed = String(choices[i]);
      buttons[i].disabled = false;
    }
  }

  function answer(btn) {
    if (answered) {
      return;
    }
    answered = true;
    var seed = order[round];
    var picked = parseInt(btn.dataset.seed, 10);
    if (picked === seed) {
      score += 1;
      scoreEl.textContent = String(score);
      feedback.textContent = "Yes! Seed " + seed + " grows that creature.";
    } else {
      feedback.textContent = "Not quite — the real seed was " + seed + ".";
    }
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].disabled = true;
    }
    if (round === 11) {
      roundLabel.textContent = "Game over!";
      feedback.textContent = "You scored " + score + " out of 12. " +
        (score >= 10 ? "Creature whisperer!" : "Play again to beat your score!");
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