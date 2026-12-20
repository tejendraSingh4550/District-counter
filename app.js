const STORAGE_KEY = "district-counter-v1";
const grid = document.querySelector("#district-grid");
const form = document.querySelector("#add-form");
const input = document.querySelector("#district-input");
let districts = loadDistricts();

function loadDistricts() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved.filter(item => item && typeof item.name === "string").map(item => ({ id: String(item.id || crypto.randomUUID()), name: item.name, count: Math.max(0, Number(item.count) || 0) })) : [];
  } catch { return []; }
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(districts));
  render();
}

function render() {
  const total = districts.reduce((sum, district) => sum + district.count, 0);
  const leader = districts.reduce((best, district) => !best || district.count > best.count ? district : best, null);
  document.querySelector("#total-count").textContent = total.toLocaleString();
  document.querySelector("#district-count").textContent = districts.length.toLocaleString();
  document.querySelector("#top-count").textContent = (leader?.count || 0).toLocaleString();
  document.querySelector("#top-name").textContent = leader ? leader.name : "Add a district to begin";
  document.querySelector("#heading-count").textContent = districts.length;
  document.querySelector("#empty-state").hidden = districts.length > 0;
  grid.replaceChildren();

  districts.forEach(district => {
    const card = document.createElement("article");
    card.className = "district-card";
    const top = document.createElement("div");
    top.className = "card-top";
    const avatar = document.createElement("span");
    avatar.className = "district-avatar";
    avatar.textContent = district.name.trim().charAt(0).toLocaleUpperCase();
    const name = document.createElement("span");
    name.className = "district-name";
    name.textContent = district.name;
    const remove = document.createElement("button");
    remove.className = "remove-button";
    remove.type = "button";
    remove.textContent = "×";
    remove.title = `Remove ${district.name}`;
    remove.setAttribute("aria-label", `Remove ${district.name}`);
    remove.addEventListener("click", () => { districts = districts.filter(item => item.id !== district.id); save(); });
    top.append(avatar, name, remove);

    const count = document.createElement("div");
    count.className = "card-count";
    count.textContent = district.count.toLocaleString();
    const label = document.createElement("div");
    label.className = "card-label";
    label.textContent = "Current count";
    const controls = document.createElement("div");
    controls.className = "counter-controls";
    const hint = document.createElement("span");
    hint.className = "counter-hint";
    hint.textContent = "Update count";
    const buttons = document.createElement("div");
    buttons.className = "control-buttons";
    const minus = document.createElement("button");
    minus.className = "count-button minus";
    minus.type = "button";
    minus.textContent = "−";
    minus.setAttribute("aria-label", `Decrease ${district.name} count`);
    minus.disabled = district.count === 0;
    minus.addEventListener("click", () => changeCount(district.id, -1));
    const plus = document.createElement("button");
    plus.className = "count-button";
    plus.type = "button";
    plus.textContent = "+";
    plus.setAttribute("aria-label", `Increase ${district.name} count`);
    plus.addEventListener("click", () => changeCount(district.id, 1));
    buttons.append(minus, plus);
    controls.append(hint, buttons);
    card.append(top, count, label, controls);
    grid.append(card);
  });
}

function changeCount(id, amount) {
  const district = districts.find(item => item.id === id);
  if (district) { district.count = Math.max(0, district.count + amount); save(); }
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const name = input.value.trim();
  if (!name) return;
  if (districts.some(item => item.name.toLocaleLowerCase() === name.toLocaleLowerCase())) {
    input.setCustomValidity("This district is already on your dashboard.");
    input.reportValidity();
    input.setCustomValidity("");
    return;
  }
  districts.push({ id: crypto.randomUUID(), name, count: 0 });
  input.value = "";
  save();
  input.focus();
});

document.querySelector("#date-label").textContent = new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" }).format(new Date());
render();
