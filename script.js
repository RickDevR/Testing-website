// ===== Sound system (soft UI clicks, whoosh, chime) =====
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

function playTone(frequency, duration, type, volume) {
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
  // soft click + tiny whoosh
  playTone(280, 0.06, "square", 0.18);
  setTimeout(() => playTone(520, 0.04, "sine", 0.12), 40);
}

function playSuccess() {
  // soft chime
  playTone(620, 0.12, "triangle", 0.22);
  setTimeout(() => playTone(820, 0.14, "triangle", 0.2), 120);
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
// Medium-length, clear questions, unique answers per question.

const questionSets = {
  crush: [
    {
      text: "How often does your crush start conversations with you without you having to start first?",
      weight: 1.3,
      options: [
        {
          label: "Almost never",
          detail: "You always start the chat or talk first.",
          value: 1,
        },
        {
          label: "Sometimes",
          detail: "They start conversations once in a while.",
          value: 3,
        },
        {
          label: "Very often",
          detail: "They regularly start talking or texting you.",
          value: 5,
        },
      ],
    },
    {
      text: "When you talk to them, do they seem focused on you and what you’re saying?",
      weight: 1.2,
      options: [
        {
          label: "Not really",
          detail: "They seem distracted or not very interested.",
          value: 1,
        },
        {
          label: "Sometimes",
          detail: "They pay attention sometimes, but not always.",
          value: 3,
        },
        {
          label: "Yes, a lot",
          detail: "They listen closely and show real interest.",
          value: 5,
        },
      ],
    },
    {
      text: "How do they act around you when you’re in a group with other people?",
      weight: 1.1,
      options: [
        {
          label: "They barely notice me",
          detail: "They treat you like just another person in the group.",
          value: 1,
        },
        {
          label: "Friendly",
          detail: "They’re nice but don’t give you special attention.",
          value: 3,
        },
        {
          label: "Extra warm",
          detail: "They focus on you more than others in the group.",
          value: 5,
        },
      ],
    },
    {
      text: "Do they make time to see you or talk to you one-on-one?",
      weight: 1.4,
      options: [
        {
          label: "Almost never",
          detail: "You rarely have one-on-one time with them.",
          value: 1,
        },
        {
          label: "Sometimes",
          detail: "You get some one-on-one moments.",
          value: 3,
        },
        {
          label: "Often",
          detail: "They clearly make time just for you.",
          value: 5,
        },
      ],
    },
    {
      text: "How often do they compliment you on your looks, personality, or skills?",
      weight: 1.1,
      options: [
        {
          label: "Almost never",
          detail: "Compliments are rare or very basic.",
          value: 1,
        },
        {
          label: "Sometimes",
          detail: "They compliment you here and there.",
          value: 3,
        },
        {
          label: "Often",
          detail: "They notice and say nice things about you a lot.",
          value: 5,
        },
      ],
    },
    {
      text: "How do they react when something good happens to you (like success or good news)?",
      weight: 1.3,
      options: [
        {
          label: "Low energy",
          detail: "They give a short response and don’t seem excited.",
          value: 1,
        },
        {
          label: "Supportive",
          detail: "They’re happy for you but not very expressive.",
          value: 3,
        },
        {
          label: "Really excited",
          detail: "They celebrate you and seem genuinely proud.",
          value: 5,
        },
      ],
    },
    {
      text: "Do they remember small details you tell them about your life?",
      weight: 1.2,
      options: [
        {
          label: "Not really",
          detail: "They forget most things you share.",
          value: 1,
        },
        {
          label: "Sometimes",
          detail: "They remember some things but not many.",
          value: 3,
        },
        {
          label: "Yes, often",
          detail: "They remember and bring up details later.",
          value: 5,
        },
      ],
    },
    {
      text: "How do they react when you joke or flirt a little with them?",
      weight: 1.3,
      options: [
        {
          label: "Awkward or cold",
          detail: "They ignore it or shut it down.",
          value: 1,
        },
        {
          label: "Neutral",
          detail: "They don’t react much but don’t seem upset.",
          value: 3,
        },
        {
          label: "Playful",
          detail: "They respond with jokes or flirt back.",
          value: 5,
        },
      ],
    },
    {
      text: "Do they try to sit near you, stand near you, or stay close when you’re together?",
      weight: 1.1,
      options: [
        {
          label: "Not really",
          detail: "They don’t seem to care where they are.",
          value: 1,
        },
        {
          label: "Sometimes",
          detail: "They end up near you here and there.",
          value: 3,
        },
        {
          label: "Often",
          detail: "They clearly choose to be close to you.",
          value: 5,
        },
      ],
    },
    {
      text: "Do they show any signs of being nervous, shy, or extra careful around you?",
      weight: 1.2,
      options: [
        {
          label: "No",
          detail: "They act the same as with everyone else.",
          value: 1,
        },
        {
          label: "A little",
          detail: "Sometimes they seem slightly different around you.",
          value: 3,
        },
        {
          label: "Yes, clearly",
          detail: "They act noticeably different or more careful with you.",
          value: 5,
        },
      ],
    },
  ],
  friend: [
    {
      text: "How often do they check in on you just to see how you’re doing, without needing anything?",
      weight: 1.3,
      options: [
        {
          label: "Almost never",
          detail: "They only message when they need something.",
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
      text: "Do they invite you to hang out or include you in plans with others?",
      weight: 1.3,
      options: [
        {
          label: "Rarely",
          detail: "You usually find out about things after they happen.",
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
      text: "How do they act when you’re going through something difficult or stressful?",
      weight: 1.4,
      options: [
        {
          label: "Avoidant",
          detail: "They disappear or change the subject.",
          value: 1,
        },
        {
          label: "Surface-level",
          detail: "They say a few kind words but don’t do much else.",
          value: 3,
        },
        {
          label: "Supportive",
          detail: "They listen, check in, and try to help.",
          value: 5,
        },
      ],
    },
    {
      text: "Do they respect your boundaries, your time, and your decisions?",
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
      text: "How do you usually feel after hanging out with them?",
      weight: 1.3,
      options: [
        {
          label: "Drained",
          detail: "You feel tired, stressed, or worse about yourself.",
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
    {
      text: "Do they stand up for you or defend you when someone is rude or unfair to you?",
      weight: 1.3,
      options: [
        {
          label: "No",
          detail: "They stay quiet or ignore it.",
          value: 1,
        },
        {
          label: "Sometimes",
          detail: "They defend you in some situations.",
          value: 3,
        },
        {
          label: "Yes",
          detail: "They clearly stand up for you when needed.",
          value: 5,
        },
      ],
    },
    {
      text: "Do they celebrate your wins and good news, or do they seem jealous or distant?",
      weight: 1.2,
      options: [
        {
          label: "Jealous or distant",
          detail: "They don’t seem happy when good things happen to you.",
          value: 1,
        },
        {
          label: "Mixed",
          detail: "Sometimes they’re happy, sometimes they’re off.",
          value: 3,
        },
        {
          label: "Genuinely happy",
          detail: "They celebrate you and seem proud of you.",
          value: 5,
        },
      ],
    },
    {
      text: "Do they make an effort to stay in touch, even when life gets busy?",
      weight: 1.2,
      options: [
        {
          label: "Not really",
          detail: "You’re always the one reaching out.",
          value: 1,
        },
        {
          label: "Sometimes",
          detail: "They reach out here and there.",
          value: 3,
        },
        {
          label: "Yes",
          detail: "They clearly try to keep the friendship alive.",
          value: 5,
        },
      ],
    },
    {
      text: "Do they treat you with respect in front of other people?",
      weight: 1.3,
      options: [
        {
          label: "No",
          detail: "They joke in ways that hurt or embarrass you.",
          value: 1,
        },
        {
          label: "Sometimes",
          detail: "Most of the time they’re fine, but not always.",
          value: 3,
        },
        {
          label: "Yes",
          detail: "They respect you and don’t put you down.",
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
          detail: "You share some things but hold back a lot.",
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
      text: "How often have they kept your secrets or private information safe?",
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
      text: "Do their actions usually match what they say they will do?",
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
      text: "How do they react when you set a boundary or say no to something?",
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
    {
      text: "Do you feel safe being honest with them, even when what you say isn’t perfect?",
      weight: 1.4,
      options: [
        {
          label: "No",
          detail: "You feel judged or unsafe when you’re honest.",
          value: 1,
        },
        {
          label: "Sometimes",
          detail: "You’re careful about what you share.",
          value: 3,
        },
        {
          label: "Yes",
          detail: "You feel safe to be real with them.",
          value: 5,
        },
      ],
    },
    {
      text: "Do they listen when you talk about your feelings or problems?",
      weight: 1.3,
      options: [
        {
          label: "Barely",
          detail: "They change the subject or don’t really listen.",
          value: 1,
        },
        {
          label: "Sometimes",
          detail: "They listen a bit but get distracted.",
          value: 3,
        },
        {
          label: "Yes",
          detail: "They listen and try to understand.",
          value: 5,
        },
      ],
    },
    {
      text: "Do they use things you told them against you later in arguments or drama?",
      weight: 1.5,
      invert: true,
      options: [
        {
          label: "Yes, often",
          detail: "They bring up your secrets to hurt you.",
          value: 5,
        },
        {
          label: "Sometimes",
          detail: "It has happened a few times.",
          value: 3,
        },
        {
          label: "No",
          detail: "They don’t weaponize what you share.",
          value: 1,
        },
      ],
    },
    {
      text: "Do they respect your privacy (phone, messages, personal space)?",
      weight: 1.3,
      options: [
        {
          label: "No",
          detail: "They snoop or push into your private stuff.",
          value: 1,
        },
        {
          label: "Sometimes",
          detail: "Mostly okay, but a few issues.",
          value: 3,
        },
        {
          label: "Yes",
          detail: "They clearly respect your privacy.",
          value: 5,
        },
      ],
    },
    {
      text: "Do you feel like you can rely on them when you really need help?",
      weight: 1.4,
      options: [
        {
          label: "Not really",
          detail: "You don’t trust them to show up.",
          value: 1,
        },
        {
          label: "Sometimes",
          detail: "They help in some situations.",
          value: 3,
        },
        {
          label: "Yes",
          detail: "They’re there when it truly matters.",
          value: 5,
        },
      ],
    },
    {
      text: "Do they admit when they’re wrong and try to fix things?",
      weight: 1.3,
      options: [
        {
          label: "No",
          detail: "They blame others or avoid responsibility.",
          value: 1,
        },
        {
          label: "Sometimes",
          detail: "They admit it occasionally.",
          value: 3,
        },
        {
          label: "Yes",
          detail: "They own up and try to make things better.",
          value: 5,
        },
      ],
    },
    {
      text: "Do you feel calmer or more stressed after talking to them about serious things?",
      weight: 1.2,
      options: [
        {
          label: "More stressed",
          detail: "You feel worse or more confused.",
          value: 1,
        },
        {
          label: "Neutral",
          detail: "You feel about the same.",
          value: 3,
        },
        {
          label: "Calmer",
          detail: "You feel more clear or supported.",
          value: 5,
        },
      ],
    },
    {
      text: "Do they keep promises about important things (like showing up, helping, or supporting you)?",
      weight: 1.4,
      options: [
        {
          label: "Rarely",
          detail: "They break important promises often.",
          value: 1,
        },
        {
          label: "Sometimes",
          detail: "They keep some, break some.",
          value: 3,
        },
        {
          label: "Usually",
          detail: "They keep important promises most of the time.",
          value: 5,
        },
      ],
    },
    {
      text: "Overall, how safe does your heart feel with this person?",
      weight: 1.5,
      options: [
        {
          label: "Not safe",
          detail: "You feel like you have to protect yourself a lot.",
          value: 1,
        },
        {
          label: "Somewhat safe",
          detail: "You trust them in some areas but not fully.",
          value: 3,
        },
        {
          label: "Very safe",
          detail: "You feel like they truly care and won’t harm you.",
          value: 5,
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
  const preNotes = document.getElementById("preNotes").value.trim();
  const postNotes = document.getElementById("postNotes").value.trim();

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
        " is strong. Their actions look like someone who really likes you. If it feels right, you might be safe to be more open or make a move.";
    } else if (score >= 55) {
      resultTitle.textContent = "There might be something there.";
      vibeText =
        "There are signs that " +
        theirName +
        " likes you, but also some mixed signals. Try spending more one-on-one time and see how they respond when you’re a bit more open or flirty.";
    } else {
      resultTitle.textContent = "Probably not romantic right now.";
      vibeText =
        theirName +
        " might care about you, but it doesn’t strongly look romantic from their behavior. That doesn’t mean you’re not worth it—it just means this connection might be better as friendship or needs more time.";
    }
  } else if (currentMode === "friend") {
    if (score >= 80) {
      resultTitle.textContent = theirName + " is a solid friend.";
      vibeText =
        "This looks like a strong friendship. " +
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
        "From your answers, it seems you might be giving more than you’re getting. You deserve friends who show up for you the way you show up for them. It’s okay to step back a bit.";
    }
  } else {
    if (score >= 80) {
      resultTitle.textContent = "You can probably trust " + theirName + ".";
      vibeText =
        "Their behavior looks like someone who respects you and your boundaries. Trust is never 100%, but this seems like a safe, solid connection.";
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

  let notesSummary = "";
  if (preNotes || postNotes) {
    notesSummary = "\n\nYour notes:\n";
    if (preNotes) {
      notesSummary += "- Before questions: " + preNotes + "\n";
    }
    if (postNotes) {
      notesSummary += "- After questions: " + postNotes + "\n";
    }
  }

  resultText.textContent = vibeText + (notesSummary ? "\n\n(Scroll to see your notes below when shared.)" : "");

  lastResult = {
    mode: currentMode,
    score: score,
    yourName: yourName,
    theirName: theirName,
    title: resultTitle.textContent,
    text: vibeText,
    preNotes,
    postNotes,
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

  var notesPart = "";
  if (lastResult.preNotes || lastResult.postNotes) {
    notesPart = "\n\nNotes:\n";
    if (lastResult.preNotes) {
      notesPart += "- Before questions: " + lastResult.preNotes + "\n";
    }
    if (lastResult.postNotes) {
      notesPart += "- After questions: " + lastResult.postNotes + "\n";
    }
  }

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
    lastResult.text +
    notesPart;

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
  document.getElementById("preNotes").value = "";
  document.getElementById("postNotes").value = "";
  modeButtons.forEach(function (b) {
    b.classList.remove("pill-selected");
  });
  modeButtons[0].classList.add("pill-selected");
  currentMode = "crush";
  lastResult = null;
  showStep(1);
});
