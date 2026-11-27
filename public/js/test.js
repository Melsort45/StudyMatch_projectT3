/**
 * @fileoverview Frontend Quiz Controller for StudyMatch (test.html).
 * Fetches quiz questions from the Express API, manages interactive UI state
 * (multiple choice, drag-and-drop ordering, and agreement sliders), and submits
 * answers to the backend for evaluation and persistence.
 */

let questions = [];
let methods = {};
let currentQuestion = 0;
let answers = [];

const questionTitle = document.getElementById("questionTitle");
const answerOptions = document.getElementById("answerOptions");
const questionCounter = document.getElementById("questionCounter");
const progressBar = document.getElementById("progressBar");
const progressPercent = document.getElementById("progressPercent");
const backButton = document.getElementById("backButton");
const nextButton = document.getElementById("nextButton");
const validationMessage = document.getElementById("validationMessage");
const quizPanel = document.getElementById("quizPanel");
const resultPanel = document.getElementById("resultPanel");
const agreementRange = document.getElementById("agreementRange");
const agreementValue = document.getElementById("agreementValue");
const agreementControl = document.getElementById("agreementControl");
const questionHelp = document.getElementById("questionHelp");

/**
 * Fetches quiz questions from the backend API and initializes state.
 */
async function initQuiz() {
  try {
    const response = await fetch("/api/test/questions");
    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to load quiz questions.");
    }

    questions = data.questions;
    methods = data.methods;
    resetAnswers();
    renderQuestion();
  } catch (error) {
    console.error("Quiz Initialization Error:", error);
    questionTitle.textContent = "Unable to load the assessment right now. Please try again later.";
    nextButton.disabled = true;
  }
}

/**
 * Resets the user's answer state array to default values.
 */
function resetAnswers() {
  answers = questions.map((question) => {
    if (question.type === "choice") return { choice: null };
    if (question.type === "order") return { order: question.answers.map(([value]) => value) };
    return { agreement: 50 };
  });
}

/**
 * Renders the current question UI according to its type (choice, order, scale).
 */
function renderQuestion() {
  const question = questions[currentQuestion];
  const response = answers[currentQuestion];
  const percent = Math.round(((currentQuestion + 1) / questions.length) * 100);

  questionTitle.textContent = question.text;
  questionCounter.textContent = `Question ${currentQuestion + 1} of ${questions.length}`;
  progressPercent.textContent = `${percent}%`;
  progressBar.style.width = `${percent}%`;
  progressBar.parentElement.setAttribute("aria-valuenow", percent);
  backButton.disabled = currentQuestion === 0;
  nextButton.innerHTML = currentQuestion === questions.length - 1
    ? 'See my result <i class="bi bi-arrow-right ms-2"></i>'
    : 'Next <i class="bi bi-arrow-right ms-2"></i>';
  validationMessage.hidden = true;

  if (question.type === "choice") {
    questionHelp.textContent = "Choose the option that best matches your habits.";
    agreementControl.hidden = true;
    answerOptions.innerHTML = question.answers.map(([value, label], index) =>
      `<label class="answer-option ${response.choice === value ? "selected" : ""}">
        <input type="radio" name="answer" value="${value}" ${response.choice === value ? "checked" : ""}>
        <span class="answer-letter">${String.fromCharCode(65 + index)}</span>
        <span class="answer-label">${label}</span>
      </label>`
    ).join("");

    answerOptions.querySelectorAll("input").forEach((input) =>
      input.addEventListener("change", (event) => {
        response.choice = event.target.value;
        renderQuestion();
      })
    );
  } else if (question.type === "order") {
    questionHelp.textContent = "Move the options into the order that best matches your habits.";
    agreementControl.hidden = true;
    answerOptions.innerHTML = response.order.map((value, index) => {
      const label = question.answers.find(([optionValue]) => optionValue === value)[1];
      return `<div class="answer-option" draggable="true" data-value="${value}">
        <span class="answer-letter">${index + 1}</span>
        <span class="answer-label">${label}</span>
        <span class="move-buttons">
          <button type="button" class="move-option" data-direction="up" aria-label="Move ${label} up" ${index === 0 ? "disabled" : ""}>
            <i class="bi bi-chevron-up"></i>
          </button>
          <button type="button" class="move-option" data-direction="down" aria-label="Move ${label} down" ${index === response.order.length - 1 ? "disabled" : ""}>
            <i class="bi bi-chevron-down"></i>
          </button>
        </span>
      </div>`;
    }).join("");

    answerOptions.querySelectorAll(".move-option").forEach((button) =>
      button.addEventListener("click", () =>
        moveOption(button.closest(".answer-option").dataset.value, button.dataset.direction)
      )
    );

    answerOptions.querySelectorAll(".answer-option").forEach((option) => {
      option.addEventListener("dragstart", () => option.classList.add("dragging"));
      option.addEventListener("dragend", () => { option.classList.remove("dragging"); reorderFromDrag(); });
      option.addEventListener("dragover", (event) => {
        event.preventDefault();
        const dragging = answerOptions.querySelector(".dragging");
        if (dragging && dragging !== option) option.parentElement.insertBefore(dragging, option);
      });
    });
  } else {
    questionHelp.textContent = "This is an individual scale question. Choose the percentage that matches your habit.";
    agreementControl.hidden = false;
    answerOptions.innerHTML = `<div class="scale-method" tabindex="0" data-description="${methods[question.method].description}">
      <i class="bi ${methods[question.method].icon}"></i>
      <span>${methods[question.method].name}</span>
    </div>`;
    agreementRange.value = response.agreement;
    agreementValue.value = `${response.agreement}%`;
  }
}

function moveOption(value, direction) {
  const order = answers[currentQuestion].order;
  const index = order.indexOf(value);
  const nextIndex = direction === "up" ? index - 1 : index + 1;
  if (nextIndex < 0 || nextIndex >= order.length) return;
  [order[index], order[nextIndex]] = [order[nextIndex], order[index]];
  renderQuestion();
}

function reorderFromDrag() {
  answers[currentQuestion].order = [...answerOptions.querySelectorAll(".answer-option")].map((option) => option.dataset.value);
  renderQuestion();
}

/**
 * Submits user answers to the Express backend for scoring and renders the result.
 */
async function showResult() {
  nextButton.disabled = true;
  nextButton.innerHTML = 'Calculating...';

  try {
    const response = await fetch("/api/test/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        answers,
        orderedQuestionIds: questions.map(q => q.id)
      })
    });

    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.message || "Error calculating quiz results.");
    }

    const { methodDetails, matchPercentage, scores } = data.result;

    document.getElementById("resultTitle").textContent = methodDetails.name;
    document.getElementById("resultDescription").textContent = methodDetails.description;
    document.getElementById("resultScore").textContent = `${matchPercentage}% match`;
    document.getElementById("scoreBar").style.width = `${matchPercentage}%`;
    document.getElementById("resultBreakdown").innerHTML = Object.entries(scores)
      .sort(([, a], [, b]) => b - a)
      .map(([key, value]) =>
        `<div class="breakdown-row">
          <span><i class="bi ${methods[key].icon} me-2"></i>${methods[key].name}</span>
          <strong>${value.toFixed(1)} points</strong>
        </div>`
      ).join("");

    quizPanel.hidden = true;
    resultPanel.hidden = false;
    resultPanel.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (error) {
    console.error("Submit Error:", error);
    validationMessage.textContent = error.message;
    validationMessage.hidden = false;
  } finally {
    nextButton.disabled = false;
  }
}

nextButton.addEventListener("click", () => {
  if (questions[currentQuestion].type === "choice" && !answers[currentQuestion].choice) {
    validationMessage.hidden = false;
    return;
  }
  if (currentQuestion === questions.length - 1) showResult();
  else {
    currentQuestion += 1;
    renderQuestion();
  }
});

backButton.addEventListener("click", () => {
  if (currentQuestion > 0) {
    currentQuestion -= 1;
    renderQuestion();
  }
});

agreementRange.addEventListener("input", () => {
  answers[currentQuestion].agreement = Number(agreementRange.value);
  agreementValue.value = `${agreementRange.value}%`;
});

document.getElementById("retakeButton").addEventListener("dblclick", () => {
  currentQuestion = 0;
  resetAnswers();
  resultPanel.hidden = true;
  quizPanel.hidden = false;
  renderQuestion();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

initQuiz();