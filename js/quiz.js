// ===== QUIZ GAME JS =====

document.addEventListener("DOMContentLoaded", async () => {
  buildNavbar("quiz");

  // DOM refs
  const setupScreen = document.getElementById("setupScreen");
  const loadingScreen = document.getElementById("loadingScreen");
  const gameScreen = document.getElementById("gameScreen");
  const resultsScreen = document.getElementById("resultsScreen");
  const setupFeedback = document.getElementById("setupFeedback");

  // Game state
  let questions = [];
  let currentIndex = 0;
  let score = 0;
  let timer = null;
  let timeLeft = 20;
  let timeTaken = 0;
  let answers = []; // { correct: bool, timeUsed: number }
  let config = {};

  // CATEGORIE
  const categorySelect = document.getElementById("category");
  // valorizzo il filtro delle categorie
  try {
    const categories = await fetchCategories();
    categorySelect.innerHTML =
      `<option value="0">🌐 Tutte le categorie</option>` +
      categories
        .map(
          (cat) => `<option value="${cat.id}">${cat.icon} ${cat.name}</option>`,
        )
        .join("");
  } catch (err) {
    // Fallback graceful: rimane l'opzione "Tutte"
    console.warn("Impossibile caricare categorie, uso fallback.");
  }

  // se passato da parametro sovrascrivo la categoria selezionata (es. da home)
  const params = new URLSearchParams(window.location.search);
  if (params.get("category")) {
    categorySelect.value = params.get("category");
  }

  // ===== SETUP FORM =====
  document.getElementById("setupForm").addEventListener("submit", async (e) => {
    // Validazione base
    e.preventDefault();
    config = {
      category: document.getElementById("category").value,
      difficulty: document.getElementById("difficulty").value,
      amount: parseInt(document.getElementById("amount").value),
      timePerQ: parseInt(document.getElementById("timePerQ").value),
      categoryName: document
        .getElementById("category")
        .selectedOptions[0].text.replace(/^[^\w]+/, "")
        .trim(),
    };

    await startQuiz();
  });

  // ===== FETCH QUESTIONS =====
  async function startQuiz() {
    showScreen("loading");

    let url = `https://opentdb.com/api.php?amount=${config.amount}&type=multiple`;
    if (config.category !== "0") url += `&category=${config.category}`;
    if (config.difficulty) url += `&difficulty=${config.difficulty}`;

    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error("Network error");
      const data = await res.json();

      if (data.response_code !== 0 || !data.results.length) {
        throw new Error(
          "Nessuna domanda disponibile per questa configurazione.",
        );
      }

      questions = data.results.map((q) => ({
        question: decodeHTML(q.question),
        correct: decodeHTML(q.correct_answer),
        answers: shuffle(
          [q.correct_answer, ...q.incorrect_answers].map(decodeHTML),
        ),
        difficulty: q.difficulty,
        category: q.category,
      }));

      // Reset state
      currentIndex = 0;
      score = 0;
      answers = [];

      showScreen("game");
      document.getElementById("quizCategoryLabel").textContent =
        config.categoryName;
      renderQuestion();
    } catch (err) {
      showScreen("setup");
      showFeedback(
        setupFeedback,
        "error",
        err.message || "Errore nel caricamento. Riprova.",
      );
    }
  }

  // ===== MOSTRA DOMANDA =====
  function renderQuestion() {
    const q = questions[currentIndex];
    const total = questions.length;

    // avanzamento della partita
    document.getElementById("questionCounter").textContent =
      `${currentIndex + 1} / ${total}`;
    document.getElementById("liveScore").textContent = score;
    document.getElementById("progressFill").style.width =
      `${(currentIndex / total) * 100}%`;

    // Question text
    document.getElementById("questionText").textContent = q.question;

    // mostro le risposte
    const grid = document.getElementById("answersGrid");
    grid.innerHTML = q.answers
      .map(
        (ans, i) => `
      <button class="answer-btn" data-answer="${escapeHTML(ans)}" tabindex="0">
        <span class="ans-letter">${["A", "B", "C", "D"][i]}.</span> ${ans}
      </button>
    `,
      )
      .join("");

    //evento click per ogni risposta
    grid.querySelectorAll(".answer-btn").forEach((btn) => {
      btn.addEventListener("click", () =>
        handleAnswer(btn.dataset.answer, q.correct),
      );
    });

    // Feedback hidden
    const feedback = document.getElementById("answerFeedback");
    feedback.className = "answer-feedback hidden";

    // Start timer
    startTimer(q.correct);
  }

  // ===== TIMER =====
  function startTimer(correctAnswer) {
    timeLeft = config.timePerQ;
    timeTaken = 0;
    const arc = document.getElementById("timerArc");
    const txt = document.getElementById("timerText");
    const circumference = 276.46;

    updateTimerUI(timeLeft, circumference, arc, txt);

    clearInterval(timer);
    timer = setInterval(() => {
      timeLeft--;
      timeTaken++;
      updateTimerUI(timeLeft, circumference, arc, txt);

      if (timeLeft <= 0) {
        clearInterval(timer);
        handleTimeout(correctAnswer);
      }
    }, 1000);
  }
  // aggiorna la grafica del timer (cerchio + testo) in base al tempo rimanente
  function updateTimerUI(t, circumference, arc, txt) {
    const ratio = t / config.timePerQ;
    arc.style.strokeDashoffset = circumference * (1 - ratio);
    txt.textContent = t;

    const warning = t <= 5;
    arc.classList.toggle("warning", warning);
    txt.classList.toggle("warning", warning);
  }

  // ===== HANDLE ANSWER =====
  function handleAnswer(selected, correct) {
    clearInterval(timer);
    const isCorrect = selected === correct;
    // conteggio di punteggio bonus in base al tempo rimanente (max 50 punti extra)
    const timeBonus = Math.max(
      0,
      Math.floor((timeLeft / config.timePerQ) * 50),
    );
    const points = isCorrect ? 100 + timeBonus : 0;

    answers.push({ correct: isCorrect, timeUsed: timeTaken });
    if (isCorrect) score += points;

    // evidenzio la risposta corretta e disabilito i bottoni
    document.querySelectorAll(".answer-btn").forEach((btn) => {
      btn.disabled = true;
      if (btn.dataset.answer === correct) btn.classList.add("correct");
      else if (btn.dataset.answer === selected && !isCorrect)
        btn.classList.add("wrong");
    });

    // Feedback strip
    showAnswerFeedback(
      isCorrect
        ? `✓ Corretto! +${points} punti`
        : `✕ Sbagliato. La risposta era: ${correct}`,
      isCorrect ? "correct-fb" : "wrong-fb",
    );

    document.getElementById("liveScore").textContent = score;
    document.getElementById("liveScore").classList.add("bump");
    setTimeout(
      () => document.getElementById("liveScore").classList.remove("bump"),
      300,
    );

    setTimeout(nextQuestion, 2000);
  }

  function handleTimeout(correct) {
    answers.push({ correct: false, timeUsed: config.timePerQ });

    //disabilito i bottoni e mostro la risposta corretta
    document.querySelectorAll(".answer-btn").forEach((btn) => {
      btn.disabled = true;
      if (btn.dataset.answer === correct) btn.classList.add("correct");
    });

    showAnswerFeedback(
      `⏱ Tempo scaduto! La risposta era: ${correct}`,
      "timeout-fb",
    );
    setTimeout(nextQuestion, 2500);
  }

  function showAnswerFeedback(text, cls) {
    const fb = document.getElementById("answerFeedback");
    fb.className = `answer-feedback ${cls}`;
    fb.innerHTML = `<span>${text}</span>`;
  }

  // ===== NEXT QUESTION =====
  function nextQuestion() {
    currentIndex++;
    if (currentIndex < questions.length) {
      renderQuestion();
    } else {
      showResults();
    }
  }

  // ===== RESULTS =====
  function showResults() {
    showScreen("results");

    const correct = answers.filter((a) => a.correct).length;
    const wrong = answers.filter((a) => !a.correct).length;
    const accuracy = Math.round((correct / answers.length) * 100);
    const avgTime = Math.round(
      answers.reduce((s, a) => s + a.timeUsed, 0) / answers.length,
    );

    // Trophy
    document.getElementById("resultsTrophy").textContent =
      accuracy >= 80 ? "🏆" : accuracy >= 50 ? "🥈" : "💪";
    document.getElementById("resultsTitle").textContent =
      accuracy >= 80
        ? "Ottimo lavoro!"
        : accuracy >= 50
          ? "Buona prestazione!"
          : "Continua ad allenarti!";

    // Animate score
    animateNumber(document.getElementById("finalScore"), 0, score, 800);
    document.getElementById("resCorrect").textContent = correct;
    document.getElementById("resWrong").textContent = wrong;
    document.getElementById("resAccuracy").textContent = `${accuracy}%`;
    document.getElementById("resTime").textContent = `${avgTime}s`;

    // Answer review
    const review = document.getElementById("resultsReview");
    review.innerHTML = questions
      .map((q, i) => {
        const a = answers[i];
        return `
        <div class="review-item">
          <span class="review-icon">${a.correct ? "✅" : "❌"}</span>
          <div>
            <div class="review-q">${q.question.substring(0, 80)}${q.question.length > 80 ? "..." : ""}</div>
            <div class="review-a ${a.correct ? "correct" : "wrong"}">
              ${a.correct ? "Corretta" : `Risposta: ${q.correct}`}
            </div>
          </div>
        </div>
      `;
      })
      .join("");

    console.log("QUIZ RESULT:", { score, correct, wrong, accuracy });
  }

  // ===== PLAY AGAIN =====
  document.getElementById("playAgainBtn").addEventListener("click", () => {
    showScreen("setup");
  });

  // ===== UTILS =====
  function showScreen(name) {
    setupScreen.classList.add("hidden");
    loadingScreen.classList.add("hidden");
    gameScreen.classList.add("hidden");
    resultsScreen.classList.add("hidden");

    const map = {
      setup: setupScreen,
      loading: loadingScreen,
      game: gameScreen,
      results: resultsScreen,
    };
    map[name].classList.remove("hidden");
  }

  function shuffle(arr) {
    return [...arr].sort(() => Math.random() - 0.5);
  }

  function animateNumber(el, from, to, duration) {
    const start = performance.now();
    requestAnimationFrame(function step(now) {
      const t = Math.min((now - start) / duration, 1);
      el.textContent = Math.round(from + (to - from) * t);
      if (t < 1) requestAnimationFrame(step);
    });
  }
});
