"use strict";
/* PrepBot — daily interview questions for Diploma & BTech students.
   Static public version: profile and progress are saved in this browser
   (localStorage). No account, no server, free for everyone. */

const BRANCHES = {
  BTech: ["CSE", "IT", "AI/ML", "Data Science", "ECE", "EEE", "Mechanical", "Civil",
    "Chemical", "Automobile", "Aerospace", "Biomedical", "Biotechnology", "Mining",
    "Metallurgy", "Petroleum"],
  Diploma: ["Civil", "Mechanical", "EEE", "ECE", "Computer Science", "IT", "Automobile",
    "Mining", "Metallurgy", "Chemical", "Textile Technology", "Architecture Assistantship",
    "Commercial & Computer Practice", "General"]
};
const SOFTWARE_BRANCHES = ["CSE", "IT", "AI/ML", "Data Science", "Computer Science"];
const QUESTIONS = window.PREPBOT_QUESTIONS || [];
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[c]));

const store = {
  get(key, fallback) {
    try { const v = localStorage.getItem("prepbot_" + key); return v ? JSON.parse(v) : fallback; }
    catch { return fallback; }
  },
  set(key, value) { try { localStorage.setItem("prepbot_" + key, JSON.stringify(value)); } catch {} },
  clear() {
    Object.keys(localStorage).filter((k) => k.startsWith("prepbot_"))
      .forEach((k) => localStorage.removeItem(k));
  }
};

let profile = store.get("profile", null);
let attempts = store.get("attempts", {});      // id -> {status:"knew"|"revise", date}
let bookmarks = store.get("bookmarks", []);    // [id]
let activity = store.get("activity", []);      // ["2026-12-12", ...]
let quizScores = store.get("quizScores", []);  // [{date, score, total}]

function todayKey(d = new Date()) {
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" +
    String(d.getDate()).padStart(2, "0");
}
function markActive() {
  const t = todayKey();
  if (!activity.includes(t)) { activity.push(t); store.set("activity", activity); }
  renderStreak();
}
function streak() {
  const set = new Set(activity);
  let n = 0; const d = new Date();
  if (!set.has(todayKey(d))) d.setDate(d.getDate() - 1);
  while (set.has(todayKey(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function renderStreak() { $("streakBadge").textContent = "🔥 " + streak(); }

/* ---------- question pool & daily set ---------- */
function pool() {
  if (!profile) return QUESTIONS;
  const seen = new Set();
  return QUESTIONS.filter((q) => {
    const eligible =
      (q.level === profile.level && q.branch === profile.branch) ||
      (q.level === "Software" && SOFTWARE_BRANCHES.includes(profile.branch)) ||
      (profile.level === "Diploma" && q.branch === "General");
    if (!eligible) return false;
    const key = q.q.toLowerCase().trim();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function seededShuffle(arr, seed) {
  const a = [...arr]; let s = seed || 1;
  const rand = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function dailySet() {
  const p = pool();
  const perDay = Number(profile?.perDay || 10);
  // A fresh deterministic set every day; difficulty eases in across the set.
  const shuffled = seededShuffle(p, hashSeed(todayKey() + "|" + profile.level + "|" + profile.branch));
  const order = { Easy: 0, Medium: 1, Hard: 2 };
  return shuffled.slice(0, perDay).sort((x, y) => order[x.difficulty] - order[y.difficulty]);
}
function randomSet(n) {
  return seededShuffle(pool(), hashSeed(String(Date.now()) + Math.random())).slice(0, n);
}

/* ---------- question card ---------- */
function questionCard(q, index) {
  const att = attempts[q.id];
  const marked = bookmarks.includes(q.id);
  const el = document.createElement("article");
  el.className = "qcard";
  el.innerHTML = `
    <div class="qhead">
      ${index != null ? `<span class="badge">Q${index + 1}</span>` : ""}
      <span class="badge">${esc(q.topic)}</span>
      <span class="badge ${q.difficulty.toLowerCase()}">${esc(q.difficulty)}</span>
      <span class="badge">${esc(q.level)} · ${esc(q.branch)}</span>
      ${att ? `<span class="badge done">${att.status === "knew" ? "✅ Knew it" : "📌 Revision"}</span>` : ""}
    </div>
    <p class="qtext">${esc(q.q)}</p>
    <div class="answer hidden">${esc(q.a)}</div>
    <div class="qactions">
      <button class="btn show-answer">Show answer</button>
      <button class="btn knew ${att?.status === "knew" ? "selected" : ""}">✅ I knew it</button>
      <button class="btn revise ${att?.status === "revise" ? "selected" : ""}">📌 Need revision</button>
      <span class="spacer"></span>
      <button class="btn bookmark ${marked ? "selected" : ""}" title="Bookmark">${marked ? "🔖 Saved" : "🔖"}</button>
    </div>`;
  const answer = el.querySelector(".answer");
  const showBtn = el.querySelector(".show-answer");
  showBtn.onclick = () => {
    const open = answer.classList.toggle("hidden") === false;
    showBtn.textContent = open ? "Hide answer" : "Show answer";
  };
  const mark = (status) => {
    attempts[q.id] = { status, date: todayKey() };
    store.set("attempts", attempts); markActive();
    el.querySelector(".knew").classList.toggle("selected", status === "knew");
    el.querySelector(".revise").classList.toggle("selected", status === "revise");
  };
  el.querySelector(".knew").onclick = () => mark("knew");
  el.querySelector(".revise").onclick = () => mark("revise");
  const bm = el.querySelector(".bookmark");
  bm.onclick = () => {
    if (bookmarks.includes(q.id)) bookmarks = bookmarks.filter((id) => id !== q.id);
    else bookmarks.push(q.id);
    store.set("bookmarks", bookmarks);
    const on = bookmarks.includes(q.id);
    bm.classList.toggle("selected", on);
    bm.textContent = on ? "🔖 Saved" : "🔖";
  };
  return el;
}
function renderList(container, questions, emptyMsg) {
  container.innerHTML = "";
  if (!questions.length) {
    container.innerHTML = `<div class="card center"><p class="muted">${esc(emptyMsg)}</p></div>`;
    return;
  }
  questions.forEach((q, i) => container.appendChild(questionCard(q, i)));
}

/* ---------- views ---------- */
function renderToday() {
  const set = dailySet();
  const done = set.filter((q) => attempts[q.id]?.date === todayKey()).length;
  const dateStr = new Date().toLocaleDateString("en-IN",
    { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const view = $("view-today");
  view.innerHTML = `
    <div class="card">
      <h3>📅 Today's questions</h3>
      <p class="muted">${esc(dateStr)} · ${set.length} questions for ${esc(profile.level)} ${esc(profile.branch)} ·
      ${done}/${set.length} practised today. Try each question yourself first, then tap “Show answer”.</p>
    </div>
    <div id="todayList"></div>`;
  renderList($("todayList"), set, "No questions found for your branch yet.");
}
function renderBrowse() {
  const topics = [...new Set(pool().map((q) => q.topic))].sort();
  const sel = $("browseTopic");
  const current = sel.value;
  sel.innerHTML = `<option value="">All topics</option>` +
    topics.map((t) => `<option ${t === current ? "selected" : ""}>${esc(t)}</option>`).join("");
  const term = $("browseSearch").value.trim().toLowerCase();
  const topic = sel.value;
  const list = pool().filter((q) =>
    (!topic || q.topic === topic) &&
    (!term || (q.q + " " + q.topic).toLowerCase().includes(term)));
  $("browseCount").textContent = list.length + " question(s) for your branch";
  renderList($("browseList"), list.slice(0, 60),
    "No questions match. Try a different keyword or topic.");
}
function renderRevision() {
  const revise = QUESTIONS.filter((q) => attempts[q.id]?.status === "revise");
  const saved = QUESTIONS.filter((q) => bookmarks.includes(q.id));
  const view = $("view-revision");
  view.innerHTML = `
    <div class="card"><h3>📌 Need revision (${revise.length})</h3>
    <p class="muted">Questions you marked for revision. Practise them again and tap “I knew it” when you are confident.</p></div>
    <div id="reviseList"></div>
    <div class="card"><h3>🔖 Bookmarked (${saved.length})</h3></div>
    <div id="savedList"></div>`;
  renderList($("reviseList"), revise, "Nothing here yet — mark a question “Need revision” and it will appear here.");
  renderList($("savedList"), saved, "No bookmarks yet — tap 🔖 on any question to save it here.");
}
let mockTimer = null;
function renderMock() {
  clearInterval(mockTimer);
  const view = $("view-mock");
  view.innerHTML = `
    <div class="card center">
      <h3>🎤 Mock interview</h3>
      <p class="muted">5 questions from your branch, 2 minutes each — just like a real interview.
      Speak your answer out loud, then check the model answer.</p>
      <button class="btn primary big" id="startMock">Start mock interview</button>
    </div>`;
  $("startMock").onclick = () => runMock(randomSet(5), 0);
}
function runMock(questions, i) {
  clearInterval(mockTimer);
  const view = $("view-mock");
  if (i >= questions.length) {
    markActive();
    view.innerHTML = `
      <div class="card center">
        <h3>🎉 Mock interview complete!</h3>
        <p class="muted">Great practice. Do one mock every day and interviews will feel easy.</p>
        <button class="btn primary" id="againMock">One more mock</button>
      </div>`;
    $("againMock").onclick = renderMock;
    return;
  }
  let seconds = 120;
  view.innerHTML = `
    <div class="card center">
      <p class="muted">Question ${i + 1} of ${questions.length}</p>
      <div class="timer" id="mockTimer">2:00</div>
    </div>
    <div id="mockQ"></div>
    <div class="card center">
      <button class="btn primary big" id="nextMock">${i === questions.length - 1 ? "Finish mock" : "Next question →"}</button>
    </div>`;
  $("mockQ").appendChild(questionCard(questions[i], i));
  const tick = () => {
    const el = $("mockTimer");
    if (!el) { clearInterval(mockTimer); return; }
    el.textContent = Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
    el.classList.toggle("low", seconds <= 20);
    if (seconds-- <= 0) clearInterval(mockTimer);
  };
  tick(); mockTimer = setInterval(tick, 1000);
  $("nextMock").onclick = () => runMock(questions, i + 1);
}
function renderQuiz() {
  const view = $("view-quiz");
  const best = quizScores.length
    ? Math.max(...quizScores.map((s) => Math.round((s.score / s.total) * 100))) : null;
  view.innerHTML = `
    <div class="card center">
      <h3>🧠 Weekly quiz</h3>
      <p class="muted">10 mixed questions from your branch. Reveal each answer and honestly mark
      whether you knew it.${best != null ? ` Your best score so far: <strong>${best}%</strong>.` : ""}</p>
      <button class="btn primary big" id="startQuiz">Start quiz</button>
    </div>`;
  $("startQuiz").onclick = () => runQuiz(randomSet(10), 0, 0);
}
function runQuiz(questions, i, score) {
  const view = $("view-quiz");
  if (i >= questions.length) {
    quizScores.push({ date: todayKey(), score, total: questions.length });
    store.set("quizScores", quizScores); markActive();
    view.innerHTML = `
      <div class="card center">
        <h3>🏆 Quiz finished — ${score}/${questions.length}</h3>
        <p class="muted">${score >= 8 ? "Excellent! You are interview-ready." :
          score >= 5 ? "Good going — revise the ones you missed and try again." :
          "Keep practising daily; your score will climb fast."}</p>
        <button class="btn primary" id="againQuiz">Try another quiz</button>
      </div>`;
    $("againQuiz").onclick = renderQuiz;
    return;
  }
  view.innerHTML = `
    <div class="card center"><p class="muted">Question ${i + 1} of ${questions.length} · Score so far: ${score}</p></div>
    <div id="quizQ"></div>
    <div class="card center">
      <p class="muted small">Reveal the answer on the card, then mark yourself honestly:</p>
      <button class="btn knew" id="quizRight">✅ I knew it</button>
      <button class="btn revise" id="quizWrong">❌ I didn't know</button>
    </div>`;
  $("quizQ").appendChild(questionCard(questions[i], i));
  $("quizRight").onclick = () => runQuiz(questions, i + 1, score + 1);
  $("quizWrong").onclick = () => runQuiz(questions, i + 1, score);
}
function renderProgress() {
  const att = Object.entries(attempts);
  const knew = att.filter(([, a]) => a.status === "knew").length;
  const accuracy = att.length ? Math.round((knew / att.length) * 100) : 0;
  const byTopic = {};
  for (const q of pool()) {
    byTopic[q.topic] = byTopic[q.topic] || { total: 0, knew: 0 };
    byTopic[q.topic].total++;
    if (attempts[q.id]?.status === "knew") byTopic[q.topic].knew++;
  }
  const bars = Object.entries(byTopic).sort((a, b) => b[1].total - a[1].total).map(([topic, s]) => {
    const pct = s.total ? Math.round((s.knew / s.total) * 100) : 0;
    return `<div class="bar-row">
      <div class="bar-label"><span>${esc(topic)}</span><span class="muted">${s.knew}/${s.total} mastered</span></div>
      <div class="bar"><div style="width:${pct}%"></div></div></div>`;
  }).join("");
  $("view-progress").innerHTML = `
    <div class="stats">
      <div class="stat"><div class="num">🔥 ${streak()}</div><div class="lbl">Day streak</div></div>
      <div class="stat"><div class="num">${att.length}</div><div class="lbl">Questions practised</div></div>
      <div class="stat"><div class="num">${accuracy}%</div><div class="lbl">Knew-it rate</div></div>
      <div class="stat"><div class="num">${bookmarks.length}</div><div class="lbl">Bookmarks</div></div>
      <div class="stat"><div class="num">${quizScores.length}</div><div class="lbl">Quizzes taken</div></div>
    </div>
    <div class="card"><h3>Topic mastery — ${esc(profile.level)} ${esc(profile.branch)}</h3>${bars}</div>`;
}

/* ---------- profile forms ---------- */
function fillBranches(levelSel, branchSel, selected) {
  branchSel.innerHTML = BRANCHES[levelSel.value]
    .map((b) => `<option ${b === selected ? "selected" : ""}>${esc(b)}</option>`).join("");
}
function readProfile(prefix) {
  return {
    name: $(prefix + "Name").value.trim(),
    level: $(prefix + "Level").value,
    branch: $(prefix + "Branch").value,
    role: $(prefix + "Role").value.trim(),
    experience: $(prefix + "Experience").value,
    perDay: Number($(prefix + "PerDay").value),
    freeTime: $(prefix + "FreeTime").value
  };
}
function showApp() {
  $("onboarding").classList.add("hidden");
  $("app").classList.remove("hidden");
  const first = (profile.name || "Student").split(" ")[0];
  $("helloTitle").textContent = "Hello, " + first + "! 👋";
  $("helloSub").textContent =
    `${profile.level} · ${profile.branch}` +
    (profile.role ? ` · Target: ${profile.role}` : "") +
    ` · ${profile.perDay} questions/day` +
    (profile.freeTime ? ` · Free time ${profile.freeTime}` : "");
  // settings form
  $("sName").value = profile.name || "";
  $("sLevel").value = profile.level;
  fillBranches($("sLevel"), $("sBranch"), profile.branch);
  $("sRole").value = profile.role || "";
  $("sExperience").value = profile.experience || "Fresher";
  $("sPerDay").value = String(profile.perDay || 10);
  $("sFreeTime").value = profile.freeTime || "";
  renderStreak();
  switchView("today");
}
const renderers = {
  today: renderToday, browse: renderBrowse, revision: renderRevision,
  mock: renderMock, quiz: renderQuiz, progress: renderProgress, settings: () => {}
};
function switchView(name) {
  clearInterval(mockTimer);
  document.querySelectorAll("#tabs button").forEach((b) =>
    b.classList.toggle("active", b.dataset.view === name));
  document.querySelectorAll(".view").forEach((v) =>
    v.classList.toggle("hidden", v.id !== "view-" + name));
  renderers[name]();
}

/* ---------- share ---------- */
function shareText() {
  const set = dailySet();
  const lines = set.map((q, i) => `${i + 1}. ${q.q}\nAnswer: ${q.a}`);
  return `🤖 PrepBot — my daily interview questions (${profile.level} ${profile.branch})\n\n` +
    lines.join("\n\n") + `\n\nPractice free every day: ${location.href}`;
}

/* ---------- init ---------- */
function init() {
  const theme = store.get("theme", "dark");
  document.documentElement.dataset.theme = theme;
  $("themeToggle").textContent = theme === "dark" ? "🌙" : "☀️";
  $("themeToggle").onclick = () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    store.set("theme", next);
    $("themeToggle").textContent = next === "dark" ? "🌙" : "☀️";
  };

  fillBranches($("fLevel"), $("fBranch"));
  $("fLevel").onchange = () => fillBranches($("fLevel"), $("fBranch"));
  $("sLevel").onchange = () => fillBranches($("sLevel"), $("sBranch"));

  $("profileForm").onsubmit = (e) => {
    e.preventDefault();
    profile = readProfile("f");
    store.set("profile", profile);
    markActive();
    showApp();
  };
  $("settingsForm").onsubmit = (e) => {
    e.preventDefault();
    profile = readProfile("s");
    store.set("profile", profile);
    showApp();
    alert("Profile saved ✅ Your daily questions now follow the new selection.");
  };
  $("resetAll").onclick = () => {
    if (!confirm("Reset your profile, progress and bookmarks on this browser?")) return;
    store.clear();
    location.reload();
  };
  document.querySelectorAll("#tabs button").forEach((b) =>
    b.onclick = () => switchView(b.dataset.view));
  $("browseSearch").oninput = renderBrowse;
  $("browseTopic").onchange = renderBrowse;
  $("shareWhatsApp").onclick = () =>
    window.open("https://wa.me/?text=" + encodeURIComponent(shareText()), "_blank");
  $("shareEmail").onclick = () => {
    location.href = "mailto:?subject=" + encodeURIComponent("My PrepBot daily interview questions") +
      "&body=" + encodeURIComponent(shareText());
  };

  renderStreak();
  if (profile) showApp();
  else $("onboarding").classList.remove("hidden");
}
document.addEventListener("DOMContentLoaded", init);
