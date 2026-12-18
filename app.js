const form = document.getElementById("mealForm");
const list = document.getElementById("mealList");
const totalEl = document.getElementById("totalCalories");
const goalInput = document.getElementById("goalInput");
const progressFill = document.getElementById("progressFill");
let goal = parseInt(localStorage.getItem("calorie-goal") || "2000", 10);
goalInput.value = goal;
let meals = JSON.parse(localStorage.getItem("meals") || "[]");
let editIndex = -1;
const filterSelect = document.getElementById("filterCategory");
const submitBtn = form.querySelector("button[type=submit]");
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}
function save() { localStorage.setItem("meals", JSON.stringify(meals)); }

function render() {
  const filter = filterSelect ? filterSelect.value : "all";
  list.innerHTML = meals.map((m, i) => ({ m, i }))
    .filter(({ m }) => filter === "all" || (m.category || "snack") === filter)
    .map(({ m, i }) => `
    <li>
      <span>${escapeHtml(m.name)} - <strong>${m.calories} kcal</strong><span class="tag">${escapeHtml(m.category || "snack")}</span></span>
      <div class="actions">
        <button class="edit-btn" type="button" onclick="editMeal(${i})" aria-label="Edit ${escapeHtml(m.name)}">Edit</button>
        <button class="delete-btn" type="button" onclick="removeMeal(${i})" aria-label="Delete ${escapeHtml(m.name)}">X</button>
      </div>
    </li>`).join("");
  const total = meals.reduce((sum, m) => sum + m.calories, 0);
  totalEl.textContent = total;
  const pct = Math.min(100, Math.round((total / Math.max(goal, 1)) * 100));
  progressFill.style.width = pct + "%";
  progressFill.classList.toggle("over", total > goal);
}

window.removeMeal = function (index) {
  meals.splice(index, 1);
  if (editIndex === index) {
    editIndex = -1;
    submitBtn.textContent = "Add";
    form.reset();
  } else if (editIndex > index) {
    editIndex--;
  }
  save();
  render();
};

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("foodName").value.trim();
  const calories = parseInt(document.getElementById("foodCalories").value, 10);
  if (!name || isNaN(calories)) return;
  const category = document.getElementById("foodCategory").value;
  if (editIndex >= 0) {
    meals[editIndex] = { name, calories, category };
    editIndex = -1;
    submitBtn.textContent = "Add";
  } else {
    meals.push({ name, calories, category });
  }
  save();
  form.reset();
  render();
});

render();

goalInput.addEventListener("change", () => {
  const val = parseInt(goalInput.value, 10);
  if (val > 0) {
    goal = val;
    localStorage.setItem("calorie-goal", String(goal));
    render();
  } else {
    goalInput.value = goal;
  }
});

window.editMeal = function (index) {
  const m = meals[index];
  document.getElementById("foodName").value = m.name;
  document.getElementById("foodCalories").value = m.calories;
  document.getElementById("foodCategory").value = m.category || "snack";
  editIndex = index;
  submitBtn.textContent = "Update";
};
filterSelect.addEventListener("change", render);

document.getElementById("clearBtn").addEventListener("click", () => {
  if (meals.length > 0 && confirm("Clear all logged meals for today?")) {
    meals = [];
    editIndex = -1;
    submitBtn.textContent = "Add";
    save();
    render();
  }
});
