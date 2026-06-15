const fs = require('fs');

let content = fs.readFileSync('/home/nurbol/GeoProgect/js/data.js', 'utf8');
content = content.replace('export const MOCK_DATA = ', '');
content = content.replace(/;\s*$/, '');
content = content.replace(/export function getTrendColor[\s\S]*$/, '');

let MOCK_DATA;
try {
    eval('MOCK_DATA = ' + content);
} catch(e) {
    console.error("Parse error", e);
    process.exit(1);
}

const villageNames = [
    "Аксу", "Карасу", "Жанажол", "Амангелды", "Булак", 
    "Кызылту", "Акколь", "Теректы", "Сарыозек", "Карабулак",
    "Жанаталап", "Берлик", "Енбек", "Алтынсарино", "Шубар",
    "Актогай", "Каратал", "Талды", "Байзак", "Жамбыл",
    "Коктерек", "Сарыагаш", "Алгабас", "Кендала", "Атамекен",
    "Достык", "Ынтымак", "Береке", "Тургень", "Байтерек"
];

const trends = ["рост", "стабильность", "снижение", "критическое", "исчезнувшее"];

function getRandomInRange(min, max) {
    return Math.random() * (max - min) + min;
}

// 1 km is roughly 0.009 degrees of latitude
MOCK_DATA.regions.forEach(region => {
    region.cities.forEach(city => {
        const numVillagesToGenerate = Math.floor(Math.random() * 5) + 6; // Add 6 to 10 more
        for(let i=0; i<numVillagesToGenerate; i++) {
            // Generate random angle and distance within radius_km
            const angle = Math.random() * Math.PI * 2;
            const distKm = Math.random() * city.radius_km;
            const distDegLat = distKm * 0.009;
            const distDegLng = (distKm * 0.009) / Math.cos(city.lat * Math.PI / 180);
            
            const vLat = city.lat + Math.sin(angle) * distDegLat;
            const vLng = city.lng + Math.cos(angle) * distDegLng;
            
            const name = villageNames[Math.floor(Math.random() * villageNames.length)] + " " + (Math.floor(Math.random()*100)+1);
            const pop = Math.floor(getRandomInRange(500, 8000));
            const trend = trends[Math.floor(Math.random() * trends.length)];
            
            city.villages.push({
                name: name,
                lat: vLat,
                lng: vLng,
                population: pop,
                migration_trend: trend
            });
        }
    });
});

let newFileContent = "export const MOCK_DATA = " + JSON.stringify(MOCK_DATA, null, 4) + ";\n\n";
newFileContent += `export function getTrendColor(trend) {
    if (trend === 'рост') return '#22c55e';
    if (trend === 'стабильность') return '#eab308';
    if (trend === 'снижение') return '#f97316';
    if (trend === 'критическое') return '#ef4444';
    if (trend === 'исчезнувшее') return '#1f2937';
    return '#8b5cf6';
}`;

fs.writeFileSync('/home/nurbol/GeoProgect/js/data.js', newFileContent);
console.log("Villages added successfully.");
