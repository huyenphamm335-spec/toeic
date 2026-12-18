// Các kiểu học + logic làm bài
const MODES = {
  flash:  { icon: "🃏", name: "Flashcard", desc: "Lật thẻ, tự đánh giá độ nhớ", color: "#7c5cff" },
  mc:     { icon: "🎯", name: "Trắc nghiệm", desc: "Chọn nghĩa đúng trong 4 đáp án (phím 1-4)", color: "#00a99d" },
  type:   { icon: "⌨️", name: "Gõ nghĩa Việt", desc: "Thấy từ Anh, gõ nghĩa tiếng Việt", color: "#f26b1d" },
  rev:    { icon: "🔁", name: "Gõ từ Anh", desc: "Thấy nghĩa Việt, gõ từ tiếng Anh", color: "#e8458b" },
  listen: { icon: "🎧", name: "Nghe & gõ", desc: "Nghe phát âm, gõ lại từ (luyện Listening)", color: "#2b86e8" }
};

const Quiz = {
  mode: "", pool: [], count: 0, strip: true,
  q: [], i: 0, ok: 0, wrong: [], cur: null,
  done: false, res: null, flipped: false, opts: [], picked: -1, xp0: 0,

  start(mode, pool, count, strip) {
    if (!pool.length) { Rewards.toast("Nhóm từ này chưa có từ nào 🙈"); return; }
    Object.assign(this, {
      mode, pool, count, strip,
      q: U.shuffle(pool).slice(0, count || pool.length),
      i: 0, ok: 0, wrong: [], xp0: Store.data.xp
    });
    Rewards.combo = 0;
    App.show("quiz");
    this.next();
  },
  next() {
    if (this.i >= this.q.length) return this.finish();
    this.done = false; this.flipped = false; this.res = null; this.picked = -1;
    this.cur = this.q[this.i];
    this.render();
  },
  progress() {
    U.$("qprog").textContent = `Câu ${this.i + 1}/${this.q.length}`;
    U.$("qbar").style.width = (this.i / this.q.length * 100) + "%";
    U.$("combo").textContent = Rewards.combo > 1 ? `🔥 Combo x${Rewards.combo}` : "";
  },
  correctText() {
    return (this.mode === "rev" || this.mode === "listen") ? this.cur.en : this.cur.vi.join(" / ");
  },

  render() {
    const w = this.cur, m = this.mode, body = U.$("quizBody");
    this.progress();

    if (m === "flash") {
      body.innerHTML = this.flipped
        ? `<div class="fcard back" data-a="noop"><div class="word vi">${U.esc(w.vi.join(" / "))}</div><div class="pos">${U.esc(w.en)} (${U.esc(w.pos)})</div></div>
           <div class="row"><button class="bad" data-a="no">😵 Chưa nhớ (1)</button><button class="good" data-a="yes">😎 Đã nhớ (Enter)</button></div>`
        : `<div class="fcard" data-a="flip"><div class="word">${U.esc(w.en)}</div><div class="pos">(${U.esc(w.pos)}) · nhấn Enter hoặc Space để lật</div></div>
           <div class="row"><button class="ghost" data-a="say">🔊 Nghe</button></div>`;
      return;
    }

    let prompt;
    if (m === "rev") prompt = `<div class="word vi">${U.esc(w.vi[0])}</div><div class="pos">(${U.esc(w.pos)}) · gõ từ tiếng Anh</div>`;
    else if (m === "listen") prompt = `<button class="spk big" data-a="say">🔊</button><div class="pos">Nghe và gõ lại từ tiếng Anh</div>`;
    else prompt = `<div class="word">${U.esc(w.en)} <button class="spk" data-a="say">🔊</button></div><div class="pos">(${U.esc(w.pos)})</div>`;

    let ans;
    if (m === "mc") {
      const others = U.shuffle(Store.allWords().filter(x => x.id !== w.id && x.vi[0] !== w.vi[0])).slice(0, 3).map(x => x.vi[0]);
      this.opts = U.shuffle([w.vi[0], ...others]);
      ans = `<div class="opts">${this.opts.map((o, k) => `<button class="opt" data-a="opt" data-i="${k}"><b>${k + 1}</b>${U.esc(o)}</button>`).join("")}</div>`;
    } else {
      ans = `<input id="ans" type="text" placeholder="${m === "type" ? "Gõ nghĩa tiếng Việt..." : "Gõ từ tiếng Anh..."}" autocomplete="off" autocapitalize="off" spellcheck="false">
             <div class="row"><button data-a="check">Kiểm tra (Enter)</button><button class="ghost" data-a="skip">Bỏ qua</button></div>`;
    }
    body.innerHTML = prompt + ans +
      `<div id="fb" class="fb hidden"></div>
       <div id="after" class="row hidden"><button data-a="next">Câu tiếp (Enter)</button><button id="ovr" class="ghost hidden" data-a="override">Tính là đúng</button></div>`;
    if (m === "listen") U.speak(w.en);
    const a = U.$("ans"); if (a) a.focus();
  },

  check() {
    const a = U.$("ans");
    if (!a || this.done || !a.value.trim()) return;
    const ok = this.mode === "type"
      ? U.match(a.value, this.cur.vi, this.strip)
      : U.norm(a.value, false) === U.norm(this.cur.en, false);
    this.grade(ok);
  },
  pick(k) {
    if (this.mode !== "mc" || this.done || k >= this.opts.length) return;
    this.picked = k;
    this.grade(this.opts[k] === this.cur.vi[0]);
  },
  grade(ok, note) {
    if (this.done) return;
    this.done = true; this.res = ok;
    const w = this.cur;
    Store.mark(w.id, ok);
    let msg;
    if (ok) {
      this.ok++;
      const g = Rewards.onCorrect();
      msg = `<b>Chính xác! +${g} XP</b>` + (Rewards.combo >= 3 ? `Combo x${Rewards.combo} 🔥` : "");
    } else {
      this.wrong.push(w);
      Rewards.onWrong();
      msg = `<b>${note || "Chưa đúng"}</b>`;
    }
    const fb = U.$("fb");
    fb.className = "fb " + (ok ? "ok" : "no");
    fb.innerHTML = msg + `<div>Đáp án: ${U.esc(this.correctText())}</div>`;
    U.$("after").classList.remove("hidden");
    if (!ok && this.mode !== "mc") U.$("ovr").classList.remove("hidden");
    const a = U.$("ans"); if (a) a.readOnly = true;   // giữ con trỏ để Enter chuyển câu
    if (this.mode === "mc") {
      document.querySelectorAll(".opt").forEach((b, k) => {
        if (this.opts[k] === w.vi[0]) b.classList.add("right");
        else if (k === this.picked) b.classList.add("wrong");
      });
    }
    const c = U.$("quizBody");
    c.classList.remove("pop", "shake"); void c.offsetWidth; c.classList.add(ok ? "pop" : "shake");
    this.progress();
  },
  override() {
    if (!this.done || this.res !== false) return;
    this.res = true;
    this.wrong.pop(); this.ok++;
    const s = Store.data.stats[this.cur.id]; s.no--; s.ok++;
    const g = Rewards.onCorrect(true);
    U.$("fb").className = "fb ok";
    U.$("fb").innerHTML = `<b>Đã tính là đúng. +${g} XP</b><div>Đáp án: ${U.esc(this.correctText())}</div>`;
    U.$("ovr").classList.add("hidden");
    this.progress();
  },

  // flashcard
  flip() { if (this.flipped) return; this.flipped = true; this.render(); U.speak(this.cur.en); },
  know(ok) {
    Store.mark(this.cur.id, ok);
    if (ok) { this.ok++; Rewards.onCorrect(); } else { this.wrong.push(this.cur); Rewards.onWrong(); }
    this.i++; this.next();
  },

  // phím Enter: chấm -> câu tiếp
  enter() {
    if (this.mode === "flash") { this.flipped ? this.know(true) : this.flip(); return; }
    if (this.done) { this.i++; this.next(); } else this.check();
  },

  finish() {
    const n = this.q.length, pct = Math.round(this.ok / n * 100);
    if (pct === 100) { Rewards.addXP(30, "Hoàn hảo! Thưởng 100%"); Rewards.confetti(70); Rewards.refresh(); }
    else if (pct >= 80) Rewards.confetti(30);
    const gained = Store.data.xp - this.xp0;
    const em = pct === 100 ? "🏆" : pct >= 80 ? "🎉" : pct >= 50 ? "👍" : "💪";
    U.$("v-result").innerHTML = `<div class="card result">
      <div class="em">${em}</div><p class="big">${this.ok}/${n} (${pct}%)</p>
      <p>Nhận được <b>+${gained} XP</b> · Combo cao nhất: <b>${Store.data.bestCombo}</b></p>
      ${this.wrong.length ? `<p><b>Các từ cần ôn:</b></p><ul class="wrongl">${this.wrong.map(w => `<li><b>${U.esc(w.en)}</b>: ${U.esc(w.vi[0])}</li>`).join("")}</ul>` : "<p>Không sai từ nào, tuyệt vời!</p>"}
      <div class="row" style="justify-content:center">
        <button data-a="again">Làm lại</button>
        ${this.wrong.length ? `<button class="ghost" data-a="retryWrong">Luyện lại câu sai</button>` : ""}
        <button class="ghost" data-a="home">Về trang chủ</button>
      </div></div>`;
    App.show("result");
  },

  // xử lý mọi nút có data-a
  act(a, el) {
    switch (a) {
      case "say": U.speak(this.cur.en); break;
      case "flip": this.flip(); break;
      case "yes": this.know(true); break;
      case "no": this.know(false); break;
      case "check": this.check(); break;
      case "skip": this.grade(false, "Đã bỏ qua"); break;
      case "next": this.i++; this.next(); break;
      case "override": this.override(); break;
      case "opt": this.pick(+el.dataset.i); break;
      case "again": this.start(this.mode, this.pool, this.count, this.strip); break;
      case "retryWrong": this.start(this.mode, this.wrong.slice(), 0, this.strip); break;
      case "home": App.show("home"); break;
    }
  }
};
