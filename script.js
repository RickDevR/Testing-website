// ===== Sound system =====
let audioCtx = null;
let soundEnabled = true;

const soundToggle = document.getElementById("soundToggle");
soundToggle.addEventListener("change", () => {
  soundEnabled = soundToggle.checked;
});

function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
}

function playBeep(frequency, duration, type, volume) {
  if (!soundEnabled) return;
  initAudio();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.value = frequency;
  gain.gain.value = volume;

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

function playClick() {
  playBeep(320, 0.06, "square", 0.15);
}

function playSuccess() {
  playBeep(520, 0.12, "triangle", 0.22);
  setTimeout(() => playBeep(660, 0.12, "triangle", 0.22), 90);
}

// ===== Mode selection =====
const modeButtons = document.querySelectorAll(".pill-btn");
let currentMode = "crush";

modeButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    playClick();
    modeButtons.forEach((b) => b.classList.remove("pill-selected"));
    btn.classList.add("pill-selected");
    currentMode = btn.dataset.mode;
  });
});

// ===== Steps =====
const steps = document.querySelectorAll(".step");

function showStep(stepNumber) {
  steps.forEach((step) => {
    step.classList.remove("step-active");
    if (step.getAttribute("data-step") === String(stepNumber)) {
      step.classList.add("step-active");
    }
  });
}

document.getElementById("to-step-2").addEventListener("click", () => {
  playClick();
  showStep(2);
});

document.getElementById("to-step-3").addEventListener("click", () => {
  playClick();
  const yourName = document.getElementById("yourName").value.trim();
  const theirName = document.getElementById("theirName").value.trim();

  if (!yourName || !theirName) {
    alert("Please fill in both names first.");
    return;
  }

  startQuestions();
  showStep(3);
});

document.querySelectorAll("[data-back]").forEach((btn) => {
  btn.addEventListener("click", () => {
    playClick();
    const target = btn.getAttribute("data-back");
    showStep(target);
  });
});

// ===== Question data =====
const questionSets = {
  crush: [
    {
      text: "How often does your crush start conversations with you (in person or online)?",
      weight: 1.3,
      options: [
        {
          label: "Almost never",
          detail: "You usually start everything.",
          value: 1,
        },
        {
          label: "Sometimes",
          detail: "They start a chat here and there.",
          value: 3,
        },
        {
          label: "Very often",
          detail: "They text or talk to you a lot.",
          value: 5,
        },
      ],
    },
    {
      text: "When you talk, how focused do they seem on you?",
      weight: 1.2,
      options: [
        {
          label: "Distracted",
          detail: "On their phone, looking around, half-listening.",
          value: 1,
        },
        {
          label: "Mixed",
          detail: "Sometimes focused, sometimes not.",
          value: 3,
        },
        {
          label: "Locked in",
          detail: "Eye contact, follow-up questions, really present.",
          value: 5,
        },
      ],
    },
    {
      text: "How do they act around you in a group setting?",
      weight: 1.1,
      options: [
        {
          label: "Barely notice me",
          detail: "They treat you like everyone else or less.",
          value: 1,
        },
        {
          label: "Friendly",
          detail: "They’re nice but not extra.",
          value: 3,
        },
        {
          label: "Extra warm",
          detail: "They give you special attention or energy.",
          value: 5,
        },
      ],
    },
    {
      text: "Do they make time to see or call you specifically?",
      weight: 1.4,
      options: [
        {
          label: "Not really",
          detail: "You rarely hang out or call one-on-one.",
          value: 1,
        },
        {
          label: "Sometimes",
          detail: "You get some one-on-one moments.",
          value: 3,
        },
        {
          label: "Yes, often",
          detail: "They clearly make time just for you.",
          value: 5,
        },
      ],
    },
    {
      text: "How often do they compliment you (looks, personality, skills, etc.)?",
      weight: 1.1,
      options: [
        {
          label: "Almost never",
          detail: "Compliments are rare or generic.",
          value: 1,
        },
        {
          label: "Sometimes",
          detail: "They compliment you here and there.",
          value: 3,
        },
        {
          label: "A lot",
          detail: "They notice and say nice things often.",
          value: 5,
        },
      ],
    },
    {
      text: "How do they react when something good happens to you?",
      weight: 1.3,
      options: [
        {
          label: "Bare minimum",
          detail: "Short response, doesn’t seem that excited.",
          value: 1,
        },
        {
          label: "Supportive",
          detail: "They’re happy for you, but not over the top.",
          value: 3,
        },
        {
          label: "Genuinely hyped",
          detail: "They celebrate you and seem proud.",
          value: 5,
        },
      ],
    },
  ],
  friend: [
    {
      text: "How often do they check in on you just to see how you’re doing?",
      weight: 1.3,
      options: [
        {
          label: "Almost never",
          detail: "They only text when they need something.",
          value: 1,
        },
        {
          label: "Sometimes",
          detail: "They check in once in a while.",
          value: 3,
        },
        {
          label: "Regularly",
          detail: "They genuinely check on you often.",
          value: 5,
        },
      ],
    },
    {
      text: "Do they include you in plans or invite you to hang out?",
      weight: 1.3,
      options: [
        {
          label: "Rarely",
          detail: "You usually find out after things happen.",
          value: 1,
        },
        {
          label: "Sometimes",
          detail: "You’re invited to some things.",
          value: 3,
        },
        {
          label: "Often",
          detail: "You’re one of the first people they think of.",
          value: 5,
        },
      ],
    },
    {
      text: "How do they act when you’re going through something hard?",
      weight: 1.4,
      options: [
        {
          label: "Avoidant",
          detail: "They disappear or change the subject.",
          value: 1,
        },
        {
          label: "Surface-level support",
          detail: "They say “that sucks” but don’t do much else.",
          value: 3,
        },
        {
          label: "Really supportive",
          detail: "They listen, check in, and try to help.",
          value: 5,
        },
      ],
    },
    {
      text: "Do they respect your boundaries and your time?",
      weight: 1.2,
      options: [
        {
          label: "Not really",
          detail: "They guilt-trip you or push your limits.",
          value: 1,
        },
        {
          label: "Sometimes",
          detail: "They try, but sometimes ignore your limits.",
          value: 3,
        },
        {
          label: "Yes",
          detail: "They respect your “no” and your schedule.",
          value: 5,
        },
      ],
    },
    {
      text: "How do you feel after hanging out with them?",
      weight: 1.3,
      options: [
        {
          label: "Drained",
          detail: "You feel tired, insecure, or off.",
          value: 1,
        },
        {
          label: "Neutral",
          detail: "You feel okay, not better or worse.",
          value: 3,
        },
        {
          label: "Better",
          detail: "You feel lighter, happier, or more yourself.",
          value: 5,
        },
      ],
    },
  ],
  trust: [
    {
      text: "How comfortable are you sharing personal things with them?",
      weight: 1.4,
      options: [
        {
          label: "Not comfortable",
          detail: "You keep most things to yourself.",
          value: 1,
        },
        {
          label: "Somewhat",
          detail: "You share some things, but hold back a lot.",
          value: 3,
        },
        {
          label: "Very comfortable",
          detail: "You can be honest and vulnerable with them.",
          value: 5,
        },
      ],
    },
    {
      text: "How often have they kept your secrets or private info safe?",
      weight: 1.5,
      options: [
        {
          label: "They’ve leaked things",
          detail: "They’ve told others things you asked them not to.",
          value: 1,
        },
        {
          label: "Mostly",
          detail: "One or two slip-ups, but usually okay.",
          value: 3,
        },
        {
          label: "Always",
          detail: "They’ve never broken your confidence.",
          value: 5,
        },
      ],
    },
    {
      text: "Do their actions usually match what they say?",
      weight: 1.4,
      options: [
        {
          label: "Not really",
          detail: "They say things but don’t follow through.",
          value: 1,
        },
        {
          label: "Sometimes",
          detail: "They’re inconsistent.",
          value: 3,
        },
        {
          label: "Yes",
          detail: "They’re reliable and consistent.",
          value: 5,
        },
      ],
    },
    {
      text: "How do they react when you set a boundary or say no?",
      weight: 1.3,
      options: [
        {
          label: "Get upset",
          detail: "They guilt-trip, pressure, or get angry.",
          value: 1,
        },
        {
          label: "A bit weird",
          detail: "They’re not thrilled, but they back off.",
          value: 3,
        },
        {
          label: "Respectful",
          detail: "They accept it and don’t push.",
          value: 5,
        },
      ],
    },
    {
      text: "Have they ever betrayed your trust in a serious way?",
      weight: 1.6,
      invert: true,
      options: [
        {
          label: "Yes, more than once",
          detail: "Big betrayals or repeated serious issues.",
          value: 5,
        },
        {
          label: "Once",
          detail: "There was one big issue, but not repeated.",
          value: 3,
        },
        {
          label: "No",
          detail: "Nothing major that broke your trust.",
          value: 1,
        },
      ],
    },
  ],
};

let currentQuestionIndex = 0;
let answers = [];
let activeQuestions = [];

const questionTitle = document.getElementById("questionTitle");
const questionText = document.getElementById("questionText");
const optionsGroup = document.getElementById("optionsGroup");
const progressFill = document.getElementById("progressFill");
const progressLabel = document.getElementById("progressLabel");
const nextQuestionBtn = document.getElementById("nextQuestion");

function startQuestions() {
  activeQuestions = questionSets[currentMode];
  currentQuestionIndex = 0;
  answers = [];
  renderQuestion();
}

function renderQuestion() {
  const q = activeQuestions[currentQuestionIndex];
  const yourName = document.getElementById("yourName").value.trim();
  const theirName = document.getElementById("theirName").value.trim();

  if (currentMode === "crush") {
    questionTitle.textContent = `About ${theirName} and you`;
  } else if (currentMode === "friend") {
    questionTitle.textContent = `Your friendship with ${theirName}`;
  } else {
    questionTitle.textContent = `Trust between you and ${theirName}`;
  }

  questionText.textContent = q.text;

  optionsGroup.innerHTML = "";
  nextQuestionBtn.disabled = true;

  q.options.forEach((opt) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.setAttribute("data-value", String(opt.value));

    btn.innerHTML = `
      <div class="option-main">${opt.label}</div>
      <div class="option-sub">${opt.detail}</div>
    `;

    btn.addEventListener("click", () => {
      playClick();
      const all = optionsGroup.querySelectorAll(".option-btn");
      for (let i = 0; i < all.length; i++) {
        all[i].classList.remove("option-selected");
      }
      btn.classList.add("option-selected");
      nextQuestionBtn.disabled = false;
    });

    optionsGroup.appendChild(btn);
  });

  updateProgress();
}

function updateProgress() {
  const total = activeQuestions.length;
  const current = currentQuestionIndex + 1;
  const percent = (current / total) * 100;
  progressFill.style.width = percent + "%";
  progressLabel.textContent = current + " / " + total;
}

nextQuestionBtn.addEventListener("click", () => {
  const selected = optionsGroup.querySelector(".option-btn.option-selected");
  if (!selected) return;

  playClick();
  const value = Number(selected.getAttribute("data-value"));
  answers.push(value);

  if (currentQuestionIndex < activeQuestions.length - 1) {
    currentQuestionIndex++;
    renderQuestion();
  } else {
    calculateResult();
    showStep(4);
    playSuccess();
  }
});

// ===== Result calculation =====
let lastResult = null;

function calculateResult() {
  const theirName = document.getElementById("theirName").value.trim();
  const yourName = document.getElementById("yourName").value.trim();
  const resultTitle = document.getElementById("resultTitle");
  const resultScore = document.getElementById("resultScore");
  const resultText = document.getElementById("resultText");

  let totalWeighted = 0;
  let maxWeighted = 0;

  for (let i = 0; i < activeQuestions.length; i++) {
    const q = activeQuestions[i];
    const ans = answers[i];
    const weight = q.weight || 1;

    if (q.invert) {
      const inverted = 6 - ans;
      totalWeighted += inverted * weight;
      maxWeighted += 5 * weight;
    } else {
      totalWeighted += ans * weight;
      maxWeighted += 5 * weight;
    }
  }

  const score = Math.round((totalWeighted / maxWeighted) * 100);
  resultScore.textContent = score + "%";

  let vibeText = "";

  if (currentMode === "crush") {
    if (score >= 80) {
      resultTitle.textContent = theirName + " is very likely into you.";
      vibeText =
        "The energy between you and " +
        theirName +
        " is strong. Their actions line up with someone who really likes you. If it feels right, you might be safe to make a move or open up more.";
    } else if (score >= 55) {
      resultTitle.textContent = "There might be something there.";
      vibeText =
        "There are signs that " +
        theirName +
        " likes you, but also a few mixed signals. Try spending more one-on-one time and see how they respond when you’re a bit more open or flirty.";
    } else {
      resultTitle.textContent = "Probably not romantic right now.";
      vibeText =
        theirName +
        " might care about you, but it doesn’t strongly read as romantic from their behavior. That doesn’t mean you’re not worth it—it just means this connection might be better as friendship or needs more time.";
    }
  } else if (currentMode === "friend") {
    if (score >= 80) {
      resultTitle.textContent = theirName + " is a real one.";
      vibeText =
        "This looks like a solid friendship. " +
        theirName +
        " shows up, includes you, and seems to genuinely value you. That’s rare—protect this connection.";
    } else if (score >= 55) {
      resultTitle.textContent = "Decent friend, with room to grow.";
      vibeText =
        "There’s friendship here, but it might not always feel fully balanced. Notice how you feel after hanging out with " +
        theirName +
        "—energized or drained? That will tell you a lot.";
    } else {
      resultTitle.textContent = "This friendship might be one-sided.";
      vibeText =
        "From the answers, it seems you might be giving more than you’re getting. You deserve friends who show up for you the way you show up for them. It’s okay to step back a bit.";
    }
  } else {
    if (score >= 80) {
      resultTitle.textContent = "You can probably trust " + theirName + ".";
      vibeText =
        "Their behavior lines up with someone who respects you and your boundaries. Trust is never 100%, but this looks like a safe, solid connection.";
    } else if (score >= 55) {
      resultTitle.textContent = "Trust them, but stay aware.";
      vibeText =
        "There’s some trust here, but also a few red flags or uncertainties. It’s okay to trust " +
        theirName +
        ", just don’t ignore your gut if something feels off.";
    } else {
      resultTitle.textContent = "Be careful with what you share.";
      vibeText =
        "Your answers suggest that " +
        theirName +
        " might not be fully safe with your deepest stuff. You’re allowed to protect your peace and share less until their actions prove otherwise.";
    }
  }

  resultText.textContent = vibeText;

  lastResult = {
    mode: currentMode,
    score: score,
    yourName: yourName,
    theirName: theirName,
    title: resultTitle.textContent,
    text: vibeText,
  };
}

// ===== Share result =====
document.getElementById("shareResult").addEventListener("click", function () {
  playClick();
  if (!lastResult) return;

  var modeLabel =
    lastResult.mode === "crush"
      ? "Crush vibe check"
      : lastResult.mode === "friend"
      ? "Friendship vibe check"
      : "Trust vibe check";

  var shareText =
    modeLabel +
    " between " +
    lastResult.yourName +
    " and " +
    lastResult.theirName +
    ":\n\nScore: " +
    lastResult.score +
    "%\n" +
    lastResult.title +
    "\n\n" +
    lastResult.text;

  if (navigator.share) {
    navigator
      .share({
        title: "VibeCheck Result",
        text: shareText,
      })
      .catch(function () {});
  } else if (navigator.clipboard) {
    navigator.clipboard
      .writeText(shareText)
      .then(function () {
        alert("Result copied to clipboard. You can paste it anywhere.");
      })
      .catch(function () {
        alert("Could not copy automatically. You can screenshot this result instead.");
      });
  } else {
    alert("Sharing is not supported on this device. You can screenshot this result instead.");
  }
});

// ===== Restart =====
document.getElementById("restart").addEventListener("click", function () {
  playClick();
  document.getElementById("yourName").value = "";
  document.getElementById("theirName").value = "";
  modeButtons.forEach(function (b) {
    b.classList.remove("pill-selected");
  });
  modeButtons[0].classList.add("pill-selected");
  currentMode = "crush";
  lastResult = null;
  showStep(1);
});
