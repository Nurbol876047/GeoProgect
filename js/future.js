import { MOCK_DATA } from './data.js';

let charts = {};
let currentScenario = 'base';
let currentYear = 2050;

const baseRuralPop2025 = 7500000; 

// Scenario coefficients (multiplier per 5 years)
const scenarios = {
    base: { popMult: 0.97, urbanAdd: 1.5, riskAdd: 2, insight: "Қазіргі қарқынмен ауыл халқы тұрақты түрде азайып, урбанизация деңгейі өсе береді. Инфрақұрылымдық инвестицияларсыз кейбір ауылдар толықтай жойылады." },
    optimistic: { popMult: 1.01, urbanAdd: 0.5, riskAdd: -1, insight: "Мемлекеттік қолдау мен инвестициялардың арқасында ауылдық жерлерге көшу тенденциясы басталып, инфрақұрылым жаңарады. Жойылу қаупі сейіледі." },
    pessimistic: { popMult: 0.92, urbanAdd: 3.0, riskAdd: 5, insight: "Экономикалық және экологиялық қиындықтарға байланысты ауылдардан қалаға жаппай көшу орын алады. Көптеген ауылдар босап қалады." }
};

export function initFuture() {
    setupEventListeners();
    updateDashboard();
}

function setupEventListeners() {
    const btns = document.querySelectorAll('.btn-scenario');
    btns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            btns.forEach(b => b.classList.remove('active'));
            e.currentTarget.classList.add('active');
            currentScenario = e.currentTarget.dataset.scenario;
            updateDashboard();
        });
    });

    const slider = document.getElementById('future-slider');
    const display = document.getElementById('future-year-display');
    slider.addEventListener('input', (e) => {
        currentYear = parseInt(e.target.value);
        display.innerText = currentYear;
        updateDashboard();
    });

    document.getElementById('btn-show-future-map').addEventListener('click', () => {
        // Trigger map switch and apply visual scenario
        document.querySelector('.nav-btn[data-tab="map"]').click();
        window.dispatchEvent(new CustomEvent('applyFutureScenario', { 
            detail: { scenario: currentScenario, year: currentYear } 
        }));
    });
}

function updateDashboard() {
    // Update AI text
    document.getElementById('ai-insight-text').innerText = scenarios[currentScenario].insight;

    renderPopChart();
    renderUrbanChart();
    renderRiskPieChart();
    renderRegionsTable();
}

function destroyChart(id) {
    if (charts[id]) charts[id].destroy();
}

// Generate data series
function generateSeries(startVal, multiplier, isAdd = false) {
    const history = [startVal * 0.9, startVal * 0.95, startVal * 0.98, startVal]; // 1991, 2010, 2020, 2025
    const future = [startVal];
    let val = startVal;
    
    // 2030, 2035, 2040, 2045, 2050 (5 steps)
    for (let i = 0; i < 5; i++) {
        if (isAdd) {
            val += multiplier;
        } else {
            val *= multiplier;
        }
        future.push(Math.round(val));
    }
    return { history, future };
}

function renderPopChart() {
    destroyChart('chart-future-pop');
    const ctx = document.getElementById('chart-future-pop').getContext('2d');
    
    const mult = scenarios[currentScenario].popMult;
    const { history, future } = generateSeries(baseRuralPop2025, mult);
    
    // Trim future data based on slider
    const futureLabels = ['2025', '2030', '2035', '2040', '2045', '2050'];
    const cutoff = futureLabels.indexOf(currentYear.toString());
    const visibleFuture = future.slice(0, cutoff + 1);

    charts['chart-future-pop'] = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['1991', '2010', '2020', '2025', ...futureLabels.slice(1, cutoff+1)],
            datasets: [
                {
                    label: 'Тарих (Нақты мәліметтер)',
                    data: history,
                    borderColor: '#22c55e',
                    backgroundColor: 'transparent',
                    tension: 0.4
                },
                {
                    label: 'Болжам (' + currentScenario + ')',
                    data: [...Array(3).fill(null), history[3], ...visibleFuture.slice(1)],
                    borderColor: '#f97316',
                    borderDash: [5, 5],
                    backgroundColor: 'rgba(249, 115, 22, 0.1)',
                    fill: true,
                    tension: 0.4
                }
            ]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { labels: { color: '#fff' } } },
            scales: {
                x: { ticks: { color: '#94a3b8' }, grid: { display: false } },
                y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } }
            }
        }
    });
}

function renderUrbanChart() {
    destroyChart('chart-future-urban');
    const ctx = document.getElementById('chart-future-urban').getContext('2d');
    
    const add = scenarios[currentScenario].urbanAdd;
    const { history, future } = generateSeries(62, add, true); // Starts at 62%
    
    const futureLabels = ['2025', '2030', '2035', '2040', '2045', '2050'];
    const cutoff = futureLabels.indexOf(currentYear.toString());
    const visibleFuture = future.slice(0, cutoff + 1);

    charts['chart-future-urban'] = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['1991', '2010', '2020', '2025', ...futureLabels.slice(1, cutoff+1)],
            datasets: [
                {
                    label: 'Урбанизация деңгейі (%)',
                    data: [...history.slice(0,3), ...visibleFuture],
                    borderColor: '#8b5cf6',
                    backgroundColor: 'rgba(139, 92, 246, 0.2)',
                    fill: true,
                    tension: 0.4
                }
            ]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { ticks: { color: '#94a3b8' }, grid: { display: false } },
                y: { min: 40, max: 100, ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } }
            }
        }
    });
}

function renderRiskPieChart() {
    destroyChart('chart-future-risk');
    const ctx = document.getElementById('chart-future-risk').getContext('2d');
    
    let baseRisk = 15; // 15% of villages currently at risk
    const steps = (currentYear - 2025) / 5;
    const risk = Math.max(0, Math.min(100, baseRisk + (scenarios[currentScenario].riskAdd * steps)));

    charts['chart-future-risk'] = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Тұрақты / Дамушы', 'Жойылу қаупінде'],
            datasets: [{
                data: [100 - risk, risk],
                backgroundColor: ['#38bdf8', '#ef4444'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom', labels: { color: '#fff' } } }
        }
    });
}

function renderRegionsTable() {
    const tbody = document.querySelector('#future-regions-table tbody');
    tbody.innerHTML = '';
    
    const steps = (currentYear - 2025) / 5;
    const mult = scenarios[currentScenario].popMult;
    const totalMult = Math.pow(mult, steps);
    
    // Demo data for regions
    const regions = [
        { name: 'Солтүстік Қазақстан', pop: 540000, riskBase: 35, ai: "Ауылдық жерлердің жылдам босауы, климатқа байланысты." },
        { name: 'Түркістан', pop: 2100000, riskBase: 5, ai: "Жоғары табиғи өсім, бірақ инфрақұрылым тапшылығы байқалады." },
        { name: 'Шығыс Қазақстан', pop: 730000, riskBase: 25, ai: "Шекаралық ауылдардағы демографиялық дағдарыс." },
        { name: 'Алматы', pop: 1400000, riskBase: 8, ai: "Алматы агломерациясына жақындығы ауылдардың сақталуына ықпал етеді." },
        { name: 'Қызылорда', pop: 830000, riskBase: 20, ai: "Экологиялық мәселелер мен су тапшылығы көші-қонды күшейтеді." }
    ];

    regions.forEach(r => {
        const futurePop = Math.round(r.pop * (r.riskBase > 15 ? Math.pow(mult - 0.02, steps) : Math.pow(mult + 0.02, steps)));
        const futureRisk = Math.round(r.riskBase + (scenarios[currentScenario].riskAdd * steps * (r.riskBase/10)));
        
        let trendHtml = '<span class="text-green"><i class="fa-solid fa-arrow-up"></i> Өсім</span>';
        if (futurePop < r.pop) {
            trendHtml = '<span class="text-red"><i class="fa-solid fa-arrow-down"></i> Қысқару</span>';
        }

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><b>${r.name}</b></td>
            <td>${futurePop.toLocaleString()} (қазір: ${r.pop.toLocaleString()})</td>
            <td class="${futureRisk > 25 ? 'text-red' : 'text-yellow'}">${futureRisk}%</td>
            <td>${trendHtml}</td>
            <td style="font-size: 13px; color: #94a3b8;">${r.ai}</td>
        `;
        tbody.appendChild(tr);
    });
}
