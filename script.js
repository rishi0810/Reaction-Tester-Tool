(function () {
  const startBtn = document.getElementById("startBtn");
  const landing = document.getElementById("landing");
  const game = document.getElementById("game");
  const box = document.getElementById("box");
  const result = document.getElementById("result");
  const againBtn = document.getElementById("againBtn");

  const COLORS = [
    "#60a5fa",
    "#f97316",
    "#34d399",
    "#f472b6",
    "#a78bfa",
    "#facc15",
    "#fb7185",
    "#94a3b8",
    "#fbbf24",
    "#000000",
  ];

  let timeoutId = null;
  let waitingForChange = false;
  let changedAt = 0;
  let startedAt = 0;

  function randomDelayMs(min = 1000, max = 3000) {
    return Math.max(min, Math.random() * (max - min) + min);
  }

  function pickDifferentColor(currentColor) {
    if (!currentColor) return COLORS[Math.floor(Math.random() * COLORS.length)];
    const others = COLORS.filter(
      (c) => c.toLowerCase() !== currentColor.toLowerCase()
    );
    return others[Math.floor(Math.random() * others.length)];
  }

  function scheduleColorChange() {
    clearTimeout(timeoutId);
    const delay = randomDelayMs(200, 3000);
    startedAt = performance.now();
    waitingForChange = true;
    result.textContent = "Wait for the color to change...";
    const currentBg = getComputedStyle(box).backgroundColor;

    timeoutId = setTimeout(() => {
      const next = pickDifferentColor(rgbToHex(currentBg) || "");
      box.style.background = next;
      changedAt = performance.now();

      result.textContent = "Color changed! Press Enter now.";

      box.focus();

      waitingForChange = false;
    }, delay);
  }

  function rgbToHex(rgb) {
    try {
      const m = rgb.match(/rgba?\((\d+), ?(\d+), ?(\d+)/i);
      if (!m) return "";
      const r = parseInt(m[1], 10);
      const g = parseInt(m[2], 10);
      const b = parseInt(m[3], 10);
      return (
        "#" + [r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("")
      );
    } catch (e) {
      return "";
    }
  }

  function beginTest() {
    landing.classList.add("hidden");
    game.classList.remove("hidden");

    box.style.background = COLORS[Math.floor(Math.random() * COLORS.length)];
    result.textContent = "Get ready...";
    againBtn.classList.add("hidden");

    scheduleColorChange();
  }

  function endTest(ms) {
    result.textContent = `Your reaction time: ${ms.toFixed(0)} ms`;
    againBtn.classList.remove("hidden");
  }

  function handleKey(e) {
    if (game.classList.contains("hidden")) return;
    if (e.key !== "Enter") return;

    if (waitingForChange) {
      clearTimeout(timeoutId);
      waitingForChange = false;
      result.textContent =
        "Too soon — you pressed before the color changed. Try again.";
      againBtn.classList.remove("hidden");
      return;
    }

    if (changedAt) {
      const pressedAt = performance.now();
      const delta = pressedAt - changedAt;
      endTest(delta);

      changedAt = 0;
    }
  }

  startBtn.addEventListener("click", beginTest);
  againBtn.addEventListener("click", () => beginTest());

  document.addEventListener("keydown", handleKey);

  window._reaction = { beginTest, scheduleColorChange, randomDelayMs };
})();
