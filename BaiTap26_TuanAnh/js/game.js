// ==================== CẤU HÌNH TRÒ CHƠI ====================
// Mỗi Level có 6 điểm tối đa; cần 5 điểm (hơn 2/3) để lên Level tiếp theo.
const LEVELS = [
  { name: "Level 1", speed: 1000 },
  { name: "Level 2", speed: 700 },
  { name: "Level 3", speed: 450 }
];
const MAX_LEVEL_POINTS = 6;
const PROMOTION_SCORE = Math.floor(MAX_LEVEL_POINTS * 2 / 3) + 1;
const STUDENT_ID = "241A010095";

// Lấy các phần tử HTML để JavaScript có thể điều khiển.
const arena = document.getElementById("arena");
const target = document.getElementById("target");
const scoreEl = document.getElementById("score");
const timeEl = document.getElementById("timeLeft");
const levelEl = document.getElementById("level");
const levelScoreEl = document.getElementById("levelScore");
const startBtn = document.getElementById("startBtn");
const durationSelect = document.getElementById("duration");
const arenaMessage = document.getElementById("arenaMessage");
const gameStatus = document.getElementById("gameStatus");
const statusDot = document.querySelector(".status-dot");
const modal = document.getElementById("resultModal");
const toast = document.getElementById("toast");

// Các biến lưu trạng thái của một lượt chơi.
let score = 0;
let levelIndex = 0;
let levelHits = 0;
let timeLeft = 30;
let running = false;
let countdownTimer = null;
let movementTimer = null;
let toastTimer = null;
let lastResult = null;

// Hiển thị thông báo ngắn ở cuối màn hình.
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

// Cập nhật điểm, thời gian và cấp độ lên giao diện.
function updateStats() {
  scoreEl.textContent = score;
  timeEl.textContent = `${timeLeft}s`;
  levelEl.textContent = LEVELS[levelIndex].name;
  levelScoreEl.textContent = `${levelHits} / ${MAX_LEVEL_POINTS}`;
}

// Đặt mục tiêu vào một vị trí ngẫu nhiên, luôn nằm bên trong arena.
function moveTarget() {
  if (!running) return;
  const maxLeft = Math.max(0, arena.clientWidth - target.offsetWidth);
  const maxTop = Math.max(0, arena.clientHeight - target.offsetHeight);
  target.style.left = `${Math.floor(Math.random() * (maxLeft + 1))}px`;
  target.style.top = `${Math.floor(Math.random() * (maxTop + 1))}px`;
}

// Khởi động lại bộ đếm đổi vị trí theo tốc độ của Level hiện tại.
// Luôn xóa interval cũ trước khi tạo interval mới để tránh chạy nhiều bộ hẹn giờ.
function resetMovementTimer() {
  clearInterval(movementTimer);
  if (running) {
    movementTimer = setInterval(moveTarget, LEVELS[levelIndex].speed);
  }
}

// Chuyển sang Level tiếp theo khi đạt trên 2/3 điểm tối đa của Level.
function checkLevelUp() {
  if (levelHits >= PROMOTION_SCORE && levelIndex < LEVELS.length - 1) {
    levelIndex++;
    levelHits = 0;
    resetMovementTimer();
    showToast(`Tuyệt vời! Bạn đã lên ${LEVELS[levelIndex].name}.`);
  }
}

// Xử lý khi người chơi click trúng mục tiêu.
target.addEventListener("click", (event) => {
  event.stopPropagation();
  if (!running) return;
  score++;
  levelHits++;
  checkLevelUp();
  updateStats();
  moveTarget();
});

// Bắt đầu một lượt chơi mới.
function startGame() {
  if (running) return;
  clearInterval(countdownTimer);
  clearInterval(movementTimer);
  score = 0;
  levelIndex = 0;
  levelHits = 0;
  timeLeft = Number(durationSelect.value);
  running = true;
  modal.hidden = true;
  arenaMessage.hidden = true;
  target.hidden = false;
  durationSelect.disabled = true;
  startBtn.disabled = true;
  startBtn.textContent = "Đang chơi...";
  gameStatus.textContent = "Trò chơi đang diễn ra";
  statusDot.classList.add("live");
  updateStats();
  moveTarget();
  resetMovementTimer();

  // Mỗi giây giảm thời gian còn lại một đơn vị.
  countdownTimer = setInterval(() => {
    timeLeft--;
    updateStats();
    if (timeLeft <= 0) endGame();
  }, 1000);
}

// Dừng game, xóa timer và khóa toàn bộ thao tác chơi.
function endGame() {
  if (!running) return;
  running = false;
  clearInterval(countdownTimer);
  clearInterval(movementTimer);
  target.hidden = true;
  durationSelect.disabled = false;
  startBtn.disabled = false;
  startBtn.textContent = "↻ Chơi lại";
  gameStatus.textContent = "Đã kết thúc lượt chơi";
  statusDot.classList.remove("live");
  arenaMessage.hidden = false;
  arenaMessage.innerHTML = `<strong>Hết giờ!</strong><span>Bạn đạt ${score} điểm. Nhấn Chơi lại để thử sức lần nữa.</span>`;
  lastResult = { score, level: LEVELS[levelIndex].name, date: new Date().toISOString() };
  document.getElementById("finalScore").textContent = `${score} điểm`;
  document.getElementById("finalLevel").textContent = `Bạn đã đạt đến ${LEVELS[levelIndex].name}.`;
  modal.hidden = false;
}

// Đổi màu nền khu vực chơi bằng một màu ngẫu nhiên.
document.getElementById("colorBtn").addEventListener("click", () => {
  const hue = Math.floor(Math.random() * 360);
  arena.style.backgroundColor = `hsl(${hue}, 75%, 90%)`;
  arena.style.borderColor = `hsl(${hue}, 55%, 78%)`;
});

// Hiển thị mã sinh viên của người chơi.
document.getElementById("playerBtn").addEventListener("click", () => {
  showToast(`Người chơi: Tuấn Anh · MSSV: ${STUDENT_ID}`);
});

// Gắn sự kiện cho nút bắt đầu.
startBtn.addEventListener("click", startGame);

// Đọc bảng xếp hạng đã lưu trong LocalStorage.
function getLeaderboard() {
  try {
    return JSON.parse(localStorage.getItem("reactionSpeedTop5") || "[]");
  } catch {
    return [];
  }
}

// Hiển thị tối đa 5 thành tích có điểm cao nhất.
function renderLeaderboard() {
  const list = document.getElementById("leaderboardList");
  const records = getLeaderboard();
  list.innerHTML = "";
  if (records.length === 0) {
    list.innerHTML = '<li class="empty-row">Chưa có thành tích. Hãy chơi thử nhé!</li>';
    return;
  }
  records.forEach((record) => {
    const item = document.createElement("li");
    item.textContent = `${record.name} · ${record.level}`;
    const points = document.createElement("span");
    points.textContent = `${record.score} điểm`;
    item.appendChild(points);
    list.appendChild(item);
  });
}

// Lưu kết quả, sắp xếp giảm dần theo điểm và chỉ giữ 5 người đứng đầu.
document.getElementById("saveResult").addEventListener("click", () => {
  if (!lastResult) return;
  const nameInput = document.getElementById("playerName");
  const name = nameInput.value.trim() || "Người chơi";
  const records = getLeaderboard();
  records.push({ name, score: lastResult.score, level: lastResult.level, date: lastResult.date });
  records.sort((a, b) => b.score - a.score);
  localStorage.setItem("reactionSpeedTop5", JSON.stringify(records.slice(0, 5)));
  renderLeaderboard();
  modal.hidden = true;
  showToast("Đã lưu thành tích vào bảng xếp hạng!");
});

// Đóng hộp thoại hoặc chơi lại.
document.getElementById("closeModal").addEventListener("click", () => { modal.hidden = true; });
document.getElementById("playAgain").addEventListener("click", () => { modal.hidden = true; startGame(); });

// Khi tải trang, hiển thị dữ liệu ban đầu.
updateStats();
renderLeaderboard();
