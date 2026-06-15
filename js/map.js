import { MOCK_DATA, getTrendColor } from './data.js';
import Globe from 'https://esm.sh/globe.gl?bundle';
import * as THREE from 'https://esm.sh/three';

let myGlobe;
let geoJsonRegions = [];
let geoJsonBorder = [];
let selectedCity = null;
let currentOnVillageClick = null;
let spriteLabels = [];
let spriteEngineStarted = false;
let futureScenario = null;
let futureYear = null;
const spriteMap = new Map();

let activeLayers = {
    'layer-regions': true,
    'layer-villages': true,
    'layer-migration': false,
    'layer-density': false,
    'layer-economy': false,
    'layer-climate': false
};

const regionMap = {
    'Akmola Region': 'Ақмола облысы',
    'Aktobe Region': 'Ақтөбе облысы',
    'Almaty Region': 'Алматы облысы',
    'Atyrau Region': 'Атырау облысы',
    'East Kazakhstan Region': 'Шығыс Қазақстан облысы',
    'Jambyl Region': 'Жамбыл облысы',
    'Karaganda Region': 'Қарағанды облысы',
    'Kostanay Region': 'Қостанай облысы',
    'Kyzylorda Region': 'Қызылорда облысы',
    'Mangystau Region': 'Маңғыстау облысы',
    'North Kazakhstan Region': 'Солтүстік Қазақстан облысы',
    'Pavlodar Region': 'Павлодар облысы',
    'South Kazakhstan Region': 'Түркістан облысы',
    'West Kazakhstan Region': 'Батыс Қазақстан облысы',
    'Astana': 'Астана',
    'Almaty': 'Алматы'
};

function getRegionName(feature) {
    return regionMap[feature.properties.shapeName] || feature.properties.shapeName;
}

// Flatten cities from regions for easy access
const allCities = [];
MOCK_DATA.regions.forEach(r => {
    r.cities.forEach(c => {
        allCities.push({ ...c, parentRegion: r.region, region_color: r.region_color, id: c.name });
    });
});

export function initMap(containerId, onVillageClick) {
    const container = document.getElementById(containerId);
    currentOnVillageClick = onVillageClick;

    myGlobe = Globe()(container)
        .globeImageUrl('https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg')
        .bumpImageUrl('https://unpkg.com/three-globe/example/img/earth-topology.png')
        .backgroundImageUrl('https://unpkg.com/three-globe/example/img/night-sky.png')
        .showAtmosphere(true)
        .atmosphereColor('#38bdf8')
        .atmosphereAltitude(0.2)
        .pointOfView({ lat: 48.0196, lng: 66.9237, altitude: 1.5 }, 2000);

    const scene = myGlobe.scene();
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(1, 1, 1);
    scene.add(directionalLight);

    // Load ADM1 Regions
    fetch('https://raw.githubusercontent.com/wmgeolab/geoBoundaries/9469f09/releaseData/gbOpen/KAZ/ADM1/geoBoundaries-KAZ-ADM1_simplified.geojson')
        .then(res => res.json())
        .then(regions => {
            geoJsonRegions = regions.features;
            updateMapLayers();
        });

    // Load ADM0 Country Border
    fetch('https://raw.githubusercontent.com/datasets/geo-countries/master/data/countries.geojson')
        .then(res => res.json())
        .then(countries => {
            const kaz = countries.features.find(f => f.properties.name === 'Kazakhstan');
            if (kaz) {
                const paths = [];
                const processCoords = (coords) => {
                    coords.forEach(ring => {
                        // Globe.gl pathsData expects arrays of [lat, lng, alt]
                        const pathCoords = ring.map(c => [c[1], c[0], 0.005]);
                        paths.push(pathCoords);
                    });
                };
                if (kaz.geometry.type === 'Polygon') {
                    processCoords(kaz.geometry.coordinates);
                } else if (kaz.geometry.type === 'MultiPolygon') {
                    kaz.geometry.coordinates.forEach(poly => processCoords(poly));
                }
                geoJsonBorder = paths;
                updateMapLayers();
            }
        });

    updateMapLayers();

    window.addEventListener('resize', () => {
        myGlobe.width(window.innerWidth).height(window.innerHeight);
    });

    myGlobe.onGlobeClick(() => {
        if (selectedCity) {
            selectedCity = null;
            myGlobe.pointOfView({ lat: 48.0196, lng: 66.9237, altitude: 1.5 }, 1500);
            updateMapLayers();
        }
    });

    if (!spriteEngineStarted) {
        spriteEngineStarted = true;
        function updateSpriteScales() {
            requestAnimationFrame(updateSpriteScales);
            if (!myGlobe) return;
            const pov = myGlobe.pointOfView();
            if (!pov) return;
            
            // Limit altitude to avoid negative/zero scale
            const alt = Math.max(0.01, pov.altitude);
            
            spriteLabels.forEach(d => {
                const sprite = spriteMap.get(d.name + '_' + d.parentRegion);
                if (sprite) {
                    // Base width 10, height 2.5. 
                    // This creates a perfectly balanced text size that stays readable when zoomed in.
                    sprite.scale.set(10 * alt, 2.5 * alt, 1);
                }
            });
        }
        updateSpriteScales();
    }

    window.addEventListener('focusVillage', (e) => {
        const { name, region } = e.detail;
        if (!myGlobe) return;
        
        let targetVillage = null;
        let parentCity = null;
        
        // Search through MOCK_DATA
        for (const r of MOCK_DATA.regions) {
            for (const c of r.cities) {
                if (c.villages) {
                    const v = c.villages.find(vil => vil.name === name && r.region === region);
                    if (v) {
                        targetVillage = v;
                        parentCity = c;
                        break;
                    }
                }
            }
        }
        
        if (targetVillage) {
            // First simulate clicking the parent city to reveal the villages
            selectedCity = { ...parentCity, parentRegion: region };
            updateMapLayers();
            
            // Fly to village coordinates
            myGlobe.pointOfView({ 
                lat: targetVillage.lat, 
                lng: targetVillage.lng, 
                altitude: 0.05 
            }, 1500);
        }
    });

    window.addEventListener('applyFutureScenario', (e) => {
        const { scenario, year } = e.detail;
        futureScenario = scenario;
        futureYear = year;
        updateMapLayers();
        
        // Fly out to see the whole country
        myGlobe.pointOfView({ lat: 48.0196, lng: 66.9237, altitude: 1.5 }, 1500);
    });

    return myGlobe;
}

function handleNodeClick(d) {
    if (d.isCity) {
        if (selectedCity && selectedCity.name === d.name) {
            // 2nd click - open modal
            const pointData = {
                ...d,
                region: d.parentRegion,
                statusLabel: d.migration_trend,
                popCurrent: d.population,
                migration_balance: d.migration_trend === 'өсу' ? '+1500' : (d.migration_trend === 'төмендеу' ? '-500' : '0'),
                desc: 'Облыс орталығы / Ірі қала ' + d.parentRegion,
                img: d.image || './img/locations/city_placeholder.jpg',
                reasons: { economy: 50, work: 30, infra: 10, climate: 10 },
                history: { '2020': d.population * 0.9, '2025': d.population }
            };
            if (currentOnVillageClick) currentOnVillageClick(pointData, '2025');
        } else {
            // 1st click - zoom to region
            handleCityClick(d);
        }
    } else {
        // Village click
        const pointData = {
            ...d,
            region: d.parentRegion,
            statusLabel: d.migration_trend,
            popCurrent: d.population,
            migration_balance: d.migration_trend === 'өсу' ? '+150' : (d.migration_trend === 'төмендеу' ? '-100' : '0'),
            desc: 'Қала агломерациясына кіреді: ' + d.cityName,
            img: d.image || d.cityImage || './img/locations/village_placeholder.jpg',
            reasons: { economy: 40, work: 30, infra: 20 },
            history: { '2020': d.population * 0.9, '2025': d.population }
        };
        if (currentOnVillageClick) currentOnVillageClick(pointData, '2025');
    }
}

function handleCityClick(city) {
    if (selectedCity && selectedCity.name === city.name) {
        selectedCity = null;
        myGlobe.pointOfView({ lat: 48.0196, lng: 66.9237, altitude: 1.5 }, 1500);
    } else {
        selectedCity = city;
        const altitude = Math.max(0.1, city.radius_km / 300); // Dynamic zoom based on radius
        myGlobe.pointOfView({ lat: city.lat, lng: city.lng, altitude: altitude }, 1500);
    }
    updateMapLayers();
}

export function updateMapLayers() {
    if (!myGlobe) return;

    // 1. Country Border
    myGlobe
        .pathsData(geoJsonBorder)
        .pathColor(() => MOCK_DATA.country_border_style.color)
        .pathStroke(() => MOCK_DATA.country_border_style.weight)
        .pathDashLength(0);
        // Removed pathAltitude because it causes TypeError in Globe.gl

    // 2. Regions
    const showPolygons = activeLayers['layer-regions'] || activeLayers['layer-density'] || activeLayers['layer-economy'] || activeLayers['layer-climate'];
    myGlobe
        .polygonsData(showPolygons ? geoJsonRegions : [])
        .polygonCapColor(d => {
            const rName = getRegionName(d);
            const rData = MOCK_DATA.regions.find(r => r.region === rName);
            
            if (activeLayers['layer-density']) {
                if (!rData) return 'rgba(0,0,0,0.5)';
                const totalPop = rData.cities.reduce((s,c) => s + c.population, 0);
                if (totalPop > 1500000) return 'rgba(239, 68, 68, 0.4)'; 
                if (totalPop > 800000) return 'rgba(234, 179, 8, 0.4)'; 
                return 'rgba(34, 197, 94, 0.4)'; 
            }
            
            if (activeLayers['layer-economy']) {
                const wealthy = ['Астана', 'Алматы', 'Атырау облысы', 'Маңғыстау облысы'];
                const mid = ['Қарағанды облысы', 'Ақтөбе облысы', 'Шығыс Қазақстан облысы', 'Батыс Қазақстан облысы'];
                if (wealthy.includes(rName)) return 'rgba(34, 197, 94, 0.4)'; 
                if (mid.includes(rName)) return 'rgba(56, 189, 248, 0.4)'; 
                return 'rgba(249, 115, 22, 0.4)'; 
            }
            
            if (activeLayers['layer-climate']) {
                const cold = ['Солтүстік Қазақстан облысы', 'Ақмола облысы', 'Қостанай облысы', 'Павлодар облысы'];
                const hot = ['Түркістан облысы', 'Қызылорда облысы', 'Маңғыстау облысы', 'Жамбыл облысы'];
                if (cold.includes(rName)) return 'rgba(56, 189, 248, 0.5)'; 
                if (hot.includes(rName)) return 'rgba(239, 68, 68, 0.5)'; 
                return 'rgba(234, 179, 8, 0.3)'; 
            }

            const color = rData ? rData.region_color : '#38bdf8';
            
            // Convert Hex to RGBA for transparency
            const hex2rgba = (hex, alpha) => {
                if (!hex || !hex.match || !hex.match(/\w\w/g)) return `rgba(56,189,248,${alpha})`;
                const match = hex.match(/\w\w/g);
                if (match.length < 3) return `rgba(56,189,248,${alpha})`;
                const [r, g, b] = match.map(x => parseInt(x, 16));
                return `rgba(${r},${g},${b},${alpha})`;
            };

            if (!selectedCity) return hex2rgba(color, 0.02); // Barely visible default
            
            // Highlight selected region slightly, aggressively dim others
            return selectedCity.parentRegion === rName ? hex2rgba(color, 0.05) : 'rgba(0, 0, 0, 0.7)';
        })
        .polygonSideColor(() => 'rgba(0, 0, 0, 0.1)')
        .polygonStrokeColor(d => {
            if (activeLayers['layer-density'] || activeLayers['layer-economy'] || activeLayers['layer-climate']) return '#ffffff';
            const rName = getRegionName(d);
            const rData = MOCK_DATA.regions.find(r => r.region === rName);
            return rData ? rData.region_color : '#38bdf8';
        })
        .polygonAltitude(0.001);

    // Clear old HTML elements just in case
    myGlobe.htmlElementsData([]);
    // Remove labelsData (using customLayerData now)
    myGlobe.labelsData([]);

    // 3. Native WebGL Points (Cities & Villages)
    let points = [];
    if (activeLayers['layer-villages']) {
        allCities.forEach(city => {
            let finalTrendCity = city.migration_trend;
            if (futureScenario) {
                const steps = (futureYear - 2025) / 5;
                if (futureScenario === 'pessimistic' && Math.random() < 0.1 * steps) finalTrendCity = 'төмендеу';
                if (futureScenario === 'optimistic' && Math.random() < 0.1 * steps) finalTrendCity = 'өсу';
            }
            
            points.push({ ...city, isCity: true, type: 'city', color: getTrendColor(finalTrendCity) });
            
            // Show villages only for the selected city's region
            if (selectedCity && selectedCity.parentRegion === city.parentRegion && city.villages) {
                city.villages.forEach(v => {
                    let finalTrendVil = v.migration_trend;
                    if (futureScenario) {
                        const steps = (futureYear - 2025) / 5;
                        // Villages are more sensitive to scenarios
                        if (futureScenario === 'pessimistic' && Math.random() < 0.25 * steps) finalTrendVil = 'төмендеу';
                        if (futureScenario === 'optimistic' && Math.random() < 0.15 * steps) finalTrendVil = 'өсу';
                        if (futureScenario === 'base' && Math.random() < 0.08 * steps) finalTrendVil = 'төмендеу';
                    }

                    points.push({ 
                        ...v, 
                        isCity: false, 
                        type: 'village', 
                        parentRegion: city.parentRegion, 
                        cityName: city.name, 
                        cityImage: city.image,
                        color: getTrendColor(finalTrendVil) 
                    });
                });
            }
        });
    }

    myGlobe
        .pointsData(points)
        .pointLat('lat')
        .pointLng('lng')
        .pointColor(d => d.color)
        .pointRadius(d => d.isCity ? 0.15 : 0.06) // Увеличиваем размер точек для удобного клика
        .pointAltitude(0.005)
        .pointResolution(32)
        .pointLabel(d => {
            return `
                <div style="background: rgba(15, 23, 42, 0.95); padding: 8px; border-radius: 8px; border: 1px solid ${d.color}; color: white; font-family: sans-serif; font-size: 11px; white-space: nowrap; box-shadow: 0 4px 10px rgba(0,0,0,0.4);">
                    <b style="font-size: 14px;">${d.name}</b><br/>
                    <div style="margin-top: 5px; color: #cbd5e1;">Халық.: <strong style="color: white;">${d.population.toLocaleString()}</strong></div>
                    <div style="margin-top: 3px; color: #cbd5e1;">Тренд: <strong style="color: ${d.color};">${d.migration_trend}</strong></div>
                    <div style="margin-top: 5px; color: #94a3b8; font-size: 10px;">${d.isCity ? 'Аймақты көру үшін басыңыз' : 'Мәліметтер үшін басыңыз'}</div>
                </div>
            `;
        })
        .onPointClick(d => handleNodeClick(d));

    // 4. Native WebGL Sprites (Perfect Cyrillic 3D text glued to the map)
    spriteLabels = points.filter(p => p.isCity || (p.isCity === false)).map(city => ({
        ...city,
        isCity: true,
        type: 'city',
        color: getTrendColor(city.migration_trend)
    }));

    myGlobe
        .customLayerData(spriteLabels)
        .customThreeObject(d => {
            // Create a high-res Canvas for crisp 3D text
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            canvas.width = 512;
            canvas.height = 128;
            
            ctx.font = 'bold 36px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            
            const textWidth = ctx.measureText(d.name).width;
            const paddingX = 24;
            const paddingY = 16;
            const pillWidth = textWidth + paddingX * 2;
            const pillHeight = 60;
            const startX = 256 - pillWidth / 2;
            const startY = 64 - pillHeight / 2;
            
            // Draw dark pill background
            ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
            ctx.beginPath();
            ctx.roundRect ? ctx.roundRect(startX, startY, pillWidth, pillHeight, 30) : ctx.rect(startX, startY, pillWidth, pillHeight);
            ctx.fill();
            
            // Draw stroke
            ctx.strokeStyle = d.color;
            ctx.lineWidth = 3;
            ctx.stroke();

            // Draw text
            ctx.fillStyle = 'white';
            ctx.fillText(d.name, 256, 64);
            
            const texture = new THREE.CanvasTexture(canvas);
            texture.minFilter = THREE.LinearFilter;
            
            const spriteMaterial = new THREE.SpriteMaterial({ map: texture, depthTest: true });
            const sprite = new THREE.Sprite(spriteMaterial);
            
            // Set initial scale to prevent invisible flash
            sprite.scale.set(10, 2.5, 1);
            
            // Store reference globally so RAF loop can update its scale securely
            spriteMap.set(d.name + '_' + d.parentRegion, sprite);
            
            return sprite;
        })
        .customThreeObjectUpdate((obj, d) => {
            // Position the sprite exactly on the 3D globe surface
            const coords = myGlobe.getCoords(d.lat, d.lng + 0.25, 0.01);
            obj.position.set(coords.x, coords.y, coords.z);
        })
        .customLayerLabel(d => {
            return `
                <div style="background: rgba(15, 23, 42, 0.95); padding: 8px; border-radius: 8px; border: 1px solid ${d.color}; color: white; font-family: sans-serif; font-size: 11px; white-space: nowrap; box-shadow: 0 4px 10px rgba(0,0,0,0.4);">
                    <b style="font-size: 14px;">${d.name}</b><br/>
                    <div style="margin-top: 5px; color: #cbd5e1;">Халық.: <strong style="color: white;">${d.population.toLocaleString()}</strong></div>
                    <div style="margin-top: 3px; color: #cbd5e1;">Тренд: <strong style="color: ${d.color};">${d.migration_trend}</strong></div>
                    <div style="margin-top: 5px; color: #94a3b8; font-size: 10px;">Аймақты көру үшін басыңыз</div>
                </div>
            `;
        })
        .onCustomLayerClick(d => handleNodeClick(d));

    // 5. Migration Arcs
    let arcs = [];
    if (activeLayers['layer-migration']) {
        const astana = allCities.find(c => c.name === 'Астана');
        const almaty = allCities.find(c => c.name === 'Алматы');
        
        allCities.forEach(city => {
            if (city.name !== 'Астана' && city.name !== 'Алматы') {
                if (city.migration_trend === 'төмендеу') {
                    // Flow to Astana or Almaty
                    const target = city.lat > 48 ? astana : almaty;
                    if (target) {
                        arcs.push({
                            startLat: city.lat,
                            startLng: city.lng,
                            endLat: target.lat,
                            endLng: target.lng,
                            color: ['rgba(239, 68, 68, 0.1)', 'rgba(34, 197, 94, 0.8)']
                        });
                    }
                }
            }
        });
    }

    myGlobe
        .arcsData(arcs)
        .arcColor('color')
        .arcDashLength(0.4)
        .arcDashGap(0.2)
        .arcDashAnimateTime(1500)
        .arcAltitude(0.1)
        .arcStroke(0.5);
}

export function toggleLayer(layer, isVisible) {
    if (!myGlobe) return;
    activeLayers[layer] = isVisible;
    updateMapLayers();
}

export function updateMapData(year, onVillageClick) {
    if (!myGlobe) return;
    updateMapLayers();
}
