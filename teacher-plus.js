// Ngân hàng đề: thêm câu hỏi theo Unit / dạng / nhóm, duyệt đáp án, tạo mã đề
let bankDraft = [];
const bk = id => document.getElementById(id);
const h = s => escapeHtml(String(s ?? ''));
const redraw = () => renderBankTab(bk('teacher-tab-body'));
function renderBankTab(el) {
  const Q = state.db.questions.filter(q => q.bank), groups = {};
  Q.forEach(q => (groups[`${q.unit}|${q.bank.t}|${q.bank.g}`] ||= []).push(q.id));
  el.innerHTML = `<h3 class="font-fun text-xl font-bold">1. Thêm câu hỏi</h3>
  <p><button class="chunky-btn px-3 py-2 rounded-xl bg-amber-300" onclick="bankDraft=structuredClone(UNIT7_BANK);redraw()">Mở đề Unit 7</button>
  hoặc file Word trắc nghiệm của Unit <input id="bk-unit" type="number" value="8" class="border w-16"> <input type="file" accept=".docx" onchange="readDocx(this.files[0])"></p>
  ${bankDraft.length ? `<p>Kiểm tra đáp án (kể cả đáp án gợi ý), rồi lưu. Câu chưa có đáp án sẽ không được lưu.</p><button class="chunky-btn px-3 py-2 rounded-xl bg-indigo-500 text-white" onclick="saveBank()">Duyệt và lưu ${bankDraft.length} câu</button>
  <div style="max-height:60vh;overflow:auto">${bankDraft.map((q, i) => `<div class="border-b py-2"><small>${h(q.bank.t)} / ${h(q.bank.g)}</small><div>${formatQuestionText(q.text)}</div>
  ${q.type === 'mcq' ? q.options.map((o, j) => `<label class="block"><input type="radio" name="bk${i}" ${q.answer === j ? 'checked' : ''} onchange="bankDraft[${i}].answer=${j}"> ${formatQuestionText(o)}</label>`).join('')
  : `<input class="border w-full" placeholder="Đáp án (nhiều đáp án cách nhau bằng ;;)" value="${h(q.answer)}" onchange="bankDraft[${i}].answer=this.value">`}
  <input class="border w-full" placeholder="Giải thích" value="${h(q.explanation)}" onchange="bankDraft[${i}].explanation=this.value">
  Ảnh: <input type="file" accept="image/*" onchange="addImage(${i},this.files[0])"></div>`).join('')}</div>` : ''}
  <h3 class="font-fun text-xl font-bold mt-4">2. Tạo mã đề (${Q.length} câu trong ngân hàng)</h3>
  ${Object.entries(groups).map(([k, v]) => `<label class="block"><input type="checkbox" class="bk-g" value="${h(k)}"> Unit ${h(k.split('|').join(' / '))} (${v.length})</label>`).join('')}
  Số câu <input id="bk-num" type="number" value="20" class="border w-20"> <input id="bk-who" class="border" placeholder="Tên học sinh / lớp">
  <button class="chunky-btn px-3 py-2 rounded-xl bg-emerald-300" onclick="makeCode()">Tạo mã đề</button>
  ${state.db.questionSets.filter(s => s.code).map(s => `<p><b>${s.code}</b>: ${h(s.title)}</p>`).join('')}`;
}
function saveBank() {
  const ok = bankDraft.filter(q => q.type === 'mcq' ? q.answer >= 0 : q.answer);
  const ids = new Set(ok.map(q => q.id));
  state.db.questions = state.db.questions.filter(q => !ids.has(q.id)).concat(ok);
  bankDraft = bankDraft.filter(q => !ids.has(q.id));
  saveDB(); showToast(`Đã lưu ${ok.length} câu.`, 'success'); redraw();
}
function makeCode() {
  const picked = new Set([...document.querySelectorAll('.bk-g:checked')].map(c => c.value));
  const pool = state.db.questions.filter(q => q.bank && picked.has(`${q.unit}|${q.bank.t}|${q.bank.g}`));
  if (!pool.length) return showToast('Hãy tick ít nhất một phần.', 'warn');
  const ids = pool.sort(() => Math.random() - .5).slice(0, Math.max(1, +bk('bk-num').value || 20)).map(q => q.id);
  const code = String(Math.floor(1000 + Math.random() * 9000));
  state.db.questionSets.unshift({ id: 'set_' + Date.now(), code, title: `Mã ${code} ${bk('bk-who').value}`, category: 'Tổng hợp', description: `${ids.length} câu`, questionIds: ids, practiceEnabled: true, examEnabled: true, createdAt: new Date().toISOString() });
  saveDB(); redraw();
}
function addImage(i, file) {
  if (!file) return;
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas'), k = Math.min(1, 700 / img.width);
    c.width = img.width * k; c.height = img.height * k;
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
    bankDraft[i].text = bankDraft[i].text.replace(/\n?\[\[img:[^\]]+\]\]/, '') + `\n[[img:${c.toDataURL('image/jpeg', .7)}]]`;
    redraw();
  };
  img.src = URL.createObjectURL(file);
}
async function readDocx(file) {
  try {
    const zip = await JSZip.loadAsync(file), xml = new DOMParser().parseFromString(await zip.file('word/document.xml').async('string'), 'application/xml');
    const lines = [...xml.getElementsByTagName('w:p')].flatMap(p => [...p.getElementsByTagName('*')].map(e => e.nodeName === 'w:t' ? e.textContent : e.nodeName === 'w:tab' && e.parentNode.nodeName === 'w:r' ? '\t' : e.nodeName === 'w:br' ? '\n' : '').join('').split('\n'));
    const unit = +bk('bk-unit').value; let q; bankDraft = [];
    for (const line of lines.map(l => l.trim()).filter(Boolean)) {
      const m = line.match(/^(\d+)\.\s*(.*)/);
      if (m) bankDraft.push(q = { id: `bk${unit}_mc_${m[1]}`, unit, part: 2, subtype: 'Multiple Choice', difficulty: 'easy', type: 'mcq', text: m[2], options: [], answer: -1, explanation: '', bank: { t: 'Multiple Choice', g: 'Chung' } });
      else if (q && /^\*?[A-D]\./.test(line)) {
        const p = line.split(/(\*?)(?<![A-Za-z])([A-D])\.\s*/);
        for (let i = 1; i < p.length; i += 3) { if (p[i]) q.answer = q.options.length; q.options.push(p[i + 2].trim()); }
      } else if (q) q.text += '\n' + line;
    }
    if (!bankDraft.length) showToast('Không thấy câu nào. Mỗi câu cần bắt đầu bằng số, ví dụ “1.”', 'warn');
    redraw();
  } catch (e) { showToast('Không đọc được file .docx.', 'error'); }
}
const unlockedCodes = () => JSON.parse(localStorage.getItem('e6_codes') || '[]');
const canSee = s => !s.code || state.user?.role !== 'student' || unlockedCodes().includes(s.code);
function enterCode() {
  const c = (prompt('Nhập mã đề thầy/cô đã gửi (đăng nhập trước):') || '').trim();
  if (!c) return;
  if (!state.db.questionSets.some(s => s.code === c)) return showToast('Chưa thấy mã này.', 'warn');
  localStorage.setItem('e6_codes', JSON.stringify([...unlockedCodes(), c]));
  showToast('Đã mở đề. Vào Ôn tập hoặc Thi thử để làm.', 'success');
}
// Đảo thứ tự phương án cho từng lượt làm bài
function mixOptions(list) {
  return list.map(q => {
    if (q.type === 'text' || q.part === 3 || !q.options || q.options[0] === 'True') return { ...q };
    const order = q.options.map((_, i) => i).sort(() => Math.random() - .5);
    return { ...q, options: order.map(i => q.options[i]), answer: order.indexOf(Number(q.answer)) };
  });
}
