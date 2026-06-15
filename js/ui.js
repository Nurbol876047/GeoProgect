import { updateMapData, toggleLayer } from './map.js';

let currentYear = '2020';
let reasonsChartInstance = null;
let miniChartInstance = null;
let isPlaying = false;
let playInterval;

export function initUI(onYearChange) {
    // Hide Loader
    setTimeout(() => {
        const loader = document.getElementById('loader');
        loader.classList.add('hidden');
        
        // Intro Animation
        gsap.from("header", { y: -50, opacity: 0, duration: 1, delay: 0.5 });
        gsap.from(".sidebar.left", { x: -50, opacity: 0, duration: 1, delay: 0.8 });
        gsap.from(".sidebar.right", { x: 50, opacity: 0, duration: 1, delay: 0.8 });
    }, 2000);


    // Layer Toggles
    const toggles = document.querySelectorAll('.toggle input');
    toggles.forEach(toggle => {
        toggle.addEventListener('change', (e) => {
            toggleLayer(e.target.id, e.target.checked);
            if (onYearChange) onYearChange(currentYear); // Force refresh data
        });
    });

    // Modal Close
    document.querySelector('.close-modal').addEventListener('click', closeVillageModal);

    // AI Chat
    const aiAskBtn = document.getElementById('ai-ask');
    const aiQuestions = document.getElementById('ai-questions');
    const aiMessages = document.getElementById('ai-messages');

    aiAskBtn.addEventListener('click', () => {
        const selected = aiQuestions.options[aiQuestions.selectedIndex].text;
        const val = aiQuestions.value;
        if (!val) return;

        // Add user msg
        aiMessages.innerHTML += `<div class="message user">${selected}</div>`;
        
        // Scroll to bottom
        aiMessages.scrollTop = aiMessages.scrollHeight;

        // Fake AI response
        setTimeout(() => {
            let reply = "Анализирую данные...";
            if (val === 'q1') reply = "Население сокращается из-за урбанизации, поиска лучших условий труда, закрытия градообразующих предприятий и изменения климата в некоторых регионах.";
            if (val === 'q2') reply = "Активнее всего население покидает северные, восточные и центральные регионы из-за сурового климата и оттока молодежи в мегаполисы.";
            if (val === 'q3') reply = "Астана, Алматы и Шымкент показывают наибольший прирост благодаря активной экономике, образованию и развитой инфраструктуре.";
            if (val === 'q4') reply = "Главные причины: экономика (поиск работы), образование (поступление в ВУЗы), инфраструктура (медицина, дороги) и экология.";
            
            aiMessages.innerHTML += `<div class="message ai">${reply}</div>`;
            aiMessages.scrollTop = aiMessages.scrollHeight;
        }, 1000);
    });

    // Init Charts
    initMiniChart();
}

let popChartInstance = null;

export function openVillageModal(pointData) {
    const modal = document.getElementById('village-modal');
    
    document.getElementById('modal-title').innerText = pointData.name;
    document.getElementById('modal-region').innerText = pointData.parentRegion || pointData.region || 'Белгісіз';
    
    document.getElementById('modal-type').innerText = pointData.isCity ? 'Қала' : 'Ауыл/Кент';
    
    const statusEl = document.getElementById('modal-status');
    statusEl.innerText = pointData.migration_trend || 'Белгісіз';
    statusEl.style.color = pointData.color;
    statusEl.style.backgroundColor = pointData.color + '33'; // 20% opacity
    
    document.getElementById('modal-population').innerText = pointData.population ? pointData.population.toLocaleString() : '0';
    document.getElementById('modal-migration').innerText = pointData.migration_trend || 'Белгісіз';
    document.getElementById('modal-coords').innerText = `${pointData.lat.toFixed(2)}, ${pointData.lng.toFixed(2)}`;
    
    let desc = `Бұл ${pointData.isCity ? 'қала' : 'елді мекен'} ${pointData.parentRegion || pointData.region || ''} аумағында орналасқан. Қазіргі демографиялық жағдайы: ${pointData.migration_trend || 'белгісіз'}.`;
    document.getElementById('modal-history').innerText = desc;

    modal.classList.remove('hidden');
    gsap.fromTo(".modal-content", 
        { scale: 0.8, opacity: 0 }, 
        { scale: 1, opacity: 1, duration: 0.4, ease: "back.out(1.7)" }
    );

    const fakeHistory = {
        "1991": Math.round((pointData.population || 1000) * 1.2),
        "2000": Math.round((pointData.population || 1000) * 1.1),
        "2010": Math.round((pointData.population || 1000) * 1.05),
        "2020": Math.round((pointData.population || 1000) * 0.98),
        "2025": pointData.population || 1000
    };

    const fakeReasons = {
        economy: Math.floor(Math.random() * 40) + 10,
        work: Math.floor(Math.random() * 40) + 10,
        infra: Math.floor(Math.random() * 30) + 10,
        climate: Math.floor(Math.random() * 20) + 5,
        ecology: Math.floor(Math.random() * 20) + 5
    };

    renderReasonsChart(fakeReasons);
    renderPopulationChart(fakeHistory);
}

function closeVillageModal() {
    const modal = document.getElementById('village-modal');
    gsap.to(".modal-content", { 
        scale: 0.8, opacity: 0, duration: 0.3, 
        onComplete: () => modal.classList.add('hidden') 
    });
}

function renderPopulationChart(history) {
    const ctx = document.getElementById('population-chart').getContext('2d');
    
    if (popChartInstance) {
        popChartInstance.destroy();
    }

    const labels = Object.keys(history).sort();
    const data = labels.map(k => history[k]);

    popChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Халық саны',
                data: data,
                borderColor: '#8b5cf6',
                backgroundColor: 'rgba(139, 92, 246, 0.2)',
                fill: true,
                tension: 0.3,
                pointBackgroundColor: '#8b5cf6'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { ticks: { color: '#94a3b8' }, grid: { display: false } },
                y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.1)' } }
            }
        }
    });
}

function renderReasonsChart(reasons) {
    const ctx = document.getElementById('reasons-chart').getContext('2d');
    
    if (reasonsChartInstance) {
        reasonsChartInstance.destroy();
    }

    const labels = {
        economy: 'Экономика',
        work: 'Жұмыс',
        infra: 'Инфрақұрылым',
        climate: 'Климат',
        health: 'Денсаулық',
        ecology: 'Экология'
    };

    const data = Object.keys(reasons).map(k => reasons[k]);
    const labelsMapped = Object.keys(reasons).map(k => labels[k] || k);

    reasonsChartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labelsMapped,
            datasets: [{
                data: data,
                backgroundColor: [
                    '#38bdf8', '#f97316', '#22c55e', '#eab308', '#ef4444', '#8b5cf6'
                ],
                borderWidth: 0,
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'right', labels: { color: '#fff' } }
            }
        }
    });
}

function initMiniChart() {
    const ctx = document.getElementById('mini-migration-chart').getContext('2d');
    miniChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['1991', '2000', '2010', '2020', '2025'],
            datasets: [{
                label: 'Урбанизация деңгейі %',
                data: [54, 56, 59, 62, 65],
                borderColor: '#38bdf8',
                backgroundColor: 'rgba(56, 189, 248, 0.2)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { ticks: { color: '#94a3b8' }, grid: { display: false } },
                y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.1)' } }
            }
        }
    });
}

function updateStats(year) {
    const basePop = 16000000;
    const yearDiff = parseInt(year) - 1991;
    const pop = basePop + (yearDiff * 120000); // Mock progression
    
    let urban = 54 + (yearDiff * 0.3);

    document.getElementById('stat-total').innerText = pop.toLocaleString('ru-RU');
    document.getElementById('stat-urban').innerText = `${urban.toFixed(1)}%`;
}
