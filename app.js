(() => {
  "use strict";

  const STORAGE_KEY = "topic_games_box_v3";
  const MAX_TEXT_LEN = 120;

  /** @type {const} */
  const QUESTION_MODES = [
    { id: "talk", name: "随机提问" },
    { id: "truth", name: "真心话" },
    { id: "dare", name: "大冒险" },
  ];

  /** @type {const} */
  const TRUTH_QUESTIONS = [
    { id: "t1", text: "你最近一次偷偷开心，是因为什么？" },
    { id: "t2", text: "你身上最想被别人理解的一点是什么？" },
    { id: "t3", text: "如果可以立刻实现一个愿望，你会选什么？" },
    { id: "t4", text: "你最想对未来的自己说一句什么？" },
    { id: "t5", text: "你最喜欢你自己的一个小优点是什么？" },
    { id: "t6", text: "你小时候最难忘的一件糗事是什么？" },
    { id: "t7", text: "最近最让你放松的一件小事是什么？" },
    { id: "t8", text: "如果今天不用考虑现实，你最想去哪？" },
    { id: "t9", text: "你最舍不得删掉的一张照片是什么？" },
    { id: "t10", text: "你觉得自己最可爱的一个习惯是什么？" },
    { id: "t11", text: "最近一次被人暖到，是因为什么？" },
    { id: "t12", text: "如果明天放假一天，你最想怎么过？" },
  ];

  /** @type {const} */
  const DARE_TASKS = [
    { id: "d1", text: "用 10 秒做一个最可爱的表情。" },
    { id: "d2", text: "用一句话夸夸对方（要具体）。" },
    { id: "d3", text: "模仿一种小动物走路 5 秒。" },
    { id: "d4", text: "给对方取一个今天限定的外号。" },
    { id: "d5", text: "说出一个你想立刻去做的小计划。" },
    { id: "d6", text: "闭眼哼一段你最近常听的歌。" },
    { id: "d7", text: "用播音腔介绍一下自己。" },
    { id: "d8", text: "原地转一圈，再摆一个帅气姿势。" },
    { id: "d9", text: "对着空气说一句电影台词。" },
    { id: "d10", text: "用三个词形容你现在的心情。" },
    { id: "d11", text: "模仿一次客服语气回答问题。" },
    { id: "d12", text: "给自己加一个超能力称号。" },
  ];

  /** @type {const} */
  const TAGS = [
    { id: "memory", name: "初识回忆" },
    { id: "values", name: "价值观碰撞" },
    { id: "wild", name: "脑洞大开" },
    { id: "needs", name: "情感需求" },
    { id: "life", name: "生活趣事" },
    { id: "future", name: "未来规划" },
  ];

  /** @type {Array<{id:string, tagId:string, text:string, capsule?:boolean}>} */
  const QUESTIONS = [
    { id: "q1", tagId: "memory", text: "你第一次对我产生好感的瞬间，是哪一个？" },
    { id: "q2", tagId: "memory", text: "我们第一次真正聊到“心里话”的那次，你还记得吗？" },
    { id: "q3", tagId: "memory", text: "如果把我们刚认识的那段时间拍成电影，你觉得片名是什么？" },
    { id: "q4", tagId: "values", text: "你觉得“安全感”更像是被给予，还是被建立？为什么？" },
    { id: "q5", tagId: "values", text: "在亲密关系里，你最在意的一条底线是什么？" },
    { id: "q6", tagId: "values", text: "你认为争吵时最重要的是“对错”还是“被理解”？" },
    { id: "q7", tagId: "wild", text: "如果我们能拥有一个超能力来改善生活，你选什么？" },
    { id: "q8", tagId: "wild", text: "如果今晚只能用一句话互相哄好，你会说什么？" },
    { id: "q9", tagId: "wild", text: "假如我们开一家店，你希望它卖什么、叫什么？" },
    { id: "q10", tagId: "needs", text: "你希望我在你情绪不好的时候，具体怎么做会最有效？" },
    { id: "q11", tagId: "needs", text: "你最近最想被我“看见”的一个努力是什么？", capsule: true },
    { id: "q12", tagId: "needs", text: "你觉得我做得最好的“爱的小事”是哪一件？" },
    { id: "q13", tagId: "life", text: "最近哪件小事让你觉得生活变得更好一点？" },
    { id: "q14", tagId: "life", text: "你最想和我一起反复做的一个日常是什么？" },
    { id: "q15", tagId: "life", text: "如果给我们这一周的相处打分，你会给几分？理由是什么？" },
    { id: "q16", tagId: "future", text: "一年后的我们，你希望最明显的变化是什么？", capsule: true },
    { id: "q17", tagId: "future", text: "我们共同的一个小目标，近期可以从哪一步开始？" },
    { id: "q18", tagId: "future", text: "如果要安排一次“只属于我们”的旅行，你最想去哪里？为什么？" },
    { id: "q19", tagId: "memory", text: "你第一次觉得我们聊得特别合拍，是哪次？" },
    { id: "q20", tagId: "memory", text: "回头看以前的自己，你觉得哪一点变化最大？" },
    { id: "q21", tagId: "values", text: "你觉得关系里最珍贵的品质是什么？" },
    { id: "q22", tagId: "values", text: "如果意见不一致，你更希望先冷静还是先说开？" },
    { id: "q23", tagId: "wild", text: "如果今天突然拥有一天隐身能力，你最想做什么？" },
    { id: "q24", tagId: "wild", text: "如果我们住进童话小屋，你希望它长什么样？" },
    { id: "q25", tagId: "needs", text: "你最近最想听到的一句鼓励是什么？" },
    { id: "q26", tagId: "needs", text: "你觉得被在意时，最明显的感觉是什么？" },
    { id: "q27", tagId: "life", text: "最近最让你嘴角上扬的一件小事是什么？" },
    { id: "q28", tagId: "life", text: "你最近最上头的一样东西是什么？" },
    { id: "q29", tagId: "future", text: "如果下个月安排一个小目标，你最想完成什么？" },
    { id: "q30", tagId: "future", text: "你想解锁的一项新技能是什么？" },
    { id: "q_n1", tagId: "memory", text: "第一次见面时，你内心对我的第一印象（不要撒谎哦）？" },
    { id: "q_n2", tagId: "future", text: "如果我们现在有一笔“私奔基金”，你最想去哪里住上一周？" },
    { id: "q_n3", tagId: "life", text: "你最受不了我手机里的哪一张照片？（必须给对方看一眼）" },
    { id: "q_n4", tagId: "values", text: "在亲密关系里，你觉得“懂你”更重要，还是“让你”更重要？" },
    { id: "q_n5", tagId: "wild", text: "假设我们要去无人岛，你只能带一件非生存必须的“废物”，你会带什么？" },
    { id: "q_n6", tagId: "needs", text: "最近一周，哪一个瞬间让你觉得“有TA在真好”？" },
    { id: "q_n7", tagId: "life", text: "如果要把我们的生活拍成情景喜剧，你觉得谁是导演？谁是主角？" },
    { id: "q_n8", tagId: "memory", text: "你还记得我们第一次真正聊到“心里话”的那次场景吗？" },
    { id: "q_n9", tagId: "values", text: "你觉得“安全感”是对方给的，还是自己建立的？" },
    { id: "q_n10", tagId: "wild", text: "如果余生只能拥有一种感官（听觉或视觉），你会为了我选哪个？" },
    { id: "q_n11", tagId: "future", text: "十年后的今天，你希望我们正在哪里做什么？" },
    { id: "q_n12", tagId: "life", text: "最想吐槽对方的一个“怪癖”是什么？" },
    { id: "q_n13", tagId: "needs", text: "当我心情不好的时候，你觉得哪种安慰方式对我最有效？" },
    { id: "q_n14", tagId: "values", text: "你最希望我能理解你但目前可能还没完全理解的一点是什么？" },
    { id: "q_n15", tagId: "memory", text: "如果有时光机回到认识前，你会对那时候的我说一句话吗？" },
  ];

  /** @type {const} */
  const BET_TOPICS = [
    "赢的人承包今晚洗碗，输的人负责监督",
    "输的人用最夸张的演技夸奖对方30秒",
    "赢的人可以问一个对方必须立刻回答的秘密",
    "输的人要给赢的人按摩5分钟",
    "输的人发一条只有对方看得懂的奇怪朋友圈",
    "赢的人决定下一顿外卖吃什么",
    "输的人扮演1分钟的复读机",
    "输的人给赢的人剥10颗坚果/水果",
  ];

  /** @type {const} */
  const SYNC_CATS = [
    { id: "life", name: "生活习惯" },
    { id: "emotion", name: "情感底线" },
    { id: "wild", name: "脑洞灵魂" },
    { id: "line", name: "拉斯维加斯惩罚" },
  ];

  /** @type {Array<{id:string, catId:string, a:string, b:string}>} */
  const SYNC_QUESTIONS = [
    { id: "s1", catId: "drink", a: "可乐", b: "雪碧" },
    { id: "s2", catId: "drink", a: "奶茶", b: "咖啡" },
    { id: "s3", catId: "food", a: "火锅", b: "烧烤" },
    { id: "s4", catId: "food", a: "米饭", b: "面条" },
    { id: "s5", catId: "travel", a: "海边", b: "山里" },
    { id: "s6", catId: "travel", a: "说走就走", b: "提前规划" },
    { id: "s7", catId: "movie", a: "喜剧", b: "悬疑" },
    { id: "s8", catId: "movie", a: "电影院", b: "在家看" },
    { id: "s9", catId: "daily", a: "早睡", b: "熬夜" },
    { id: "s10", catId: "daily", a: "宅家", b: "出门" },
  ];

  const $ = (sel) => /** @type {HTMLElement} */ (document.querySelector(sel));
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function nowIso() {
    return new Date().toISOString();
  }

  function formatTime(iso) {
    try {
      const d = new Date(iso);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, "0");
      const dd = String(d.getDate()).padStart(2, "0");
      const hh = String(d.getHours()).padStart(2, "0");
      const mi = String(d.getMinutes()).padStart(2, "0");
      return `${yyyy}-${mm}-${dd} ${hh}:${mi}`;
    } catch {
      return iso;
    }
  }

  /**
   * @returns {{
   *  profile:{idType:"phone"|"wechat", nickname:string},
   *  room:{id:string},
   *  prefs:{tagFilter:string[]},
   *  state:{currentQId:string|null, currentTruthId:string|null, currentDareId:string|null, qMode:"talk"|"truth"|"dare", syncCatId:string, syncQId:string|null, syncPick:"A"|"B"|null, cardDeal:{my:any|null,their:any|null, flipped:boolean}},
   *  rounds:Array<{id:string, game:"dice"|"cards"|"sync", detail:any, createdAt:string}>,
   * }}
   */
  function defaultStore() {
    return {
      profile: { idType: "phone", nickname: "" },
      room: { id: "" },
      prefs: { tagFilter: TAGS.map((t) => t.id) },
      state: {
        currentQId: null,
        currentTruthId: null,
        currentDareId: null,
        qMode: "talk",
        syncCatId: "life",
        syncQId: null,
        syncPick: null,
        cardDeal: { my: null, their: null, flipped: false },
      },
      rounds: [],
    };
  }

  function base36(n) {
    return Math.max(0, n | 0).toString(36);
  }

  function genRoomId() {
    const t = base36(Date.now() % 0x7fffffff).padStart(6, "0");
    const r = Math.random().toString(36).slice(2, 6);
    return (t + r).slice(0, 8);
  }

  function parseHashRoom() {
    const h = String(location.hash || "");
    const m = h.match(/room=([a-z0-9]{4,16})/i);
    return m ? m[1].toLowerCase() : "";
  }

  function ensureRoom(store) {
    const fromHash = parseHashRoom();
    if (fromHash) {
      store.room.id = fromHash;
      return;
    }
    if (!store.room.id) store.room.id = genRoomId();
    const newHash = `#room=${store.room.id}`;
    if (location.hash !== newHash) location.hash = newHash;
  }

  function loadStore() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultStore();
    try {
      const parsed = JSON.parse(raw);
      const base = defaultStore();
      return {
        ...base,
        ...parsed,
        profile: { ...base.profile, ...(parsed.profile || {}) },
        prefs: { ...base.prefs, ...(parsed.prefs || {}) },
        state: { ...base.state, ...(parsed.state || {}) },
        room: { ...base.room, ...(parsed.room || {}) },
        rounds: Array.isArray(parsed.rounds) ? parsed.rounds : [],
      };
    } catch {
      return defaultStore();
    }
  }

  function saveStore(store) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  }

  function uniqId(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }

  function byId(list, id) {
    return list.find((x) => x.id === id) || null;
  }

  function clampText(s) {
    const t = String(s || "");
    const trim = t.trim();
    return trim.length > MAX_TEXT_LEN ? trim.slice(0, MAX_TEXT_LEN) : trim;
  }

  function applyRound(store, round) {
    store.rounds.unshift(round);
    if (store.rounds.length > 300) store.rounds.length = 300;
    saveStore(store);
  }

  function pickRandom(list) {
    if (!list.length) return null;
    const idx = Math.floor(Math.random() * list.length);
    return list[idx] || null;
  }

  function openModal() {
    const m = $("#loginModal");
    m.setAttribute("aria-hidden", "false");
  }

  function closeModal() {
    const m = $("#loginModal");
    m.setAttribute("aria-hidden", "true");
  }

  function setActiveSeg(val) {
    $$("#idTypeSeg .seg__btn").forEach((btn) => {
      btn.classList.toggle("seg__btn--active", btn.getAttribute("data-value") === val);
    });
  }

  function renderHeader(store) {
    $("#roomLine").textContent = `房间：${store.room.id || "—"}`;
  }

  function renderTags(store) {
    const wrap = $("#tagChips");
    if (!wrap) return;
    wrap.innerHTML = "";
    const selected = new Set(store.prefs.tagFilter || []);
    TAGS.forEach((t) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chip" + (selected.has(t.id) ? " chip--active" : "");
      b.textContent = t.name;
      b.addEventListener("click", () => {
        const cur = new Set(store.prefs.tagFilter || []);
        if (cur.has(t.id)) cur.delete(t.id);
        else cur.add(t.id);
        if (cur.size === 0) cur.add(t.id);
        store.prefs.tagFilter = Array.from(cur);
        saveStore(store);
        renderTags(store);
      });
      wrap.appendChild(b);
    });
  }

  function renderCurrentQuestion(store) {
    const mode = store.state.qMode || "talk";
    const card = $("#qCard");
    const tag = $("#qTag");
    const text = $("#qText");
    const meta = $("#qMeta");
    const hint = $("#qHint");
    if (!card || !tag || !text || !meta || !hint) return;

    const baseHint = mode === "talk" ? "点击“抽一题”，翻出一个共同话题。" : "点击“抽一题”，随机抽取一条。";

    if (mode === "truth") {
      const q = store.state.currentTruthId ? TRUTH_QUESTIONS.find((x) => x.id === store.state.currentTruthId) : null;
      if (!q) {
        card.dataset.state = "idle";
        tag.textContent = "真心话";
        text.textContent = "—";
        meta.textContent = "—";
        hint.textContent = baseHint;
        return;
      }
      card.dataset.state = "flipped";
      tag.textContent = "真心话";
      text.textContent = q.text;
      meta.textContent = `题目ID：${q.id}`;
      hint.textContent = "别急，先听完再回答。";
      return;
    }

    if (mode === "dare") {
      const q = store.state.currentDareId ? DARE_TASKS.find((x) => x.id === store.state.currentDareId) : null;
      if (!q) {
        card.dataset.state = "idle";
        tag.textContent = "大冒险";
        text.textContent = "—";
        meta.textContent = "—";
        hint.textContent = baseHint;
        return;
      }
      card.dataset.state = "flipped";
      tag.textContent = "大冒险";
      text.textContent = q.text;
      meta.textContent = `任务ID：${q.id}`;
      hint.textContent = "完成就算赢。";
      return;
    }

    const q = store.state.currentQId ? byId(QUESTIONS, store.state.currentQId) : null;
    if (!q) {
      card.dataset.state = "idle";
      tag.textContent = "—";
      text.textContent = "—";
      meta.textContent = "—";
      hint.textContent = baseHint;
      return;
    }
    const t = byId(TAGS, q.tagId);
    card.dataset.state = "flipped";
    tag.textContent = t ? t.name : "—";
    text.textContent = q.text;
    const capsuleHint = q.capsule ? "· 可做时光胶囊（预留）" : "";
    meta.textContent = `题目ID：${q.id} ${capsuleHint}`.trim();
    hint.textContent = "先别急着回应，先确认彼此听懂了。";
  }

  function drawQuestion(store) {
    const mode = store.state.qMode || "talk";
    if (mode === "truth") {
      const q = pickRandom(TRUTH_QUESTIONS);
      if (!q) return;
      store.state.currentTruthId = q.id;
      store.state.currentDareId = null;
      store.state.currentQId = null;
      saveStore(store);
      renderCurrentQuestion(store);
      return;
    }

    if (mode === "dare") {
      const q = pickRandom(DARE_TASKS);
      if (!q) return;
      store.state.currentDareId = q.id;
      store.state.currentTruthId = null;
      store.state.currentQId = null;
      saveStore(store);
      renderCurrentQuestion(store);
      return;
    }

    const allow = new Set(store.prefs.tagFilter || TAGS.map((t) => t.id));
    const pool = QUESTIONS.filter((q) => allow.has(q.tagId));
    const q = pickRandom(pool);
    if (!q) return;
    store.state.currentQId = q.id;
    store.state.currentTruthId = null;
    store.state.currentDareId = null;
    saveStore(store);
    renderCurrentQuestion(store);
  }

  function setActiveTab(tab) {
    const map = { play: "pagePlay", history: "pageHistory", settings: "pageSettings" };
    Object.entries(map).forEach(([k, id]) => {
      const page = document.getElementById(id);
      page.classList.toggle("page--active", k === tab);
    });
    $$(".tabbar .tab").forEach((btn) => {
      btn.classList.toggle("tab--active", btn.getAttribute("data-tab") === tab);
    });
  }

  function gameName(game) {
    if (game === "dice") return "掷骰子";
    if (game === "cards") return "抽牌";
    if (game === "rps") return "剪刀石头布";
    return "默契二选一";
  }

  function renderHistory(store) {
    const list = $("#hisList");
    const empty = $("#hisEmpty");
    list.innerHTML = "";

    if (!store.rounds.length) {
      empty.classList.add("empty--show");
      return;
    }
    empty.classList.remove("empty--show");

    store.rounds.slice(0, 120).forEach((r) => {
      const wrap = document.createElement("div");
      wrap.className = "item";

      const title = document.createElement("div");
      title.className = "item__q";
      title.textContent = `${gameName(r.game)}`;

      const meta = document.createElement("div");
      meta.className = "item__meta";
      meta.textContent = `${formatTime(r.createdAt)}`;

      const body = document.createElement("div");
      body.className = "item__answers";
      const b = document.createElement("div");
      b.className = "bubble";
      const head = document.createElement("div");
      head.className = "bubble__head";
      const left = document.createElement("div");
      left.textContent = store.profile.nickname ? store.profile.nickname : "我";
      const right = document.createElement("div");
      right.textContent = r.game;
      head.appendChild(left);
      head.appendChild(right);
      const txt = document.createElement("div");
      txt.className = "bubble__txt";
      txt.textContent = renderRoundDetail(r);
      b.appendChild(head);
      b.appendChild(txt);
      body.appendChild(b);

      wrap.appendChild(title);
      wrap.appendChild(meta);
      wrap.appendChild(body);
      list.appendChild(wrap);
    });
  }

  function renderRoundDetail(r) {
    const d = r.detail || {};
    if (r.game === "dice") {
      return `点数：${d.roll}`;
    }
    if (r.game === "cards") {
      return `我：${d.my}\n对方：${d.their}\n结果：${d.outcome}`;
    }
    if (r.game === "rps") {
      return `我：${d.my}\n对方：${d.their}\n结果：${d.outcome}`;
    }
    return `题目：A ${d.a} / B ${d.b}\n我选：${d.pick}`;
  }

  function renderSettings(store) {
    $("#setIdType").textContent = store.profile.idType === "wechat" ? "微信" : "手机号";
    $("#setNickname").textContent = store.profile.nickname ? store.profile.nickname : "未设置";
    $("#setRoom").textContent = store.room.id || "—";
    $("#setRounds").textContent = String(store.rounds.length);
  }

  function downloadJson(filename, obj) {
    const blob = new Blob([JSON.stringify(obj, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function setResult(elId, text, kind) {
    const el = document.getElementById(elId);
    if (!el) return;
    el.textContent = text;
    el.style.color = kind === "bad" ? "rgba(182,65,65,0.92)" : "rgba(31,36,48,0.72)";
  }

  function flipCard(id, to) {
    const el = document.getElementById(id);
    if (!el) return;
    el.setAttribute("data-state", to);
  }

  function frontCard(id) {
    flipCard(id, "front");
  }

  function backCard(id) {
    flipCard(id, "back");
  }

  function renderSyncCats(store) {
    const sel = /** @type {HTMLSelectElement|null} */ (document.getElementById("syncCat"));
    if (!sel) return;
    sel.innerHTML = "";
    SYNC_CATS.forEach((c) => {
      const opt = document.createElement("option");
      opt.value = c.id;
      opt.textContent = c.name;
      sel.appendChild(opt);
    });
    const v = store.state.syncCatId;
    sel.value = SYNC_CATS.some((c) => c.id === v) ? v : "food";
  }

  function renderSyncQuestion(store) {
    const line = document.getElementById("syncQLine");
    if (!line) return;
    const q = store.state.syncQId ? SYNC_QUESTIONS.find((x) => x.id === store.state.syncQId) : null;
    line.textContent = q ? `A：${q.a}  /  B：${q.b}` : "—";
    const a = document.getElementById("syncA");
    const b = document.getElementById("syncB");
    if (a) a.textContent = q ? q.a : "—";
    if (b) b.textContent = q ? q.b : "—";
  }

  function pickSyncQuestion(store) {
    const catId = store.state.syncCatId || "food";
    const pool = SYNC_QUESTIONS.filter((q) => q.catId === catId);
    const q = pickRandom(pool) || pickRandom(SYNC_QUESTIONS);
    store.state.syncQId = q ? q.id : null;
    store.state.syncPick = null;
    saveStore(store);
    renderSyncQuestion(store);
    renderSyncPick(store);
  }

  function renderSyncPick(store) {
    const line = document.getElementById("syncPickLine");
    if (line) line.textContent = `已选：${store.state.syncPick ? store.state.syncPick : "—"}`;
    const aBtn = document.getElementById("btnPickA");
    const bBtn = document.getElementById("btnPickB");
    if (aBtn) aBtn.classList.toggle("is-selected", store.state.syncPick === "A");
    if (bBtn) bBtn.classList.toggle("is-selected", store.state.syncPick === "B");
  }

  function migrateOldData(store) {
    // 如果之前保存过旧版本（回答/足迹），这里不做强制删除，只保证新结构可运行
    if (!store.room) store.room = { id: "" };
    if (!store.state) store.state = {};
    if (!store.prefs) store.prefs = { tagFilter: TAGS.map((t) => t.id) };
    if (!Array.isArray(store.prefs.tagFilter) || !store.prefs.tagFilter.length) store.prefs.tagFilter = TAGS.map((t) => t.id);

    if (store.state.qMode !== "talk" && store.state.qMode !== "truth" && store.state.qMode !== "dare") store.state.qMode = "talk";
    if (typeof store.state.currentQId !== "string") store.state.currentQId = null;
    if (typeof store.state.currentTruthId !== "string") store.state.currentTruthId = null;
    if (typeof store.state.currentDareId !== "string") store.state.currentDareId = null;

    if (typeof store.state.syncCatId !== "string") store.state.syncCatId = "food";
    if (typeof store.state.syncQId !== "string") store.state.syncQId = null;
    if (store.state.syncPick !== "A" && store.state.syncPick !== "B") store.state.syncPick = null;

    if (!store.state.cardDeal || typeof store.state.cardDeal !== "object") store.state.cardDeal = { my: null, their: null, flipped: false };
    if (typeof store.state.cardDeal.flipped !== "boolean") store.state.cardDeal.flipped = false;

    if (!Array.isArray(store.rounds)) store.rounds = [];
  }

  function buildInviteLink(store) {
    const base = `${location.origin}${location.pathname}`;
    return `${base}#room=${store.room.id}`;
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // ignore
    }
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }

  function init() {
    const store = loadStore();
    migrateOldData(store);
    ensureRoom(store);
    saveStore(store);

    renderHeader(store);
    renderTags(store);
    renderCurrentQuestion(store);
    renderHistory(store);
    renderSettings(store);
    renderSyncCats(store);
    if (!store.state.syncQId) pickSyncQuestion(store);
    else renderSyncQuestion(store);
    renderSyncPick(store);

    // Tab navigation
    $$(".tabbar .tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tab = btn.getAttribute("data-tab");
        setActiveTab(tab);
        if (tab === "history") renderHistory(store);
        if (tab === "settings") renderSettings(store);
      });
    });

    // Invite
    $("#btnInvite").addEventListener("click", async () => {
      const link = buildInviteLink(store);
      const ok = await copyText(link);
      $("#inviteHint").textContent = ok ? "已复制邀请链接。" : `复制失败，请手动复制：${link}`;
      window.setTimeout(() => {
        $("#inviteHint").textContent = "不做同步：链接用于让对方进入同一房间号。";
      }, 2600);
    });

    // Question module
    const qModeSeg = document.getElementById("qModeSeg");
    if (qModeSeg) {
      qModeSeg.querySelectorAll(".seg__btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const val = btn.getAttribute("data-value");
          const mode = val === "truth" ? "truth" : val === "dare" ? "dare" : "talk";
          store.state.qMode = mode;
          qModeSeg.querySelectorAll(".seg__btn").forEach((b) => {
            b.classList.toggle("seg__btn--active", b.getAttribute("data-value") === mode);
          });
          saveStore(store);
          renderCurrentQuestion(store);
        });
      });
      qModeSeg.querySelectorAll(".seg__btn").forEach((b) => {
        b.classList.toggle("seg__btn--active", b.getAttribute("data-value") === (store.state.qMode || "talk"));
      });
    }

    const btnDrawQ = document.getElementById("btnDrawQ");
    if (btnDrawQ) {
      btnDrawQ.addEventListener("click", () => drawQuestion(store));
    }
    const qCard = document.getElementById("qCard");
    if (qCard) {
      qCard.addEventListener("click", () => drawQuestion(store));
      qCard.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          drawQuestion(store);
        }
      });
    }

    // Dice game (throw animation + record)
    const diceEl = document.getElementById("dice");
    const diceStage = document.getElementById("diceStage");
    let diceBusy = false;
    const doRoll = () => {
      if (diceBusy || !diceEl) return;
      diceBusy = true;
      const roll = Math.floor(Math.random() * 6) + 1;
      diceEl.classList.add("is-throwing");
      window.setTimeout(() => {
        diceEl.classList.remove("is-throwing");
        diceEl.setAttribute("data-face", String(roll));
        const round = { id: uniqId("r"), game: "dice", detail: { roll }, createdAt: nowIso() };
        applyRound(store, round);
        renderHistory(store);
        renderSettings(store);
        setResult("diceInlineResult", `点数：${roll}`, "ok");
        $("#diceBackMeta").textContent = "已记录到战绩";
        setResult("diceBackResult", `点数：${roll}`, "ok");
        diceBusy = false;
      }, 920);
    };
    $("#btnRollDice").addEventListener("click", doRoll);
    if (diceStage) {
      diceStage.addEventListener("click", doRoll);
      diceStage.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          doRoll();
        }
      });
    }

    // Cards game (deal two -> show both cards -> record only)
    const syncCat = /** @type {HTMLSelectElement|null} */ (document.getElementById("syncCat"));
    const SUITS = [
      { s: "♠", red: false },
      { s: "♥", red: true },
      { s: "♦", red: true },
      { s: "♣", red: false },
    ];
    const rankText = (v) => (v === 1 ? "A" : v === 11 ? "J" : v === 12 ? "Q" : v === 13 ? "K" : String(v));
    const newCard = () => {
      const v = Math.floor(Math.random() * 13) + 1;
      const suit = SUITS[Math.floor(Math.random() * SUITS.length)];
      return { v, r: rankText(v), s: suit.s, red: suit.red };
    };
    const renderCards = () => {
      const my = store.state.cardDeal.my;
      const their = store.state.cardDeal.their;
      const hasDeal = !!my && !!their;
      const flipped = hasDeal && !!store.state.cardDeal.flipped;
      const myEl = document.getElementById("myCard");
      const theirEl = document.getElementById("theirCard");
      if (myEl) myEl.classList.toggle("hidden", !hasDeal);
      if (theirEl) theirEl.classList.toggle("hidden", !hasDeal);
      if (myEl) {
        myEl.classList.toggle("pcard--up", flipped);
        myEl.classList.toggle("pcard--down", !flipped);
        myEl.classList.toggle("pcard--red", !!(my && my.red));
      }
      if (theirEl) {
        theirEl.classList.toggle("pcard--up", flipped);
        theirEl.classList.toggle("pcard--down", !flipped);
        theirEl.classList.toggle("pcard--red", !!(their && their.red));
      }
      const mr = document.getElementById("myRank");
      const ms = document.getElementById("mySuit");
      const tr = document.getElementById("theirRank");
      const ts = document.getElementById("theirSuit");
      if (mr) mr.textContent = my ? my.r : "—";
      if (ms) ms.textContent = my ? my.s : "—";
      if (tr) tr.textContent = their ? their.r : "—";
      if (ts) ts.textContent = their ? their.s : "—";
    };
    const playDealAnimation = () => {
      const pile = document.getElementById("cardPile");
      const myEl = document.getElementById("myCard");
      const theirEl = document.getElementById("theirCard");
      if (pile) {
        pile.classList.remove("is-dealing");
        void pile.offsetWidth;
        pile.classList.add("is-dealing");
        window.setTimeout(() => pile.classList.remove("is-dealing"), 520);
      }
      [myEl, theirEl].forEach((el) => {
        if (!el) return;
        el.classList.remove("is-dealing");
        void el.offsetWidth;
        el.classList.add("is-dealing");
        window.setTimeout(() => el.classList.remove("is-dealing"), 560);
      });
    };
    const dealTwo = () => {
      playDealAnimation();
      store.state.cardDeal.my = newCard();
      store.state.cardDeal.their = newCard();
      store.state.cardDeal.flipped = true;
      saveStore(store);
      renderCards();

      const my = store.state.cardDeal.my;
      const their = store.state.cardDeal.their;
      const round = {
        id: uniqId("r"),
        game: "cards",
        detail: { my: `${my.r}${my.s}`, their: `${their.r}${their.s}`, outcome: "自行判断" },
        createdAt: nowIso(),
      };
      applyRound(store, round);
      renderHistory(store);
      renderSettings(store);
    };
    const dealBtn = document.getElementById("btnDealCards");
    if (dealBtn) dealBtn.addEventListener("click", dealTwo);
    renderCards();

    // 这里不再弹出“抽牌结果”背面页，结果自行判断

    // RPS game (animation -> reveal -> record)
    const RPS = [
      { id: "rock", name: "石头", icon: "✊" },
      { id: "paper", name: "布", icon: "🖐" },
      { id: "scissors", name: "剪刀", icon: "✌" },
    ];
    let rpsBusy = false;
    const renderRps = (my, their) => {
      const myIcon = document.getElementById("rpsMyIcon");
      const theirIcon = document.getElementById("rpsTheirIcon");
      if (myIcon) myIcon.textContent = my ? my.icon : "—";
      if (theirIcon) theirIcon.textContent = their ? their.icon : "—";
    };
    const shakeRps = (running) => {
      const myShake = document.getElementById("rpsShakeMy");
      const theirShake = document.getElementById("rpsShakeTheir");
      const stage = document.getElementById("rpsStage");
      if (myShake) {
        myShake.textContent = running ? "🤜" : "✊";
        myShake.classList.toggle("is-shaking", running);
      }
      if (theirShake) {
        theirShake.textContent = running ? "🤛" : "✊";
        theirShake.classList.toggle("is-shaking", running);
      }
      if (stage) {
        stage.classList.remove("is-bursting");
        if (!running) {
          void stage.offsetWidth;
          stage.classList.add("is-bursting");
          window.setTimeout(() => stage.classList.remove("is-bursting"), 420);
        }
      }
    };
    const doRps = () => {
      if (rpsBusy) return;
      rpsBusy = true;
      renderRps(null, null);
      shakeRps(true);
      window.setTimeout(() => {
        const my = RPS[Math.floor(Math.random() * RPS.length)];
        const their = RPS[Math.floor(Math.random() * RPS.length)];
        shakeRps(false);
        renderRps(my, their);

        let outcome = "平局";
        if (
          (my.id === "rock" && their.id === "scissors") ||
          (my.id === "paper" && their.id === "rock") ||
          (my.id === "scissors" && their.id === "paper")
        ) {
          outcome = "我赢";
        } else if (my.id !== their.id) {
          outcome = "对方赢";
        }

        const round = {
          id: uniqId("r"),
          game: "rps",
          detail: { my: my.name, their: their.name, outcome },
          createdAt: nowIso(),
        };
        applyRound(store, round);
        renderHistory(store);
        renderSettings(store);
        setResult("rpsInlineResult", `我：${my.name}\n对方：${their.name}\n结果：${outcome}`, "ok");
        $("#rpsBackMeta").textContent = "已记录到战绩";
        setResult("rpsBackResult", `我：${my.name}\n对方：${their.name}\n结果：${outcome}`, "ok");
        rpsBusy = false;
      }, 1100);
    };

    const btnRpsRandom = document.getElementById("btnRpsRandom");
    if (btnRpsRandom) btnRpsRandom.addEventListener("click", doRps);
    renderRps(null, null);
    shakeRps(false);

    const betSticker = document.getElementById("betSticker");
    if (betSticker) {
      betSticker.textContent = `今日赌注：${BET_TOPICS[Math.floor(Math.random() * BET_TOPICS.length)]}`;
    }

    if (syncCat) {
      syncCat.addEventListener("change", () => {
        store.state.syncCatId = syncCat.value || "life";
        saveStore(store);
        pickSyncQuestion(store);
      });
    }
    $("#btnSyncNextQ").addEventListener("click", () => pickSyncQuestion(store));
    const pickA = () => {
      store.state.syncPick = "A";
      saveStore(store);
      renderSyncPick(store);
    };
    const pickB = () => {
      store.state.syncPick = "B";
      saveStore(store);
      renderSyncPick(store);
    };
    const btnA = document.getElementById("btnPickA");
    const btnB = document.getElementById("btnPickB");
    if (btnA) btnA.addEventListener("click", pickA);
    if (btnB) btnB.addEventListener("click", pickB);
    $("#btnSyncSave").addEventListener("click", () => {
      const q = store.state.syncQId ? SYNC_QUESTIONS.find((x) => x.id === store.state.syncQId) : null;
      if (!q) {
        setResult("syncBackResult", "没有题目，请换一题。", "bad");
        return;
      }
      if (!store.state.syncPick) {
        setResult("syncBackResult", "请先点 A 或 B。", "bad");
        return;
      }
      const round = { id: uniqId("r"), game: "sync", detail: { a: q.a, b: q.b, pick: store.state.syncPick }, createdAt: nowIso() };
      applyRound(store, round);
      renderHistory(store);
      renderSettings(store);
      $("#syncBackMeta").textContent = "已记录到战绩";
      setResult("syncBackResult", `题目：A ${q.a} / B ${q.b}\n你的选择：${store.state.syncPick}`, "ok");
      backCard("syncCard");
    });

    // Card back controls
    const bindBack = (backBtn, againBtn, cardId, primaryBtnId) => {
      const b = document.getElementById(backBtn);
      if (b) b.addEventListener("click", () => frontCard(cardId));
      const a = document.getElementById(againBtn);
      if (a)
        a.addEventListener("click", () => {
          frontCard(cardId);
          const p = document.getElementById(primaryBtnId);
          if (p) p.focus();
        });
    };
    bindBack("btnDiceBack", "btnDiceAgain", "diceCard", "btnRollDice");
    bindBack("btnCardBack", "btnCardAgain", "cardsCard", "btnDealCards");
    bindBack("btnRpsBack", "btnRpsAgain", "rpsCard", "btnRpsRandom");
    bindBack("btnSyncBack", "btnSyncAgain", "syncCard", "btnSyncSave");

    // Export / Import
    $("#btnExport").addEventListener("click", () => {
      const safeName = store.profile.nickname ? store.profile.nickname : "me";
      const fn = `play-box_${safeName}_${new Date().toISOString().slice(0, 10)}.json`;
      downloadJson(fn, store);
    });

    $("#importFile").addEventListener("change", async (e) => {
      const input = /** @type {HTMLInputElement} */ (e.target);
      const f = input.files && input.files[0];
      input.value = "";
      if (!f) return;
      try {
        const text = await f.text();
        const parsed = JSON.parse(text);
        const merged = loadStore();
        // 最小化风险：只导入我们认识的字段
        if (parsed && typeof parsed === "object") {
          if (parsed.profile && typeof parsed.profile === "object") {
            merged.profile.idType = parsed.profile.idType === "wechat" ? "wechat" : "phone";
            merged.profile.nickname = typeof parsed.profile.nickname === "string" ? parsed.profile.nickname : merged.profile.nickname;
          }
          if (parsed.state && typeof parsed.state === "object") {
            if (parsed.state.qMode === "talk" || parsed.state.qMode === "truth" || parsed.state.qMode === "dare") merged.state.qMode = parsed.state.qMode;
            if (typeof parsed.state.currentQId === "string") merged.state.currentQId = parsed.state.currentQId;
            if (typeof parsed.state.currentTruthId === "string") merged.state.currentTruthId = parsed.state.currentTruthId;
            if (typeof parsed.state.currentDareId === "string") merged.state.currentDareId = parsed.state.currentDareId;
            if (typeof parsed.state.syncCatId === "string") merged.state.syncCatId = parsed.state.syncCatId;
            if (typeof parsed.state.syncQId === "string") merged.state.syncQId = parsed.state.syncQId;
            if (parsed.state.syncPick === "A" || parsed.state.syncPick === "B") merged.state.syncPick = parsed.state.syncPick;
          }
          if (parsed.room && typeof parsed.room === "object") {
            merged.room.id = typeof parsed.room.id === "string" ? parsed.room.id : merged.room.id;
          }
          if (Array.isArray(parsed.rounds)) {
            merged.rounds = parsed.rounds.filter((r) => r && typeof r === "object" && typeof r.game === "string");
          }
        }
        saveStore(merged);
        // 用新 store 刷新页面状态
        const fresh = loadStore();
        store.profile = fresh.profile;
        store.state = fresh.state;
        store.room = fresh.room;
        store.rounds = fresh.rounds;
        ensureRoom(store);
        saveStore(store);
        renderHeader(store);
        renderHistory(store);
        renderSettings(store);
        renderSyncCats(store);
        if (!store.state.syncQId) pickSyncQuestion(store);
        else renderSyncQuestion(store);
        renderSyncPick(store);
      } catch {
        // 忽略导入失败
      }
    });

    // Settings actions
    $("#btnReset").addEventListener("click", () => {
      const ok = window.confirm("确定清空本机数据？清空后不可恢复。");
      if (!ok) return;
      localStorage.removeItem(STORAGE_KEY);
      const fresh = defaultStore();
      saveStore(fresh);
      store.profile = fresh.profile;
      store.state = fresh.state;
      store.room = fresh.room;
      store.rounds = fresh.rounds;
      ensureRoom(store);
      saveStore(store);
      renderHeader(store);
      renderHistory(store);
      renderSettings(store);
      setActiveTab("play");
      setResult("diceBackResult", "—", "ok");
      setResult("cardBackResult", "—", "ok");
      setResult("syncBackResult", "—", "ok");
      setResult("rpsBackResult", "—", "ok");
      frontCard("diceCard");
      frontCard("cardsCard");
      frontCard("rpsCard");
      frontCard("syncCard");
    });

    $("#btnRename").addEventListener("click", () => {
      openModal();
    });

    // Login modal
    $("#btnQuickLogin").addEventListener("click", () => openModal());
    $("#loginMask").addEventListener("click", () => closeModal());
    $("#btnSkipLogin").addEventListener("click", () => closeModal());

    $$("#idTypeSeg .seg__btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = btn.getAttribute("data-value") === "wechat" ? "wechat" : "phone";
        store.profile.idType = val;
        setActiveSeg(val);
      });
    });

    $("#btnSaveLogin").addEventListener("click", () => {
      const nick = clampText($("#nicknameInput").value).slice(0, 20);
      store.profile.nickname = nick;
      saveStore(store);
      renderSettings(store);
      renderHistory(store);
      closeModal();
    });

    // hydrate modal UI
    setActiveSeg(store.profile.idType);
    $("#nicknameInput").value = store.profile.nickname || "";

    // first run: ask for identity softly
    if (!store.profile.nickname) {
      window.setTimeout(() => openModal(), 280);
    }
  }

  window.addEventListener("DOMContentLoaded", init);
})();

