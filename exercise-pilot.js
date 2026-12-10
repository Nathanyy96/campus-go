const collocations = [
  ["interested:curious", "I'm interested ___ learning Japanese.", "in", "對……有興趣", "interested in + 名詞／動名詞", "要接 learning，用 in。"],
  ["depend:rely", "The picnic depends ___ the weather.", "on", "取決於", "depend on + 名詞", "表示取決於某個條件時，通常用 on，也可用較正式的 upon。", ["upon"]],
  ["responsible:accountable-or-in-charge", "Eva is responsible ___ checking the locks.", "for", "負責", "be responsible for + 名詞／動名詞", "for 後面說明負責的事項。"],
  ["afraid", "The puppy is afraid ___ thunder.", "of", "害怕", "be afraid of + 名詞", "害怕某個事物時，用 of。"],
  ["familiar", "Are you familiar ___ this bus route?", "with", "熟悉", "be familiar with + 名詞", "人對某個事物熟悉時，用 with。"],
  ["apologize", "I should apologize ___ missing your call.", "for", "為……道歉", "apologize for + 名詞／動名詞", "對象用 to，說明道歉原因用 for。"],
  ["belong", "These keys belong ___ our neighbor.", "to", "屬於", "belong to + 人", "to 後面接物品的主人。"],
  ["proud:pleased-with-achievement", "We're proud ___ the work you did.", "of", "為……感到驕傲", "be proud of + 名詞", "of 後面說明讓人自豪的事。"],
  ["prepare", "Let's prepare ___ the interview together.", "for", "為……做準備", "prepare for + 名詞", "for 後面是即將面對的活動。"],
  ["confident", "I feel confident ___ leading the tour.", "about", "有信心做……", "feel confident about + 名詞／動名詞", "about 和 in 都可表達對帶團這件事有信心。", ["in"]],
];

const ordering = [
  ["look forward to:anticipate", "我期待和你的團隊見面。", ["I","look forward to","meeting","your team"], "look forward to + 動名詞。"],
  ["finish", "我們明天會做完這個模型。", ["we","will finish","the model","tomorrow"], "tomorrow 可以放在句首或句尾。", [[3,0,1,2]]],
  ["borrow", "我可以借你的充電器嗎？", ["can I","borrow","your charger"], "Can I + 原形動詞，禮貌地開口詢問。"],
  ["return", "請把你的識別證還給櫃台。", ["please","return","your badge","to the front desk"], "return + 物品 + to + 人或地點。", [[1,2,3,0]]],
  ["allow", "這張通行證讓你可以使用工作室。", ["this pass","allows you","to use","the studio"], "allow + 人 + to + 原形動詞。"],
  ["figure out", "我們得弄清楚警報為什麼響。", ["we","need to","figure out","why the alarm rang"], "why 引導間接問句，子句用直述語序。"],
  ["as long as:condition", "只要你先問過我，就可以用我的相機。", ["you","can use my camera","as long as","you ask me first"], "條件子句可放在主句前或後。", [[2,3,0,1]]],
  ["wear off:gradually-lose-effect", "藥效消退後，我的膝蓋又開始痛了。", ["my knee","started hurting again","after","the medicine wore off"], "after 引導時間子句，可放句首或句尾。", [[2,3,0,1]]],
  ["decide", "因為步道結冰，我們決定回頭。", ["we","decided","to turn back","because","the trail was icy"], "because 引導原因子句，可放在主句前或後。", [[3,4,0,1,2]]],
  ["fill in:enter-missing-information", "在寄出表格前，請填寫你的電子郵件地址。", ["please","fill in","your email address","before","you send the form"], "before 引導時間子句，可放在主句前或後。", [[3,4,0,1,2],[1,2,0,3,4],[3,4,1,2,0]]],
];

export const exerciseSamples = {collocations, ordering};
const labels = {collocations: "搭配填空", ordering: "短句排序"};
const normalize = answer => answer.normalize("NFKC").trim().toLowerCase();
const escape = text => String(text).replace(/[&<>"']/g, char =>
  ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[char]);

export function mountExercisePilot(root) {
  let mode = "collocations", index = 0, score = 0, selected = [], result = null;
  const setUpQuestion = () => { selected = []; result = null; };
  const show = focus => {
    const samples = exerciseSamples[mode];
    const sample = samples[index];
    const buttons = Object.entries(labels).map(([id,label]) =>
      `<button type="button" data-mode="${id}" aria-pressed="${id === mode}">${label}</button>`).join("");
    let body;
    if (!sample) {
      body = `<h2 tabindex="-1" data-focus="summary">本輪完成</h2><p>${samples.length} 題中答對 ${score} 題。</p><button type="button" data-reset>再練一輪</button>`;
    } else {
      const isOrder = mode === "ordering";
      const typed = result ? escape(result.typed ?? "") : "";
      const blocks = isOrder ? sample[2] : [];
      const built = selected.map(i => blocks[i]).map(escape).join(" ");
      const shuffled = blocks.map((_, i) => i).sort((a,b) => ((a * 3 + 1) % blocks.length) - ((b * 3 + 1) % blocks.length)).reverse();
      const prompt = isOrder
        ? `<p>${escape(sample[1])}</p><p class="sentence" lang="en" aria-live="polite">${built || "點選下方字塊開始"}</p>
          <div class="pilot-controls" role="group" aria-label="可用字塊">${shuffled.map(i => `<button type="button" data-block="${i}" lang="en" ${result || selected.includes(i) ? "disabled" : ""}>${escape(blocks[i])}</button>`).join("")}</div>
          <div class="pilot-controls"><button type="button" data-undo ${result || !selected.length ? "disabled" : ""}>移除最後一塊</button><button type="button" data-clear ${result || !selected.length ? "disabled" : ""}>清空</button></div>`
        : `<p class="sentence" lang="en">${escape(sample[1])}</p><label for="pilotAnswer">輸入搭配字</label> <input id="pilotAnswer" name="answer" lang="en" maxlength="24" required autocomplete="off" autocapitalize="none" spellcheck="false" value="${typed}" ${result ? "disabled" : ""}>`;
      const explanation = isOrder
        ? `<p lang="en">${escape(blocks.join(" ").replace(/^./, c => c.toUpperCase()))}.</p><p>${escape(sample[3])}</p>`
        : `<p lang="en">${escape(sample[1].replace("___", sample[2]))}</p><p><strong>${escape(sample[3])}</strong>　${escape(sample[4])}</p><p>${escape(sample[5])}</p>`;
      body = `<p class="muted">第 ${index+1} / ${samples.length} 題</p><form>${prompt}
        ${result ? `<div role="status" tabindex="-1" data-focus="feedback"><strong>${result.correct ? "回答正確" : "再看看這個用法"}</strong>${explanation}</div><button type="button" class="primary" data-next>${index + 1 === samples.length ? "查看結果" : "下一題"}</button>`
        : `<button type="submit" class="primary" ${isOrder && selected.length !== blocks.length ? "disabled" : ""}>送出答案</button>`}</form>`;
    }
    root.innerHTML = `<section class="panel pilot"><h1>搭配與句型練習</h1><div class="pilot-controls" role="group" aria-label="練習模式">${buttons}</div>${body}</section>`;
    if (focus === "block") {
      (root.querySelector("[data-block]:enabled") ?? root.querySelector("[type=submit]"))?.focus();
    } else if (focus) root.querySelector(focus)?.focus();
  };
  root.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;
    const data = button.dataset;
    if (Object.hasOwn(labels,data.mode) || "reset" in data) {
      mode = data.mode ?? mode; index = 0; score = 0; setUpQuestion();
      show(`[data-mode="${mode}"]`);
    } else if ("next" in data && result) {
      index++; setUpQuestion();
      show(index === exerciseSamples[mode].length ? "[data-focus=summary]" : mode === "collocations" ? "#pilotAnswer" : "block");
    } else if (!result && "block" in data) {
      const block = Number(data.block);
      if (!selected.includes(block)) selected.push(block);
      show("block");
    } else if (!result && ("undo" in data || "clear" in data)) {
      if ("undo" in data) selected.pop(); else selected = [];
      show("block");
    }
  });
  root.addEventListener("submit", event => {
    event.preventDefault();
    if (result) return;
    const sample = exerciseSamples[mode][index];
    if (mode === "collocations") {
      const typed = new FormData(event.target).get("answer") ?? "";
      if (!normalize(typed)) return;
      result = {typed, correct:[sample[2], ...(sample[6] ?? [])].includes(normalize(typed))};
    } else {
      if (selected.length !== sample[2].length) return;
      const approved = [sample[2].map((_,i)=>i), ...(sample[4] ?? [])];
      result = {correct:approved.some(order => order.every((block,i) => block === selected[i]))};
    }
    score += Number(result.correct);
    show("[data-focus=feedback]");
  });
  show();
}
