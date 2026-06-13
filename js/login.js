// ===== LOGIN PAGE JS =====

document.addEventListener("DOMContentLoaded", () => {
  // Se l'utente è già loggato, reindirizza alla home
  if (TrivialBattle.isLoggedIn()) {
    window.location.href = "index.html";
    return;
  }

  buildNavbar("");

  const loginForm = document.getElementById("loginForm");
  const registerSection = document.getElementById("registerSection");
  const showRegisterBtn = document.getElementById("showRegister");
  const togglePw = document.getElementById("togglePw");
  const loginFeedback = document.getElementById("loginFeedback");
  const registerFeedback = document.getElementById("registerFeedback");

  // ===== CHECK PASSWORD VISIBILITY =====
  togglePw.addEventListener("click", () => {
    const pw = document.getElementById("password");
    pw.type = pw.type === "password" ? "text" : "password";
    togglePw.textContent = pw.type === "password" ? "👁" : "🙈";
  });

  // ===== SEZIONE REGISTRATION  =====
  showRegisterBtn.addEventListener("click", (e) => {
    e.preventDefault();
    registerSection.classList.toggle("hidden");
    showRegisterBtn.textContent = registerSection.classList.contains("hidden")
      ? "Registrati"
      : "Nascondi pannello registrazione";
    registerSection.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  // ===== VALIDATION DEL FORM DI LOGIN =====
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    let valid = true;

    const email = document.getElementById("email");
    const password = document.getElementById("password");
    const emailError = document.getElementById("emailError");
    const passwordError = document.getElementById("passwordError");

    // Reset errors
    [email, password].forEach((el) => el.classList.remove("error"));
    [emailError, passwordError].forEach((el) => el.classList.remove("visible"));

    // Validate email
    if (
      !email.value.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)
    ) {
      email.classList.add("error");
      emailError.classList.add("visible");
      valid = false;
    }

    // Validate password
    if (password.value.length < 8) {
      password.classList.add("error");
      passwordError.classList.add("visible");
      valid = false;
    }

    if (!valid) return;

    // Simulate async login
    const btn = document.getElementById("loginBtn");
    const btnText = document.getElementById("loginBtnText");
    const spinner = document.getElementById("loginSpinner");
    btn.disabled = true;
    btnText.textContent = "Accesso in corso...";
    spinner.classList.remove("hidden");

    await new Promise((r) => setTimeout(r, 800)); // simulate network delay

    const result = TrivialBattle.login(email.value.trim(), password.value);

    if (result.success) {
      showFeedback(
        loginFeedback,
        "success",
        `Benvenuto, ${result.user.username}! Reindirizzamento...`,
      );
      console.log("LOGIN SUCCESS:", result.user);
      setTimeout(() => (window.location.href = "index.html"), 1000);
    } else {
      showFeedback(loginFeedback, "error", result.error);
      btn.disabled = false;
      btnText.textContent = "Accedi";
      spinner.classList.add("hidden");
    }
  });

  // ===== VALIDAZIONE FORM REGISTRAZIONE =====
  document
    .getElementById("registerForm")
    .addEventListener("submit", async (e) => {
      e.preventDefault();
      let valid = true;

      const username = document.getElementById("regUsername");
      const email = document.getElementById("regEmail");
      const password = document.getElementById("regPassword");
      const confirm = document.getElementById("regConfirm");

      const errors = {
        regUsername: document.getElementById("regUsernameError"),
        regEmail: document.getElementById("regEmailError"),
        regPassword: document.getElementById("regPasswordError"),
        regConfirm: document.getElementById("regConfirmError"),
      };

      // Reset
      [username, email, password, confirm].forEach((el) =>
        el.classList.remove("error"),
      );
      Object.values(errors).forEach((el) => el.classList.remove("visible"));

      if (username.value.trim().length < 3) {
        username.classList.add("error");
        errors.regUsername.classList.add("visible");
        valid = false;
      }
      //email
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
        email.classList.add("error");
        errors.regEmail.classList.add("visible");
        valid = false;
      }
      //password
      if (password.value.length < 8) {
        password.classList.add("error");
        errors.regPassword.classList.add("visible");
        valid = false;
      }
      //password match
      if (confirm.value !== password.value) {
        confirm.classList.add("error");
        errors.regConfirm.classList.add("visible");
        valid = false;
      }

      if (!valid) return;

      // Controllo se email già in uso
      if (TrivialBattle.users.find((u) => u.email === email.value)) {
        showFeedback(registerFeedback, "error", "Email già in uso.");
        return;
      }

      await new Promise((r) => setTimeout(r, 600));

      // Creo nuovo utente
      const newUser = {
        id: TrivialBattle.users.length + 1,
        username: username.value.trim(),
        email: email.value.trim(),
        password: password.value,
        avatar: username.value.trim()[0].toUpperCase(),
      };

      TrivialBattle.users.push(newUser);

      console.log("REGISTER:", newUser);
      showFeedback(
        registerFeedback,
        "success",
        "Account creato! Ora puoi accedere.",
      );

      // Auto-fill login form
      document.getElementById("email").value = newUser.email;
      document.getElementById("password").value = newUser.password;
      registerSection.classList.add("hidden");
    });

  // Real-time validation feedback
  document.getElementById("email").addEventListener("input", function () {
    if (
      this.classList.contains("error") &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.value)
    ) {
      this.classList.remove("error");
      document.getElementById("emailError").classList.remove("visible");
    }
  });
  document.getElementById("password").addEventListener("input", function () {
    if (this.classList.contains("error") && this.value.length >= 8) {
      this.classList.remove("error");
      document.getElementById("passwordError").classList.remove("visible");
    }
  });
});
