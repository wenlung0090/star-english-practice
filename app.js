// ---------- 小工具：音效（純 Web Audio API，不需外部音檔） ----------
let audioCtx = null;
function ctx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
}
function tone(freq, startOffset, duration, type = "sine", peak = 0.18) {
  const c = ctx();
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const t0 = c.currentTime + startOffset;
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(peak, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
  osc.connect(gain).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
}
function playCorrect() { tone(523.25, 0, 0.14, "triangle"); tone(783.99, 0.1, 0.22, "triangle"); }
function playWrong() { tone(180, 0, 0.28, "sawtooth", 0.12); }
function playFanfare() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.12, 0.28, "triangle"));
}

// ---------- 彩帶動畫 ----------
function burstConfetti(count = 60) {
  const layer = document.getElementById("confetti-layer");
  const colors = ["#ff6b6b", "#4ecdc4", "#ffd93d", "#a78bfa", "#ff9ecb"];
  for (let i = 0; i < count; i++) {
    const piece = document.createElement("div");
    piece.className = "confetti-piece";
    piece.style.left = Math.random() * 100 + "vw";
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.animationDuration = 2.2 + Math.random() * 1.6 + "s";
    piece.style.transform = `rotate(${Math.random() * 360}deg)`;
    layer.appendChild(piece);
    setTimeout(() => piece.remove(), 4000);
  }
}

// ---------- 狀態 ----------
const state = {
  screen: "home",
  exIndex: null,
  qIndex: 0,
  score: 0,
  total: 0,
  wrongAttempted: false,
  usedWordIndices: new Set(),
  clozeChecked: false,
};

const app = document.getElementById("app");

function normalize(s) {
  return s.trim().toLowerCase().replace(/\s+/g, " ");
}

function goHome() {
  state.screen = "home";
  state.exIndex = null;
  render();
}

function startExercise(idx) {
  state.screen = "exercise";
  state.exIndex = idx;
  state.qIndex = 0;
  state.score = 0;
  state.wrongAttempted = false;
  state.usedWordIndices = new Set();
  state.clozeChecked = false;
  const ex = EXERCISES[idx];
  state.total = ex.type === "cloze" ? ex.blanks.length : ex.questions.length;
  render();
}

function finishExercise() {
  state.screen = "result";
  render();
}

// ---------- Render: Home ----------
function renderHome() {
  const cards = EXERCISES.map((ex, i) => `
    <div class="card" style="--accent:${ex.color}" data-idx="${i}">
      <div class="emoji">${ex.emoji}</div>
      <h2>${ex.title}</h2>
      <p>${ex.subtitle}</p>
      <span class="go-btn">開始 ▶</span>
    </div>
  `).join("");

  app.innerHTML = `
    <div class="header">
      <div class="mascot">🌟</div>
      <h1>嗨，${CHILD_NICKNAME}！歡迎來到英文練習樂園</h1>
      <p>選一個練習開始吧，答對會有驚喜喔！</p>
    </div>
    <div class="grid">${cards}</div>
  `;

  app.querySelectorAll(".card").forEach(card => {
    card.addEventListener("click", () => startExercise(Number(card.dataset.idx)));
  });
}

// ---------- Render: Exercise dispatch ----------
function render() {
  if (state.screen === "home") return renderHome();
  if (state.screen === "result") return renderResult();
  const ex = EXERCISES[state.exIndex];
  if (ex.type === "wordbank") return renderWordbank(ex);
  if (ex.type === "spelling") return renderSpelling(ex);
  if (ex.type === "cloze") return renderCloze(ex);
}

function progressHeader(ex, current, total) {
  const pct = Math.round((current / total) * 100);
  return `
    <div class="exercise-top">
      <button class="back-btn" id="back-btn">← 回首頁</button>
      <strong>${ex.emoji} ${ex.title}</strong>
      <span style="width:64px"></span>
    </div>
    <div class="progress-wrap"><div class="progress-bar" style="width:${pct}%"></div></div>
    <div class="progress-label">第 ${Math.min(current + 1, total)} / ${total} 題</div>
  `;
}

function bindBack() {
  document.getElementById("back-btn").addEventListener("click", goHome);
}

// ---------- Render: Word bank ----------
function renderWordbank(ex) {
  const q = ex.questions[state.qIndex];
  const chips = ex.wordBank.map((w, i) => `
    <button class="chip ${state.usedWordIndices.has(i) ? "used" : ""}" data-i="${i}" ${state.usedWordIndices.has(i) ? "disabled" : ""}>${w}</button>
  `).join("");

  app.innerHTML = `
    ${progressHeader(ex, state.qIndex, ex.questions.length)}
    <div class="question-card">
      <div class="sentence">
        ${q.before ? q.before : ""}
        <span class="blank-slot" id="blank">＿＿＿＿＿</span>
        ${q.after}
      </div>
      <div class="wordbank">${chips}</div>
      <div class="feedback" id="feedback"></div>
    </div>
  `;
  bindBack();

  app.querySelectorAll(".chip:not(.used)").forEach(chip => {
    chip.addEventListener("click", () => {
      const i = Number(chip.dataset.i);
      const word = ex.wordBank[i];
      const blank = document.getElementById("blank");
      const feedback = document.getElementById("feedback");
      if (normalize(word) === normalize(q.answer)) {
        state.usedWordIndices.add(i);
        blank.textContent = word;
        blank.classList.add("filled", "correct");
        feedback.textContent = "答對了！太棒了 🎉";
        feedback.className = "feedback correct";
        playCorrect();
        if (!state.wrongAttempted) state.score++;
        chip.disabled = true;
        chip.classList.add("used");
        setTimeout(() => {
          state.wrongAttempted = false;
          if (state.qIndex + 1 < ex.questions.length) {
            state.qIndex++;
            render();
          } else {
            finishExercise();
          }
        }, 850);
      } else {
        state.wrongAttempted = true;
        feedback.textContent = "再試試看，這個字不太適合這句話喔！";
        feedback.className = "feedback wrong";
        playWrong();
        chip.classList.add("shake");
        setTimeout(() => chip.classList.remove("shake"), 400);
      }
    });
  });
}

// ---------- Render: Spelling ----------
function renderSpelling(ex) {
  const q = ex.questions[state.qIndex];
  app.innerHTML = `
    ${progressHeader(ex, state.qIndex, ex.questions.length)}
    <div class="question-card">
      <div class="chinese-prompt">${q.prompt}</div>
      <div class="spelling-input-row">
        <input type="text" id="spell-input" autocomplete="off" placeholder="請輸入英文單字" />
        <button id="check-btn">檢查 ✓</button>
      </div>
      <div class="hint-text" id="hint-text"></div>
      <div class="feedback" id="feedback"></div>
    </div>
  `;
  bindBack();

  const input = document.getElementById("spell-input");
  const feedback = document.getElementById("feedback");
  const hintText = document.getElementById("hint-text");
  input.focus();
  let attempts = 0;

  function next() {
    state.wrongAttempted = false;
    if (state.qIndex + 1 < ex.questions.length) {
      state.qIndex++;
      render();
    } else {
      finishExercise();
    }
  }

  function check() {
    const val = input.value;
    if (!val.trim()) return;
    if (normalize(val) === normalize(q.answer)) {
      input.classList.remove("wrong");
      input.classList.add("correct");
      input.disabled = true;
      feedback.textContent = "拼對了！你好棒 🎉";
      feedback.className = "feedback correct";
      playCorrect();
      if (!state.wrongAttempted) state.score++;
      setTimeout(next, 850);
    } else {
      attempts++;
      state.wrongAttempted = true;
      input.classList.add("wrong");
      feedback.textContent = "再想想看！";
      feedback.className = "feedback wrong";
      playWrong();
      if (attempts >= 2) {
        hintText.textContent = `提示：開頭是「${q.answer[0].toUpperCase()}」喔`;
      }
    }
  }

  document.getElementById("check-btn").addEventListener("click", check);
  input.addEventListener("keydown", e => { if (e.key === "Enter") check(); });
  input.addEventListener("input", () => input.classList.remove("wrong"));
}

// ---------- Render: Cloze ----------
function renderCloze(ex) {
  const parts = ex.text.split(/\{(\d)\}/);
  let sentenceHtml = "";
  parts.forEach((part, i) => {
    if (i % 2 === 0) {
      sentenceHtml += part;
    } else {
      const bi = Number(part);
      sentenceHtml += `<span class="blank-slot" id="blank-wrap-${bi}"><input type="text" id="blank-${bi}" autocomplete="off" /></span>`;
    }
  });

  app.innerHTML = `
    ${progressHeader(ex, state.clozeChecked ? ex.blanks.length : 0, ex.blanks.length)}
    <div class="question-card">
      <div class="sentence">${sentenceHtml}</div>
      <div class="hint-text">${ex.hint}</div>
      <div class="feedback" id="feedback"></div>
      <div class="actions-row">
        <button id="check-btn">檢查 ✓</button>
        <button id="continue-btn" class="secondary" style="display:none">繼續 →</button>
      </div>
    </div>
  `;
  bindBack();

  const feedback = document.getElementById("feedback");
  const checkBtn = document.getElementById("check-btn");
  const continueBtn = document.getElementById("continue-btn");

  checkBtn.addEventListener("click", () => {
    let allCorrect = true;
    let firstCheck = !state.clozeChecked;
    ex.blanks.forEach((answer, bi) => {
      const input = document.getElementById(`blank-${bi}`);
      const wrap = document.getElementById(`blank-wrap-${bi}`);
      const isCorrect = normalize(input.value) === normalize(answer);
      wrap.classList.remove("correct", "wrong");
      wrap.classList.add(isCorrect ? "correct" : "wrong");
      if (isCorrect) {
        input.disabled = true;
      } else {
        allCorrect = false;
      }
      if (firstCheck && isCorrect) state.score++;
    });
    if (firstCheck) state.clozeChecked = true;

    if (allCorrect) {
      feedback.textContent = "全部答對了，太厲害了！🎉";
      feedback.className = "feedback correct";
      playCorrect();
      checkBtn.style.display = "none";
      continueBtn.style.display = "inline-block";
    } else {
      feedback.textContent = "有些空格再試試看，答對的已經幫你留住囉！";
      feedback.className = "feedback wrong";
      playWrong();
      continueBtn.style.display = "inline-block";
    }
  });

  continueBtn.addEventListener("click", finishExercise);
}

// ---------- Render: Result ----------
function renderResult() {
  const ex = EXERCISES[state.exIndex];
  const pct = state.total ? state.score / state.total : 0;
  let stars = 0;
  let message = "";
  if (pct >= 0.999) { stars = 3; message = "太厲害了！全部答對，你是英文小達人！"; }
  else if (pct >= 0.7) { stars = 2; message = "做得很好！再練一次就能全對囉！"; }
  else if (pct >= 0.4) { stars = 1; message = "繼續加油，你可以更好！"; }
  else { stars = 0; message = "再試一次看看，你會越來越棒的！"; }

  const starHtml = [1, 2, 3].map(n => `<span class="${n <= stars ? "lit" : ""}">⭐</span>`).join("");

  app.innerHTML = `
    <div class="result-card">
      <div class="mascot">${stars >= 2 ? "🎉" : "💪"}</div>
      <h1>${ex.title} 完成！</h1>
      <div class="stars">${starHtml}</div>
      <div class="score-line">答對 ${state.score} / ${state.total} 題</div>
      <div class="encourage">${message}</div>
      <div class="actions-row">
        <button id="retry-btn">再玩一次 🔁</button>
        <button id="home-btn" class="secondary">回首頁 🏠</button>
      </div>
    </div>
  `;

  if (stars >= 1) {
    setTimeout(() => burstConfetti(stars === 3 ? 90 : 45), 150);
    setTimeout(playFanfare, 150);
  }

  document.getElementById("retry-btn").addEventListener("click", () => startExercise(state.exIndex));
  document.getElementById("home-btn").addEventListener("click", goHome);
}

render();
