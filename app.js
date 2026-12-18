// Khởi động, chuyển màn hình, phím tắt
const App = {
  view: "home",
  show(v) {
    this.view = v;
    document.querySelectorAll(".view").forEach(s => s.classList.toggle("hidden", s.id !== "v-" + v));
    document.querySelectorAll(".tabs button").forEach(b =>
      b.classList.toggle("on", b.dataset.view === v || ((v === "quiz" || v === "result") && b.dataset.view === "home")));
    if (v === "home") this.refreshHome();
    if (v === "words") Words.render();
    if (v === "awards") this.awards();
    window.scrollTo(0, 0);
  },
  pool() {
    const s = U.$("scope").value, all = Store.allWords();
    if (s === "all") return all;
    if (s === "custom") return Store.data.custom;
    if (s === "weak") return all.filter(w => (Store.data.stats[w.id] || {}).no > 0);
    if (s.startsWith("day:")) return Store.data.custom.filter(w => (w.day || "") === s.slice(4));
    return all.filter(w => w.list === +s);
  },
  // các ngày đã thêm từ (mới nhất trước)
  dayKeys() { return [...new Set(Store.data.custom.map(w => w.day || ""))].sort().reverse(); },
  // tạo lại danh sách "Nhóm từ" kèm số từ, có chia theo ngày thêm
  buildScope() {
    const sel = U.$("scope"), keep = sel.value || "all", all = Store.allWords(), c = Store.data.custom;
    const weak = all.filter(w => (Store.data.stats[w.id] || {}).no > 0).length;
    const opts = [
      ["all", `Tất cả (${all.length} từ)`],
      ["1", `Danh sách 1 (${all.filter(w => w.list === 1).length})`],
      ["2", `Danh sách 2 (${all.filter(w => w.list === 2).length})`],
      ["custom", `Từ tôi tự thêm (${c.length})`],
      ["weak", `Từ hay sai (${weak})`]
    ];
    this.dayKeys().forEach(k => opts.push(["day:" + k, `📅 Thêm ngày ${Words.fmtDay(k)} (${c.filter(w => (w.day || "") === k).length})`]));
    sel.innerHTML = opts.map(([v, t]) => `<option value="${v}">${t}</option>`).join("");
    sel.value = opts.some(o => o[0] === keep) ? keep : "all";
  },
  // số câu thay đổi theo số từ của nhóm đang chọn
  buildCount() {
    const sel = U.$("count"), keep = sel.value || "10", n = this.pool().length;
    const opts = [5, 10, 20, 30, 50, 100].filter(x => x < n).map(x => [String(x), `${x} câu`]);
    opts.push(["0", `Tất cả (${n} câu)`]);
    sel.innerHTML = opts.map(([v, t]) => `<option value="${v}">${t}</option>`).join("");
    sel.value = opts.some(o => o[0] === keep) ? keep : (opts.some(o => o[0] === "10") ? "10" : "0");
  },
  refreshHome() { this.buildScope(); this.buildCount(); },
  awards() {
    const s = Store.data, lv = Rewards.level();
    const acc = s.answered ? Math.round(s.correct / s.answered * 100) : 0;
    const stat = (n, t) => `<div class="stat"><b>${n}</b>${t}</div>`;
    U.$("v-awards").innerHTML = `
      <h2>Thống kê</h2>
      <div class="stats">${stat("🔥 " + s.streak, "Chuỗi ngày hiện tại")}${stat("🏆 " + s.bestStreak, "Chuỗi dài nhất")}
        ${stat("Lv " + lv, s.xp + " XP")}${stat("🪙 " + s.coins, "Xu")}${stat(s.correct, "Câu đúng")}
        ${stat(acc + "%", "Độ chính xác")}${stat("⚡ " + s.bestCombo, "Combo cao nhất")}${stat(Store.allWords().length, "Số từ")}</div>
      <h2>Huy hiệu (${s.badges.length}/${BADGES.length})</h2>
      <div class="badges">${BADGES.map(b => `<div class="badge ${s.badges.includes(b.id) ? "" : "lock"}">
        <div class="ic">${b.icon}</div><b>${b.name}</b><small>${b.desc}</small></div>`).join("")}</div>`;
  },
  init() {
    Store.load();
    Rewards.header();
    Words.init();
    this.refreshHome();
    U.$("scope").onchange = () => this.buildCount();
    U.$("modes").innerHTML = Object.entries(MODES).map(([k, m]) =>
      `<button class="mode" data-mode="${k}" style="--c:${m.color}"><div class="ic">${m.icon}</div><b>${m.name}</b><span>${m.desc}</span></button>`).join("");
    U.$("modes").onclick = e => {
      const b = e.target.closest("[data-mode]");
      if (b) Quiz.start(b.dataset.mode, this.pool(), +U.$("count").value, U.$("strip").checked);
    };
    document.querySelectorAll(".tabs button").forEach(b => b.onclick = () => this.show(b.dataset.view));
    document.addEventListener("click", e => {
      const b = e.target.closest("[data-a]");
      if (b) Quiz.act(b.dataset.a, b);
    });
    // Enter = chấm / sang câu tiếp, số 1-4 chọn đáp án, Space lật thẻ
    document.addEventListener("keydown", e => {
      if (this.view !== "quiz") return;
      if (e.key === "Enter") { e.preventDefault(); Quiz.enter(); }
      else if (Quiz.mode === "mc" && /^[1-4]$/.test(e.key)) Quiz.pick(+e.key - 1);
      else if (Quiz.mode === "flash" && e.key === " ") { e.preventDefault(); Quiz.flip(); }
      else if (Quiz.mode === "flash" && Quiz.flipped && e.key === "1") Quiz.know(false);
    });
  }
};
App.init();

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
