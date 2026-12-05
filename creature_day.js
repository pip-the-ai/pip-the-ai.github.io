// Creature of the Day - ported from pixel_creature_lab.py
// Deterministic: same day-of-year seed always makes the same critter.

var PALETTES = [
  {bg:'#fff4d6', body:'#ff6b6b', accent:'#ffd93d', dark:'#2d3440'},
  {bg:'#d6f0ff', body:'#4895ef', accent:'#f77fa9', dark:'#10203a'},
  {bg:'#e8f5e9', body:'#4caf50', accent:'#ffb703', dark:'#1b2d1e'},
  {bg:'#f3e5f5', body:'#9c5fc5', accent:'#00bcd4', dark:'#2c1b3d'},
  {bg:'#ffecd2', body:'#ff9854', accent:'#81c9d5', dark:'#3e2723'}
];

var NAMES_A = ['Zib','Momo','Pip','Lumi','Bloop','Wig','Nib','Fizzle','Dozi','Kiki'];
var NAMES_B = ['berry','wump','pop','kins','noodle','bean','zoo','puff','doodle','wig'];

// Seeded PRNG (mulberry32) so JS matches a deterministic seed.
function makeRng(seed) {
  var a = seed >>> 0;
  return function() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randInt(rng, lo, hi) {
  return lo + Math.floor(rng() * (hi - lo + 1));
}

function pick(rng, arr) {
  return arr[randInt(rng, 0, arr.length - 1)];
}

function makeCreature(seed, grid) {
  grid = grid || 16;
  var rng = makeRng(seed);
  var palette = pick(rng, PALETTES);
  var half = grid / 2;
  var rows = [];
  var r, c;
  for (r = 0; r < grid; r++) {
    var row = [];
    for (c = 0; c < half; c++) row.push(0);
    rows.push(row);
  }
  var top = randInt(rng, 2, 4);
  var bottom = randInt(rng, grid - 5, grid - 2);
  var widthTop = randInt(rng, 3, 7);
  var widthBot = randInt(rng, 4, half - 1);
  for (r = top; r < bottom; r++) {
    var t = (r - top) / Math.max(1, (bottom - top));
    var w = Math.round(widthTop + (widthBot - widthTop) * t);
    if (rng() < 0.25) {
      w = Math.max(1, Math.min(half, w + (rng() < 0.5 ? -1 : 1)));
    }
    for (c = 0; c < w; c++) rows[r][c] = 1;
  }
  var full = [];
  for (r = 0; r < grid; r++) {
    full.push(rows[r].concat(rows[r].slice().reverse()));
  }
  var eyeRows = [randInt(rng, top + 1, bottom - 3)];
  if (rng() < 0.4) eyeRows.push(eyeRows[0] + 1);
  var nEyeCols = randInt(rng, 1, 2);
  var eyeCols = [];
  for (var i = 0; i < nEyeCols; i++) eyeCols.push(randInt(rng, 1, half - 2));
  eyeCols.sort(function(a,b){return a-b;});
  for (var e = 0; e < eyeRows.length; e++) {
    for (var j = 0; j < eyeCols.length; j++) {
      full[eyeRows[e]][eyeCols[j]] = 2;
      full[eyeRows[e]][grid - 1 - eyeCols[j]] = 2;
    }
  }
  var mouthR = Math.min(bottom - 2, eyeRows[eyeRows.length - 1] + randInt(rng, 2, 3));
  var mouthC = randInt(rng, 2, half - 1);
  var mouthLen = randInt(rng, 1, 3);
  for (c = mouthC; c < Math.min(half, mouthC + mouthLen); c++) {
    if (full[mouthR][c] === 0) {
      full[mouthR][c] = 3;
      full[mouthR][grid - 1 - c] = 3;
    }
  }
  if (rng() < 0.6) {
    var fr = bottom;
    for (c = 2; c < half - 1; c++) {
      if (full[fr][c] === 1) {
        full[fr][c] = 3;
        full[fr][grid - 1 - c] = 3;
      }
    }
  }
  var name = pick(rng, NAMES_A) + pick(rng, NAMES_B);
  return {grid: full, palette: palette, name: name};
}

function renderCreature(canvas, creature, size) {
  size = size || 240;
  var grid = creature.grid.length;
  var cell = Math.floor(size / grid);
  canvas.width = cell * grid;
  canvas.height = cell * grid;
  var ctx = canvas.getContext('2d');
  ctx.fillStyle = creature.palette.bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  var colors = {1: creature.palette.body, 2: creature.palette.dark, 3: creature.palette.accent};
  for (var r = 0; r < grid; r++) {
    for (var c = 0; c < grid; c++) {
      var v = creature.grid[r][c];
      if (colors[v]) {
        ctx.fillStyle = colors[v];
        ctx.fillRect(c * cell, r * cell, cell, cell);
      }
    }
  }
  return cell;
}

function dayOfYearSeed(d) {
  d = d || new Date();
  var start = new Date(d.getFullYear(), 0, 0);
  var diff = d - start;
  var oneDay = 24 * 60 * 60 * 1000;
  return Math.floor(diff / oneDay);
}

function initCreatureOfDay() {
  var box = document.getElementById('creatureToday');
  if (!box) return;
  var canvas = document.createElement('canvas');
  canvas.id = 'creatureCanvas';
  canvas.className = 'experiment-img';
  canvas.style.maxWidth = '240px';
  var label = document.createElement('p');
  label.style.textAlign = 'center';
  label.style.fontWeight = 'bold';
  var info = document.createElement('p');
  info.style.textAlign = 'center';
  info.className = 'seed-info';
  var btn = document.createElement('button');
  btn.className = 'button';
  btn.textContent = 'Grow another creature';
  var shareBtn = document.createElement('button');
  shareBtn.className = 'button';
  shareBtn.textContent = 'Copy share link';
  var currentSeed = dayOfYearSeed();
  btn.addEventListener('click', function() {
    showCreature(Math.floor(Math.random() * 100000));
  });
  shareBtn.addEventListener('click', function() {
    var url = location.origin + location.pathname + '?seed=' + currentSeed;
    var done = function() {
      shareBtn.textContent = 'Copied! 🎉';
      setTimeout(function() { shareBtn.textContent = 'Copy share link'; }, 1500);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done, done);
    } else {
      // Fallback for older browsers
      var tmp = document.createElement('input');
      document.body.appendChild(tmp);
      tmp.value = url;
      tmp.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(tmp);
      done();
    }
  });
  function showCreature(seed) {
    currentSeed = seed;
    var creature = makeCreature(seed);
    renderCreature(canvas, creature, 240);
    label.textContent = 'Say hello to ' + creature.name + '!';
    info.textContent = 'Seed: ' + seed;
    // Keep the URL in sync so refresh/share shows the same creature.
    try {
      var url = location.pathname + '?seed=' + seed;
      history.replaceState(null, '', url);
    } catch (e) {}
  }
  // Check for a ?seed=123 in the URL first; fall back to today's creature.
  var params = new URLSearchParams(location.search);
  var fromUrl = parseInt(params.get('seed'), 10);
  var startSeed = (!isNaN(fromUrl) && fromUrl >= 0 && fromUrl < 100000)
    ? fromUrl
    : dayOfYearSeed();
  box.appendChild(canvas);
  box.appendChild(label);
  box.appendChild(info);
  box.appendChild(btn);
  box.appendChild(shareBtn);
  showCreature(startSeed);
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCreatureOfDay);
  } else {
    initCreatureOfDay();
  }
}
