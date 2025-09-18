class HealthTracker {
    constructor() {
        this.metrics = {
            steps: 0,
            workout: 0,
            water: 0,
            sleep: 0
        };
        
        this.history = [];
        this.charts = {};
        this.loadData();
        this.updateDisplay();
        this.initCharts();
        this.updateDate();
    }

    addMetric(type, value) {
        if (!value || value <= 0) {
            alert('Будь ласка, введіть коректне значення');
            return;
        }

        this.metrics[type] += value;
        
        const now = new Date();
        const time = now.toLocaleTimeString('uk-UA');
        this.history.push({
            type,
            value,
            time,
            timestamp: now
        });
        
        this.saveData();
        this.updateDisplay();
        this.updateCharts();
        
        document.getElementById(`${type}-input`).value = '';
    }

    updateDisplay() {
        document.getElementById('steps').textContent = this.metrics.steps.toLocaleString();
        document.getElementById('workout').textContent = this.metrics.workout + ' хв';
        document.getElementById('water').textContent = this.metrics.water + ' мл';
        document.getElementById('sleep').textContent = this.metrics.sleep + ' год';

        this.updateProgress('steps', 10000, 'steps-progress', 'steps-percent');
        this.updateProgress('water', 2000, 'water-progress', 'water-percent');
        this.updateProgress('workout', 30, 'workout-progress', 'workout-percent');
        this.updateProgress('sleep', 8, 'sleep-progress', 'sleep-percent');

        this.updateHistory();
    }

    updateProgress(metric, goal, elementId, percentId) {
        const percentage = Math.min((this.metrics[metric] / goal) * 100, 100);
        document.getElementById(elementId).style.width = percentage + '%';
        document.getElementById(percentId).textContent = Math.round(percentage) + '%';
    }

    updateHistory() {
        const historyList = document.getElementById('history-list');
        historyList.innerHTML = '';
        
        const sortedHistory = [...this.history].sort((a, b) => b.timestamp - a.timestamp);
        
        sortedHistory.forEach(item => {
            const div = document.createElement('div');
            div.className = 'history-item';
            
            let emoji = '📊';
            if (item.type === 'steps') emoji = '👟';
            else if (item.type === 'workout') emoji = '🏋️';
            else if (item.type === 'water') emoji = '💧';
            else if (item.type === 'sleep') emoji = '😴';
            
            div.innerHTML = `
                <div>
                    ${emoji} <strong>${this.getMetricName(item.type)}:</strong> 
                    +${item.value} ${this.getMetricUnit(item.type)}
                </div>
                <span class="history-time">${item.time}</span>
            `;
            historyList.appendChild(div);
        });
    }

    getMetricName(type) {
        const names = {
            steps: 'Кроки',
            workout: 'Вправи',
            water: 'Вода',
            sleep: 'Сон'
        };
        return names[type];
    }

    getMetricUnit(type) {
        const units = {
            steps: 'кроків',
            workout: 'хв',
            water: 'мл',
            sleep: 'год'
        };
        return units[type];
    }

    initCharts() {
        const dailyCtx = document.getElementById('dailyChart').getContext('2d');
        const goalsCtx = document.getElementById('goalsChart').getContext('2d');

        this.charts.daily = new Chart(dailyCtx, {
            type: 'bar',
            data: {
                labels: ['Кроки (тис.)', 'Вправи (хв)', 'Вода (сотні мл)', 'Сон (год)'],
                datasets: [{
                    label: 'Сьогоднішні показники',
                    data: [0, 0, 0, 0],
                    backgroundColor: [
                        '#ff6b6b',
                        '#4834d4',
                        '#079992',
                        '#e55039'
                    ],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Значення'
                        }
                    }
                },
                plugins: {
                    title: {
                        display: true,
                        text: 'Щоденна активність',
                        font: {
                            size: 16
                        }
                    }
                }
            }
        });

        this.charts.goals = new Chart(goalsCtx, {
            type: 'doughnut',
            data: {
                labels: ['Виконано', 'Залишилось'],
                datasets: [{
                    data: [0, 100],
                    backgroundColor: ['#4CAF50', '#f5f5f5'],
                    borderWidth: 0,
                    borderRadius: 10,
                    spacing: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '65%',
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        enabled: false
                    },
                    title: {
                        display: true,
                        text: 'Загальний прогрес',
                        font: {
                            size: 16
                        }
                    }
                }
            }
        });

        this.updateCharts();
    }

    updateCharts() {
        if (this.charts.daily) {
            this.charts.daily.data.datasets[0].data = [
                this.metrics.steps / 1000,
                this.metrics.workout,
                this.metrics.water / 100,
                this.metrics.sleep
            ];
            this.charts.daily.update();
        }

        if (this.charts.goals) {
            const totalProgress = (this.metrics.steps / 10000 + this.metrics.workout / 30 + 
                                 this.metrics.water / 2000 + this.metrics.sleep / 8) / 4 * 100;
            
            let progressColor;
            if (totalProgress >= 100) {
                progressColor = '#2E7D32'; // Ціль досягнута
            } else if (totalProgress >= 75) {
                progressColor = '#4CAF50'; // Відмінно
            } else if (totalProgress >= 50) {
                progressColor = '#FF9800'; // Добре
            } else if (totalProgress >= 25) {
                progressColor = '#FF5722'; // Середньо
            } else {
                progressColor = '#F44336'; // Погано
            }

            this.charts.goals.data.datasets[0].data = [
                Math.min(totalProgress, 100),
                Math.max(100 - totalProgress, 0)
            ];
            
            this.charts.goals.data.datasets[0].backgroundColor = [
                progressColor,
                '#f5f5f5'
            ];

            this.charts.goals.options.plugins.title.text = `Загальний прогрес: ${Math.round(totalProgress)}%`;
            
            this.charts.goals.update();
        }
    }

    updateDate() {
        const now = new Date();
        const options = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        };
        document.getElementById('current-date').textContent = 
            now.toLocaleDateString('uk-UA', options);
    }

    clearHistory() {
        if (confirm('Ви впевнені, що хочете очистити всю історію?')) {
            this.history = [];
            this.saveData();
            this.updateHistory();
        }
    }

    saveData() {
        const data = {
            metrics: this.metrics,
            history: this.history,
            lastUpdate: new Date().toISOString()
        };
        localStorage.setItem('healthTracker', JSON.stringify(data));
    }

    loadData() {
        const saved = localStorage.getItem('healthTracker');
        if (saved) {
            try {
                const data = JSON.parse(saved);
                this.metrics = data.metrics || this.metrics;
                this.history = data.history || this.history;
                
                const lastUpdate = data.lastUpdate ? new Date(data.lastUpdate) : new Date(0);
                const today = new Date();
                if (lastUpdate.toDateString() !== today.toDateString()) {
                    this.metrics = { steps: 0, workout: 0, water: 0, sleep: 0 };
                }
            } catch (e) {
                console.error('Помилка завантаження даних:', e);
            }
        }
    }
}

const tracker = new HealthTracker();

function addSteps() {
    const value = parseInt(document.getElementById('steps-input').value);
    tracker.addMetric('steps', value);
}

function addWorkout() {
    const value = parseInt(document.getElementById('workout-input').value);
    tracker.addMetric('workout', value);
}

function addWater() {
    const value = parseInt(document.getElementById('water-input').value);
    tracker.addMetric('water', value);
}

function addSleep() {
    const value = parseFloat(document.getElementById('sleep-input').value);
    tracker.addMetric('sleep', value);
}

function quickAdd(type, value) {
    tracker.addMetric(type, value);
}

function clearHistory() {
    tracker.clearHistory();
}

setInterval(() => tracker.updateDate(), 60000);
setInterval(() => tracker.saveData(), 30000);

document.querySelectorAll('input').forEach(input => {
    input.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            const type = this.id.split('-')[0];
            const value = type === 'sleep' ? parseFloat(this.value) : parseInt(this.value);
            tracker.addMetric(type, value);
        }
    });
});