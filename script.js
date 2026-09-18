// ===== Device & Layout Detection =====
function detectDevice() {
  const ua = navigator.userAgent;
  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua) || window.innerWidth <= 768;
  const deviceType = isMobile ? (window.innerWidth <= 480 ? "phone" : "tablet") : "desktop";
  document.body.setAttribute("data-device", deviceType);
  document.getElementById("deviceIndicator").textContent = deviceType.charAt(0).toUpperCase() + deviceType.slice(1);
}
window.addEventListener("resize", detectDevice);
window.addEventListener("DOMContentLoaded", detectDevice);

// ===== High-End HD Sound System (Web Audio API) =====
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
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

function playTone(frequency, duration, type, volume, delay = 0) {
  if (!soundEnabled) return;
  setTimeout(() => {
    initAudio();
    try {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(frequency, audioCtx.currentTime);
      
      gain.gain.setValueAtTime(volume, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch(e) {}
  }, delay);
}

function playClick() {
  playTone(340, 0.04, "triangle", 0.16);
  playTone(680, 0.03, "sine", 0.09, 18);
}

function playSuccess() {
  const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51]; // Rich success arpeggio
  notes.forEach((freq, idx) => {
    playTone(freq, 0.28, "triangle", 0.2, idx * 75);
  });
}

// ===== Mode Selection & Dynamic Theme =====
const modeButtons = document.querySelectorAll(".pill-btn");
let currentMode = "crush";

function updateThemeMode(mode) {
  currentMode = mode;
  document.body.setAttribute("data-mode", mode);
  modeButtons.forEach((b) => {
    if (b.dataset.mode === mode) {
      b.classList.add("pill-selected");
    } else {
      b.classList.remove("pill-selected");
    }
  });
}

modeButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    playClick();
    updateThemeMode(btn.dataset.mode);
  });
});

// ===== Steps Management =====
const steps = document.querySelectorAll(".step");

function showStep(stepNumber) {
  steps.forEach((step) => {
    step.classList.remove("step-active");
    if (step.getAttribute("data-step") === String(stepNumber)) {
      step.classList.add("step-active");
    }
  });
  const card = document.getElementById("card");
  if (card) card.scrollTop = 0;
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

// ===== Comprehensive Full Question Sets (All original questions restored for max accuracy) =====
const questionSets = {
  crush: [
    { text: "How often does your crush start conversations with you without you having to start first?", weight: 1.3, options: [
      { label: "Almost never", detail: "You always start the chat or talk first.", value: 1 },
      { label: "Sometimes", detail: "They start conversations once in a while.", value: 3 },
      { label: "Very often", detail: "They regularly start talking or texting you.", value: 5 }
    ]},
    { text: "When you talk to them, do they seem focused on you and what you’re saying?", weight: 1.2, options: [
      { label: "Not really", detail: "They seem distracted or not very interested.", value: 1 },
      { label: "Sometimes", detail: "They pay attention sometimes, but not always.", value: 3 },
      { label: "Yes, a lot", detail: "They listen closely and show real interest.", value: 5 }
    ]},
    { text: "How do they act around you when you’re in a group with other people?", weight: 1.1, options: [
      { label: "They barely notice me", detail: "They treat you like just another person in the group.", value: 1 },
      { label: "Friendly", detail: "They’re nice but don’t give you special attention.", value: 3 },
      { label: "Extra warm", detail: "They focus on you more than others in the group.", value: 5 }
    ]},
    { text: "Do they make time to see you or talk to you one-on-one?", weight: 1.4, options: [
      { label: "Almost never", detail: "You rarely have one-on-one time with them.", value: 1 },
      { label: "Sometimes", detail: "You get some one-on-one moments.", value: 3 },
      { label: "Often", detail: "They clearly make time just for you.", value: 5 }
    ]},
    { text: "How often do they compliment you on your looks, personality, or skills?", weight: 1.1, options: [
      { label: "Almost never", detail: "Compliments are rare or very basic.", value: 1 },
      { label: "Sometimes", detail: "They compliment you here and there.", value: 3 },
      { label: "Often", detail: "They notice and say nice things about you a lot.", value: 5 }
    ]},
    { text: "How do they react when something good happens to you (like success or good news)?", weight: 1.3, options: [
      { label: "Low energy", detail: "They give a short response and don’t seem excited.", value: 1 },
      { label: "Supportive", detail: "They’re happy for you but not very expressive.", value: 3 },
      { label: "Really excited", detail: "They celebrate you and seem genuinely proud.", value: 5 }
    ]},
    { text: "Do they remember small details you tell them about your life?", weight: 1.2, options: [
      { label: "Not really", detail: "They forget most things you share.", value: 1 },
      { label: "Sometimes", detail: "They remember some things but not many.", value: 3 },
      { label: "Yes, often", detail: "They remember and bring up details later.", value: 5 }
    ]},
    { text: "How do they react when you joke or flirt a little with them?", weight: 1.3, options: [
      { label: "Awkward or cold", detail: "They ignore it or shut it down.", value: 1 },
      { label: "Neutral", detail: "They don’t react much but don’t seem upset.", value: 3 },
      { label: "Playful", detail: "They respond with jokes or flirt back.", value: 5 }
    ]},
    { text: "Do they try to sit near you, stand near you, or stay close when you’re together?", weight: 1.1, options: [
      { label: "Not really", detail: "They don’t seem to care where they are.", value: 1 },
      { label: "Sometimes", detail: "They end up near you here and there.", value: 3 },
      { label: "Often", detail: "They clearly choose to be close to you.", value: 5 }
    ]},
    { text: "Do they show any signs of being nervous, shy, or extra careful around you?", weight: 1.2, options: [
      { label: "No", detail: "They act the same as with everyone else.", value: 1 },
      { label: "A little", detail: "Sometimes they seem slightly different around you.", value: 3 },
      { label: "Yes, clearly", detail: "They act noticeably different or more careful with you.", value: 5 }
    ]}
  ],
  friend: [
    { text: "How often do they check in on you just to see how you’re doing, without needing anything?", weight: 1.3, options: [
      { label: "Almost never", detail: "They only message when they need something.", value: 1 },
      { label: "Sometimes", detail: "They check in once in a while.", value: 3 },
      { label: "Regularly", detail: "They genuinely check on you often.", value: 5 }
    ]},
    { text: "Do they invite you to hang out or include you in plans with others?", weight: 1.3, options: [
      { label: "Rarely", detail: "You usually find out about things after they happen.", value: 1 },
      { label: "Sometimes", detail: "You’re invited to some things.", value: 3 },
      { label: "Often", detail: "You’re one of the first people they think of.", value: 5 }
    ]},
    { text: "How do they act when you’re going through something difficult or stressful?", weight: 1.4, options: [
      { label: "Avoidant", detail: "They disappear or change the subject.", value: 1 },
      { label: "Surface-level", detail: "They say a few kind words but don’t do much else.", value: 3 },
      { label: "Supportive", detail: "They listen, check in, and try to help.", value: 5 }
    ]},
    { text: "Do they respect your boundaries, your time, and your decisions?", weight: 1.2, options: [
      { label: "Not really", detail: "They guilt-trip you or push your limits.", value: 1 },
      { label: "Sometimes", detail: "They try, but sometimes ignore your limits.", value: 3 },
      { label: "Yes", detail: "They respect your “no” and your schedule.", value: 5 }
    ]},
    { text: "How do you usually feel after hanging out with them?", weight: 1.3, options: [
      { label: "Drained", detail: "You feel tired, stressed, or worse about yourself.", value: 1 },
      { label: "Neutral", detail: "You feel okay, not better or worse.", value: 3 },
      { label: "Better", detail: "You feel lighter, happier, or more yourself.", value: 5 }
    ]},
    { text: "Do they stand up for you or defend you when someone is rude or unfair to you?", weight: 1.3, options: [
      { label: "No", detail: "They stay quiet or ignore it.", value: 1 },
      { label: "Sometimes", detail: "They defend you in some situations.", value: 3 },
      { label: "Yes", detail: "They clearly stand up for you when needed.", value: 5 }
    ]},
    { text: "Do they celebrate your wins and good news, or do they seem jealous or distant?", weight: 1.2, options: [
      { label: "Jealous or distant", detail: "They don’t seem happy when good things happen to you.", value: 1 },
      { label: "Mixed", detail: "Sometimes they’re happy, sometimes they’re off.", value: 3 },
      { label: "Genuinely happy", detail: "They celebrate you and seem proud of you.", value: 5 }
    ]},
    { text: "Do they make an effort to stay in touch, even when life gets busy?", weight: 1.2, options: [
      { label: "Not really", detail: "You’re always the one reaching out.", value: 1 },
      { label: "Sometimes", detail: "They reach out here and there.", value: 3 },
      { label: "Yes", detail: "They clearly try to keep the friendship alive.", value: 5 }
    ]},
    { text: "Do they treat you with respect in front of other people?", weight: 1.3, options: [
      { label: "No", detail: "They joke in ways that hurt or embarrass you.", value: 1 },
      { label: "Sometimes", detail: "Most of the time they’re fine, but not always.", value: 3 },
      { label: "Yes", detail: "They respect you and don’t put you down.", value: 5 }
    ]}
  ],
  trust: [
    { text: "How comfortable are you sharing personal things with them?", weight: 1.4, options: [
      { label: "Not comfortable", detail: "You keep most things to yourself.", value: 1 },
      { label: "Somewhat", detail: "You share some things but hold back a lot.", value: 3 },
      { label: "Very comfortable", detail: "You can be honest and vulnerable with them.", value: 5 }
    ]},
    { text: "How often have they kept your secrets or private information safe?", weight: 1.5, options: [
      { label: "They’ve leaked things", detail: "They’ve told others things you asked them not to.", value: 1 },
      { label: "Mostly", detail: "One or two slip-ups, but usually okay.", value: 3 },
      { label: "Always", detail: "They’ve never broken your confidence.", value: 5 }
    ]},
    { text: "Do their actions usually match what they say they will do?", weight: 1.4, options: [
      { label: "Not really", detail: "They say things but don’t follow through.", value: 1 },
      { label: "Sometimes", detail: "They’re inconsistent.", value: 3 },
      { label: "Yes", detail: "They’re reliable and consistent.", value: 5 }
    ]},
    { text: "How do they react when you set a boundary or say no to something?", weight: 1.3, options: [
      { label: "Get upset", detail: "They guilt-trip, pressure, or get angry.", value: 1 },
      { label: "A bit weird", detail: "They’re not thrilled, but they back off.", value: 3 },
      { label: "Respectful", detail: "They accept it and don’t push.", value: 5 }
    ]},
    { text: "Have they ever betrayed your trust in a serious way?", weight: 1.6, invert: true, options: [
      { label: "Yes, more than once", detail: "Big betrayals or repeated serious issues.", value: 5 },
      { label: "Once", detail: "There was one big issue, but not repeated.", value: 3 },
      { label: "No", detail: "Nothing major that broke your trust.", value: 1 }
    ]},
    { text: "Do you feel safe being honest with them, even when what you say isn’t perfect?", weight: 1.4, options: [
      { label: "No", detail: "You feel judged or unsafe when you’re honest.", value: 1 },
      { label: "Sometimes", detail: "You’re careful about what you share.", value: 3 },
      { label: "Yes", detail: "You feel safe to be real with them.", value: 5 }
    ]},
    { text: "Do they listen when you talk about your feelings or problems?", weight: 1.3, options: [
      { label: "Barely", detail: "They change the subject or don’t really listen.", value: 1 },
      { label: "Sometimes", detail: "They listen a bit but get distracted.", value: 3 },
      { label: "Yes", detail: "They listen and try to understand.", value: 5 }
    ]},
    { text: "Do they use things you told them against you later in arguments or drama?", weight: 1.5, invert: true, options: [
      { label: "Yes, often", detail: "They bring up your secrets to hurt you.", value: 5 },
      { label: "Sometimes", detail: "It has happened a few times.", value: 3 },
      { label: "No", detail: "They don’t weaponize what you share.", value: 1 }
    ]},
    { text: "Do they respect your privacy (phone, messages, personal space)?", weight: 1.3, options: [
      { label: "No", detail: "They snoop or push into your private stuff.", value: 1 },
      { label: "Sometimes", detail: "Mostly okay, but a few issues.", value: 3 },
      { label: "Yes", detail: "They clearly respect your privacy.", value: 5 }
    ]},
    { text: "Do you feel like you can rely on them when you really need help?", weight: 1.4, options: [
      { label: "Not really", detail: "You don’t trust them to show up.", value: 1 },
      { label: "Sometimes", detail: "They help in some situations.", value: 3 },
      { label: "Yes", detail: "They’re there when it truly matters.", value: 5 }
    ]},
    { text: "Do they admit when they’re wrong and try to fix things?", weight: 1.3, options: [
      { label: "No", detail: "They blame others or avoid responsibility.", value: 1 },
      { label: "Sometimes", detail: "They admit it occasionally.", value: 3 },
      { label: "Yes", detail: "They own up and try to make things better.", value: 5 }
    ]},
    { text: "Overall, how safe does your heart feel with this person?", weight: 1.5, options: [
      { label: "Not safe", detail: "You feel like you have to protect yourself a lot.", value: 1 },
      { label: "Somewhat safe", detail: "You trust them in some areas but not fully.", value: 3 },
      { label: "Very safe", detail: "You feel like they truly care and won’t harm you.", value: 5 }
    ]}
  ]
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
  const theirName = document.getElementById("theirName").value.trim();

  questionTitle.textContent = `${theirName} (${currentMode.toUpperCase()})`;
  questionText.textContent = q.text;

  optionsGroup.innerHTML = "";
  nextQuestionBtn.disabled = true;

  q.options.forEach((opt, idx) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.style.animationDelay = `${idx * 0.05}s`;
    btn.setAttribute("data-value", String(opt.value));
    btn.innerHTML = `<span class="option-main">${opt.label}</span><span class="option-sub">${opt.detail}</span>`;

    btn.addEventListener("click", () => {
      playClick();
      optionsGroup.querySelectorAll(".option-btn").forEach(b => b.classList.remove("option-selected"));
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
  progressFill.style.width = (current / total) * 100 + "%";
  progressLabel.textContent = `${current} / ${total}`;
}

nextQuestionBtn.addEventListener("click", () => {
  const selected = optionsGroup.querySelector(".option-btn.option-selected");
  if (!selected) return;

  playClick();
  const rawVal = Number(selected.getAttribute("data-value"));
  const q = activeQuestions[currentQuestionIndex];
  
  // Handle inverted questions calculation
  const finalVal = q.invert ? (6 - rawVal) : rawVal;
  answers.push(finalVal);

  if (currentQuestionIndex < activeQuestions.length - 1) {
    currentQuestionIndex++;
    renderQuestion();
  } else {
    calculateResult();
    showStep(4);
    playSuccess();
  }
});

// ===== Calculations & Results =====
let lastResult = null;

function calculateResult() {
  const theirName = document.getElementById("theirName").value.trim();
  const yourName = document.getElementById("yourName").value.trim();
  const preNotes = document.getElementById("preNotes").value.trim();
  const postNotes = document.getElementById("postNotes").value.trim();

  let totalWeighted = 0;
  let maxWeighted = 0;

  activeQuestions.forEach((q, i) => {
    const w = q.weight || 1;
    totalWeighted += answers[i] * w;
    maxWeighted += 5 * w;
  });

  const score = Math.round((totalWeighted / maxWeighted) * 100);
  document.getElementById("resultScore").textContent = score + "%";

  let title = "", badge = "", text = "", advice = "";

  if (score >= 80) {
    badge = "🔥 High Synergy";
    title = `Strong, genuine connection with ${theirName}!`;
    text = `The alignment between you and ${theirName} is powerful. Actions match words, and the mutual vibe is exceptionally solid.`;
    advice = `Keep nurturing this dynamic! Be open and transparent, as this connection has high long-term potential.`;
  } else if (score >= 55) {
    badge = "⚖️ Moderate Potential";
    title = `Promising, but with mixed signals.`;
    text = `There is mutual interest or friendship here, but certain areas feel inconsistent. More quality one-on-one time will clarify things.`;
    advice = `Try communicating your expectations clearly and observe how they respond when you take the initiative.`;
  } else {
    badge = "⚠️ Caution / Unbalanced";
    title = `May require distance or boundaries.`;
    text = `The current dynamic appears one-sided or lacking core foundational trust. Your peace and energy are worth protecting.`;
    advice = `Consider stepping back slightly and investing energy into connections that reciprocate your efforts equally.`;
  }

  document.getElementById("resultTitle").textContent = title;
  document.getElementById("scoreBadge").textContent = badge;
  document.getElementById("resultText").textContent = text;
  document.getElementById("adviceText").textContent = advice;

  // Breakdown simulation bars
  document.getElementById("commFill").style.width = Math.min(100, score + (Math.random() * 8 - 4)) + "%";
  document.getElementById("relFill").style.width = Math.min(100, score + (Math.random() * 12 - 6)) + "%";
  document.getElementById("boundFill").style.width = Math.min(100, score + (Math.random() * 10 - 5)) + "%";

  lastResult = { mode: currentMode, score, yourName, theirName, title, text, preNotes, postNotes, date: new Date().toLocaleDateString() };
  saveHistory(lastResult);
}

// ===== Local Storage History =====
function saveHistory(result) {
  let history = JSON.parse(localStorage.getItem("vibe_history") || "[]");
  history.unshift(result);
  if (history.length > 15) history.pop();
  localStorage.setItem("vibe_history", JSON.stringify(history));
  updateHistoryUI();
}

function updateHistoryUI() {
  let history = JSON.parse(localStorage.getItem("vibe_history") || "[]");
  document.getElementById("historyCount").textContent = history.length;
  const list = document.getElementById("historyList");
  list.innerHTML = "";

  if (history.length === 0) {
    list.innerHTML = `<p class="step-text" style="text-align:center;">No past checks recorded yet.</p>`;
    return;
  }

  history.forEach(item => {
    const div = document.createElement("div");
    div.className = "history-item";
    div.innerHTML = `
      <div class="history-item-info">
        <strong>${item.theirName} (${item.mode.toUpperCase()})</strong>
        <span>${item.date} • Score: ${item.score}%</span>
      </div>
      <span style="color:var(--accent); font-weight:700;">${item.score}%</span>
    `;
    list.appendChild(div);
  });
}
updateHistoryUI();

// Modal controls
const modal = document.getElementById("historyModal");
document.getElementById("openHistory").addEventListener("click", () => { playClick(); modal.classList.add("active"); });
document.getElementById("closeModal").addEventListener("click", () => { playClick(); modal.classList.remove("active"); });
document.getElementById("clearHistory").addEventListener("click", () => {
  playClick();
  if (confirm("Clear all past history?")) {
    localStorage.removeItem("vibe_history");
    updateHistoryUI();
  }
});

// ===== Sharing & Canvas Image Generation =====
document.getElementById("shareResult").addEventListener("click", () => {
  playClick();
  if (!lastResult) return;
  const shareText = `VibeCheck (${lastResult.mode}) with ${lastResult.theirName}:\nScore: ${lastResult.score}%\n${lastResult.title}\n\n${lastResult.text}`;
  
  if (navigator.share) {
    navigator.share({ title: "VibeCheck Result", text: shareText }).catch(() => {});
  } else if (navigator.clipboard) {
    navigator.clipboard.writeText(shareText).then(() => alert("Result copied to clipboard!"));
  }
});

document.getElementById("downloadCard").addEventListener("click", () => {
  playClick();
  if (!lastResult) return;
  
  const canvas = document.getElementById("exportCanvas");
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#6366f1";
  ctx.font = "bold 36px system-ui";
  ctx.fillText("VibeCheck.", 60, 80);

  ctx.fillStyle = "#9ca3af";
  ctx.font = "20px system-ui";
  ctx.fillText(`Connection Analysis: ${lastResult.yourName} & ${lastResult.theirName}`, 60, 130);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 80px system-ui";
  ctx.fillText(lastResult.score + "%", 60, 240);

  ctx.fillStyle = "#22c55e";
  ctx.font = "bold 24px system-ui";
  ctx.fillText(lastResult.title, 60, 320);

  ctx.fillStyle = "#e5e7eb";
  ctx.font = "20px system-ui";
  ctx.fillText(lastResult.text, 60, 380, 680);

  const link = document.createElement("a");
  link.download = `VibeCheck_${lastResult.theirName}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
});

// ===== Restart =====
document.getElementById("restart").addEventListener("click", () => {
  playClick();
  document.getElementById("yourName").value = "";
  document.getElementById("theirName").value = "";
  document.getElementById("preNotes").value = "";
  document.getElementById("postNotes").value = "";
  updateThemeMode("crush");
  lastResult = null;
  showStep(1);
});