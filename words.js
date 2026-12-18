// Trang quản lý từ vựng: thêm / tìm / xóa từ, chia theo ngày thêm
const Words = {
  posList: ["n", "v", "adj", "adv", "phr", "phr.v", "n phr", "prep"],
  fmtDay(d) { return d ? d.split("-").reverse().join("/") : "Chưa rõ ngày"; },
  init() {
    U.$("wPos").innerHTML = this.posList.map(p => `<option>${p}</option>`).join("");
    U.$("wDay").value = Rewards.today();
    U.$("addForm").onsubmit = e => {
      e.preventDefault();
      if (this.add(U.$("wEn").value, U.$("wPos").value, U.$("wVi").value)) {
        e.target.reset(); U.$("wDay").value = Rewards.today(); U.$("wEn").focus();
      }
    };
    U.$("bulkBtn").onclick = () => this.bulk();
    U.$("bkOut").onclick = () => {
      const t = JSON.stringify(Store.data);
      U.$("bk").value = t; U.$("bk").select();
      try { navigator.clipboard.writeText(t).then(() => Rewards.toast("Đã sao chép mã dữ liệu")).catch(() => {}); } catch (e) {}
    };
    U.$("bkIn").onclick = () => {
      try {
        const o = JSON.parse(U.$("bk").value);
        if (!Array.isArray(o.custom)) throw 0;
        if (!confirm("Thay toàn bộ dữ liệu trên thiết bị này?")) return;
        Store.data = Object.assign(Store.data, o); Store.save(); location.reload();
      } catch (e) { Rewards.toast("Mã dữ liệu không hợp lệ"); }
    };
    U.$("search").oninput = () => this.render();
    U.$("wlist").onclick = e => {
      const d = e.target.closest("[data-del]"), s = e.target.closest("[data-say]");
      if (s) U.speak(s.dataset.say);
      if (d && confirm("Xóa từ này?")) this.del(d.dataset.del);
    };
  },
  add(en, pos, vi, quiet) {
    en = en.trim();
    const v = vi.split("/").map(x => x.trim()).filter(Boolean);
    if (!en || !v.length) return false;
    if (Store.allWords().some(w => w.en.toLowerCase() === en.toLowerCase() && w.pos === pos)) {
      if (!quiet) Rewards.toast("Từ này đã có rồi");
      return false;
    }
    Store.data.custom.push({
      id: "c" + Date.now() + Math.random().toString(36).slice(2, 5),
      en, pos: pos || "n", vi: v, list: 0,
      day: U.$("wDay").value || Rewards.today()      // ngày thêm (có thể chọn)
    });
    Rewards.addXP(5, quiet ? "" : "Thêm từ mới");
    Rewards.refresh();
    this.render();
    App.refreshHome();                                // cập nhật số từ / số câu
    return true;
  },
  bulk() {
    let n = 0;
    U.$("bulk").value.split("\n").forEach(l => {
      const [a, p, v] = l.split("|").map(x => x.trim());
      if (a && v && this.add(a, p || "n", v, true)) n++;
    });
    U.$("bulk").value = "";
    Rewards.toast(`Đã thêm ${n} từ mới`);
  },
  del(id) {
    Store.data.custom = Store.data.custom.filter(w => w.id !== id);
    delete Store.data.stats[id];
    Store.save(); this.render(); App.refreshHome();
  },
  render() {
    const q = U.$("search").value.toLowerCase().trim();
    const all = Store.allWords().filter(w => !q || w.en.toLowerCase().includes(q) || w.vi.join(" ").toLowerCase().includes(q));
    const row = w => {
      const st = Store.data.stats[w.id];
      return `<div class="wi"><button data-say="${U.esc(w.en)}" title="Nghe">🔊</button>
        <div><b>${U.esc(w.en)}</b> <small>(${U.esc(w.pos)})</small><br>
        <small>${U.esc(w.vi.join(" / "))}${st && st.no ? ` · sai ${st.no} lần` : ""}</small></div>
        ${w.list === 0 ? `<button data-del="${w.id}" title="Xóa">🗑</button>` : ""}</div>`;
    };
    const sec = (title, arr) => arr.length ? `<h3 class="gh">${title} <small>(${arr.length})</small></h3>` + arr.map(row).join("") : "";
    const days = {};
    all.filter(w => w.list === 0).forEach(w => (days[w.day || ""] = days[w.day || ""] || []).push(w));
    const keys = Object.keys(days).sort().reverse();       // ngày mới nhất lên trên
    U.$("wlist").innerHTML = `<small>${all.length} từ</small>` +
      keys.map(k => sec("📅 Thêm ngày " + this.fmtDay(k), days[k])).join("") +
      sec("Danh sách 1", all.filter(w => w.list === 1)) +
      sec("Danh sách 2", all.filter(w => w.list === 2));
  }
};
