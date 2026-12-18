// Lưu dữ liệu trong localStorage của trình duyệt
const Store = {
  key: "toeicHero.v1",
  data: null,
  load() {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(this.key)); } catch (e) {}
    this.data = Object.assign({
      custom: [],          // từ tự thêm
      xp: 0, coins: 0,
      streak: 0, bestStreak: 0, lastDay: "",
      answered: 0, correct: 0, bestCombo: 0,
      badges: [],
      stats: {}            // { idTừ: {ok, no} }
    }, saved || {});
    this.data.custom.forEach(w => { if (w.day === undefined) w.day = ""; });
  },
  save() { try { localStorage.setItem(this.key, JSON.stringify(this.data)); } catch (e) {} },
  allWords() { return DEFAULT_WORDS.concat(this.data.custom); },
  mark(id, ok) {
    const s = this.data.stats[id] || (this.data.stats[id] = { ok: 0, no: 0 });
    ok ? s.ok++ : s.no++;
  }
};
