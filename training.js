const examBank = [
  ["abandon", "After the wells ran dry, residents had to ~ the village and settle near a river.", "居民迁往河边，说明他们不得不放弃原来的村落。"],
  ["abundant", "In wet years, food is so ~ that even the smallest birds can feed large broods.", "连小型鸟类都能养活许多幼鸟，说明食物充足。"],
  ["accelerate", "Warmer temperatures can ~ the decay of leaves, reducing the time needed for decomposition.", "分解所需时间缩短，说明温度升高会加快这一过程。"],
  ["accumulate", "Over centuries, thin layers of sediment ~ on the lake floor, gradually raising its level.", "薄层沉积物使湖底逐渐升高，表示不断堆积。"],
  ["adapt", "Plants that cannot ~ to drier conditions may disappear as rainfall decreases.", "降水减少使植物面临更干燥的环境，固定搭配为 adapt to。"],
  ["adjacent", "The two rooms were ~ to each other and shared a single wall.", "共用一堵墙说明两个房间相邻。"],
  ["allocate", "With a limited budget, the council had to decide how much money to ~ to each school.", "预算有限，需要决定给每所学校分配多少钱。"],
  ["ambiguous", "The wording was so ~ that two readers drew entirely different conclusions.", "同一段话产生不同理解，说明措辞有歧义。"],
  ["annual", "The researchers conducted an ~ survey, returning to the island every July.", "每年七月返回一次，说明调查每年举行。"],
  ["artificial", "Unlike natural lakes, this ~ reservoir formed when engineers built a dam.", "工程师筑坝造出的水库是人工的。"],
  ["capacity", "The theater has a seating ~ of 800, so no more than 800 tickets are sold.", "售票上限对应座位容量，常用 seating capacity。"],
  ["cease", "Without sunlight, photosynthesis will eventually ~ altogether, even if water is plentiful.", "缺乏光照会使光合作用完全停止。"],
  ["collapse", "Engineers added supports to prevent the roof from falling in, since heavy snow could cause it to ~.", "屋顶向内倒下就是坍塌。"],
  ["compensate", "To ~ for poor eyesight, some mammals rely heavily on their sense of smell.", "依靠嗅觉弥补视力不足，常用 compensate for。"],
  ["conserve", "Desert plants close their pores during the day to ~ water by limiting evaporation.", "限制蒸发能减少水分流失，表示保存水分。"],
  ["contrast", "In ~ to the humid coast, the interior receives very little rain.", "沿海潮湿而内陆少雨，in contrast to 引出对比。"],
  ["decline", "A steady ~ in rainfall left the region with half as much rain as before.", "雨量降至过去的一半，空格需要表示下降的名词。"],
  ["dense", "The forest canopy was so ~ that almost no light reached the ground.", "树冠遮住了几乎所有的光线，说明十分茂密。"],
  ["detect", "The instrument can ~ vibrations too faint for humans to notice.", "仪器能察觉极微弱的振动，表示探测到。"],
  ["diverse", "The reef supports a ~ community of organisms, ranging from tiny algae to large fish.", "从藻类到大型鱼类，体现了生物种类的多样性。"],
  ["erode", "Waves gradually ~ the cliff, wearing away a few centimeters of rock each year.", "wearing away 描述了海浪侵蚀岩石的过程。"],
  ["estimate", "Unable to count every tree, scientists used sample plots to ~ the total population.", "根据样地推算总体数量，表示估计。"],
  ["evidence", "Charred seeds provide direct ~ that the inhabitants grew wheat.", "烧焦的种子是居民种植小麦的直接证据。"],
  ["expand", "Most metals ~ when heated and contract when cooled.", "与冷却时收缩相对，加热时会膨胀。"],
  ["fluctuate", "Water levels ~ throughout the year, rising in spring and falling in summer.", "春涨夏落表明水位上下波动。"],
  ["habitat", "Logging destroyed the natural ~ of the species by removing the trees in which it lived.", "物种赖以生活的自然环境就是栖息地。"],
  ["hypothesis", "Before collecting data, the team proposed a testable ~ to explain the unusual pattern.", "有待检验、用于解释现象的推测称为假设。"],
  ["infer", "From the size of the footprints, researchers could ~ how large the animal had been.", "根据脚印大小推断动物体型，强调由线索得出结论。"],
  ["inhibit", "Certain chemicals ~ plant growth, causing seedlings to develop more slowly.", "幼苗发育变慢说明植物生长受到抑制。"],
  ["isolate", "A rising sea can ~ a population by cutting off all contact with the mainland.", "与大陆失去联系，意味着种群被隔离。"],
  ["migrate", "Each autumn, these birds ~ south to spend the winter in warmer regions.", "每年秋天南下越冬，是季节性迁徙。"],
  ["mutual", "Both species benefit from the partnership, making it an example of ~ cooperation.", "双方都受益，说明合作是相互的。"],
  ["predict", "By studying past eruptions, scientists hope to ~ when the volcano will erupt again.", "依据过去的喷发记录判断未来的时间，表示预测。"],
  ["preserve", "Museums control humidity to ~ fragile manuscripts and prevent further damage.", "控制湿度防止文稿受损，目的是保护文稿。"],
  ["reliable", "The readings were consistent across repeated trials, suggesting that the instrument was ~.", "重复试验结果一致，说明仪器可靠。"],
  ["retain", "Clay soils ~ water for long periods, whereas sandy soils drain quickly.", "与沙土排水快对比，黏土能长时间留住水分。"],
  ["scarce", "During the drought, fresh water became so ~ that each household received a daily ration.", "淡水需要按日配给，说明供给稀缺。"],
  ["temporary", "The bridge was intended to be ~ and was removed once the permanent crossing opened.", "永久通道开放后桥就拆除了，说明这座桥是临时的。"],
  ["undergo", "Caterpillars ~ a dramatic transformation before emerging as butterflies.", "毛毛虫要经历显著变化，常用 undergo a transformation。"],
  ["widespread", "Once confined to a single valley, the practice became ~ and was adopted across the continent.", "从一个山谷扩展到整个大陆，说明做法广泛流行。"],
];

const training = document.querySelector("#training");
const body = document.querySelector("#trainingBody");
const title = document.querySelector("#trainingTitle");
let timer;

document.querySelector("#examStart").onclick = () => {
  training.showModal();
  title.textContent = "托福实战模式";
  body.innerHTML = `
    <p>原创语境填空 · 10 题 · 5 分钟</p>
    <p>交卷后查看得分、中文释义和解析。未答或答错的单词会加入错题本。</p>
    <button class="primary-button" id="beginExam">开始计时</button>`;
  body.querySelector("#beginExam").onclick = startExam;
};

function startExam() {
  const pool = examBank.slice();
  const questions = Array.from({ length: 10 }, () => {
    const [word, sentence, explanation] = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
    return { word, sentence, explanation, meaning: localMeaning(word), answer: "" };
  });
  state.round = { questions, index: 0, deadline: Date.now() + 300000 };
  openRound();
}

document.querySelector("#reviewStart").onclick = () => {
  const questions = state.stats.mistakes.map(({word}) => ({ word, answer: "" }));
  if (!questions.length) return;
  state.round = { questions, index: 0, mastered: 0 };
  openRound();
};

function openRound() {
  if (!training.open) training.showModal();
  training.scrollTop = 0;
  title.textContent = state.round.deadline ? "托福实战模式" : "错题专项复习";
  showQuestion();
  if (state.round?.deadline) timer = setInterval(tick, 500);
}

function tick() {
  const seconds = Math.ceil((state.round.deadline - Date.now()) / 1000);
  if (seconds <= 0) return finishExam(true);
  body.querySelector("time").textContent = Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
}

function showQuestion() {
  const round = state.round;
  const { questions, index, deadline } = round;
  const q = questions[index];
  const last = index === questions.length - 1;
  const mistake = state.stats.mistakes.find(item => item.word === q.word);
  const reviewed = q.correct !== undefined;
  const count = Math.min(3, Math.max(1, q.word.length - 1));
  const hint = escapeHtml(createHintForWord(q.word, { mode: "fixed", count }).replaceAll(" ", "").replaceAll("_", "_ "));
  if (!deadline && !q.hint) {
    const letters = q.word.replace(/[^a-z]/gi, "").length;
    q.hint = createHintForWord(q.word, { count: Math.min(getRevealCount(letters, state.hintSetting), letters - 1) });
  }
  const prompt = deadline
    ? escapeHtml(q.sentence).replace("~", '<mark>' + hint + '</mark>')
    : escapeHtml(q.meaning || state.words.find(entry => entry.word === q.word)?.meaning || mistake.meaning);
  body.innerHTML = `
    <div class="section-title">
      <b>第 ${index + 1} / ${questions.length} 题</b>
      ${deadline ? "<time></time>" : "<b>连对两次移出错题本</b>"}
    </div>
    <progress value="${index + 1}" max="${questions.length}"></progress>
    <p class="context-line">${prompt}</p>
    ${deadline ? "" : '<p class="review-hint">' + escapeHtml(q.hint) + '</p>'}
    <form class="answer-form">
      <label for="roundAnswer">完整拼写</label>
      <div class="answer-row">
        <input id="roundAnswer" autocomplete="off" autocapitalize="off" spellcheck="false" ${reviewed ? "readonly" : ""}>
        <button class="primary-button">${!deadline && !reviewed ? "提交" : last ? (deadline ? "交卷" : "查看总结") : "下一题"}</button>
      </div>
    </form>
    <p role="status" class="feedback-message"></p>
    <div class="round-actions">
      ${deadline ? '<button id="backOne" class="secondary-button">上一题</button><button id="handIn" class="secondary-button">提前交卷</button>' :
        reviewed ? "" : '<button id="unknown" class="answer-button">不会，显示答案</button>'}
    </div>`;
  const input = body.querySelector("input");
  input.value = q.answer;
  input.oninput = () => {
    if (deadline && Date.now() >= deadline) return finishExam(true);
    q.answer = input.value;
    saveState();
  };
  body.querySelector("form").onsubmit = event => {
    event.preventDefault();
    if (deadline && Date.now() >= deadline) return finishExam(true);
    if (!deadline && !reviewed) {
      if (!q.answer.trim()) return input.focus();
      return gradeReview(false);
    }
    if (last) {
      if (deadline) handIn();
      else finishReview();
      return;
    }
    round.index++;
    showQuestion();
  };
  if (deadline) {
    body.querySelector("#backOne").disabled = !index;
    body.querySelector("#backOne").onclick = () => {
      round.index--;
      showQuestion();
    };
    body.querySelector("#handIn").hidden = last;
    body.querySelector("#handIn").onclick = handIn;
    tick();
  } else if (reviewed) {
    const status = body.querySelector('[role="status"]');
    status.dataset.type = q.correct ? "success" : "error";
    status.textContent = q.correct ? (mistake ? "正确，已连对 1 次。" : "连续答对 2 次，已移出错题本。") : "正确拼写为 " + q.word;
  } else {
    body.querySelector("#unknown").onclick = () => gradeReview(true);
  }
  saveState();
  (reviewed ? body.querySelector("form button") : input).focus();
}

function gradeReview(revealed) {
  const round = state.round;
  const q = round.questions[round.index];
  const mistakes = state.stats.mistakes;
  const entry = mistakes.find(item => item.word === q.word);
  q.meaning = body.querySelector('.context-line').textContent;
  q.correct = !revealed && normalizeAnswer(q.answer) === normalizeAnswer(q.word);
  recordAttempt(q.word, revealed ? "不会" : q.answer, q.correct, "错题复习");
  if (q.correct) {
    entry.reviewStreak = (entry.reviewStreak || 0) + 1;
    if (entry.reviewStreak >= 2) {
      mistakes.splice(mistakes.indexOf(entry), 1);
      round.mastered++;
    }
  } else {
    addMistake(q, revealed ? "不会" : q.answer);
  }
  renderMistakes();
  showQuestion();
}

function finishReview() {
  const { questions, mastered } = state.round;
  const correct = questions.filter(q => q.correct).length;
  state.round = null;
  saveState();
  title.textContent = "复习完成";
  body.innerHTML = `
    <p>答对 ${correct} / ${questions.length} 题，已掌握 ${mastered} 个词。</p>
    <p>错题本剩余 ${state.stats.mistakes.length} 个词。</p>
    ${state.stats.mistakes.length ? '<button class="primary-button">再复习一轮</button>' : ""}`;
  const repeat = body.querySelector("button");
  if (repeat) repeat.onclick = () => document.querySelector("#reviewStart").click();
}

function handIn() {
  const left = state.round.questions.filter(q => !q.answer.trim()).length;
  if (!left || confirm("还有 " + left + " 题未答，确定交卷？")) finishExam(false);
}

function finishExam(expired) {
  clearInterval(timer);
  const { questions } = state.round;
  let correct = 0;
  for (const q of questions) {
    q.correct = normalizeAnswer(q.answer) === q.word;
    recordAttempt(q.word, q.answer || "未答", q.correct, "托福实战");
    if (q.correct) correct++;
    else addMistake(q, q.answer || "未答");
  }
  state.round = null;
  saveState();
  renderMistakes();
  title.textContent = (expired ? "时间到" : "实战成绩") + " · " + correct * 10 + " 分";
  body.innerHTML = `
    <p>答对 ${correct} / 10 题，错题和未答题已记录。</p>
    <button class="primary-button">再练一组</button>
    ${questions.map((q, i) => `
      <article class="exam-result">
        <b>${i + 1}. ${q.correct ? "正确" : "未答对"} · ${escapeHtml(q.word)}</b>
        ${q.correct ? "" : "<p>你的答案：" + escapeHtml(q.answer || "未答") + "</p>"}
        <p>${escapeHtml(q.sentence).replace("~", "<mark>" + escapeHtml(q.word) + "</mark>")}</p>
        <p>${escapeHtml(q.meaning)}</p>
        <p>${escapeHtml(q.explanation)}</p>
      </article>`).join("")}`;
  training.scrollTop = 0;
  body.querySelector("button").onclick = startExam;
}

function leaveTraining() {
  if (state.round?.deadline && !confirm("退出将放弃本轮实战，确定退出？")) return;
  clearInterval(timer);
  state.round = null;
  saveState();
  training.close();
}

document.querySelector("#exitTraining").onclick = leaveTraining;
training.oncancel = event => {
  event.preventDefault();
  leaveTraining();
};
if (state.round) openRound();
