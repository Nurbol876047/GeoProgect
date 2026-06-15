const fs = require('fs');

const dataFile = '/home/nurbol/GeoProgect/js/data.js';
let content = fs.readFileSync(dataFile, 'utf8');

const newCities = fs.readFileSync('/home/nurbol/GeoProgect/js/new_cities.txt', 'utf8');

// Insert after Almaty
const insertPoint = "migration_balance: '+35000'\n        },";
content = content.replace(insertPoint, insertPoint + '\n' + newCities + ',');

fs.writeFileSync(dataFile, content);
console.log('Done');
