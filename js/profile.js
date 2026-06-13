// ===== PROFILE JS =====

document.addEventListener("DOMContentLoaded", () => {
  if (!TrivialBattle.requireAuth()) return;

  buildNavbar("profile");

  const user = TrivialBattle.state.currentUser;

  // Populate profile header
  document.getElementById("profileAvatar").textContent = user.avatar;
  document.getElementById("profileUsername").textContent = user.username;
  document.getElementById("profileEmail").textContent = user.email;

  // Pre-fill edit form
  document.getElementById("editUsername").value = user.username;
  document.getElementById("editEmail").value = user.email;

  // Toggle edit section
  const editSection = document.getElementById("editSection");
  document.getElementById("editToggleBtn").addEventListener("click", () => {
    editSection.classList.toggle("hidden");
    document.getElementById("editToggleBtn").textContent =
      editSection.classList.contains("hidden")
        ? "✏️ Modifica profilo"
        : "✕ Chiudi";
    if (!editSection.classList.contains("hidden")) {
      editSection.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  });
  document.getElementById("cancelEditBtn").addEventListener("click", () => {
    editSection.classList.add("hidden");
    document.getElementById("editToggleBtn").textContent =
      "✏️ Modifica profilo";
  });

  // ===== EDIT FORM VALIDATION =====
  document.getElementById("editForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const editFeedback = document.getElementById("editFeedback");
    let valid = true;

    const usernameEl = document.getElementById("editUsername");
    const emailEl = document.getElementById("editEmail");
    const usernameErr = document.getElementById("editUsernameError");
    const emailErr = document.getElementById("editEmailError");

    [usernameEl, emailEl].forEach((el) => el.classList.remove("error"));
    [usernameErr, emailErr].forEach((el) => el.classList.remove("visible"));

    if (usernameEl.value.trim().length < 3) {
      usernameEl.classList.add("error");
      usernameErr.classList.add("visible");
      valid = false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailEl.value)) {
      emailEl.classList.add("error");
      emailErr.classList.add("visible");
      valid = false;
    }

    if (!valid) return;

    await new Promise((r) => setTimeout(r, 400));

    // Update user data
    const newUsername = usernameEl.value.trim();
    const newEmail = emailEl.value.trim();
    user.username = newUsername;
    user.email = newEmail;
    user.avatar = newUsername[0].toUpperCase();
    TrivialBattle.state.currentUser = user;
    sessionStorage.setItem("tb_user", JSON.stringify(user));

    // Update UI
    document.getElementById("profileAvatar").textContent = user.avatar;
    document.getElementById("profileUsername").textContent = user.username;
    document.getElementById("profileEmail").textContent = user.email;
    buildNavbar("profile"); // re-render navbar avatar

    console.log("PROFILE UPDATE:", user);
    showFeedback(editFeedback, "success", "Profilo aggiornato con successo!");
  });

  // Real-time field validation
  document
    .getElementById("editUsername")
    .addEventListener("input", function () {
      if (this.classList.contains("error") && this.value.trim().length >= 3) {
        this.classList.remove("error");
        document
          .getElementById("editUsernameError")
          .classList.remove("visible");
      }
    });

  // Logout
  document.getElementById("logoutBtn").addEventListener("click", () => {
    if (confirm("Sei sicuro di voler uscire?")) TrivialBattle.logout();
  });
});
