const STORAGE_KEY = "fortoefl.state.v1";
const DEFAULT_HINT_SETTING = { mode: "fixed", count: 3 };
const MAX_HINT_LETTERS = 4;
const MEANING_LOOKUP_BATCH_SIZE = 6;
const NO_MEANING = "暂无释义";
const LOOKING_UP = "正在查询释义...";
const PRESET_WORD_LISTS = {
  "toefl-core-a": {
    name: "托福阅读填空核心词汇A",
    words: [
      "abandon", "abolish", "abrupt", "abundant", "accelerate", "access", "accompany", "accumulate",
      "accurate", "adapt", "adjacent", "adjust", "advocate", "affect", "aggregate", "agriculture",
      "allocate", "alter", "alternative", "ambiguous", "amend", "analogous", "annual", "anticipate",
      "apparent", "append", "approach", "approximate", "arbitrary", "architecture", "area", "artificial",
      "assemble", "assume", "attribute", "available", "benefit", "bias", "bond", "brief", "bulk",
      "capable", "capacity", "cease", "challenge", "channel", "characteristic", "circumstance",
      "civilization", "clarify", "coherent", "coincide", "collapse", "colony", "combine", "commence",
      "commentary", "commodity", "compact", "compensate", "compile", "complex", "component", "compose",
      "comprehensive", "conceive", "concentrate", "concept", "conclude", "concurrent", "conduct", "confer",
      "confine", "confirm", "conflict", "conform", "consequence", "conserve", "considerable", "consist",
      "constant", "constitute", "constrain", "construct", "consume", "contact", "contain", "contemporary",
      "context", "contract", "contradict", "contribute", "controversy", "conventional", "convert", "core",
      "correspond", "create", "crucial", "culture", "currency", "cycle", "data", "debate", "decline",
      "deduce", "define", "demonstrate", "dense", "derive", "design", "detect", "determine", "devote",
      "diminish", "dimension", "discrete", "displace", "display", "distinct", "distribute", "diverse",
      "domestic", "dominate", "dynamic", "economy", "edit", "eliminate", "emerge", "emphasis", "empirical",
      "enable", "encounter", "enhance", "enormous", "ensure", "entity", "environment", "equivalent",
      "erode", "establish", "estimate", "ethics", "evaluate", "evidence", "evolve", "exceed", "exclude",
      "exhibit", "expand", "expert", "explicit", "exploit", "expose", "external", "extract", "facilitate",
      "factor", "feature", "federal", "fluctuate", "focus", "format", "formula", "foundation", "framework",
      "function", "fundamental", "generate", "global", "goal", "gradual", "grant", "habitat", "hypothesis",
      "identify", "illustrate", "impact", "implement", "imply", "incentive", "incident", "include",
      "incorporate", "indicate", "individual", "induce", "inevitable", "infer", "inhibit", "initial",
      "innovative", "input", "insert", "inspect", "instance", "integrate", "intense", "interact", "internal",
      "interpret", "intervene", "intrinsic", "isolate", "issue", "justify", "laboratory", "layer", "legacy",
      "legal", "legislate", "likewise", "locate", "maintain", "major", "manual", "margin", "maximize",
      "mechanism", "mediate", "medium", "method", "migrate", "minimal", "modify", "monitor", "mutual",
      "network", "neutral", "notion", "objective", "obtain", "occur", "offset", "option", "orient",
      "outcome", "overall", "overlap", "parallel", "parameter", "participate", "perceive", "periodic",
      "persist", "perspective", "phenomenon", "physical", "plausible", "policy", "portion", "potential",
      "precede", "precise", "predict", "predominant", "preliminary", "preserve", "presume", "previous",
      "primary", "principal", "principle", "prior", "priority", "proceed", "process", "produce",
      "professional", "prohibit", "prominent", "proportion", "prosper", "protocol", "provide", "publish",
      "purchase", "pursue", "qualitative", "quantitative", "radical", "range", "rational", "react",
      "recover", "refine", "reflect", "region", "regulate", "reinforce", "reject", "release", "relevant",
      "reliable", "remove", "replace", "represent", "require", "reserve", "resolve", "resource", "restrict",
      "retain", "reveal", "reverse", "rigid", "role", "route", "scheme", "scope", "section", "secure",
      "select", "sequence", "significant", "similar", "simulate", "site", "solely", "source", "specific",
      "sphere", "stable", "statistic", "status", "strategy", "structure", "subsequent", "subsidy",
      "substitute", "sufficient", "sum", "supplement", "survey", "suspend", "sustain", "symbolic",
      "target", "technical", "technology", "temporary", "theory", "thereby", "threshold", "topic", "trace",
      "tradition", "transfer", "transform", "transition", "transmit", "transport", "trend", "trigger",
      "ultimate", "undergo", "underlie", "uniform", "unique", "utilize", "valid", "variable", "verify",
      "version", "via", "visible", "volume", "widespread", "withdraw", "yield",
    ],
  },
};

const fileInput = document.querySelector("#wordFile");
const manualWordText = document.querySelector("#manualWordText");
const importTextButton = document.querySelector("#importTextButton");
const presetButtons = document.querySelectorAll("[data-preset-id]");
const uploadMessage = document.querySelector("#uploadMessage");
const retryMeanings = document.querySelector("#retryMeanings");
const libraryCount = document.querySelector("#libraryCount");
const resetButton = document.querySelector("#resetButton");
const clearButton = document.querySelector("#clearButton");
const hintButtons = document.querySelectorAll("[data-hint-option]");
const attemptedCount = document.querySelector("#attemptedCount");
const correctCount = document.querySelector("#correctCount");
const accuracyRate = document.querySelector("#accuracyRate");
const streakCount = document.querySelector("#streakCount");
const currentNumber = document.querySelector("#currentNumber");
const totalNumber = document.querySelector("#totalNumber");
const emptyState = document.querySelector("#emptyState");
const quizState = document.querySelector("#quizState");
const meaningText = document.querySelector("#meaningText");
const hintText = document.querySelector("#hintText");
const answerForm = document.querySelector("#answerForm");
const answerInput = document.querySelector("#answerInput");
const feedbackMessage = document.querySelector("#feedbackMessage");
const previousButton = document.querySelector("#previousButton");
const revealButton = document.querySelector("#revealButton");
const nextButton = document.querySelector("#nextButton");
const mistakeCount = document.querySelector("#mistakeCount");
const mistakeList = document.querySelector("#mistakeList");

let state = loadState();
initLibrary();

if (state.words.length > 0 && state.currentIndex >= state.words.length) {
  state.currentIndex = 0;
}

restoreMeanings();
render();
fillMeanings();

fileInput.addEventListener("change", async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;

  let text;
  try {
    text = decodeWordFile(await file.arrayBuffer());
  } catch {
    showUploadMessage("无法读取词表，请将文件另存为 UTF-8 编码的 CSV 或 TXT。", "error");
    return;
  } finally {
    fileInput.value = "";
  }
  importWordsFromText(text, { filename: file.name });
});

importTextButton.addEventListener("click", () => {
  importWordsFromText(manualWordText.value);
});

retryMeanings.addEventListener("click", () => {
  for (const entry of state.words) {
    if (entry.meaning === NO_MEANING) entry.needsMeaningLookup = true;
  }
  fillMeanings();
});

presetButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const preset = PRESET_WORD_LISTS[button.dataset.presetId];
    if (!preset) return;
    const existing = allDecks().find(d => d.preset === button.dataset.presetId);
    if (existing) return switchDeck(existing);

    importWordsFromText(preset.words.join("\n"), {
      sourceName: preset.name,
      preset: button.dataset.presetId,
      emptyFocusTarget: button,
    });
  });
});

answerForm.addEventListener("submit", (event) => {
  event.preventDefault();
  submitAnswer();
});

previousButton.addEventListener("click", () => {
  moveToPreviousWord();
  render();
  answerInput.focus();
});

revealButton.addEventListener("click", () => {
  revealCurrentAnswer();
});

nextButton.addEventListener("click", () => {
  moveToNextWord();
  render();
  answerInput.focus();
});

resetButton.addEventListener("click", () => {
  if (state.words.length === 0) return;

  state.stats = { ...createEmptyStats(), mistakes: state.stats.mistakes };
  state.done = false;
  state.results = [];
  answerInput.value = "";
  state.currentIndex = 0;
  state.currentHint = createHintForWord(state.words[0].word, state.hintSetting);
  state.revealedWordId = null;
  saveState();
  render();
  showFeedback("练习已重新开始。", "neutral");
  answerInput.focus();
});

clearButton.addEventListener("click", () => {
  if (!confirm("删除当前词库？错题和历史记录将保留。")) return;
  switchDeck(state.others[0] || createFreshState([]), true);
  showUploadMessage("当前词库已删除。", "success");
});

hintButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const option = button.dataset.hintOption;
    state.hintSetting = option === "random"
      ? { mode: "random", count: null }
      : { mode: "fixed", count: Number(option) };

    const currentWord = getCurrentWord();
    if (currentWord) {
      state.currentHint = createHintForWord(currentWord.word, state.hintSetting);
      showFeedback(`提示字母数已切换为 ${formatHintSetting(state.hintSetting)}。`, "neutral");
      answerInput.focus();
    } else {
      showUploadMessage(`提示字母数已切换为 ${formatHintSetting(state.hintSetting)}。`, "success");
    }

    saveState();
    render();
  });
});

function submitAnswer() {
  const currentWord = getCurrentWord();
  if (!currentWord) return;

  const answer = normalizeAnswer(answerInput.value);
  const expected = normalizeAnswer(currentWord.word);

  if (!answer) {
    showFeedback("请输入完整拼写。", "error");
    answerInput.focus();
    return;
  }

  state.stats.attempted += 1;
  recordAttempt(currentWord.word, answer, answer === expected);

  if (answer === expected) {
    state.stats.correct += 1;
    state.stats.streak += 1;
    state.revealedWordId = null;
    showFeedback("正确。准备下一题。", "success");
    moveToNextWord({ keepFeedback: true });
  } else {
    state.stats.streak = 0;
    addMistake(currentWord, answerInput.value);
    state.revealedWordId = currentWord.id;
    showFeedback(`错误。正确拼写是 ${currentWord.word}。`, "error");
  }

  answerInput.value = "";
  saveState();
  render();
  answerInput.focus();
}

function importWordsFromText(text, options = {}) {
  const words = parseWordList(text);

  if (words.length === 0) {
    showUploadMessage("没有找到可用的英文单词。", "error");
    (options.emptyFocusTarget ?? manualWordText).focus();
    return;
  }

  if (!options.preset && byId("importMode").value === "append" && state.words.length) {
    const known = new Set(state.words.map(entry => normalizeAnswer(entry.word)));
    const added = words.filter(entry => !known.has(normalizeAnswer(entry.word)));
    if (!added.length) return showUploadMessage("这些单词已在当前词库中。", "neutral");
    const start = state.words.length;
    state.words = state.words.concat(added);
    if (state.done) {
      state.currentIndex = start;
      state.done = false;
      state.currentHint = createHintForWord(state.words[start].word, state.hintSetting);
      state.revealedWordId = null;
    }
    showUploadMessage(`已追加 ${added.length} 个新词。`, "success");
  } else {
    const deck = createFreshState(words, state.hintSetting);
    deck.name = uniqueName(options.sourceName || byId("deckName").value.trim() || options.filename || "自定义词库");
    deck.preset = options.preset;
    activateDeck(deck);
    byId("deckName").value = "";
    showUploadMessage(`已导入 ${words.length} 个单词。`, "success");
  }
  manualWordText.value = "";
  answerInput.value = "";
  feedbackMessage.textContent = "";
  feedbackMessage.dataset.type = "";
  const sourceLabel = options.sourceName ? `${options.sourceName}：` : "";
  saveState();
  render();
  fillMeanings(sourceLabel);
  answerInput.focus({ preventScroll: true });
  byId("practiceTitle").scrollIntoView({ block: "start" });
}

function moveToNextWord(options = {}) {
  if (state.words.length === 0) return;

  answerInput.value = "";
  if (state.currentIndex === state.words.length - 1) {
    state.done = true;
    saveState();
    return;
  }
  state.currentIndex++;
  state.currentHint = createHintForWord(state.words[state.currentIndex].word, state.hintSetting);
  state.revealedWordId = null;
  if (!options.keepFeedback) {
    feedbackMessage.textContent = "";
    feedbackMessage.dataset.type = "";
  }
  saveState();
}

function moveToPreviousWord() {
  if (state.words.length === 0) return;

  state.currentIndex = (state.currentIndex - 1 + state.words.length) % state.words.length;
  state.currentHint = createHintForWord(state.words[state.currentIndex].word, state.hintSetting);
  state.revealedWordId = null;
  feedbackMessage.textContent = "";
  feedbackMessage.dataset.type = "";
  answerInput.value = "";
  saveState();
}

function revealCurrentAnswer() {
  const currentWord = getCurrentWord();
  if (!currentWord) return;

  if (state.revealedWordId !== currentWord.id) {
    state.stats.attempted += 1;
    recordAttempt(currentWord.word, "不会", false);
    state.stats.streak = 0;
    addMistake(currentWord, "不会");
    state.revealedWordId = currentWord.id;
  }

  answerInput.value = "";
  showFeedback(`答案是 ${currentWord.word}。`, "error");
  saveState();
  render();
  answerInput.focus();
}

function decodeWordFile(buffer) {
  const bytes = new Uint8Array(buffer);
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder("utf-16le").decode(bytes);
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return new TextDecoder("utf-16be").decode(bytes);
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    // Older Chinese Windows and Excel exports often use GBK.
    return new TextDecoder("gb18030", { fatal: true }).decode(bytes);
  }
}

function parseWordList(text) {
  const entries = new Map();
  const { data, meta } = Papa.parse(text.trim(), {
    delimitersToGuess: [",", "\t", "，", ";", "；", "|"],
    skipEmptyLines: "greedy",
  });

  for (const row of data) {
    const line = row.join(meta.delimiter).trim();
    if (row === data[0] && /^(word|english(?: word)?|vocabulary)[,，:：;；|\s]+((chinese )?(meaning|translation|definition)|chinese|中文释义|中文|释义|翻译)$/i.test(line)) continue;
    const fields = line.split(/[,，;；|\t]+/).map((s) => s.trim()).filter(Boolean);
    const wordsOnly = fields.length > 1 && fields.every((s) => /^[a-z]+(?:[-'’][a-z]+)*$/i.test(s));
    for (const item of wordsOnly ? fields : [line]) {
      const pair = parseWordLine(item);
      if (!pair) continue;
      const key = pair.word.toLowerCase();
      if (!entries.get(key)?.meaning) entries.set(key, pair);
    }
  }

  return Array.from(entries.values(), ({ word, meaning }) => {
    const gloss = meaning || localMeaning(word);
    return {
      id: crypto.randomUUID(),
      word,
      meaning: gloss || LOOKING_UP,
      needsMeaningLookup: !gloss,
    };
  });
}

function parseWordLine(line) {
  // Preserve English phrases and hyphens. A space before Chinese or a part of speech starts the gloss.
  const text = line.trim().replace(/^\d+[.、,，)\s]+/, "");
  const split = text.search(/[,，:：;；|\t(（【–—\p{Script=Han}]|-(?![a-z])|\s+(?=(?:n|v|vi|vt|a|adj|adv|prep|pron|conj)\.)/iu);
  const word = (split < 0 ? text : text.slice(0, split)).trim().replace(/^"|"$/g, "").replace(/ +/g, " ");
  if (!/^[a-z]+(?:[-'’ ][a-z]+)*$/i.test(word)) return null;

  const rest = split < 0 ? "" : text.slice(split).trim();
  const meaning = rest.replace(/^[,，:：;；|\s–—-]+/, "").replace(/^"(.*)"$/s, "$1").trim();
  return { word, meaning };
}

function localMeaning(word) {
  const key = word.toLowerCase();
  return typeof ENGLISH_CHINESE !== "undefined" && Object.hasOwn(ENGLISH_CHINESE, key)
    ? ENGLISH_CHINESE[key]
    : "";
}

function restoreMeanings() {
  for (const entry of state.words) {
    // Older imports sometimes stored the Chinese column as part of the answer.
    const pair = parseWordLine(entry.word);
    if (!pair) continue;
    if (pair.word !== entry.word) {
      const oldWord = entry.word;
      entry.word = pair.word;
      if (entry === getCurrentWord()) state.currentHint = createHintForWord(entry.word, state.hintSetting);
      for (const mistake of state.stats.mistakes) {
        if (mistake.word === oldWord) mistake.word = entry.word;
      }
    }
    if (pair.meaning) entry.meaning = pair.meaning;
    if (!entry.meaning || [NO_MEANING, LOOKING_UP, "无释义"].includes(entry.meaning) ||
        /\uFFFD|^MYMEMORY WARNING/i.test(entry.meaning) ||
        entry.meaning.toLowerCase() === entry.word.toLowerCase()) {
      entry.meaning = localMeaning(entry.word) || LOOKING_UP;
    }
    entry.needsMeaningLookup = entry.meaning === LOOKING_UP;
  }
}

async function fillMeanings(sourceLabel = "") {
  const words = state.words;
  const pending = words.filter((entry) => entry.needsMeaningLookup);
  retryMeanings.hidden = true;
  if (!pending.length) return;

  for (const entry of pending) entry.meaning = LOOKING_UP;
  render();
  let failed = 0;
  for (let index = 0; index < pending.length; index += MEANING_LOOKUP_BATCH_SIZE) {
    showUploadMessage(`${sourceLabel}正在补全释义 ${index}/${pending.length}。`, "success");
    const batch = pending.slice(index, index + MEANING_LOOKUP_BATCH_SIZE);
    await Promise.all(batch.map(async (entry) => {
      const meaning = await lookupChineseMeaning(entry.word);
      if (state.words !== words || !entry.needsMeaningLookup) return;
      entry.meaning = meaning || NO_MEANING;
      entry.needsMeaningLookup = false;
      if (!meaning) failed += 1;
      if (entry === getCurrentWord()) meaningText.textContent = entry.meaning;
    }));
    if (state.words !== words) return;
    saveState();
    render();
  }

  retryMeanings.hidden = !failed;
  showUploadMessage(
    failed ? `${failed} 个单词未查到中文释义，可重试。` : `${sourceLabel}${words.length} 个单词的释义已就绪。`,
    failed ? "error" : "success"
  );
}

async function lookupChineseMeaning(word) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(word)}&langpair=en%7Czh-CN`;
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) return "";

    const data = await response.json();
    if (data.quotaFinished || Number(data.responseStatus ?? 200) !== 200) return "";
    const meaning = String(data.responseData?.translatedText ?? "").trim();
    return /\p{Script=Han}/u.test(meaning) ? meaning : "";
  } catch {
    return "";
  } finally {
    clearTimeout(timer);
  }
}

function createHintForWord(word, hintSetting = DEFAULT_HINT_SETTING) {
  const letters = Array.from(word);
  const letterIndexes = letters
    .map((char, index) => ({ char, index }))
    .filter(({ char }) => /[a-z]/i.test(char))
    .map(({ index }) => index);

  const revealCount = Math.min(Math.max(0, letterIndexes.length - 1), getRevealCount(letterIndexes.length, hintSetting));
  const revealIndexes = new Set(letterIndexes.slice(0, revealCount));

  return letters
    .map((char, index) => {
      if (!/[a-z]/i.test(char)) return char;
      return revealIndexes.has(index) ? char : "_";
    })
    .join(" ");
}

function getRevealCount(letterCount, hintSetting) {
  if (letterCount === 0) return 0;

  if (hintSetting?.mode === "random") {
    const maxCount = Math.min(MAX_HINT_LETTERS, letterCount);
    return Math.floor(Math.random() * maxCount) + 1;
  }

  const fixedCount = Number(hintSetting?.count ?? DEFAULT_HINT_SETTING.count);
  return Math.min(Math.max(1, fixedCount), letterCount);
}

function addMistake(word, answer) {
  const existingIndex = state.stats.mistakes.findIndex((item) => normalizeAnswer(item.word) === normalizeAnswer(word.word));
  const mistake = {
    word: word.word,
    meaning: word.meaning,
    lastAnswer: answer.trim() || "-",
    count: 1,
  };

  if (existingIndex >= 0) {
    const existing = state.stats.mistakes[existingIndex];
    mistake.count = existing.count + 1;
    state.stats.mistakes.splice(existingIndex, 1);
  }

  state.stats.mistakes.unshift(mistake);
}

function render() {
  const hasWords = state.words.length > 0;
  const currentWord = getCurrentWord();
  const accuracy = state.stats.attempted === 0
    ? 0
    : Math.round((state.stats.correct / state.stats.attempted) * 100);

  libraryCount.textContent = `${state.words.length} words`;
  attemptedCount.textContent = String(state.stats.attempted);
  correctCount.textContent = String(state.stats.correct);
  accuracyRate.textContent = `${accuracy}%`;
  streakCount.textContent = String(state.stats.streak);
  currentNumber.textContent = hasWords ? String(state.currentIndex + 1) : "0";
  totalNumber.textContent = String(state.words.length);
  emptyState.hidden = hasWords;
  quizState.hidden = !hasWords || state.done;
  renderDeck();
  resetButton.disabled = !hasWords;
  clearButton.disabled = !hasWords;
  previousButton.disabled = !state.currentIndex;
  revealButton.disabled = !hasWords;
  nextButton.disabled = !hasWords;
  renderHintButtons();

  if (currentWord) {
    meaningText.textContent = currentWord.meaning;
    hintText.textContent = state.currentHint || createHintForWord(currentWord.word, state.hintSetting);
  }

  renderMistakes();
}

function renderMistakes() {
  mistakeCount.textContent = String(state.stats.mistakes.length);
  document.querySelector("#reviewCount").textContent = mistakeCount.textContent;
  document.querySelector("#reviewStart").disabled = !state.stats.mistakes.length;

  if (state.stats.mistakes.length === 0) {
    mistakeList.innerHTML = '<p class="muted-text">暂无错题。</p>';
    return;
  }

  const meanings = new Map(state.words.map((entry) => [entry.word, entry.meaning]));
  mistakeList.innerHTML = state.stats.mistakes
    .map((mistake) => `
      <article class="mistake-item">
        <div>
          <strong>${escapeHtml(mistake.word)}</strong>
          <span>${escapeHtml(meanings.get(mistake.word) ?? mistake.meaning)}</span>
        </div>
        <small>错 ${mistake.count} 次 · 连对 ${mistake.reviewStreak || 0}/2</small>
      </article>
    `)
    .join("");
}

function getCurrentWord() {
  if (state.words.length === 0) return null;
  return state.words[state.currentIndex] ?? state.words[0];
}

function createFreshState(words, hintSetting = DEFAULT_HINT_SETTING) {
  const normalizedHint = normalizeHintSetting(hintSetting);

  return {
    words,
    currentIndex: 0,
    currentHint: words[0] ? createHintForWord(words[0].word, normalizedHint) : "",
    hintSetting: normalizedHint,
    revealedWordId: null,
    stats: createEmptyStats(),
  };
}

function createEmptyStats() {
  return {
    attempted: 0,
    correct: 0,
    streak: 0,
    mistakes: [],
  };
}

function normalizeAnswer(value) {
  return String(value ?? "").trim().toLowerCase();
}

function showUploadMessage(message, type) {
  uploadMessage.textContent = message;
  uploadMessage.dataset.type = type;
}

function showFeedback(message, type) {
  feedbackMessage.textContent = message;
  feedbackMessage.dataset.type = type;
}

function formatHintSetting(hintSetting) {
  return hintSetting?.mode === "random" ? "随机" : `${hintSetting?.count ?? DEFAULT_HINT_SETTING.count} 个`;
}

function normalizeHintSetting(hintSetting) {
  if (hintSetting?.mode === "random") {
    return { mode: "random", count: null };
  }

  const count = Number(hintSetting?.count ?? DEFAULT_HINT_SETTING.count);
  return {
    mode: "fixed",
    count: Math.min(Math.max(1, count), MAX_HINT_LETTERS),
  };
}

function renderHintButtons() {
  const hintSetting = state.hintSetting ?? DEFAULT_HINT_SETTING;

  hintButtons.forEach((button) => {
    const isActive = hintSetting.mode === "random"
      ? button.dataset.hintOption === "random"
      : button.dataset.hintOption === String(hintSetting.count);
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!saved || !Array.isArray(saved.words)) return createFreshState([]);

    return {
      ...saved,
      words: saved.words,
      round: saved.round,
      currentIndex: Number.isInteger(saved.currentIndex) ? saved.currentIndex : 0,
      currentHint: saved.currentHint || "",
      hintSetting: normalizeHintSetting(saved.hintSetting),
      revealedWordId: saved.revealedWordId ?? null,
      stats: {
        ...createEmptyStats(),
        ...(saved.stats ?? {}),
        mistakes: Array.isArray(saved.stats?.mistakes) ? saved.stats.mistakes : [],
      },
    };
  } catch {
    return createFreshState([]);
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    byId("storageWarning").hidden = true;
  } catch {
    byId("storageWarning").hidden = false;
  }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
