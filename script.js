const $ = id => document.getElementById(id);
const modal = $("authModal");
let jsonUsers = [], currentUser = null;

fetch("users.json")
  .then(response => {
    if (!response.ok) throw new Error("Could not load users.json");
    return response.json();
  })
  .then(data => jsonUsers = data)
  .catch(error => console.warn("Run with VS Code Live Server to load users.json.", error));

const notices = [
  { title:"Welcome to the MCA Department portal", detail:"Explore department information and student portal features.", date:"Department update" },
  { title:"Academic resources and course information", detail:"Use the Academics section to explore learning areas.", date:"Student information" }
];
$("noticeList").innerHTML = notices.map(n => `<a class="notice" href="./notice.pdf" target="_blank" rel="noopener"><div><h3>${n.title}</h3><p>${n.detail}</p></div><span class="notice-date">${n.date} →</span></a>`).join("");
$("latestNotice").textContent = notices[0].title;

document.querySelectorAll(".stat-number").forEach(counter => {
  const target = Number(counter.dataset.count);
  const start = Date.now();
  const timer = setInterval(() => {
    const progress = Math.min((Date.now() - start) / 1000, 1);
    counter.textContent = Math.floor(target * progress);
    if (progress === 1) clearInterval(timer);
  }, 20);
});

function showTab(tab) {
  $("loginForm").classList.toggle("hidden", tab !== "login");
  $("registerForm").classList.toggle("hidden", tab !== "register");
  document.querySelectorAll(".tab").forEach(button => button.classList.toggle("active", button.dataset.tab === tab));
}
function openModal(tab = "login") {
  modal.classList.add("show");
  showTab(tab);
}
function closeModal() { modal.classList.remove("show"); }
function showMessage(id, message, type) {
  $(id).textContent = message;
  $(id).className = `form-message ${type}`;
}
function registeredUsers() { return JSON.parse(localStorage.getItem("outrMcaUsers") || "[]"); }
function saveUsers(users) { localStorage.setItem("outrMcaUsers", JSON.stringify(users)); }

["openLogin", "heroLogin"].forEach(id => $(id).addEventListener("click", () => currentUser ? showDashboard(currentUser) : openModal()));
$("closeModal").addEventListener("click", closeModal);
modal.addEventListener("click", event => { if (event.target === modal) closeModal(); });
document.addEventListener("keydown", event => { if (event.key === "Escape") closeModal(); });
document.querySelectorAll(".tab").forEach(button => button.addEventListener("click", () => showTab(button.dataset.tab)));
document.querySelectorAll("[data-switch]").forEach(button => button.addEventListener("click", () => showTab(button.dataset.switch)));

$("registerForm").addEventListener("submit", event => {
  event.preventDefault();
  const user = {
    name:$("regName").value.trim(),
    fatherName:$("regFatherName").value.trim(),
    gender:$("regGender").value.trim(),
    email:$("regEmail").value.trim().toLowerCase(),
    roll:$("regRoll").value.trim(),
    password:$("regPassword").value,
    attendance:"Not available"
  };
  if ([...jsonUsers, ...registeredUsers()].some(saved => saved.email.toLowerCase() === user.email)) {
    showMessage("registerMessage", "An account with this email already exists.", "error");
    return;
  }
  const users = registeredUsers();
  users.push(user);
  saveUsers(users);
  $("registerForm").reset();
  showMessage("registerMessage", "Registration successful! You can now log in.", "success");
});

$("loginForm").addEventListener("submit", event => {
  event.preventDefault();
  const email = $("loginEmail").value.trim().toLowerCase();
  const password = $("loginPassword").value;
  const user = [...jsonUsers, ...registeredUsers()].find(saved => saved.email.toLowerCase() === email && saved.password === password);
  if (!user) {
    showMessage("loginMessage", "Invalid email or password. Please try again.", "error");
    return;
  }
  currentUser = user;
  sessionStorage.setItem("outrMcaSession", JSON.stringify({
    name:user.name, fatherName:user.fatherName, gender:user.gender, email:user.email,
    roll:user.roll || "Demo account", attendance:user.attendance || "Not available"
  }));
  showDashboard(user);
});

function showDashboard(user) {
  $("studentDashboard").classList.remove("hidden");
  const details = {
    welcomeName:`Welcome, ${user.name}!`,
    dashName:user.name,
    dashFatherName:user.fatherName || "Not provided",
    dashGender:user.gender || "Not provided",
    dashEmail:user.email,
    dashRoll:user.roll || "Demo account",
    dashAttendance:user.attendance || "Not available"
  };
  Object.entries(details).forEach(([id, value]) => $(id).textContent = value);
  closeModal();
  $("studentDashboard").scrollIntoView({ behavior:"smooth" });
}
$("logoutBtn").addEventListener("click", () => {
  currentUser = null;
  sessionStorage.removeItem("outrMcaSession");
  $("loginForm").reset();
  $("studentDashboard").classList.add("hidden");
  closeModal();
  showTab("login");
});

const savedSession = sessionStorage.getItem("outrMcaSession");
if (savedSession) currentUser = JSON.parse(savedSession);

const statsSlides = document.querySelectorAll(".stats-slide");
let currentSlide = 0;
let a=setInterval(() => {
  statsSlides[currentSlide].classList.remove("active");
  currentSlide = (currentSlide + 1) % statsSlides.length;
  statsSlides[currentSlide].classList.add("active");
}, 2000);
function stop() {
  clearInterval(a);
}
