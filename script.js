const levelsContainer = document.getElementById('levelsContainer');
const sparkCanvas = document.getElementById('sparkCanvas');
const ctx = sparkCanvas.getContext('2d');

sparkCanvas.width = window.innerWidth;
sparkCanvas.height = window.innerHeight;

const totalLevels = 11;

// Create summary section
document.body.insertAdjacentHTML('afterbegin', `
  <div class="summary-dashboard">
    <h2>Overall Progress Summary</h2>
    <div class="summary-stats">
      <div id="overallProgressCircle" class="circle">0%</div>
      <div class="summary-details">
        <p>✅ Completed: <span id="completedCount">0</span></p>
        <p>🔄 In Progress: <span id="progressCount">0</span></p>
        <p>⏳ Yet to Start: <span id="yetCount">${totalLevels}</span></p>
      </div>
    </div>
    <div id="aiInsight" class="ai-insight">AI Insight: Keep going! Every step matters 💪</div>
  </div>
`);

function createDummyQuiz(level) {
  return [
    { q: `Level ${level} - Question 1`, answered: false },
    { q: `Level ${level} - Question 2`, answered: false },
    { q: `Level ${level} - Question 3`, answered: false }
  ];
}

let levels = [];
for (let i = 1; i <= totalLevels; i++) {
  levels.push({ level: i, status: 'yet', quiz: createDummyQuiz(i), progress: 0 });
}

function renderLevels() {
  levelsContainer.innerHTML = '';
  updateSummary();

  levels.forEach((lvl, idx) => {
    const levelDiv = document.createElement('div');
    levelDiv.className = 'level';

    const header = document.createElement('div');
    header.className = 'level-header';
    const title = document.createElement('div');
    title.textContent = `Level ${lvl.level}`;

    const status = document.createElement('div');
    status.className = 'status';
    status.classList.add(lvl.status === 'yet' ? 'yet' : lvl.status === 'progress' ? 'progress' : 'completed');
    status.textContent = lvl.status === 'yet' ? 'Yet to Start' : lvl.status === 'progress' ? 'In Progress' : 'Completed';

    header.appendChild(title);
    header.appendChild(status);

    const progressBar = document.createElement('div');
    progressBar.className = 'progress-bar';
    const progressFill = document.createElement('div');
    progressFill.className = 'progress-fill';
    progressFill.style.width = `${lvl.progress}%`;
    progressFill.style.background = lvl.status === 'completed' ? 'linear-gradient(90deg, #28a745, #00ff00)' : 'linear-gradient(90deg, #007bff, #00ffcc)';
    progressBar.appendChild(progressFill);

    const startBtn = document.createElement('button');
    startBtn.textContent = lvl.status === 'yet' ? 'Start Quiz' : 'Continue';
    startBtn.disabled = lvl.status === 'completed' || (idx > 0 && levels[idx-1].status !== 'completed');
    startBtn.addEventListener('click', () => startQuiz(idx));

    const quizContainer = document.createElement('div');
    quizContainer.className = 'quiz-container';

    lvl.quiz.forEach((q, qIdx) => {
      const questionDiv = document.createElement('div');
      questionDiv.className = 'question';
      const label = document.createElement('label');
      label.textContent = q.q;
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = q.answered;
      checkbox.addEventListener('change', () => {
        q.answered = checkbox.checked;
        updateProgress(idx);
      });
      label.prepend(checkbox);
      questionDiv.appendChild(label);
      quizContainer.appendChild(questionDiv);
    });

    levelDiv.appendChild(header);
    levelDiv.appendChild(progressBar);
    levelDiv.appendChild(startBtn);
    levelDiv.appendChild(quizContainer);

    levelsContainer.appendChild(levelDiv);
  });
}

function startQuiz(idx) {
  levels[idx].status = 'progress';
  renderLevels();
}

function updateProgress(levelIdx) {
  const lvl = levels[levelIdx];
  const answeredCount = lvl.quiz.filter(q => q.answered).length;
  lvl.progress = Math.floor((answeredCount / lvl.quiz.length) * 100);

  if (lvl.progress === 100 && lvl.status !== 'completed') {
    lvl.status = 'completed';
    triggerSparks();
  }
  renderLevels();
}

function updateSummary() {
  const completed = levels.filter(l => l.status === 'completed').length;
  const progress = levels.filter(l => l.status === 'progress').length;
  const yet = levels.filter(l => l.status === 'yet').length;

  document.getElementById('completedCount').textContent = completed;
  document.getElementById('progressCount').textContent = progress;
  document.getElementById('yetCount').textContent = yet;

  const percent = Math.floor((completed / totalLevels) * 100);
  const circle = document.getElementById('overallProgressCircle');
  circle.textContent = `${percent}%`;
  circle.style.background = `conic-gradient(#28a745 ${percent * 3.6}deg, #ddd 0deg)`;

  const insight = document.getElementById('aiInsight');
  if (percent === 0) insight.textContent = 'AI Insight: Let’s start your journey 🚀';
  else if (percent < 50) insight.textContent = 'AI Insight: Great going! You’re making steady progress 📈';
  else if (percent < 100) insight.textContent = 'AI Insight: You’re close to mastery! Keep pushing 💪';
  else insight.textContent = 'AI Insight: Fantastic! All levels completed 🎉';
}

function triggerSparks() {
  const sparks = [];
  for (let i = 0; i < 80; i++) {
    sparks.push({
      x: sparkCanvas.width / 2,
      y: sparkCanvas.height / 2,
      dx: (Math.random() - 0.5) * 6,
      dy: (Math.random() - 0.5) * 6,
      life: 100
    });
  }

  const animate = () => {
    ctx.clearRect(0, 0, sparkCanvas.width, sparkCanvas.height);
    sparks.forEach(s => {
      ctx.fillStyle = `rgba(0,255,204,${s.life / 100})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 3, 0, Math.PI * 2);
      ctx.fill();
      s.x += s.dx;
      s.y += s.dy;
      s.life -= 2;
    });
    if (sparks.some(s => s.life > 0)) requestAnimationFrame(animate);
  };
  animate();
}

renderLevels();