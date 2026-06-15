const fs = require('fs');
const path = require('path');
const https = require('https');

// Create directory
const imgDir = '/home/nurbol/GeoProgect/img/locations';
if (!fs.existsSync(imgDir)) {
    fs.mkdirSync(imgDir, { recursive: true });
}

// Extract JSON from data.js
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

// Fallback images (publicly accessible) to download
const fallbackCityImg = 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=400&q=80'; // City landscape
const fallbackVillageImg = 'https://images.unsplash.com/photo-1596324121712-5bbc14482174?auto=format&fit=crop&w=400&q=80'; // Nature/Village

function downloadImage(url, filepath) {
    return new Promise((resolve, reject) => {
        if (!url.startsWith('http')) return resolve(false);
        const req = https.get(url, (res) => {
            if (res.statusCode === 301 || res.statusCode === 302) {
                return downloadImage(res.headers.location, filepath).then(resolve).catch(reject);
            }
            if (res.statusCode !== 200) {
                return resolve(false);
            }
            const fileStream = fs.createWriteStream(filepath);
            res.pipe(fileStream);
            fileStream.on('finish', () => {
                fileStream.close();
                resolve(true);
            });
        }).on('error', (err) => {
            resolve(false);
        });
        req.end();
    });
}

function fetchWikiImage(title) {
    return new Promise((resolve) => {
        const url = `https://ru.wikipedia.org/w/api.php?action=query&prop=pageimages&titles=${encodeURIComponent(title)}&format=json&pithumbsize=400`;
        https.get(url, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    const json = JSON.parse(data);
                    const pages = json.query.pages;
                    const page = Object.values(pages)[0];
                    if (page && page.thumbnail && page.thumbnail.source) {
                        resolve(page.thumbnail.source);
                    } else {
                        resolve(null);
                    }
                } catch(e) {
                    resolve(null);
                }
            });
        }).on('error', () => resolve(null));
    });
}

async function processLocations() {
    let tasks = [];
    
    // First, process all cities
    for (let region of MOCK_DATA.regions) {
        for (let city of region.cities) {
            tasks.push(async () => {
                const filename = `city_${city.name.replace(/[^a-zA-Zа-яА-Я0-9]/g, '_')}.jpg`;
                const filepath = path.join(imgDir, filename);
                city.image = `./img/locations/${filename}`;
                
                if (!fs.existsSync(filepath)) {
                    let imgUrl = await fetchWikiImage(city.name);
                    if (!imgUrl) imgUrl = fallbackCityImg;
                    await downloadImage(imgUrl, filepath);
                    console.log(`Downloaded image for city: ${city.name}`);
                }
            });
            
            // Process villages
            for (let village of city.villages) {
                tasks.push(async () => {
                    const filename = `village_${village.name.replace(/[^a-zA-Zа-яА-Я0-9]/g, '_')}.jpg`;
                    const filepath = path.join(imgDir, filename);
                    village.image = `./img/locations/${filename}`;
                    
                    if (!fs.existsSync(filepath)) {
                        // Villages rarely have Wikipedia images, but we can try
                        let imgUrl = await fetchWikiImage(village.name);
                        if (!imgUrl) {
                            // Assign one of 3 fallback village images based on name hash to give variety
                            const hash = village.name.length % 3;
                            if (hash === 0) imgUrl = fallbackVillageImg;
                            if (hash === 1) imgUrl = 'https://images.unsplash.com/photo-1542640244-7e672d620881?auto=format&fit=crop&w=400&q=80';
                            if (hash === 2) imgUrl = 'https://images.unsplash.com/photo-1588614619398-356e8dcffb5a?auto=format&fit=crop&w=400&q=80';
                        }
                        await downloadImage(imgUrl, filepath);
                        // console.log(`Downloaded image for village: ${village.name}`);
                    }
                });
            }
        }
    }
    
    console.log(`Starting download of ${tasks.length} images. This might take a minute...`);
    // Run sequentially in small batches to not overwhelm network
    const batchSize = 10;
    for (let i = 0; i < tasks.length; i += batchSize) {
        const batch = tasks.slice(i, i + batchSize);
        await Promise.all(batch.map(t => t()));
        process.stdout.write(`\rProgress: ${Math.min(i + batchSize, tasks.length)} / ${tasks.length}`);
    }
    console.log('\nFinished downloading images.');
    
    // Save back to data.js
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
    console.log("data.js updated with local image paths.");
}

processLocations();
