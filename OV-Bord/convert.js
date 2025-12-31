const fs = require("fs");

// 1. CSV inlezen
const csv = fs.readFileSync("./data/stops.csv", "utf8");

// 2. Regels splitsen
const lines = csv.split("\n");

// 3. Header uitlezen
const headers = lines[0].split(",");

// 4. JSON object opbouwen
let output = {};

for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    const cols = line.split(",");

    // Maak een object per halte
    let obj = {};
    headers.forEach((h, idx) => {
        obj[h] = cols[idx];
    });

    // Gebruik StopAreaCode als key
    const key = obj["StopAreaCode"] || obj["Code"] || `row${i}`;

    output[key] = obj;
}

// 5. Minified JSON schrijven
fs.writeFileSync("./data/haltes.json", JSON.stringify(output));

console.log("Klaar! haltes.json is gemaakt.");
