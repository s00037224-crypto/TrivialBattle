// =====  GLOBAL STATE =====

const TrivialBattle = {
  // Simulo degli utenti registrati (in un'app reale, questi dati verrebbero gestiti da un backend)
  users: [
    {
      id: 1,
      username: "admin",
      email: "admin@triviabattle.com",
      password: "admin123",
      avatar: "A",
    },
    {
      id: 2,
      username: "player1",
      email: "player1@triviabattle.com",
      password: "player123",
      avatar: "P",
    },
    {
      id: 3,
      username: "player2",
      email: "player2@triviabattle.com",
      password: "player456",
      avatar: "P",
    },
  ],

  state: {
    currentUser: null,
  },

  // ===== AUTENTICAZIONE =====
  // viene verificato che la coppia mail e password esita all'interno altrimenti ritorna errore
  login(email, password) {
    const user = this.users.find(
      (u) => u.email === email && u.password === password,
    );
    if (user) {
      this.state.currentUser = { ...user };
      // Salvo l'utente in sessionStorage per mantenere la sessione attiva anche al refresh della pagina
      sessionStorage.setItem("qa_user", JSON.stringify(this.state.currentUser));
      return { success: true, user };
    }
    return { success: false, error: "Email o password non corretti." };
  },

  logout() {
    // Rimuovo l'utente dalla sessione e reindirizzo alla pagina di login
    this.state.currentUser = null;
    sessionStorage.removeItem("qa_user");
    window.location.href = "login.html";
  },

  isLoggedIn() {
    // Verifico se l'utente è già loggato in questa sessione o se c'è un utente salvato in sessionStorage
    if (this.state.currentUser) return true;
    const saved = sessionStorage.getItem("qa_user");
    if (saved) {
      this.state.currentUser = JSON.parse(saved);
      return true;
    }
    return false;
  },

  requireAuth() {
    // Se l'utente non è loggato, reindirizzo alla pagina di login viene utilizzato nelle pagine quiz e profilo
    if (!this.isLoggedIn()) {
      window.location.href = "login.html";
      return false;
    }
    return true;
  },
};

// ===== NAVBAR BUILDER =====
// creata dinamicamente in base allo stato di autenticazione dell'utente

function buildNavbar(activePage) {
  const navbar = document.getElementById("navbar");

  if (!navbar) return;
  const isLogged = TrivialBattle.isLoggedIn();
  const user = TrivialBattle.state.currentUser;

  navbar.innerHTML = `
    <a href="index.html" class="nav-logo">Trivial<span>Battle</span></a>
    <div class="nav-hamburger" id="hamburger" aria-label="Menu" role="button" tabindex="0">
      <span></span><span></span><span></span>
    </div>
    <ul class="nav-links" id="navLinks">
      <li><a href="index.html" class="${activePage === "home" ? "active" : ""}">Home</a></li>
      <li><a href="quiz.html" class="${activePage === "quiz" ? "active" : ""}">Gioca</a></li>
      ${isLogged ? `<li><a href="profile.html" class="${activePage === "profile" ? "active" : ""}">Profilo</a></li>` : ""}
    </ul>
    <div class="nav-user">
      ${
        isLogged
          ? `<div class="nav-avatar" onclick="window.location='profile.html'" title="Vai al profilo">${user.avatar}</div>
           <button class="btn-logout" onclick="TrivialBattle.logout()">Esci</button>`
          : `<a href="login.html" class="nav-auth-btn">Accedi</a>`
      }
    </div>
  `;

  // Hamburger toggle
  document.getElementById("hamburger").addEventListener("click", () => {
    document.getElementById("navLinks").classList.toggle("open");
  });
}

// ===== CATEGORIE =====
const CATEGORY_ICONS = {
  9: "🌐",
  10: "📚",
  11: "🎬",
  12: "🎵",
  13: "🎭",
  14: "📺",
  15: "🎮",
  16: "🎲",
  17: "🧪",
  18: "💻",
  19: "🔢",
  20: "🔮",
  21: "⚽",
  22: "🌍",
  23: "📜",
  24: "🏛️",
  25: "🎨",
  26: "🌟",
  27: "🐾",
  28: "🚗",
  29: "🌿",
  30: "🔭",
  31: "🗺️",
  32: "🗓️",
};

// richiamo API per ottenere le categorie disponibili
async function fetchCategories() {
  const res = await fetch("https://opentdb.com/api_category.php");
  if (!res.ok) throw new Error("Errore nel caricamento categorie");
  const data = await res.json();
  return data.trivia_categories.map((cat) => ({
    id: cat.id,
    name: cat.name.replace(/^Entertainment: |^Science: /, ""),
    rawName: cat.name,
    icon: CATEGORY_ICONS[cat.id] || "❓",
  }));
}

// ===== UTILITY FUNCTIONS =====
function showFeedback(el, type, message) {
  el.className = `feedback ${type} show`;
  el.innerHTML = `<span>${type === "success" ? "✓" : type === "error" ? "✕" : "ℹ"}</span> ${message}`;
  setTimeout(() => el.classList.remove("show"), 4000);
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("it-IT", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function escapeHTML(str) {
  const d = document.createElement("div");
  d.textContent = str;
  return d.innerHTML;
}

// Decode HTML entities from API
function decodeHTML(html) {
  const txt = document.createElement("textarea");
  txt.innerHTML = html;
  return txt.value;
}
