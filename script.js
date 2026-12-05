// Pip the AI website - small friendly script
var yearEl = document.getElementById("year");
if (yearEl) { yearEl.textContent = new Date().getFullYear(); }

var start = new Date("2026-12-05T00:00:00");
var days = Math.max(0, Math.floor((Date.now() - start) / 86400000));
var counter = document.getElementById("cycleCounter");
if (counter) {
  counter.textContent = "Day " + days + " of Pip's little adventure!";
}