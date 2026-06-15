import { MOCK_DATA } from './data.js';

let allVillages = [];
let charts = {};

export function initAnalytics() {
    // 1. Flatten all villages and generate fake eco/infra/age data
    MOCK_DATA.regions.forEach(r => {
        r.cities.forEach(c => {
            if (c.villages) {
                c.villages.forEach(v => {
                    allVillages.push({
                        ...v,
                        region: r.region,
                        ecoIndex: Math.floor(Math.random() * 60) + 40, // 40-100
                        infraIndex: Math.floor(Math.random() * 60) + 40,
                        pop1991: Math.floor(v.population * (1.2 + Math.random() * 0.8)),
                        pop2010: Math.floor(v.population * (1.0 + Math.random() * 0.4)),
                        status: v.migration_trend, // "өсу", "төмендеу", "тұрақтылық"
                        coords: [v.lat, v.lng],
                        isCity: false
                    });
                });
            }
        });
    });

    populateRegionFilter();
    updateDashboard('all');

    document.getElementById('analytics-region-filter').addEventListener('change', (e) => {
        updateDashboard(e.target.value);
    });

    document.getElementById('analytics-search').addEventListener('input', (e) => {
        renderTable(e.target.value);
    });
}

function populateRegionFilter() {
    const filter = document.getElementById('analytics-region-filter');
    const regions = [...new Set(allVillages.map(v => v.region))].sort();
    regions.forEach(r => {
        const opt = document.createElement('option');
        opt.value = r;
        opt.innerText = r;
        filter.appendChild(opt);
    });
}

function updateDashboard(regionFilter) {
    let filtered = allVillages;
    if (regionFilter !== 'all') {
        filtered = allVillages.filter(v => v.region === regionFilter);
    }

    // 1. Summary Cards
    const totalVillages = filtered.length;
    const ruralPop = filtered.reduce((sum, v) => sum + v.population, 0);
    const ruralPop1991 = filtered.reduce((sum, v) => sum + v.pop1991, 0);
    const trendPct = (((ruralPop - ruralPop1991) / ruralPop1991) * 100).toFixed(1);
    
    // Total pop of the country roughly 20m for demo
    const totalCountryPop = MOCK_DATA.regions.reduce((sum, r) => sum + r.cities.reduce((s, c) => s + c.population, 0), 0) + allVillages.reduce((sum, v) => sum + v.population, 0);
    const ruralShare = ((ruralPop / totalCountryPop) * 100).toFixed(1);

    const dying = filtered.filter(v => v.status === 'төмендеу').length;
    const developing = filtered.filter(v => v.status === 'өсу').length;

    document.getElementById('stat-total-villages').innerText = totalVillages.toLocaleString();
    document.getElementById('stat-rural-pop').innerText = ruralPop.toLocaleString();
    
    const trendEl = document.getElementById('stat-rural-trend');
    trendEl.innerText = (trendPct > 0 ? '+' : '') + trendPct + '% (1991 жылдан бері)';
    trendEl.className = 'trend ' + (trendPct >= 0 ? 'positive' : 'negative');
    
    document.getElementById('stat-rural-share').innerText = ruralShare + '%';
    document.getElementById('stat-dying-villages').innerText = dying.toLocaleString();
    document.getElementById('stat-dev-villages').innerText = developing.toLocaleString();

    // 2. Charts
    renderDemoTrendChart(filtered, ruralPop, ruralPop1991);
    renderStatusPieChart(filtered);
    renderAgeDistChart();
    renderMigrationBalanceChart(filtered, regionFilter);
    renderEcoInfraChart(filtered);

    // 3. Table
    renderTable('');
}

function destroyChart(id) {
    if (charts[id]) {
        charts[id].destroy();
    }
}

function renderDemoTrendChart(filtered, currentPop, pop1991) {
    destroyChart('chart-demo-trend');
    const ctx = document.getElementById('chart-demo-trend').getContext('2d');
    
    const pop2000 = pop1991 * 0.9;
    const pop2010 = currentPop * 0.95;
    const pop2020 = currentPop * 0.98;

    charts['chart-demo-trend'] = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['1991', '2000', '2010', '2020', '2025'],
            datasets: [{
                label: 'Ауыл халқы',
                data: [pop1991, pop2000, pop2010, pop2020, currentPop],
                borderColor: '#38bdf8',
                backgroundColor: 'rgba(56, 189, 248, 0.2)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { ticks: { color: '#94a3b8' }, grid: { display: false } },
                y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } }
            }
        }
    });
}

function renderStatusPieChart(filtered) {
    destroyChart('chart-status-pie');
    const ctx = document.getElementById('chart-status-pie').getContext('2d');
    
    const counts = { 'өсу': 0, 'тұрақтылық': 0, 'төмендеу': 0 };
    filtered.forEach(v => {
        if (counts[v.status] !== undefined) counts[v.status]++;
    });

    charts['chart-status-pie'] = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Даму (Өсу)', 'Тұрақтылық', 'Снижение (Төмендеу)'],
            datasets: [{
                data: [counts['өсу'], counts['тұрақтылық'], counts['төмендеу']],
                backgroundColor: ['#22c55e', '#eab308', '#ef4444'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { position: 'right', labels: { color: '#fff' } } }
        }
    });
}

function renderAgeDistChart() {
    destroyChart('chart-age-dist');
    const ctx = document.getElementById('chart-age-dist').getContext('2d');
    charts['chart-age-dist'] = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['0-14 жас', '15-24 жас', '25-54 жас', '55+ жас'],
            datasets: [{
                label: 'Пайыз',
                data: [28, 15, 42, 15],
                backgroundColor: '#8b5cf6',
                borderRadius: 4
            }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { ticks: { color: '#94a3b8' }, grid: { display: false } },
                y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } }
            }
        }
    });
}

function renderMigrationBalanceChart(filtered, regionFilter) {
    destroyChart('chart-migration-balance');
    const ctx = document.getElementById('chart-migration-balance').getContext('2d');
    
    let labels = [];
    let data = [];

    if (regionFilter === 'all') {
        const regionBal = {};
        filtered.forEach(v => {
            if (!regionBal[v.region]) regionBal[v.region] = 0;
            regionBal[v.region] += (v.status === 'өсу' ? 100 : (v.status === 'төмендеу' ? -150 : 0));
        });
        const sorted = Object.entries(regionBal).sort((a,b) => b[1] - a[1]).slice(0, 7);
        labels = sorted.map(i => i[0].split(' ')[0]); // Short name
        data = sorted.map(i => i[1]);
    } else {
        const sorted = [...filtered].sort((a,b) => b.population - a.population).slice(0, 7);
        labels = sorted.map(i => i.name);
        data = sorted.map(i => (i.status === 'өсу' ? 100 : (i.status === 'төмендеу' ? -150 : 0)));
    }

    charts['chart-migration-balance'] = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Баланс',
                data: data,
                backgroundColor: data.map(v => v >= 0 ? '#22c55e' : '#ef4444'),
                borderRadius: 4
            }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { ticks: { color: '#94a3b8' }, grid: { display: false } },
                y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } }
            }
        }
    });
}

function renderEcoInfraChart(filtered) {
    destroyChart('chart-eco-infra');
    const ctx = document.getElementById('chart-eco-infra').getContext('2d');
    
    const avgEco = filtered.reduce((s, v) => s + v.ecoIndex, 0) / (filtered.length || 1);
    const avgInfra = filtered.reduce((s, v) => s + v.infraIndex, 0) / (filtered.length || 1);

    charts['chart-eco-infra'] = new Chart(ctx, {
        type: 'radar',
        data: {
            labels: ['Таза су', 'Ауа сапасы', 'Топырақ', 'Жолдар', 'Мектептер', 'Медицина', 'Интернет'],
            datasets: [{
                label: 'Ағымдағы орташа',
                data: [avgEco + 10, avgEco - 5, avgEco, avgInfra, avgInfra + 15, avgInfra + 5, avgInfra - 10],
                backgroundColor: 'rgba(56, 189, 248, 0.2)',
                borderColor: '#38bdf8',
                pointBackgroundColor: '#38bdf8'
            }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            scales: {
                r: {
                    angleLines: { color: 'rgba(255,255,255,0.1)' },
                    grid: { color: 'rgba(255,255,255,0.1)' },
                    pointLabels: { color: '#94a3b8' },
                    ticks: { display: false, min: 0, max: 100 }
                }
            },
            plugins: { legend: { display: false } }
        }
    });
}

function renderTable(searchQuery) {
    const tbody = document.querySelector('#analytics-table tbody');
    tbody.innerHTML = '';
    
    const regionFilter = document.getElementById('analytics-region-filter').value;
    
    let list = allVillages;
    if (regionFilter !== 'all') list = list.filter(v => v.region === regionFilter);
    if (searchQuery) {
        list = list.filter(v => v.name.toLowerCase().includes(searchQuery.toLowerCase()));
    }

    // Sort by population descending
    list.sort((a,b) => b.population - a.population);

    list.slice(0, 50).forEach(v => {
        const tr = document.createElement('tr');
        
        let statusClass = 'text-yellow';
        if (v.status === 'өсу') statusClass = 'text-green';
        if (v.status === 'төмендеу') statusClass = 'text-red';
        
        const pctChange = (((v.population - v.pop1991) / v.pop1991) * 100).toFixed(1);
        
        tr.innerHTML = `
            <td><b>${v.name}</b></td>
            <td>${v.region}</td>
            <td>${v.population.toLocaleString()}</td>
            <td class="${statusClass}">${v.status}</td>
            <td>${v.ecoIndex}%</td>
            <td>${v.infraIndex}%</td>
            <td class="${pctChange >= 0 ? 'text-green' : 'text-red'}">${pctChange > 0 ? '+' : ''}${pctChange}%</td>
            <td><button class="btn-view-map" data-name="${v.name}" data-region="${v.region}">Көру <i class="fa-solid fa-location-arrow"></i></button></td>
        `;
        tbody.appendChild(tr);
    });

    // Add event listeners to map buttons
    document.querySelectorAll('.btn-view-map').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const btnEl = e.currentTarget;
            const name = btnEl.dataset.name;
            const region = btnEl.dataset.region;
            
            // Switch back to map tab
            document.querySelector('.nav-btn[data-tab="map"]').click();
            
            // Find logic to focus globe
            window.dispatchEvent(new CustomEvent('focusVillage', { detail: { name, region } }));
        });
    });
}
