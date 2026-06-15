import fs from 'fs';

const dataJsPath = '/home/nurbol/GeoProgect/js/data.js';
const dataJs = fs.readFileSync(dataJsPath, 'utf-8');

const jsonStart = dataJs.indexOf('{');
const jsonEnd = dataJs.lastIndexOf('};', dataJs.indexOf('export function')) + 1;
const jsonStr = dataJs.substring(jsonStart, jsonEnd);

let MOCK_DATA = JSON.parse(jsonStr);

const transRegion = {
    "Акмолинская область": "Ақмола облысы",
    "Актюбинская область": "Ақтөбе облысы",
    "Алматинская область": "Алматы облысы",
    "Атырауская область": "Атырау облысы",
    "Восточно-Казахстанская область": "Шығыс Қазақстан облысы",
    "Жамбылская область": "Жамбыл облысы",
    "Западно-Казахстанская область": "Батыс Қазақстан облысы",
    "Карагандинская область": "Қарағанды облысы",
    "Костанайская область": "Қостанай облысы",
    "Кызылординская область": "Қызылорда облысы",
    "Мангистауская область": "Маңғыстау облысы",
    "Павлодарская область": "Павлодар облысы",
    "Северо-Казахстанская область": "Солтүстік Қазақстан облысы",
    "Туркестанская область": "Түркістан облысы",
    "Абайская область": "Абай облысы",
    "Улытауская область": "Ұлытау облысы",
    "Жетысуская область": "Жетісу облысы"
};

const transCity = {
    "Кокшетау": { name: "Көкшетау", pop: 174000 },
    "Степногорск": { name: "Степногорск", pop: 44000 },
    "Актобе": { name: "Ақтөбе", pop: 560000 },
    "Кандыагаш": { name: "Қандыағаш", pop: 38000 },
    "Талдыкорган": { name: "Талдықорған", pop: 170000 },
    "Каскелен": { name: "Қаскелең", pop: 80000 },
    "Атырау": { name: "Атырау", pop: 315000 },
    "Кульсары": { name: "Құлсары", pop: 65000 },
    "Усть-Каменогорск (Оскемен)": { name: "Өскемен", pop: 350000 },
    "Семей": { name: "Семей", pop: 350000 },
    "Риддер": { name: "Риддер", pop: 52000 },
    "Тараз": { name: "Тараз", pop: 427000 },
    "Уральск (Орал)": { name: "Орал", pop: 255000 },
    "Аксай": { name: "Ақсай", pop: 36000 },
    "Караганда": { name: "Қарағанды", pop: 515000 },
    "Темиртау": { name: "Теміртау", pop: 171000 },
    "Жезказган": { name: "Жезқазған", pop: 90000 },
    "Балхаш": { name: "Балқаш", pop: 78000 },
    "Костанай": { name: "Қостанай", pop: 265000 },
    "Рудный": { name: "Рудный", pop: 112000 },
    "Лисаковск": { name: "Лисаковск", pop: 35000 },
    "Кызылорда": { name: "Қызылорда", pop: 278000 },
    "Аральск": { name: "Арал", pop: 33000 },
    "Актау": { name: "Ақтау", pop: 260000 },
    "Жанаозен": { name: "Жаңаөзен", pop: 156000 },
    "Павлодар": { name: "Павлодар", pop: 334000 },
    "Экибастуз": { name: "Екібастұз", pop: 130000 },
    "Аксу": { name: "Ақсу", pop: 41000 },
    "Петропавловск": { name: "Петропавл", pop: 220000 },
    "Тайынша": { name: "Тайынша", pop: 11000 },
    "Туркестан": { name: "Түркістан", pop: 220000 },
    "Кентау": { name: "Кентау", pop: 68000 },
    "Арыс": { name: "Арыс", pop: 78000 },
    "Астана": { name: "Астана", pop: 1430000 },
    "Алматы": { name: "Алматы", pop: 2228000 },
    "Шымкент": { name: "Шымкент", pop: 1220000 },
    "Жаркент": { name: "Жаркент", pop: 42000 },
    "Щучинск": { name: "Щучинск", pop: 47000 },
    "Сарканд": { name: "Сарқан", pop: 14000 }
};

MOCK_DATA.regions.forEach(region => {
    if (transRegion[region.region]) {
        region.region = transRegion[region.region];
    }
    
    region.cities.forEach(city => {
        if (transCity[city.name]) {
            city.population = transCity[city.name].pop;
            city.name = transCity[city.name].name;
        } else {
            // Unmapped city fallback
            city.population = Math.floor(Math.random() * 50000) + 10000;
        }

        if (city.migration_trend === 'рост') city.migration_trend = 'өсу';
        else if (city.migration_trend === 'снижение') city.migration_trend = 'төмендеу';
        else if (city.migration_trend === 'стабильность') city.migration_trend = 'тұрақтылық';

        city.villages.forEach(v => {
            // Scale village population: villages usually have 500 - 5000
            v.population = Math.floor(Math.random() * 4500) + 500;
            // Provide realistic Kazakh village names fallback (random combination of prefixes/suffixes)
            // But we already generated "Ауыл X", let's translate to "Ауыл X"
            v.name = v.name.replace('Село', 'Ауыл').replace('Аул', 'Ауыл').replace('Поселок', 'Кент');
            
            if (v.migration_trend === 'рост') v.migration_trend = 'өсу';
            else if (v.migration_trend === 'снижение') v.migration_trend = 'төмендеу';
            else if (v.migration_trend === 'стабильность') v.migration_trend = 'тұрақтылық';
        });
    });
});

let newJsonStr = JSON.stringify(MOCK_DATA, null, 4);
let newDataJs = dataJs.substring(0, jsonStart) + newJsonStr + dataJs.substring(jsonEnd);

// Also update getTrendColor inside data.js
newDataJs = newDataJs.replace(/'рост'/g, "'өсу'");
newDataJs = newDataJs.replace(/'снижение'/g, "'төмендеу'");
newDataJs = newDataJs.replace(/'стабильность'/g, "'тұрақтылық'");

fs.writeFileSync(dataJsPath, newDataJs, 'utf-8');
console.log('Successfully updated data.js with Kazakh translation and realistic populations.');
