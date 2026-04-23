(() => {
  "use strict";

  const STORAGE_KEY = "couple_play_box_v1";
  const DEFAULT_BALANCE = 200;
  const MAX_TEXT_LEN = 120;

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
  ];

  /** @type {const} */
  const SYNC_CATS = [
    { id: "food", name: "食物" },
    { id: "drink", name: "饮料" },
    { id: "travel", name: "出行" },
    { id: "movie", name: "电影" },
    { id: "daily", name: "日常" },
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
   *  wallet:{balance:number},
   *  prefs:{tagFilter:string[]},
   *  state:{syncJudge:boolean|null, currentQId:string|null, syncCatId:string, syncQId:string|null},
   *  rounds:Array<{id:string, game:"dice"|"cards"|"sync", bet:number, delta:number, detail:any, createdAt:string}>,
   * }}
   */
  function defaultStore() {
    return {
      profile: { idType: "phone", nickname: "" },
      room: { id: "" },
      wallet: { balance: DEFAULT_BALANCE },
      prefs: { tagFilter: TAGS.map((t) => t.id) },
      state: { syncJudge: null, currentQId: null, syncCatId: "food", syncQId: null },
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
        wallet: { ...base.wallet, ...(parsed.wallet || {}) },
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

  function parseBet(s) {
    const n = Math.floor(Number(String(s || "").replace(/[^\d]/g, "")));
    if (!Number.isFinite(n) || n <= 0) return 0;
    return n;
  }

  function ensureBet(store, bet) {
    if (bet <= 0) return { ok: false, reason: "下注必须大于 0。" };
    if (bet > store.wallet.balance) return { ok: false, reason: "筹码不足。" };
    return { ok: true, reason: "" };
  }

  function applyRound(store, round) {
    store.wallet.balance = Math.max(0, Math.floor(store.wallet.balance + round.delta));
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
    $("#balanceText").textContent = String(store.wallet.balance);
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
    const q = store.state.currentQId ? byId(QUESTIONS, store.state.currentQId) : null;
    const card = $("#qCard");
    const tag = $("#qTag");
    const text = $("#qText");
    const meta = $("#qMeta");
    const hint = $("#qHint");
    if (!card || !tag || !text || !meta || !hint) return;

    if (!q) {
      card.dataset.state = "idle";
      tag.textContent = "—";
      text.textContent = "—";
      meta.textContent = "—";
      hint.textContent = "点击“抽一题”，翻出一个共同话题。";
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
    const allow = new Set(store.prefs.tagFilter || TAGS.map((t) => t.id));
    const pool = QUESTIONS.filter((q) => allow.has(q.tagId));
    const q = pickRandom(pool);
    if (!q) return;
    store.state.currentQId = q.id;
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
    return "默契押注";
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
      const sign = r.delta > 0 ? "+" : "";
      title.textContent = `${gameName(r.game)} · 下注 ${r.bet} · 结算 ${sign}${r.delta}`;

      const meta = document.createElement("div");
      meta.className = "item__meta";
      meta.textContent = `${formatTime(r.createdAt)} · 余额 ${store.wallet.balance}`;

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
      if (d.mode === "bigsmall") return `模式：大小单双\n选择：${d.pick}\n点数：${d.roll}\n判定：${d.win ? "赢" : "输"}`;
      return `模式：点数\n选择：${d.pick}\n点数：${d.roll}\n判定：${d.win ? "赢" : "输"}`;
    }
    if (r.game === "cards") {
      return `我：${d.my}\n对方：${d.their}\n结果：${d.outcome}`;
    }
    return `题目：A ${d.a} / B ${d.b}\n我选：${d.minePick}\n对方选：${d.theirPick}\n押：${d.pick}\n判定：${d.judge ? "一致" : "不一致"}\n结果：${d.win ? "赢" : "输"}`;
  }

  function renderSettings(store) {
    $("#setIdType").textContent = store.profile.idType === "wechat" ? "微信" : "手机号";
    $("#setNickname").textContent = store.profile.nickname ? store.profile.nickname : "未设置";
    $("#setRoom").textContent = store.room.id || "—";
    $("#setBalance").textContent = String(store.wallet.balance);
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

  function normalizeForSync(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/\s+/g, "");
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
  }

  function pickSyncQuestion(store) {
    const catId = store.state.syncCatId || "food";
    const pool = SYNC_QUESTIONS.filter((q) => q.catId === catId);
    const q = pickRandom(pool) || pickRandom(SYNC_QUESTIONS);
    store.state.syncQId = q ? q.id : null;
    store.state.syncJudge = null;
    saveStore(store);
    renderSyncQuestion(store);
    rerunSyncJudge(store);
  }

  function rerunSyncJudge(store) {
    const minePick = /** @type {HTMLSelectElement|null} */ (document.getElementById("syncMinePick"));
    const theirPick = /** @type {HTMLSelectElement|null} */ (document.getElementById("syncTheirPick"));
    const line = document.getElementById("syncJudgeLine");
    if (!minePick || !theirPick || !line) return;
    const m = normalizeForSync((minePick.value || "A").toUpperCase());
    const t = normalizeForSync((theirPick.value || "A").toUpperCase());
    const judge = m === t;
    store.state.syncJudge = judge;
    saveStore(store);
    line.textContent = `判定：${judge ? "一致" : "不一致"}`;
  }

  function migrateOldData(store) {
    // 如果之前保存过旧版本（回答/足迹），这里不做强制删除，只保证新结构可运行
    if (!store.wallet || typeof store.wallet.balance !== "number") store.wallet = { balance: DEFAULT_BALANCE };
    if (!store.room) store.room = { id: "" };
    if (!store.state) store.state = { syncJudge: null };
    if (!store.prefs) store.prefs = { tagFilter: TAGS.map((t) => t.id) };
    if (!Array.isArray(store.prefs.tagFilter) || !store.prefs.tagFilter.length) store.prefs.tagFilter = TAGS.map((t) => t.id);
    if (typeof store.state.currentQId !== "string") store.state.currentQId = null;
    if (typeof store.state.syncCatId !== "string") store.state.syncCatId = "food";
    if (typeof store.state.syncQId !== "string") store.state.syncQId = null;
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
    rerunSyncJudge(store);

    // Tab navigation
    $$(".tabbar .tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tab = btn.getAttribute("data-tab");
        setActiveTab(tab);
        if (tab === "history") renderHistory(store);
        if (tab === "settings") renderSettings(store);
      });
    });

    // Invite & wallet
    $("#btnInvite").addEventListener("click", async () => {
      const link = buildInviteLink(store);
      const ok = await copyText(link);
      $("#inviteHint").textContent = ok ? "已复制邀请链接。" : `复制失败，请手动复制：${link}`;
      window.setTimeout(() => {
        $("#inviteHint").textContent = "不做同步：链接用于让对方进入同一房间号。";
      }, 2600);
    });

    $("#btnAddChips").addEventListener("click", () => {
      const raw = window.prompt("补充多少筹码？", "100");
      const add = parseBet(raw);
      if (!add) return;
      store.wallet.balance = Math.max(0, Math.floor(store.wallet.balance + add));
      saveStore(store);
      renderHeader(store);
      renderSettings(store);
    });

    $("#btnResetChips").addEventListener("click", () => {
      const ok = window.confirm("确定重置筹码为默认值？");
      if (!ok) return;
      store.wallet.balance = DEFAULT_BALANCE;
      saveStore(store);
      renderHeader(store);
      renderSettings(store);
    });

    // Question module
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

    // Dice game
    const diceMode = /** @type {HTMLSelectElement} */ ($("#diceMode"));
    const dicePickBigSmall = $("#dicePickBigSmall");
    const dicePickPoint = $("#dicePickPoint");
    const syncDiceModeUI = () => {
      const m = diceMode.value;
      dicePickBigSmall.classList.toggle("hidden", m !== "bigsmall");
      dicePickPoint.classList.toggle("hidden", m !== "point");
    };
    diceMode.addEventListener("change", syncDiceModeUI);
    syncDiceModeUI();

    $("#btnRollDice").addEventListener("click", () => {
      const bet = parseBet($("#diceBet").value);
      const chk = ensureBet(store, bet);
      if (!chk.ok) {
        setResult("diceBackResult", `筹码：${chk.reason}`, "bad");
        return;
      }
      const mode = diceMode.value === "point" ? "point" : "bigsmall";
      const roll = Math.floor(Math.random() * 6) + 1;
      let win = false;
      let pick = "";
      let delta = 0;
      if (mode === "bigsmall") {
        pick = /** @type {HTMLSelectElement} */ ($("#dicePickBS")).value === "small" ? "小" : "大";
        const isBig = roll >= 4;
        win = (pick === "大" && isBig) || (pick === "小" && !isBig);
        delta = win ? bet : -bet;
      } else {
        pick = String((/** @type {HTMLSelectElement} */ ($("#dicePickP"))).value);
        win = String(roll) === pick;
        // 点数倍率更高
        delta = win ? bet * 5 : -bet;
      }
      const round = {
        id: uniqId("r"),
        game: "dice",
        bet,
        delta,
        detail: { mode, pick, roll, win },
        createdAt: nowIso(),
      };
      applyRound(store, round);
      renderHeader(store);
      renderSettings(store);
      $("#diceBackMeta").textContent = `下注 ${bet} · ${mode === "point" ? "点数×5" : "大小×1"}`;
      setResult(
        "diceBackResult",
        `掷出：${roll}\n选择：${pick}\n结算：${win ? "赢" : "输"}（${delta > 0 ? "+" : ""}${delta}）\n余额：${store.wallet.balance}`,
        win ? "ok" : "bad"
      );
      backCard("diceCard");
    });

    // Cards game
    $("#btnDrawCards").addEventListener("click", () => {
      const bet = parseBet($("#cardBet").value);
      const chk = ensureBet(store, bet);
      if (!chk.ok) {
        setResult("cardBackResult", `筹码：${chk.reason}`, "bad");
        return;
      }
      const my = Math.floor(Math.random() * 13) + 1;
      const their = Math.floor(Math.random() * 13) + 1;
      let outcome = "平局";
      let delta = 0;
      if (my > their) {
        outcome = "我赢";
        delta = bet;
      } else if (my < their) {
        outcome = "我输";
        delta = -bet;
      } else {
        delta = 0;
      }
      const round = {
        id: uniqId("r"),
        game: "cards",
        bet,
        delta,
        detail: { my, their, outcome },
        createdAt: nowIso(),
      };
      applyRound(store, round);
      renderHeader(store);
      renderSettings(store);
      $("#cardBackMeta").textContent = `下注 ${bet} · 平局 0`;
      setResult(
        "cardBackResult",
        `我：${my}\n对方：${their}\n结果：${outcome}\n结算：${delta > 0 ? "+" : ""}${delta}\n余额：${store.wallet.balance}`,
        delta >= 0 ? "ok" : "bad"
      );
      backCard("cardsCard");
    });

    // Sync bet game
    const syncCat = /** @type {HTMLSelectElement|null} */ (document.getElementById("syncCat"));
    if (syncCat) {
      syncCat.addEventListener("change", () => {
        store.state.syncCatId = syncCat.value || "food";
        saveStore(store);
        pickSyncQuestion(store);
      });
    }
    const minePick = document.getElementById("syncMinePick");
    const theirPick = document.getElementById("syncTheirPick");
    if (minePick) minePick.addEventListener("change", () => rerunSyncJudge(store));
    if (theirPick) theirPick.addEventListener("change", () => rerunSyncJudge(store));
    $("#btnSyncNextQ").addEventListener("click", () => pickSyncQuestion(store));
    $("#btnSyncJudgeAuto").addEventListener("click", () => rerunSyncJudge(store));
    $("#btnSyncFlipJudge").addEventListener("click", () => {
      if (store.state.syncJudge === null) {
        rerunSyncJudge(store);
        if (store.state.syncJudge === null) return;
      }
      store.state.syncJudge = !store.state.syncJudge;
      saveStore(store);
      $("#syncJudgeLine").textContent = `判定：${store.state.syncJudge ? "一致" : "不一致"}`;
    });
    $("#btnSyncSettle").addEventListener("click", () => {
      const q = store.state.syncQId ? SYNC_QUESTIONS.find((x) => x.id === store.state.syncQId) : null;
      if (!q) {
        setResult("syncBackResult", "没有题目，请换一题。", "bad");
        return;
      }
      if (store.state.syncJudge === null) rerunSyncJudge(store);
      if (store.state.syncJudge === null) {
        setResult("syncBackResult", "无法判定。", "bad");
        return;
      }
      const bet = parseBet($("#syncBet").value);
      const chk = ensureBet(store, bet);
      if (!chk.ok) {
        setResult("syncBackResult", `筹码：${chk.reason}`, "bad");
        return;
      }
      const pick = (/** @type {HTMLSelectElement} */ ($("#syncPick"))).value === "yes" ? "会一致" : "不会一致";
      const judge = !!store.state.syncJudge;
      const predicted = pick === "会一致";
      const win = predicted === judge;
      const delta = win ? bet : -bet;
      const minePickV = (/** @type {HTMLSelectElement} */ (document.getElementById("syncMinePick"))).value.toUpperCase();
      const theirPickV = (/** @type {HTMLSelectElement} */ (document.getElementById("syncTheirPick"))).value.toUpperCase();
      const round = {
        id: uniqId("r"),
        game: "sync",
        bet,
        delta,
        detail: { a: q.a, b: q.b, minePick: minePickV, theirPick: theirPickV, pick, judge, win },
        createdAt: nowIso(),
      };
      applyRound(store, round);
      renderHeader(store);
      renderSettings(store);
      $("#syncBackMeta").textContent = `下注 ${bet} · 一致×1`;
      setResult(
        "syncBackResult",
        `题目：A ${q.a} / B ${q.b}\n我选：${minePickV}\n对方选：${theirPickV}\n判定：${judge ? "一致" : "不一致"}\n你押：${pick}\n结算：${win ? "赢" : "输"}（${delta > 0 ? "+" : ""}${delta}）\n余额：${store.wallet.balance}`,
        win ? "ok" : "bad"
      );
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
    bindBack("btnCardBack", "btnCardAgain", "cardsCard", "btnDrawCards");
    bindBack("btnSyncBack", "btnSyncAgain", "syncCard", "btnSyncSettle");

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
            merged.state.syncJudge = typeof parsed.state.syncJudge === "boolean" ? parsed.state.syncJudge : null;
          }
          if (parsed.room && typeof parsed.room === "object") {
            merged.room.id = typeof parsed.room.id === "string" ? parsed.room.id : merged.room.id;
          }
          if (parsed.wallet && typeof parsed.wallet === "object") {
            merged.wallet.balance = typeof parsed.wallet.balance === "number" ? parsed.wallet.balance : merged.wallet.balance;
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
        store.wallet = fresh.wallet;
        store.rounds = fresh.rounds;
        ensureRoom(store);
        saveStore(store);
        renderHeader(store);
        renderHistory(store);
        renderSettings(store);
        rerunSyncJudge(store);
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
      store.wallet = fresh.wallet;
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
      frontCard("diceCard");
      frontCard("cardsCard");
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

