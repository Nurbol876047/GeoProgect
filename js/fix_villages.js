const fs = require('fs');

let content = fs.readFileSync('/home/nurbol/GeoProgect/js/data.js', 'utf8');
let jsonStr = content.substring(content.indexOf('export const MOCK_DATA = ') + 25);
jsonStr = jsonStr.substring(0, jsonStr.lastIndexOf('};') + 1);

let MOCK_DATA;
try {
    eval('MOCK_DATA = ' + jsonStr);
} catch(e) {
    console.error("Parse error", e);
    process.exit(1);
}

MOCK_DATA.regions.forEach(region => {
    region.cities.forEach(city => {
        city.villages.forEach(village => {
            // Check if this is a generated village (ends with a space and a number)
            if (/\s\d+$/.test(village.name)) {
                // Pick a new, much wider radius to prevent clustering
                // Distribute them between 0.8x to 5x of the city's radius_km (which is roughly 15-30km)
                // So they will be placed 12km to 150km away from the city
                const minRadius = city.radius_km * 0.8;
                const maxRadius = city.radius_km * 5;
                const distKm = Math.random() * (maxRadius - minRadius) + minRadius;
                
                const angle = Math.random() * Math.PI * 2;
                const distDegLat = distKm * 0.009;
                const distDegLng = (distKm * 0.009) / Math.cos(city.lat * Math.PI / 180);
                
                village.lat = city.lat + Math.sin(angle) * distDegLat;
                village.lng = city.lng + Math.cos(angle) * distDegLng;
            }
        });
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
console.log("Villages redistributed successfully.");
