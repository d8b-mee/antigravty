const timerDisplay = document.getElementById('timer');
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const resetBtn = document.getElementById('reset-btn');
const modeText = document.getElementById('mode-text');
const focusBtn = document.getElementById('focus-mode-btn');
const breakBtn = document.getElementById('break-mode-btn');
const focusChartCanvas = document.getElementById('focusChart').getContext('2d');

let timeLeft = 25 * 60;
let timerId = null;
let isFocusMode = true;

const FOCUS_TIME = 25 * 60;
const BREAK_TIME = 5 * 60;

// Chart variables
let focusChart;
const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function getTodayDateKey() {
    const today = new Date();
    return today.toISOString().split('T')[0];
}

function getWeeklyData() {
    const data = [];
    const labels = [];
    const today = new Date();

    // Get last 7 days (including today) in reverse to show Mon-Sun properly if needed,
    // but here we just show last 7 days rolling.
    for (let i = 6; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        const dateKey = d.toISOString().split('T')[0];
        const dayName = weekDays[d.getDay()];

        labels.push(dayName);
        // Load data from localStorage (stored in minutes)
        const minutes = parseInt(localStorage.getItem(`focus_${dateKey}`)) || 0;
        data.push(minutes);
    }
    return { labels, data };
}

function initChart() {
    const { labels, data } = getWeeklyData();

    focusChart = new Chart(focusChartCanvas, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Focus Time (min)',
                data: data,
                backgroundColor: '#f9e2af', // Yellow theme
                borderRadius: 5
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: '#45475a' },
                    ticks: { color: '#cdd6f4' }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: '#cdd6f4' }
                }
            },
            plugins: {
                legend: { labels: { color: '#cdd6f4' } }
            }
        }
    });
}

function saveFocusTime(seconds) {
    const dateKey = getTodayDateKey();
    const currentMinutes = parseInt(localStorage.getItem(`focus_${dateKey}`)) || 0;
    const addedMinutes = Math.floor(seconds / 60);

    if (addedMinutes > 0) {
        localStorage.setItem(`focus_${dateKey}`, currentMinutes + addedMinutes);
        updateChart();
    }
}

function updateChart() {
    const { labels, data } = getWeeklyData();
    focusChart.data.labels = labels;
    focusChart.data.datasets[0].data = data;
    focusChart.update();
}

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function updateDisplay() {
    timerDisplay.textContent = formatTime(timeLeft);
    const progress = isFocusMode ?
        1 - (timeLeft / FOCUS_TIME) :
        1 - (timeLeft / BREAK_TIME);

    document.title = `${formatTime(timeLeft)} - ${isFocusMode ? 'Focus' : 'Break'}`;
}

function startTimer() {
    if (timerId !== null) return;

    startBtn.disabled = true;
    pauseBtn.disabled = false;

    timerId = setInterval(() => {
        timeLeft--;
        updateDisplay();

        if (timeLeft <= 0) {
            clearInterval(timerId);
            timerId = null;
            startBtn.disabled = false;
            pauseBtn.disabled = true;
            // Optionally play a sound here
            alert(isFocusMode ? "Focus time over! Take a break." : "Break over! Back to work.");

            // Save focus time ONLY if it was a focus session
            if (isFocusMode) {
                saveFocusTime(FOCUS_TIME);
            }

            // Auto-switch mode
            if (isFocusMode) {
                switchMode(false);
            } else {
                switchMode(true);
            }
        }
    }, 1000);
}

// ... existing code ...

// Initialize chart on load
initChart();

function pauseTimer() {
    clearInterval(timerId);
    timerId = null;
    startBtn.disabled = false;
    pauseBtn.disabled = true;
}

function resetTimer() {
    pauseTimer();
    timeLeft = isFocusMode ? FOCUS_TIME : BREAK_TIME;
    updateDisplay();
}

function switchMode(focus) {
    isFocusMode = focus;
    resetTimer();

    if (isFocusMode) {
        modeText.textContent = "Focus Time";
        document.body.classList.remove('break-mode');
        focusBtn.classList.add('active');
        breakBtn.classList.remove('active');
    } else {
        modeText.textContent = "Break Time";
        document.body.classList.add('break-mode');
        focusBtn.classList.remove('active');
        breakBtn.classList.add('active');
    }
}

startBtn.addEventListener('click', startTimer);
pauseBtn.addEventListener('click', pauseTimer);
resetBtn.addEventListener('click', resetTimer);

focusBtn.addEventListener('click', () => switchMode(true));
breakBtn.addEventListener('click', () => switchMode(false));

// Initial display
updateDisplay();
