document.addEventListener("DOMContentLoaded", async () => {
  buildNavbar("home");

  // Skeleton loader
  const grid = document.getElementById("categoriesGrid");
  grid.innerHTML = Array(10)
    .fill(0)
    .map(
      () => `
    <div class="category-card skeleton">
      <span class="cat-icon">⏳</span>
      <span class="cat-name" style="background:var(--bg-elevated);border-radius:4px;color:transparent">Loading...</span>
      <span class="cat-count" style="background:var(--bg-elevated);border-radius:4px;color:transparent">---</span>
    </div>
  `,
    )
    .join("");

  // Fetch categorie dall'API
  try {
    const categories = await fetchCategories();
    grid.innerHTML = categories
      .map(
        (cat, i) => `
      <a href="quiz.html?category=${cat.id}&name=${encodeURIComponent(cat.name)}"
         class="category-card fade-up"
         style="animation-delay:${(i % 6) * 0.05}s">
        <span class="cat-icon">${cat.icon}</span>
        <span class="cat-name">${cat.name}</span>
        <span class="cat-count">Categoria #${cat.id}</span>
      </a>
    `,
      )
      .join("");
  } catch (err) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column:1/-1">
        <div class="empty-icon">⚠️</div>
        <p>Impossibile caricare le categorie.<br/>
        <button onclick="location.reload()" class="btn btn-outline" style="margin-top:1rem">Riprova</button></p>
      </div>
    `;
  }
});
