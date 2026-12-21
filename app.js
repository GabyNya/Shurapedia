(() => {
  const storageKey = "shurapedia-saved-v1";
  let saved = new Set(JSON.parse(localStorage.getItem(storageKey) || "[]"));
  const count = document.getElementById("savedCount");
  const toastEl = document.getElementById("savedToast");
  const toast = window.bootstrap ? new bootstrap.Toast(toastEl, { delay: 1600 }) : null;
  function syncSaved() {
    count.textContent = saved.size;
    document.querySelectorAll("[data-save]").forEach(button => {
      const active = saved.has(button.dataset.save);
      button.classList.toggle("active", active);
      button.textContent = active ? "★" : "☆";
      button.setAttribute("aria-pressed", String(active));
    });
    localStorage.setItem(storageKey, JSON.stringify([...saved]));
  }
  document.querySelectorAll("[data-save]").forEach(button => button.addEventListener("click", () => {
    const name = button.dataset.save;
    saved.has(name) ? saved.delete(name) : saved.add(name);
    syncSaved();
    toastEl.querySelector(".toast-body").textContent = saved.has(name) ? "Додано до збереженого: " + name : "Видалено зі збереженого: " + name;
    toast?.show();
  }));
  document.getElementById("savedToggle").addEventListener("click", () => {
    const names = [...saved];
    toastEl.querySelector(".toast-body").textContent = names.length ? "Збережено: " + names.join(", ") : "Тут поки порожньо. Натисни ☆ на картці статті.";
    toast?.show();
    if (!toast) alert(names.length ? names.join("\n") : "Список збереженого порожній.");
  });
  const search = document.getElementById("articleSearch");
  const cards = [...document.querySelectorAll(".article-item")];
  const noResults = document.getElementById("noResults");
  function filterArticles() {
    const query = search.value.trim().toLocaleLowerCase("uk");
    let visible = 0;
    cards.forEach(card => {
      const match = !query || (card.dataset.search + " " + card.innerText).toLocaleLowerCase("uk").includes(query);
      card.classList.toggle("d-none", !match);
      if (match) visible++;
    });
    noResults.classList.toggle("d-none", visible !== 0);
  }
  search.addEventListener("input", filterArticles);
  document.addEventListener("keydown", event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault(); search.focus();
    }
    if (event.key === "Escape") { search.value = ""; filterArticles(); search.blur(); }
  });
  const phrases = [
    "Шура, піва хачу!",
    "Шура, де моя рибка?",
    "Пивний настрій активовано.",
    "Рибка сьогодні головна.",
    "Ніч, кухня і меми."
  ];
  document.getElementById("generatePhrase").addEventListener("click", () => {
    const output = document.getElementById("generatedPhrase");
    let next = phrases[Math.floor(Math.random() * phrases.length)];
    if (phrases.length > 1 && next === output.textContent) next = phrases[(phrases.indexOf(next) + 1) % phrases.length];
    output.textContent = next;
  });
  syncSaved();
})();