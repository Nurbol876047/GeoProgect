const fs = require('fs');

const cities = [
    {
      id: 'almaty', name: "Алматы", region: "Алматинская область", lat: 43.2389, lng: 76.8897, radius_km: 40, population: 2000000,
      villages: [
        { name: "Талгар", lat: 43.3045, lng: 77.2378, population: 50000, migration_trend: "рост" },
        { name: "Каскелен", lat: 43.2056, lng: 76.6233, population: 45000, migration_trend: "рост" },
        { name: "Чемолган", lat: 43.1500, lng: 76.5333, population: 12000, migration_trend: "снижение" },
        { name: "Байсерке", lat: 43.2667, lng: 77.0500, population: 15000, migration_trend: "рост" }
      ]
    },
    {
      id: 'astana', name: "Астана", region: "Акмолинская область", lat: 51.1694, lng: 71.4491, radius_km: 35, population: 1400000,
      villages: [
        { name: "Косшы", lat: 51.1167, lng: 71.3333, population: 60000, migration_trend: "рост" },
        { name: "Акколь", lat: 51.9167, lng: 70.9333, population: 14000, migration_trend: "снижение" },
        { name: "Шортанды", lat: 51.7000, lng: 71.0000, population: 6000, migration_trend: "стабильность" },
        { name: "Жибек Жолы", lat: 51.0500, lng: 71.6000, population: 8000, migration_trend: "рост" }
      ]
    },
    {
      id: 'shymkent', name: "Шымкент", region: "Туркестанская область", lat: 42.3155, lng: 69.5869, radius_km: 30, population: 1200000,
      villages: [
        { name: "Сайрам", lat: 42.3167, lng: 69.7500, population: 30000, migration_trend: "рост" },
        { name: "Ленгер", lat: 42.1833, lng: 69.8833, population: 25000, migration_trend: "стабильность" },
        { name: "Бадам", lat: 42.2500, lng: 69.3000, population: 10000, migration_trend: "рост" },
        { name: "Шаян", lat: 43.0167, lng: 69.3833, population: 8000, migration_trend: "снижение" }
      ]
    },
    {
      id: 'karaganda', name: "Караганда", region: "Карагандинская область", lat: 49.8019, lng: 73.1021, radius_km: 30, population: 500000,
      villages: [
        { name: "Абай", lat: 49.6333, lng: 72.8667, population: 28000, migration_trend: "снижение" },
        { name: "Шахтинск", lat: 49.7167, lng: 72.5833, population: 37000, migration_trend: "снижение" },
        { name: "Сарань", lat: 49.7833, lng: 72.8667, population: 43000, migration_trend: "стабильность" },
        { name: "Актас", lat: 49.7833, lng: 72.9667, population: 8000, migration_trend: "снижение" }
      ]
    },
    {
      id: 'aktobe', name: "Актобе", region: "Актюбинская область", lat: 50.2839, lng: 57.1670, radius_km: 25, population: 530000,
      villages: [
        { name: "Хромтау", lat: 50.2500, lng: 58.4333, population: 25000, migration_trend: "стабильность" },
        { name: "Алга", lat: 49.9000, lng: 57.3333, population: 20000, migration_trend: "снижение" },
        { name: "Мартук", lat: 50.7500, lng: 56.5000, population: 10000, migration_trend: "стабильность" },
        { name: "Кобда", lat: 50.1167, lng: 55.6333, population: 5000, migration_trend: "снижение" }
      ]
    },
    {
      id: 'taraz', name: "Тараз", region: "Жамбылская область", lat: 42.9000, lng: 71.3667, radius_km: 25, population: 360000,
      villages: [
        { name: "Аса", lat: 42.8667, lng: 71.1167, population: 8000, migration_trend: "рост" },
        { name: "Сарыкемер", lat: 42.9500, lng: 71.5000, population: 24000, migration_trend: "рост" },
        { name: "Жасоркен", lat: 42.7500, lng: 71.4000, population: 5000, migration_trend: "стабильность" },
        { name: "Кулан", lat: 42.9333, lng: 72.7167, population: 15000, migration_trend: "снижение" }
      ]
    },
    {
      id: 'pavlodar', name: "Павлодар", region: "Павлодарская область", lat: 52.3000, lng: 76.9667, radius_km: 20, population: 330000,
      villages: [
        { name: "Аксу", lat: 52.0333, lng: 76.9167, population: 41000, migration_trend: "стабильность" },
        { name: "Ленинский", lat: 52.2500, lng: 76.7667, population: 9000, migration_trend: "рост" },
        { name: "Черноярка", lat: 52.4167, lng: 76.8833, population: 2000, migration_trend: "стабильность" },
        { name: "Кенжеколь", lat: 52.2000, lng: 77.0167, population: 4000, migration_trend: "рост" }
      ]
    },
    {
      id: 'oskemen', name: "Усть-Каменогорск", region: "Восточно-Казахстанская область", lat: 49.9500, lng: 82.6167, radius_km: 25, population: 340000,
      villages: [
        { name: "Глубокое", lat: 50.1333, lng: 82.3167, population: 9000, migration_trend: "снижение" },
        { name: "Белоусовка", lat: 50.1333, lng: 82.5333, population: 8000, migration_trend: "снижение" },
        { name: "Ахмирово", lat: 49.8833, lng: 82.5167, population: 5000, migration_trend: "рост" },
        { name: "Касыма Кайсенова", lat: 49.8167, lng: 82.5167, population: 4500, migration_trend: "стабильность" }
      ]
    },
    {
      id: 'semey', name: "Семей", region: "Область Абай", lat: 50.4111, lng: 80.2275, radius_km: 25, population: 350000,
      villages: [
        { name: "Шульбинск", lat: 50.4000, lng: 81.0333, population: 3000, migration_trend: "снижение" },
        { name: "Приречное", lat: 50.3667, lng: 80.3667, population: 1500, migration_trend: "стабильность" },
        { name: "Озерки", lat: 50.4833, lng: 80.4000, population: 2000, migration_trend: "стабильность" },
        { name: "Мукур", lat: 50.6000, lng: 80.0500, population: 1200, migration_trend: "снижение" }
      ]
    },
    {
      id: 'atyrau', name: "Атырау", region: "Атырауская область", lat: 47.1167, lng: 51.8833, radius_km: 20, population: 310000,
      villages: [
        { name: "Балыкши", lat: 47.0667, lng: 51.8667, population: 17000, migration_trend: "рост" },
        { name: "Аксай", lat: 47.1333, lng: 51.8333, population: 5000, migration_trend: "рост" },
        { name: "Еркинкала", lat: 47.0167, lng: 51.7833, population: 3000, migration_trend: "стабильность" },
        { name: "Махамбет", lat: 47.6667, lng: 51.5833, population: 9000, migration_trend: "стабильность" }
      ]
    },
    {
      id: 'kostanay', name: "Костанай", region: "Костанайская область", lat: 53.2167, lng: 63.6167, radius_km: 20, population: 250000,
      villages: [
        { name: "Тобыл", lat: 53.2000, lng: 63.6667, population: 24000, migration_trend: "рост" },
        { name: "Рудный", lat: 52.9667, lng: 63.1333, population: 115000, migration_trend: "стабильность" },
        { name: "Амангельды", lat: 53.1333, lng: 63.6000, population: 3000, migration_trend: "снижение" },
        { name: "Мичуринское", lat: 53.2333, lng: 63.5833, population: 2000, migration_trend: "стабильность" }
      ]
    },
    {
      id: 'kyzylorda', name: "Кызылорда", region: "Кызылординская область", lat: 44.8333, lng: 65.5000, radius_km: 20, population: 240000,
      villages: [
        { name: "Тасбугет", lat: 44.8000, lng: 65.5500, population: 27000, migration_trend: "рост" },
        { name: "Белколь", lat: 44.8167, lng: 65.6167, population: 3000, migration_trend: "стабильность" },
        { name: "Махамбетов", lat: 44.7500, lng: 65.4333, population: 1500, migration_trend: "снижение" },
        { name: "Теренозек", lat: 45.0500, lng: 65.0500, population: 9000, migration_trend: "снижение" }
      ]
    },
    {
      id: 'uralsk', name: "Уральск", region: "Западно-Казахстанская область", lat: 51.2333, lng: 51.3667, radius_km: 20, population: 230000,
      villages: [
        { name: "Зачаганск", lat: 51.1833, lng: 51.3167, population: 50000, migration_trend: "рост" },
        { name: "Подстепное", lat: 51.1500, lng: 51.4500, population: 8000, migration_trend: "рост" },
        { name: "Мичурино", lat: 51.2833, lng: 51.4167, population: 5000, migration_trend: "стабильность" },
        { name: "Асан", lat: 51.2667, lng: 51.3333, population: 1500, migration_trend: "стабильность" }
      ]
    },
    {
      id: 'petropavlovsk', name: "Петропавловск", region: "Северо-Казахстанская область", lat: 54.8833, lng: 69.1167, radius_km: 20, population: 220000,
      villages: [
        { name: "Бесколь", lat: 54.7667, lng: 69.1500, population: 11000, migration_trend: "стабильность" },
        { name: "Петерфельд", lat: 54.9167, lng: 68.8833, population: 1500, migration_trend: "снижение" },
        { name: "Новоникольское", lat: 54.7667, lng: 68.8833, population: 1200, migration_trend: "снижение" },
        { name: "Якорь", lat: 55.0000, lng: 69.0500, population: 2000, migration_trend: "стабильность" }
      ]
    },
    {
      id: 'aktau', name: "Актау", region: "Мангистауская область", lat: 43.6500, lng: 51.1500, radius_km: 30, population: 200000,
      villages: [
        { name: "Мунайшы", lat: 43.5167, lng: 51.8167, population: 5000, migration_trend: "снижение" },
        { name: "Батыр", lat: 43.7667, lng: 51.2500, population: 15000, migration_trend: "рост" },
        { name: "Баянды", lat: 43.7833, lng: 51.3500, population: 3000, migration_trend: "рост" },
        { name: "Умирзак", lat: 43.5833, lng: 51.2333, population: 4000, migration_trend: "стабильность" }
      ]
    },
    {
      id: 'taldykorgan', name: "Талдыкорган", region: "Область Жетысу", lat: 45.0167, lng: 78.3667, radius_km: 20, population: 145000,
      villages: [
        { name: "Карабулак", lat: 44.9000, lng: 78.4833, population: 16000, migration_trend: "стабильность" },
        { name: "Отенай", lat: 44.9667, lng: 78.3333, population: 7000, migration_trend: "рост" },
        { name: "Еркин", lat: 45.0500, lng: 78.4000, population: 12000, migration_trend: "рост" },
        { name: "Бактыбай", lat: 44.9500, lng: 78.2667, population: 6000, migration_trend: "снижение" }
      ]
    },
    {
      id: 'turkestan', name: "Туркестан", region: "Туркестанская область", lat: 43.3000, lng: 68.2500, radius_km: 25, population: 180000,
      villages: [
        { name: "Кентау", lat: 43.5167, lng: 68.5667, population: 68000, migration_trend: "снижение" },
        { name: "Старый Икан", lat: 43.1667, lng: 68.4667, population: 14000, migration_trend: "рост" },
        { name: "Шорнак", lat: 43.4333, lng: 68.0833, population: 3000, migration_trend: "стабильность" },
        { name: "Карнак", lat: 43.5000, lng: 68.3333, population: 11000, migration_trend: "снижение" }
      ]
    },
    {
      id: 'zhezkazgan', name: "Жезказган", region: "Область Улытау", lat: 47.7833, lng: 67.7000, radius_km: 20, population: 90000,
      villages: [
        { name: "Сатпаев", lat: 47.9000, lng: 67.5333, population: 69000, migration_trend: "стабильность" },
        { name: "Кенгир", lat: 47.8833, lng: 67.7000, population: 2000, migration_trend: "снижение" },
        { name: "Жезды", lat: 48.0167, lng: 67.3167, population: 2500, migration_trend: "снижение" },
        { name: "Малшыбай", lat: 47.6667, lng: 67.6500, population: 500, migration_trend: "снижение" }
      ]
    }
];

const fileContent = `export const MOCK_DATA = {
    cities: ${JSON.stringify(cities, null, 4)}
};
`;

fs.writeFileSync('/home/nurbol/GeoProgect/js/data.js', fileContent);
