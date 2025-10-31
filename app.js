// ===============================
// 🍃 Quin — SRS Tiếng Trung Phồn Thể
// ===============================

const STORAGE_KEY = "quin_srs_trad_v1";
let words = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

// ===============================
// 🔹 Lưu dữ liệu
// ===============================
function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(words));
}

// ===============================
// 🔹 Chuyển tab
// ===============================
document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(btn.dataset.target).classList.add("active");

    if (btn.dataset.target === "tab-list") renderList();
    if (btn.dataset.target === "tab-stats") renderStats();
    if (btn.dataset.target === "tab-review") startReview(); // ✅ cập nhật ôn tập mỗi khi vào tab
  });
});

// ===============================
// 🔹 THÊM TỪ
// ===============================
const addMsg = document.getElementById("addMsg");
const addBtn = document.getElementById("btn-add");

addBtn.addEventListener("click", () => {
  const hanzi = document.getElementById("inp-hanzi").value.trim();
  const pinyin = document.getElementById("inp-pinyin").value.trim();
  const meaning = document.getElementById("inp-meaning").value.trim();
  const example = document.getElementById("inp-example").value.trim();
  const image = document.getElementById("inp-image").value.trim();

  if (!hanzi || !meaning) {
    addMsg.textContent = "⚠️ Cần nhập Hán tự và Ý nghĩa!";
    addMsg.style.color = "crimson";
    return;
  }

  const newWord = {
    id: Date.now(),
    hanzi,
    pinyin,
    meaning,
    example,
    image,
    interval: 1,
    due: Date.now(), // ngay hôm nay
  };

  words.push(newWord);
  saveData();

  // ✅ Làm mới ôn tập ngay sau khi thêm từ
  startReview();
  renderStats();

  // Reset form
  document.querySelectorAll("#tab-add input, #tab-add textarea").forEach((el) => (el.value = ""));
  addMsg.textContent = "✅ Đã lưu!";
  addMsg.style.color = "green";
  setTimeout(() => (addMsg.textContent = ""), 1500);
});

// ===============================
// 🔹 ÔN TẬP
// ===============================
function getDueWords() {
  const now = Date.now();
  return words.filter((w) => w.due <= now);
}

const card = document.getElementById("card");
const noDue = document.getElementById("noDue");
const cardHanzi = document.getElementById("card-hanzi");
const cardPinyin = document.getElementById("card-pinyin");
const cardMeaning = document.getElementById("card-meaning");
const cardExample = document.getElementById("card-example");
const cardImage = document.getElementById("card-image-container");

let reviewQueue = [];
let currentWord = null;

function startReview() {
  reviewQueue = getDueWords();
  document.getElementById("dueCount").textContent = `(${reviewQueue.length} từ)`;

  if (reviewQueue.length === 0) {
    card.classList.add("hidden");
    noDue.classList.remove("hidden");
    return;
  }

  noDue.classList.add("hidden");
  card.classList.remove("hidden");
  nextCard();
}

function nextCard() {
  if (reviewQueue.length === 0) {
    card.classList.add("hidden");
    noDue.classList.remove("hidden");
    renderStats();
    return;
  }

  currentWord = reviewQueue.shift();
  showCard(currentWord);
}

function showCard(w) {
  cardHanzi.textContent = w.hanzi;
  cardPinyin.textContent = w.pinyin || "";
  cardMeaning.textContent = w.meaning || "";
  cardExample.textContent = w.example || "";
  cardImage.innerHTML = w.image ? `<img src="${w.image}" alt="image">` : "";

  cardPinyin.classList.add("hidden");
  cardMeaning.classList.add("hidden");
  cardExample.classList.add("hidden");
}

document.getElementById("showMeaningBtn").addEventListener("click", () => {
  cardPinyin.classList.remove("hidden");
  cardMeaning.classList.remove("hidden");
  cardExample.classList.remove("hidden");
});

document.querySelectorAll(".grade-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (!currentWord) return;
    const q = parseInt(btn.dataset.q);
    updateSM2(currentWord, q);
    saveData();
    nextCard();
  });
});

// Hệ thống lặp SRS đơn giản (SM-2)
function updateSM2(w, q) {
  const now = Date.now();
  if (q < 3) {
    w.interval = 1;
  } else {
    w.interval = Math.round(w.interval * (q === 3 ? 2 : 2.5));
  }
  w.due = now + w.interval * 24 * 60 * 60 * 1000;
}

// ===============================
// 🔹 DANH SÁCH
// ===============================
function renderList() {
  const tbody = document.querySelector("#wordTable tbody");
  const search = document.getElementById("searchBox").value.toLowerCase();
  tbody.innerHTML = "";

  words
    .filter(
      (w) =>
        w.hanzi.toLowerCase().includes(search) ||
        w.pinyin.toLowerCase().includes(search) ||
        w.meaning.toLowerCase().includes(search)
    )
    .forEach((w) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${w.hanzi}</td>
        <td>${w.pinyin}</td>
        <td>${w.meaning}</td>
        <td>${w.example || ""}</td>
        <td>${w.image ? `<img src="${w.image}" width="40">` : ""}</td>
        <td>${new Date(w.due).toLocaleDateString()}</td>
        <td><button class="play">🔊</button></td>
        <td><button class="del">❌</button></td>
      `;
      tbody.appendChild(tr);

      // Xóa
      tr.querySelector(".del").addEventListener("click", () => {
        words = words.filter((x) => x.id !== w.id);
        saveData();
        renderList();
        renderStats();
      });

      // Phát âm
      tr.querySelector(".play").addEventListener("click", () => speakWord(w.hanzi));
    });
}

document.getElementById("searchBox").addEventListener("input", renderList);
document.getElementById("refreshList").addEventListener("click", renderList);

// ===============================
// 🔹 PHÁT ÂM (giọng phồn thể 🇹🇼)
// ===============================
function speakWord(text) {
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "zh-TW";
  speechSynthesis.speak(u);
}

// ===============================
// 🔹 THỐNG KÊ
// ===============================
function renderStats() {
  document.getElementById("statTotal").textContent = words.length;
  document.getElementById("statDue").textContent = getDueWords().length;
}

// ===============================
// 🔹 IMPORT / EXPORT / CLEAR / THEME
// ===============================
document.getElementById("exportBtn").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(words, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "quin_srs_trad.json";
  a.click();
});

document.getElementById("importBtn").addEventListener("click", () => {
  document.getElementById("importFile").click();
});

document.getElementById("importFile").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    try {
      const data = JSON.parse(ev.target.result);
      if (Array.isArray(data)) {
        words = data;
        saveData();
        alert("✅ Đã nhập dữ liệu!");
        renderStats();
        startReview();
      }
    } catch {
      alert("⚠️ File không hợp lệ!");
    }
  };
  reader.readAsText(file);
});

document.getElementById("clearAll").addEventListener("click", () => {
  if (confirm("Xóa tất cả dữ liệu?")) {
    words = [];
    saveData();
    renderList();
    renderStats();
    startReview();
  }
});

document.getElementById("themeToggle").addEventListener("click", () => {
  document.body.classList.toggle("dark");
  const dark = document.body.classList.contains("dark");
  document.getElementById("themeToggle").textContent = dark
    ? "🌞 Chế độ sáng"
    : "🌙 Chế độ đêm";
});

// ===============================
// 🔹 KHỞI CHẠY
// ===============================
startReview();
renderStats();
