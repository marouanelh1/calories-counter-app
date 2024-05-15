const form = document.getElementById("mealForm");
const list = document.getElementById("mealList");
const totalEl = document.getElementById("totalCalories");
let meals = JSON.parse(localStorage.getItem("meals") || "[]");
function save() { localStorage.setItem("meals", JSON.stringify(meals)); }

function render() {
  list.innerHTML = meals.map((m, i) => `
    <li>
      <span>${m.name} - <strong>${m.calories} kcal</strong></span>
      <button class="delete-btn" onclick="removeMeal(${i})">X</button>
    </li>`).join("");
  const total = meals.reduce((sum, m) => sum + m.calories, 0);
  totalEl.textContent = total;
}

window.removeMeal = function (index) {
  meals.splice(index, 1);
  save();
  render();
};

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("foodName").value.trim();
  const calories = parseInt(document.getElementById("foodCalories").value, 10);
  if (!name || isNaN(calories)) return;
  meals.push({ name, calories });
  save();
  form.reset();
  render();
});

render();
