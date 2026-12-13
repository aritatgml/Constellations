// Requires data/constellations.js (STARTER_WORDS) to be loaded first.
const STORAGE_KEY = "constellationFinderWords_v2";

const queryInput = document.getElementById("query");
const dataInput = document.getElementById("data");
const resultsList = document.getElementById("results");
const count = document.getElementById("count");
const statusEl = document.getElementById("status");
let words = loadWords();

function cleanLines(text) {
  return [...new Set(text.split(/\r?\n/).map(s => s.trim()).filter(Boolean))];
}

function loadWords() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? cleanLines(saved) : STARTER_WORDS;
  } catch { return STARTER_WORDS; }
}

function render() {
  const query = queryInput.value.normalize("NFC");
  // Treat the query as a set of characters: each distinct typed character must occur.
  const required = [...new Set(Array.from(query.replace(/\s/g, "")))];
  const matches = words.filter(word => {
    const normalized = word.normalize("NFC");
    return required.every(char => normalized.includes(char));
  }).sort((a, b) => Array.from(a).length - Array.from(b).length);

  count.textContent = `${matches.length} รายการ`;
  resultsList.replaceChildren();

  if (!matches.length) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = required.length ? "ไม่พบชื่อกลุ่มดาวที่มีตัวอักษรครบตามที่ค้นหา" : "ใส่ตัวอักษรเพื่อเริ่มค้นหา";
    resultsList.append(li);
    return;
  }
  for (const word of matches) {
    const li = document.createElement("li");
    li.textContent = word;
    resultsList.append(li);
  }
}

dataInput.value = words.join("\n");
// Dismiss the iPad keyboard after "sending" (button tap or Return key)
function submitSearch() {
  render();
  queryInput.blur();
}
document.getElementById("send").addEventListener("click", submitSearch);
queryInput.addEventListener("keydown", e => {
  if (e.key === "Enter") { e.preventDefault(); submitSearch(); }
});

document.getElementById("save").addEventListener("click", () => {
  const next = cleanLines(dataInput.value);
  if (!next.length) {
    statusEl.textContent = "ยังไม่มีรายการ กรุณาวางชื่อกลุ่มดาวอย่างน้อย 1 ชื่อ";
    return;
  }
  words = next;
  try {
    localStorage.setItem(STORAGE_KEY, words.join("\n"));
    statusEl.textContent = `บันทึกแล้ว ${words.length} รายการใน Browser นี้`;
  } catch {
    statusEl.textContent = "อัปเดตรายการสำหรับหน้านี้แล้ว แต่ Browser ไม่อนุญาตให้บันทึกถาวร";
  }
  render();
});

document.getElementById("reset").addEventListener("click", () => {
  words = STARTER_WORDS;
  dataInput.value = words.join("\n");
  try { localStorage.removeItem(STORAGE_KEY); } catch {}
  statusEl.textContent = "คืนค่ารายการตัวอย่างแล้ว";
  render();
});

document.getElementById("export").addEventListener("click", () => {
  const blob = new Blob([words.join("\n")], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "constellation-names.txt";
  a.click();
  URL.revokeObjectURL(url);
});

render();