const fs = require('fs');

const cities = [
    { id: 'shymkent', name: 'Шымкент', region: 'г. Шымкент', lat: 42.3155, lng: 69.5869, pop: 1200000 },
    { id: 'karaganda', name: 'Караганда', region: 'Карагандинская область', lat: 49.8019, lng: 73.1021, pop: 500000 },
    { id: 'aktobe', name: 'Актобе', region: 'Актюбинская область', lat: 50.2839, lng: 57.1670, pop: 530000 },
    { id: 'taraz', name: 'Тараз', region: 'Жамбылская область', lat: 42.9000, lng: 71.3667, pop: 360000 },
    { id: 'pavlodar', name: 'Павлодар', region: 'Павлодарская область', lat: 52.3000, lng: 76.9667, pop: 330000 },
    { id: 'oskemen', name: 'Усть-Каменогорск', region: 'Восточно-Казахстанская область', lat: 49.9500, lng: 82.6167, pop: 340000 },
    { id: 'semey', name: 'Семей', region: 'Область Абай', lat: 50.4111, lng: 80.2275, pop: 350000 },
    { id: 'atyrau', name: 'Атырау', region: 'Атырауская область', lat: 47.1167, lng: 51.8833, pop: 310000 },
    { id: 'kostanay', name: 'Костанай', region: 'Костанайская область', lat: 53.2167, lng: 63.6167, pop: 250000 },
    { id: 'kyzylorda', name: 'Кызылорда', region: 'Кызылординская область', lat: 44.8333, lng: 65.5000, pop: 240000 },
    { id: 'uralsk', name: 'Уральск', region: 'Западно-Казахстанская область', lat: 51.2333, lng: 51.3667, pop: 230000 },
    { id: 'petropavlovsk', name: 'Петропавловск', region: 'Северо-Казахстанская область', lat: 54.8833, lng: 69.1167, pop: 220000 },
    { id: 'aktau', name: 'Актау', region: 'Мангистауская область', lat: 43.6500, lng: 51.1500, pop: 200000 },
    { id: 'kokshetau', name: 'Кокшетау', region: 'Акмолинская область', lat: 53.2833, lng: 69.3833, pop: 150000 },
    { id: 'taldykorgan', name: 'Талдыкорган', region: 'Область Жетысу', lat: 45.0167, lng: 78.3667, pop: 145000 },
    { id: 'turkestan', name: 'Туркестан', region: 'Туркестанская область', lat: 43.3000, lng: 68.2500, pop: 180000 },
    { id: 'zhezkazgan', name: 'Жезказган', region: 'Область Улытау', lat: 47.7833, lng: 67.7000, pop: 90000 },
    { id: 'konaev', name: 'Конаев', region: 'Алматинская область', lat: 43.8833, lng: 77.0833, pop: 70000 }
];

let citiesJS = cities.map(c => {
    let history = {};
    let pop = c.pop;
    let base = pop * 0.5; // 1991 base
    history['1991'] = Math.floor(base);
    history['1995'] = Math.floor(base * 1.1);
    history['2000'] = Math.floor(base * 1.3);
    history['2005'] = Math.floor(base * 1.5);
    history['2010'] = Math.floor(base * 1.7);
    history['2015'] = Math.floor(base * 1.8);
    history['2020'] = Math.floor(base * 1.9);
    history['2025'] = pop;
    
    return `        {
            id: '${c.id}', type: 'city', name: '${c.name}', region: '${c.region}', lat: ${c.lat}, lng: ${c.lng},
            history: ${JSON.stringify(history)},
            reasons: { economy: 40, work: 30, infra: 20, climate: 10 },
            desc: 'Административный центр. ${c.region}. Развивающаяся инфраструктура.',
            img: 'https://images.unsplash.com/photo-1580214346146-24d402ceec61?auto=format&fit=crop&w=400&q=80',
            migration_balance: '+5000'
        }`;
}).join(',\n');

console.log(citiesJS);
