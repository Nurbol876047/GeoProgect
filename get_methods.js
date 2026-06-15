import('globe.gl').then((m) => {
    const Globe = m.default;
    const g = Globe()();
    const keys = Object.keys(g);
    console.log("Hex methods:", keys.filter(k => k.toLowerCase().includes('hex')));
    console.log("Point methods:", keys.filter(k => k.toLowerCase().includes('point')));
}).catch(console.error);
