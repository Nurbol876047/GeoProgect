import fs from 'fs';
const dataJs = fs.readFileSync('/home/nurbol/GeoProgect/js/data.js', 'utf-8');
const jsonStart = dataJs.indexOf('{');
const jsonEnd = dataJs.lastIndexOf('};', dataJs.indexOf('export function')) + 1;
const jsonStr = dataJs.substring(jsonStart, jsonEnd);
let MOCK_DATA = JSON.parse(jsonStr);
console.log(MOCK_DATA.regions[0].region);
