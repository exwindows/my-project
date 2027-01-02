const byId = id => document.getElementById(id);

function initLibrary() {
  PRESET_WORD_LISTS.b = { name: "B · 学术进阶", words: `abstract analogy anomaly assess assumption authority biological category chemical climate cognition communication comparison composition conclusion consistent correlation criteria critical diversity ecological economic efficiency evolution experiment extinction fossil geological historical implication innovation interaction investigation knowledge landscape migration molecule observation organism origin population prediction probability publication reaction research scientific sediment species sustainability temperature variation`.split(" ") };
  PRESET_WORD_LISTS.c = { name: "C · 高阶阅读", words: `aberration acclimate adaptation agricultural ambiguity anthropological archaeological assimilation atmospheric biodiversity catalyst chronology coexistence combustion complexity consensus contradiction convergence cumulative degradation demographic deterioration differentiation diffusion discrepancy equilibrium erosion evolutionary excavation exponential fragmentation glacier hierarchy indigenous infrastructure interdisciplinary linguistic metabolism microorganism paleontology paradox photosynthesis precipitation proliferation sedimentary spectroscopy synthesis terrestrial thermodynamics vegetation`.split(" ") };
  state.others ??= [];
  state.history ??= [];
  state.name ||= "原有词库";
  state.results ??= [];
  const core = PRESET_WORD_LISTS["toefl-core-a"];
  if (!state.preset && state.words.length === core.words.length && state.words.every((w,i) => w.word === core.words[i])) {
    state.preset = "toefl-core-a";
    state.name = core.name;
  }
  if (state.words.length && !state.currentHint.includes("_")) {
    state.currentHint = createHintForWord(getCurrentWord().word, state.hintSetting);
  }
  byId("decks").onchange = event => switchDeck(allDecks()[event.target.selectedIndex]);
  byId("importMode").onchange = event => byId("deckName").hidden = event.target.value === "append";
  byId("again").onclick = () => resetButton.click();
  byId("editGloss").onclick = () => {
    const entry = getCurrentWord();
    const meaning = prompt("修改中文释义", entry.meaning)?.trim();
    if (!meaning) return;
    entry.meaning = meaning;
    entry.needsMeaningLookup = false;
    const mistake = state.stats.mistakes.find(m => normalizeAnswer(m.word) === normalizeAnswer(entry.word));
    if (mistake) mistake.meaning = meaning;
    saveState();
    render();
  };
  setupExports();
  setupDisplay();
}

function allDecks() {
  return state.words.length ? [state, ...state.others] : state.others;
}

function uniqueName(name, decks = allDecks()) {
  let candidate = name;
  for (let i = 2; decks.some(d => d.name === candidate); i++) candidate = name + " (" + i + ")";
  return candidate;
}

// Keep the active deck at the top level for compatibility with existing saves.
function snapshot(deck) {
  const { name, preset, words, currentIndex, currentHint, revealedWordId, results, done } = deck;
  const { attempted, correct, streak } = deck.stats;
  return { name, preset, words, currentIndex, currentHint, revealedWordId, results, done, stats: { attempted, correct, streak } };
}

function activateDeck(deck, remove = false) {
  const others = state.others.filter(d => d !== deck);
  if (state.words.length && !remove) others.push(snapshot(state));
  state = {
    ...deck, others, history: state.history, hintSetting: state.hintSetting,
    name: deck.name || "", results: deck.results || [],
    stats: { ...deck.stats, mistakes: state.stats.mistakes },
  };
  if (state.words.length) state.currentHint = createHintForWord(getCurrentWord().word, state.hintSetting);
}

function switchDeck(deck, remove) {
  activateDeck(deck, remove);
  answerInput.value = "";
  showFeedback("", "neutral");
  showUploadMessage("", "neutral");
  restoreMeanings();
  saveState();
  render();
  fillMeanings();
  byId("practiceTitle").scrollIntoView({ block: "start" });
}

function renderDeck() {
  const decks = allDecks();
  const select = byId("decks");
  select.replaceChildren(...decks.map((d,i) => new Option(d.name, i)));
  if (!decks.length) select.add(new Option("选择或导入词库", ""));
  select.disabled = !decks.length;
  byId("importMode").options[1].disabled = !decks.length;
  if (!decks.length) {
    byId("importMode").value = "new";
    byId("deckName").hidden = false;
  }
  byId("focusMode").disabled = !decks.length;
  const total = state.words.length;
  const answered = state.results.filter(Boolean).length;
  const right = state.results.filter(r => r === "correct").length;
  byId("progress").max = total || 1;
  byId("progress").value = state.done ? total : Math.max(state.currentIndex, answered);
  byId("summary").hidden = !state.done;
  byId("result").textContent = `共 ${total} 词 · 首答正确 ${right} · 答错 ${answered-right} · 跳过 ${total-answered} · 首答正确率 ${Math.round(right * 100 / (total || 1))}%`;
  nextButton.textContent = state.currentIndex === total - 1 ? "结束本轮" : "下一题";
}

function recordAttempt(word, answer, correct, mode = "拼写") {
  if (mode === "拼写") state.results[state.currentIndex] ||= correct ? "correct" : "wrong";
  state.history.push({ id: crypto.randomUUID(), time: new Date().toISOString(), mode,
    deck: mode === "拼写" ? state.name : mode, word, answer, correct });
}

function download(name, text, type) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text], { type }));
  link.download = "FORtoefl-" + name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}

function setupExports() {
  const csv = (name, rows) => download(name+".csv", "\uFEFF"+Papa.unparse(rows, { escapeFormulae: true }), "text/csv;charset=utf-8");
  byId("exportErrors").onclick = () => csv("错题本", [
    ["单词","中文释义","上次回答","错误次数","复习连对"],
    ...state.stats.mistakes.map(m => [m.word,m.meaning,m.lastAnswer,m.count,m.reviewStreak || 0]),
  ]);
  byId("exportHistory").onclick = () => csv("学习记录", [
    ["时间 (UTC)","模式","词库","单词","回答","结果","本轮答题","本轮正确"],
    ...allDecks().map(d => ["","当前统计",d.name,"","","",d.stats.attempted,d.stats.correct]),
    ...state.history.map(h => [h.time,h.mode,h.deck,h.word,h.answer,h.correct ? "正确" : "错误","",""]),
  ]);
  byId("backup").onclick = () => download("同步.json", JSON.stringify({
    format: "FORtoefl-1", decks: allDecks().map(snapshot), mistakes: state.stats.mistakes, history: state.history,
  }), "application/json");
  byId("restore").onclick = () => byId("syncFile").click();
  byId("syncFile").onchange = async event => {
    const file = event.target.files[0];
    if (!file) return;
    event.target.value = "";
    try {
      const data = JSON.parse(await file.text());
      mergeBackup(data);
    } catch {
      alert("无法读取同步文件，请使用 FORtoefl 导出的 JSON。");
    }
  };
}

function mergeBackup(data) {
  const validWord = w => typeof w.word === "string" && typeof w.meaning === "string" && w.word.length;
  if (data.format !== "FORtoefl-1" || !data.mistakes.every(m => validWord(m) && Number.isInteger(m.count)) ||
      !data.history.every(h => typeof h.id === "string" && typeof h.word === "string") ||
      !data.decks.every(d => typeof d.name === "string" && Array.isArray(d.results) && d.words.every(validWord) &&
        Number.isInteger(d.currentIndex) && d.words[d.currentIndex] && Number.isInteger(d.stats.attempted))) throw Error();
  const decks = allDecks().map(snapshot);
  const added = [];
  for (const raw of data.decks) {
    const deck = snapshot(raw);
    const contents = JSON.stringify({ ...deck, name: "" });
    if (decks.some(d => JSON.stringify({ ...d, name: "" }) === contents)) continue;
    deck.name = uniqueName(deck.name, decks);
    decks.push(deck);
    added.push(deck);
  }
  const ids = new Set(state.history.map(h => h.id));
  const history = data.history.filter(h => !ids.has(h.id));
  const errors = new Map(state.stats.mistakes.map(m => [normalizeAnswer(m.word), m]));
  for (const item of data.mistakes) {
    const key = normalizeAnswer(item.word);
    if (!errors.has(key) || item.count > errors.get(key).count) errors.set(key, item);
  }
  if (!confirm(`合并 ${added.length} 个词库和 ${history.length} 条新记录？同名但进度不同的词库会另存，错题保留较高错误次数。`)) return;
  state.history = state.history.concat(history);
  state.stats.mistakes = [...errors.values()];
  state.others.push(...added);
  if (added.length) switchDeck(added[0]);
  else { saveState(); render(); }
  alert(byId("storageWarning").hidden ? "合并完成" : "存储空间不足，请立即导出同步文件。");
}

function setupDisplay() {
  function theme(dark) {
    document.body.classList.toggle("dark", dark);
    byId("theme").textContent = dark ? "浅色模式" : "深色模式";
  }
  theme(localStorage.getItem("fortoefl.theme") === "dark");
  byId("theme").onclick = () => {
    const dark = !document.body.classList.contains("dark");
    theme(dark);
    localStorage.setItem("fortoefl.theme", dark ? "dark" : "light");
  };
  const focus = byId("focusMode");
  function setFocus(active) {
    document.body.classList.toggle("focused", active);
    focus.textContent = active ? "退出专注" : "全屏专注";
    window.scrollTo(0, 0);
  }
  focus.onclick = async () => {
    const active = !document.body.classList.contains("focused");
    setFocus(active);
    try {
      if (active) await document.documentElement.requestFullscreen?.();
      else if (document.fullscreenElement) await document.exitFullscreen();
    } catch { /* Keep the distraction-free layout when fullscreen is unavailable. */ }
  };
  document.addEventListener("fullscreenchange", () => {
    if (!document.fullscreenElement) setFocus(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !document.fullscreenElement && !byId("training").open) setFocus(false);
  });
  let installPrompt;
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    installPrompt = event;
  });
  byId("install").onclick = async () => {
    if (!installPrompt) return alert("iPhone：在 Safari 中点分享，再选“添加到主屏幕”。Android：打开浏览器菜单，选择“安装应用”或“添加到主屏幕”。");
    await installPrompt.prompt();
    installPrompt = null;
  };
  if (location.protocol === "https:" && "serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js");
}
