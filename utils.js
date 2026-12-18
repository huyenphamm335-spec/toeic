// Hàm tiện ích dùng chung
const U = {
  $: id => document.getElementById(id),
  shuffle(a) {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  },
  // chuẩn hóa chuỗi; strip = true thì bỏ dấu tiếng Việt
  norm(s, strip) {
    s = s.toLowerCase().trim().replace(/\s+/g, " ");
    return strip ? s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d") : s.normalize("NFC");
  },
  // đúng nếu câu trả lời bằng hoặc chứa 1 đáp án chấp nhận (đáp án >= 3 ký tự)
  match(input, answers, strip = true) {
    const a = U.norm(input, strip);
    return !!a && answers.some(v => {
      const n = U.norm(v, strip);
      return a === n || (n.length >= 3 && a.includes(n));
    });
  },
  esc: s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])),
  speak(text) {
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "en-US"; u.rate = 0.9;
      speechSynthesis.speak(u);
    } catch (e) {}
  }
};
