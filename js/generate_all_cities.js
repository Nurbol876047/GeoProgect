const fs = require('fs');

const locations = [
    // Republican
    { id: 'astana', type: 'city', name: 'Астана', region: 'г. Астана', lat: 51.169, lng: 71.449, pop: 1300000 },
    { id: 'almaty', type: 'city', name: 'Алматы', region: 'г. Алматы', lat: 43.238, lng: 76.889, pop: 2100000 },
    { id: 'shymkent', type: 'city', name: 'Шымкент', region: 'г. Шымкент', lat: 42.315, lng: 69.586, pop: 1100000 },
    
    // Abay
    { id: 'semey', type: 'city', name: 'Семей', region: 'Область Абай', lat: 50.411, lng: 80.227, pop: 350000 },
    { id: 'ayagoz', type: 'village', name: 'Аягоз', region: 'Область Абай', lat: 47.966, lng: 80.433, pop: 38000 },
    { id: 'kurchatov', type: 'village', name: 'Курчатов', region: 'Область Абай', lat: 50.750, lng: 78.533, pop: 12000 },
    { id: 'charsk', type: 'village', name: 'Чарск', region: 'Область Абай', lat: 49.583, lng: 81.045, pop: 8000 },

    // Akmola
    { id: 'kokshetau', type: 'city', name: 'Кокшетау', region: 'Акмолинская область', lat: 53.283, lng: 69.383, pop: 145000 },
    { id: 'stepnogorsk', type: 'village', name: 'Степногорск', region: 'Акмолинская область', lat: 52.350, lng: 71.883, pop: 45000 },
    { id: 'atbasar', type: 'village', name: 'Атбасар', region: 'Акмолинская область', lat: 51.800, lng: 68.333, pop: 28000 },
    { id: 'shchuchinsk', type: 'village', name: 'Щучинск', region: 'Акмолинская область', lat: 52.933, lng: 70.200, pop: 46000 },
    { id: 'makinsk', type: 'village', name: 'Макинск', region: 'Акмолинская область', lat: 52.633, lng: 70.416, pop: 16000 },

    // Aktobe
    { id: 'aktobe', type: 'city', name: 'Актобе', region: 'Актюбинская область', lat: 50.283, lng: 57.167, pop: 500000 },
    { id: 'khromtau', type: 'village', name: 'Хромтау', region: 'Актюбинская область', lat: 50.250, lng: 58.433, pop: 25000 },
    { id: 'alga', type: 'village', name: 'Алга', region: 'Актюбинская область', lat: 49.900, lng: 57.333, pop: 20000 },
    { id: 'kandyagash', type: 'village', name: 'Кандыагаш', region: 'Актюбинская область', lat: 49.466, lng: 57.416, pop: 34000 },
    { id: 'shalkar', type: 'village', name: 'Шалкар', region: 'Актюбинская область', lat: 47.833, lng: 59.600, pop: 27000 },

    // Almaty Region
    { id: 'konaev', type: 'city', name: 'Конаев', region: 'Алматинская область', lat: 43.883, lng: 77.083, pop: 70000 },
    { id: 'kaskelen', type: 'village', name: 'Каскелен', region: 'Алматинская область', lat: 43.200, lng: 76.616, pop: 64000 },
    { id: 'esik', type: 'village', name: 'Есик', region: 'Алматинская область', lat: 43.350, lng: 77.450, pop: 38000 },
    { id: 'uzynagash', type: 'village', name: 'Узынагаш', region: 'Алматинская область', lat: 43.216, lng: 76.266, pop: 39000 },

    // Atyrau
    { id: 'atyrau', type: 'city', name: 'Атырау', region: 'Атырауская область', lat: 47.116, lng: 51.883, pop: 290000 },
    { id: 'kulsary', type: 'village', name: 'Кульсары', region: 'Атырауская область', lat: 46.983, lng: 54.016, pop: 51000 },
    { id: 'makhambet', type: 'village', name: 'Махамбет', region: 'Атырауская область', lat: 47.666, lng: 51.583, pop: 9000 },

    // East Kazakhstan
    { id: 'oskemen', type: 'city', name: 'Усть-Каменогорск', region: 'Восточно-Казахстанская область', lat: 49.950, lng: 82.616, pop: 330000 },
    { id: 'ridder', type: 'village', name: 'Риддер', region: 'Восточно-Казахстанская область', lat: 50.350, lng: 83.516, pop: 49000 },
    { id: 'zyryanovsk', type: 'village', name: 'Алтай', region: 'Восточно-Казахстанская область', lat: 49.733, lng: 84.266, pop: 36000 },
    { id: 'shemonaikha', type: 'village', name: 'Шемонаиха', region: 'Восточно-Казахстанская область', lat: 50.616, lng: 81.916, pop: 18000 },

    // Zhambyl
    { id: 'taraz', type: 'city', name: 'Тараз', region: 'Жамбылская область', lat: 42.900, lng: 71.366, pop: 350000 },
    { id: 'karatau', type: 'village', name: 'Каратау', region: 'Жамбылская область', lat: 43.166, lng: 70.466, pop: 28000 },
    { id: 'zhanatas', type: 'village', name: 'Жанатас', region: 'Жамбылская область', lat: 43.566, lng: 69.750, pop: 22000 },
    { id: 'shu', type: 'village', name: 'Шу', region: 'Жамбылская область', lat: 43.598, lng: 73.761, pop: 36000 },

    // Zhetysu
    { id: 'taldykorgan', type: 'city', name: 'Талдыкорган', region: 'Область Жетысу', lat: 45.016, lng: 78.366, pop: 145000 },
    { id: 'tekeli', type: 'village', name: 'Текели', region: 'Область Жетысу', lat: 44.833, lng: 78.816, pop: 31000 },
    { id: 'zharkent', type: 'village', name: 'Жаркент', region: 'Область Жетысу', lat: 44.166, lng: 80.000, pop: 42000 },
    { id: 'sarkand', type: 'village', name: 'Сарканд', region: 'Область Жетысу', lat: 45.416, lng: 79.916, pop: 14000 },

    // West Kazakhstan
    { id: 'uralsk', type: 'city', name: 'Уральск', region: 'Западно-Казахстанская область', lat: 51.233, lng: 51.366, pop: 230000 },
    { id: 'aksai', type: 'village', name: 'Аксай', region: 'Западно-Казахстанская область', lat: 51.166, lng: 52.998, pop: 35000 },
    { id: 'chapaevo', type: 'village', name: 'Чапаево', region: 'Западно-Казахстанская область', lat: 50.200, lng: 51.166, pop: 8000 },

    // Karaganda
    { id: 'karaganda', type: 'city', name: 'Караганда', region: 'Карагандинская область', lat: 49.801, lng: 73.102, pop: 500000 },
    { id: 'temirtau', type: 'village', name: 'Темиртау', region: 'Карагандинская область', lat: 50.066, lng: 72.966, pop: 179000 },
    { id: 'balkhash', type: 'village', name: 'Балхаш', region: 'Карагандинская область', lat: 46.848, lng: 74.981, pop: 72000 },
    { id: 'shakhtinsk', type: 'village', name: 'Шахтинск', region: 'Карагандинская область', lat: 49.716, lng: 72.583, pop: 37000 },
    { id: 'priozersk', type: 'village', name: 'Приозёрск', region: 'Карагандинская область', lat: 46.033, lng: 73.700, pop: 13000 },

    // Kostanay
    { id: 'kostanay', type: 'city', name: 'Костанай', region: 'Костанайская область', lat: 53.216, lng: 63.616, pop: 250000 },
    { id: 'rudny', type: 'village', name: 'Рудный', region: 'Костанайская область', lat: 52.966, lng: 63.133, pop: 115000 },
    { id: 'lisakovsk', type: 'village', name: 'Лисаковск', region: 'Костанайская область', lat: 52.533, lng: 62.483, pop: 36000 },
    { id: 'arkalyk', type: 'village', name: 'Аркалык', region: 'Костанайская область', lat: 50.248, lng: 66.911, pop: 28000 },

    // Kyzylorda
    { id: 'kyzylorda', type: 'city', name: 'Кызылорда', region: 'Кызылординская область', lat: 44.833, lng: 65.500, pop: 240000 },
    { id: 'baikonur', type: 'village', name: 'Байконур', region: 'Кызылординская область', lat: 45.616, lng: 63.316, pop: 39000 },
    { id: 'aralsk', type: 'village', name: 'Аральск', region: 'Кызылординская область', lat: 46.800, lng: 61.666, pop: 33000 },
    { id: 'zhanakorgan', type: 'village', name: 'Жанакорган', region: 'Кызылординская область', lat: 43.916, lng: 67.250, pop: 22000 },
    { id: 'shieli', type: 'village', name: 'Шиели', region: 'Кызылординская область', lat: 44.166, lng: 66.750, pop: 29000 },
    { id: 'kazalinsk', type: 'village', name: 'Казалинск', region: 'Кызылординская область', lat: 45.766, lng: 62.116, pop: 7000 },

    // Mangystau
    { id: 'aktau', type: 'city', name: 'Актау', region: 'Мангистауская область', lat: 43.650, lng: 51.150, pop: 180000 },
    { id: 'zhanaozen', type: 'village', name: 'Жанаозен', region: 'Мангистауская область', lat: 43.333, lng: 52.850, pop: 81000 },
    { id: 'kuryk', type: 'village', name: 'Курык', region: 'Мангистауская область', lat: 43.200, lng: 51.650, pop: 11000 },

    // Pavlodar
    { id: 'pavlodar', type: 'city', name: 'Павлодар', region: 'Павлодарская область', lat: 52.300, lng: 76.966, pop: 330000 },
    { id: 'ekibastuz', type: 'village', name: 'Экибастуз', region: 'Павлодарская область', lat: 51.716, lng: 75.316, pop: 133000 },
    { id: 'aksu', type: 'village', name: 'Аксу', region: 'Павлодарская область', lat: 52.033, lng: 76.916, pop: 41000 },

    // North Kazakhstan
    { id: 'petropavlovsk', type: 'city', name: 'Петропавловск', region: 'Северо-Казахстанская область', lat: 54.883, lng: 69.116, pop: 218000 },
    { id: 'sergeevka', type: 'village', name: 'Сергеевка', region: 'Северо-Казахстанская область', lat: 53.883, lng: 67.416, pop: 7000 },
    { id: 'taiynsha', type: 'village', name: 'Тайынша', region: 'Северо-Казахстанская область', lat: 53.833, lng: 69.750, pop: 11000 },

    // Turkestan
    { id: 'turkestan', type: 'city', name: 'Туркестан', region: 'Туркестанская область', lat: 43.300, lng: 68.250, pop: 165000 },
    { id: 'kentau', type: 'village', name: 'Кентау', region: 'Туркестанская область', lat: 43.516, lng: 68.566, pop: 68000 },
    { id: 'arys', type: 'village', name: 'Арыс', region: 'Туркестанская область', lat: 42.433, lng: 68.800, pop: 44000 },
    { id: 'zhetysai', type: 'village', name: 'Жетысай', region: 'Туркестанская область', lat: 40.733, lng: 68.316, pop: 36000 },
    { id: 'shardara', type: 'village', name: 'Шардара', region: 'Туркестанская область', lat: 41.250, lng: 67.966, pop: 31000 },

    // Ulytau
    { id: 'zhezkazgan', type: 'city', name: 'Жезказган', region: 'Область Улытау', lat: 47.783, lng: 67.700, pop: 90000 },
    { id: 'satpayev', type: 'village', name: 'Сатпаев', region: 'Область Улытау', lat: 47.900, lng: 67.533, pop: 69000 },
    { id: 'karazhal', type: 'village', name: 'Каражал', region: 'Область Улытау', lat: 48.016, lng: 70.783, pop: 8000 },
    { id: 'ulytau', type: 'village', name: 'Улытау', region: 'Область Улытау', lat: 48.633, lng: 66.950, pop: 2000 }
];

let locsJS = locations.map(c => {
    let history = {};
    let pop = c.pop;
    let base = pop * 0.5; // 1991 base
    if (c.type === 'village') base = pop * 1.5; // villages shrinking
    history['1991'] = Math.floor(base);
    history['1995'] = Math.floor(base * 0.95);
    history['2000'] = Math.floor(base * 0.9);
    history['2005'] = Math.floor(base * 0.85);
    history['2010'] = Math.floor(base * 0.8);
    history['2015'] = Math.floor(base * 0.75);
    history['2020'] = Math.floor(base * 0.7);
    history['2025'] = pop;

    if(c.type === 'city') {
        history['1991'] = Math.floor(base);
        history['1995'] = Math.floor(base * 1.1);
        history['2000'] = Math.floor(base * 1.3);
        history['2005'] = Math.floor(base * 1.5);
        history['2010'] = Math.floor(base * 1.7);
        history['2015'] = Math.floor(base * 1.8);
        history['2020'] = Math.floor(base * 1.9);
        history['2025'] = pop;
    }
    
    return `        {
            id: '${c.id}', type: '${c.type}', name: '${c.name}', region: '${c.region}', lat: ${c.lat}, lng: ${c.lng},
            history: ${JSON.stringify(history)},
            reasons: { economy: 40, work: 30, infra: 20, climate: 10 },
            desc: '${c.type === 'city' ? 'Административный центр' : 'Населенный пункт'}. ${c.region}.',
            img: 'https://images.unsplash.com/photo-1580214346146-24d402ceec61?auto=format&fit=crop&w=400&q=80',
            migration_balance: '${c.type === 'city' ? '+5000' : '-500'}'
        }`;
}).join(',\n');

const dataContent = `export const MOCK_DATA = {
    locations: [
${locsJS}
    ],
    flows: {
        '1991': [], '1995': [], '2000': [], '2005': [], '2010': [], '2015': [], '2020': [], '2025': []
    }
};

export function getVillageStatus(popCurrent, popPrev) {
    if (popCurrent === 0) return { label: 'Исчезнувшее', color: '#1f2937' };
    if (!popPrev) return { label: 'Стабильность', color: '#eab308' };
    
    const ratio = popCurrent / popPrev;
    if (ratio > 1.05) return { label: 'Развитие', color: '#22c55e' };
    if (ratio >= 0.95 && ratio <= 1.05) return { label: 'Стабильность', color: '#eab308' };
    if (ratio >= 0.5 && ratio < 0.95) return { label: 'Снижение', color: '#f97316' };
    return { label: 'Критическое', color: '#ef4444' };
}
`;

fs.writeFileSync('/home/nurbol/GeoProgect/js/data.js', dataContent);
console.log('Generated data.js');
