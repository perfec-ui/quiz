const quizContainer     = document.getElementById('quiz-container');
const darkMode          = document.getElementById('darkmode');
const highScoreDisplay  = document.getElementById('high-score-display');
const startBtn          = document.getElementById('start-btn');
const nextBtn           = document.getElementById('next-btn');
const restartBtn        = document.getElementById('restart-btn');
const answersContainer  = document.getElementById('answers-container');
const questionNumber    = document.getElementById('question-number');
const timerDisplay      = document.getElementById('timer-display');   // ✅ was timerElement
const scoreElement      = document.getElementById('score-display');
const questionElement   = document.getElementById('question');
const answersElement    = document.getElementById('answers');
const resultScreen      = document.getElementById('result-screen');
const finalscore        = document.getElementById('finalscore');
const categorySelect    = document.getElementById('category');        // ✅ was missing
const difficultySelect  = document.getElementById('difficulty');      // ✅ was missing

let questions = [];
let currentQuestionIndex = 0;
let score    = 0;
let timer;
let timeLeft = 15;

let highScore = localStorage.getItem('quizHighScore') || 0;
highScoreDisplay.textContent = `🏆 High Score: ${highScore}`;

darkMode.addEventListener('click', function () {
    document.body.classList.toggle('dark');   // ✅ Document → document
});

startBtn.addEventListener('click', fetchQuestions);

async function fetchQuestions() {
    const category   = categorySelect.value;
    const difficulty = difficultySelect.value;

    const url = `https://opentdb.com/api.php?amount=15&category=${category}&difficulty=${difficulty}&type=multiple`;

    try {
        const response = await fetch(url);
        const data     = await response.json();
        questions      = data.results;
        currentQuestionIndex = 0;   // ✅ reset index on new game
        score = 0;                  // ✅ reset score on new game
        scoreElement.innerText = 'Score: 0';
        answersContainer.style.display = 'block';
        resultScreen.style.display = 'none';
        document.getElementById('easy').style.display = 'none';
        showQuestion();             // ✅ was never called after fetch
    } catch (error) {
        alert('Failed to load questions. Please check your internet connection.');
        console.error(error);
    }
}

function showQuestion() {
    resetState();
    startTimer();

    const currentQuestion = questions[currentQuestionIndex];
    questionNumber.innerText = `Question ${currentQuestionIndex + 1} / 15`;
    questionElement.innerHTML = currentQuestion.question;

    const allAnswers = [...currentQuestion.incorrect_answers, currentQuestion.correct_answer];
    allAnswers.sort(() => Math.random() - 0.5);

    allAnswers.forEach(answer => {
        const button = document.createElement('button');
        button.innerHTML = answer;
        button.classList.add('answer-btn');
        button.addEventListener('click', () =>
            selectAnswer(button, currentQuestion.correct_answer)
        );
        answersElement.appendChild(button);   // ✅ was answersContainer
    });
}

function resetState() {
    nextBtn.style.display = 'none';
    answersElement.innerHTML = '';            // ✅ single consistent resetState
    clearInterval(timer);
}

function startTimer() {
    timeLeft = 15;
    timerDisplay.innerText = '⏱ Time Left: ' + timeLeft;

    timer = setInterval(() => {
        timeLeft--;
        timerDisplay.innerText = '⏱ Time Left: ' + timeLeft;

        if (timeLeft === 0) {
            clearInterval(timer);
            disableAnswers();
            showCorrectAnswer();
            nextBtn.style.display = 'block';
        }
    }, 1000);
}

function selectAnswer(button, correctAnswer) {
    clearInterval(timer);

    const allButtons = document.querySelectorAll('.answer-btn');

    allButtons.forEach(btn => {
        btn.disabled = true;                  // ✅ was btn.disbaled (typo)
        if (btn.innerHTML === correctAnswer) {
            btn.classList.add('correct');
        }
    });

    if (button.innerHTML === correctAnswer) {
        button.classList.add('correct');
        score++;
    } else {
        button.classList.add('wrong');
    }

    scoreElement.innerText = 'Score: ' + score;
    nextBtn.style.display = 'block';
}

function disableAnswers() {
    document.querySelectorAll('.answer-btn').forEach(btn => {
        btn.disabled = true;
    });
}

function showCorrectAnswer() {
    const correctAnswer = questions[currentQuestionIndex].correct_answer;  // ✅ was currentQuestion

    document.querySelectorAll('.answer-btn').forEach(btn => {
        if (btn.innerHTML === correctAnswer) {
            btn.classList.add('correct');
        }
    });
}

nextBtn.addEventListener('click', () => {
    currentQuestionIndex++;                    // ✅ was currentQuestion (undeclared)

    if (currentQuestionIndex < questions.length) {
        showQuestion();
    } else {
        showResults();
    }
});

function showResults() {
    answersContainer.style.display = 'none';
    resultScreen.style.display = 'block';      // ✅ was resultBox

    finalscore.innerText = `Your Score: ${score} / 15`;   // ✅ was finalScore

    if (score > highScore) {
        highScore = score;
        localStorage.setItem('quizHighScore', score);      // ✅ consistent key name
        highScoreDisplay.innerText = '🏆 High Score: ' + score;
    }

    restartBtn.addEventListener('click', function () {     // ✅ was restartQuiz
        location.reload();
    });
}