// XP, xu, cấp độ, chuỗi ngày, combo, huy hiệu, hiệu ứng
const BADGES = [
  { id: "first", icon: "🌱", name: "Khởi đầu", desc: "Đúng câu đầu tiên", test: s => s.correct >= 1 },
  { id: "c10", icon: "⚡", name: "Combo 10", desc: "10 câu đúng liên tiếp", test: s => s.bestCombo >= 10 },
  { id: "c100", icon: "🎯", name: "100 câu đúng", desc: "Tổng 100 câu đúng", test: s => s.correct >= 100 },
  { id: "s3", icon: "🔥", name: "Chuỗi 3 ngày", desc: "Học 3 ngày liên tiếp", test: s => s.bestStreak >= 3 },
  { id: "s7", icon: "🏆", name: "Chuỗi 7 ngày", desc: "Học 7 ngày liên tiếp", test: s => s.bestStreak >= 7 },
  { id: "s30", icon: "👑", name: "Chuỗi 30 ngày", desc: "Học 30 ngày liên tiếp", test: s => s.bestStreak >= 30 },
  { id: "lv5", icon: "🚀", name: "Cấp 5", desc: "Đạt cấp 5", test: (s, lv) => lv >= 5 },
  { id: "w10", icon: "📚", name: "Người sưu tầm", desc: "Tự thêm 10 từ", test: s => s.custom.length >= 10 }
];

const Rewards = {
  combo: 0,
  level(xp = Store.data.xp) { return Math.floor(xp / 100) + 1; },
  today(d = new Date()) {
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  },
  // gọi mỗi lần trả lời: cập nhật chuỗi ngày học
  touchDay() {
    const s = Store.data, t = this.today();
    if (s.lastDay === t) return;
    const y = new Date(); y.setDate(y.getDate() - 1);
    s.streak = s.lastDay === this.today(y) ? s.streak + 1 : 1;
    s.lastDay = t;
    s.bestStreak = Math.max(s.bestStreak, s.streak);
    this.toast(`🔥 Chuỗi ${s.streak} ngày liên tiếp!`);
  },
  addXP(n, why) {
    const s = Store.data, before = this.level();
    s.xp += n;
    if (why) this.toast(`+${n} XP · ${why}`);
    if (this.level() > before) {
      s.coins += 20;
      this.toast(`🚀 Lên cấp ${this.level()}! +20 xu`);
      this.confetti(50);
    }
  },
  onCorrect(redo) {
    const s = Store.data;
    this.touchDay();
    this.combo++;
    if (!redo) s.answered++;
    s.correct++;
    s.bestCombo = Math.max(s.bestCombo, this.combo);
    const gain = 10 + Math.min(this.combo - 1, 10) * 2;   // combo càng cao XP càng nhiều
    this.addXP(gain);
    s.coins += 1;
    if (this.combo % 5 === 0) { s.coins += 5; this.toast(`⚡ Combo x${this.combo}! +5 xu`); this.confetti(25); }
    else this.confetti(6);
    this.refresh();
    return gain;
  },
  onWrong() {
    this.touchDay();
    Store.data.answered++;
    this.combo = 0;
    this.refresh();
  },
  refresh() { this.checkBadges(); Store.save(); this.header(); },
  checkBadges() {
    const s = Store.data;
    BADGES.forEach(b => {
      if (!s.badges.includes(b.id) && b.test(s, this.level())) {
        s.badges.push(b.id); s.coins += 10;
        this.toast(`${b.icon} Huy hiệu mới: ${b.name}! +10 xu`);
        this.confetti(40);
      }
    });
  },
  header() {
    const s = Store.data;
    U.$("streakNum").textContent = s.streak;
    U.$("coins").textContent = s.coins;
    U.$("lvl").textContent = this.level();
    U.$("xpFill").style.width = (s.xp % 100) + "%";
  },
  toast(msg) {
    const t = document.createElement("div");
    t.textContent = msg;
    U.$("toast").appendChild(t);
    setTimeout(() => t.remove(), 2600);
  },
  confetti(n) {
    const fx = U.$("fx"), E = ["🎉", "⭐", "✨", "🪙", "💜", "🧡"];
    for (let i = 0; i < n; i++) {
      const e = document.createElement("span");
      e.textContent = E[i % E.length];
      e.style.left = Math.random() * 100 + "vw";
      e.style.fontSize = 14 + Math.random() * 16 + "px";
      e.style.animationDuration = 1 + Math.random() * 1.2 + "s";
      fx.appendChild(e);
      setTimeout(() => e.remove(), 2400);
    }
  }
};
