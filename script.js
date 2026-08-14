// Multiple Choice Quiz Script - With Single Audio File for All Questions
// One Question Per Page with Variable Number of Options
const stemEl = document.getElementById('stem');
const choicesContainer = document.getElementById('choices-container');
const feedbackEl = document.getElementById('feedback');
const checkBtn = document.getElementById('check');
const showBtn = document.getElementById('show');
const prevBtn = document.getElementById('prev');
const nextBtn = document.getElementById('next');
const progressEl = document.getElementById('progress');
const progressTextEl = document.getElementById('progress-text');
const yearEl = document.getElementById('year');
const audioPlayer = document.getElementById('audioPlayer');
const audioSource = document.getElementById('audioSource');

let allQuestions = [];
let audioFile = '';
let index = 0;
let selectedAnswer = null;
let questionOptions = [];

yearEl.textContent = new Date().getFullYear();

// Fetch and load data
async function loadData() {
  try {
    console.log('Loading data2.json...');
    const res = await fetch('./data2.json', { cache: 'no-store' });
    
    if (!res.ok) {
      throw new Error(`HTTP Error: ${res.status} - ${res.statusText}`);
    }
    
    const data = await res.json();
    console.log('Data loaded successfully:', data);
    
    allQuestions = data.questions || [];
    audioFile = data.audioFile || ''; // Get single audio file from JSON
    
    if (allQuestions.length === 0) {
      stemEl.textContent = 'No questions found in data2.json';
      feedbackEl.textContent = 'Check that data2.json has a "questions" array.';
      return;
    }
    
    if (!audioFile) {
      console.warn('Warning: No audioFile specified in data2.json');
    }
    
    // Load the audio file once for all questions
    if (audioFile) {
      console.log('Loading audio:', audioFile);
      audioSource.src = audioFile;
      audioPlayer.load();
    }
    
    index = 0;
    selectedAnswer = null;
    renderQuestion();
    updateNavigation();
    console.log(`Loaded ${allQuestions.length} questions`);
  } catch (err) {
    stemEl.textContent = 'Error loading questions';
    feedbackEl.textContent = `Error: ${err.message}. Check browser console.`;
    console.error('Error loading data:', err);
  }
}

// Shuffle array
function shuffleArray(arr) {
  const shuffled = [...arr];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// Generate options using distractors from JSON
function generateOptions(question) {
  let options = [question.answer];
  
  if (question.distractors && question.distractors.length > 0) {
    options = options.concat(question.distractors);
  }
  
  return shuffleArray(options);
}

// Render current question
function renderQuestion() {
  if (allQuestions.length === 0) {
    stemEl.textContent = 'No questions available.';
    return;
  }

  const q = allQuestions[index];
  stemEl.textContent = q.stem;
  
  // Update progress
  const percentage = ((index + 1) / allQuestions.length) * 100;
  progressEl.style.width = percentage + '%';
  progressTextEl.textContent = `${index + 1} of ${allQuestions.length}`;

  // Generate options using distractors from JSON
  questionOptions = generateOptions(q);
  
  // Generate choices
  populateChoices();

  // Reset UI
  selectedAnswer = null;
  feedbackEl.textContent = '';
  feedbackEl.className = 'feedback';
  checkBtn.disabled = true;
  updateNavigation();
}

// Create radio button options
function populateChoices() {
  choicesContainer.innerHTML = '';

  questionOptions.forEach((option) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'choice-wrapper';

    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.id = `choice-${option}`;
    radio.name = 'answer';
    radio.value = option;
    radio.addEventListener('change', () => {
      selectedAnswer = option;
      checkBtn.disabled = false;
      feedbackEl.textContent = '';
      feedbackEl.className = 'feedback';
    });

    const label = document.createElement('label');
    label.htmlFor = `choice-${option}`;
    label.textContent = option;

    wrapper.appendChild(radio);
    wrapper.appendChild(label);
    choicesContainer.appendChild(wrapper);
  });
}

// Check answer
function checkAnswer() {
  if (!selectedAnswer) return;

  const correct = allQuestions[index].answer;
  
  feedbackEl.className = 'feedback';
  
  if (selectedAnswer === correct) {
    feedbackEl.textContent = '✓ Correct!';
    feedbackEl.classList.add('correct');
  } else {
    feedbackEl.textContent = `✗ Incorrect. Try again or click "Show Answer".`;
    feedbackEl.classList.add('incorrect');
  }
}

// Show answer
function showAnswer() {
  const correct = allQuestions[index].answer;
  
  const correctRadio = document.getElementById(`choice-${correct}`);
  if (correctRadio) {
    correctRadio.checked = true;
    selectedAnswer = correct;
    checkBtn.disabled = false;
  }

  feedbackEl.textContent = `Answer: ${correct}`;
  feedbackEl.className = 'feedback info';
}

// Update navigation button states
function updateNavigation() {
  prevBtn.disabled = (index === 0);
  nextBtn.disabled = (index === allQuestions.length - 1);
}

// Event Listeners
checkBtn.addEventListener('click', checkAnswer);
showBtn.addEventListener('click', showAnswer);

prevBtn.addEventListener('click', () => {
  if (index > 0) {
    index--;
    renderQuestion();
  }
});

nextBtn.addEventListener('click', () => {
  if (index < allQuestions.length - 1) {
    index++;
    renderQuestion();
  }
});

// Keyboard navigation
document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') prevBtn.click();
  if (e.key === 'ArrowRight') nextBtn.click();
  if (e.key === 'Enter') checkBtn.click();
});

// Initialize
loadData();