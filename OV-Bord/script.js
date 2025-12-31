console.log("versie 0.1");

// -----------------------------
// 1. Haltes laden vanaf haltes.json
// -----------------------------
let stopMap = {};        // naam → stopcode
let stopNames = [];      // lijst met alle zoekbare namen

async function loadStops() {
    console.log("loadStops() gestart");

    try {
        const response = await fetch("/data/haltes.json");
        const data = await response.json();

        stopMap = {};
        stopNames = [];

        Object.keys(data).forEach(key => {
            const stop = data[key];
            if (!stop) return;

            const stopCode = stop.id;
            if (!stopCode) return;

            // 1. Echte halte-naam
            if (stop.name) {
                let name = stop.name.replace(/"/g, "").trim().toLowerCase();
                stopMap[name] = stopCode;
                stopNames.push(name);
            }

            // 2. Platformcode doorzoekbaar maken (zoals 12a)
            if (stop.platformcode) {
                let pc = stop.platformcode.replace(/"/g, "").trim().toLowerCase();
                stopMap[pc] = stopCode;
                stopNames.push(pc);
            }

            // 3. Town doorzoekbaar maken (optioneel)
            if (stop.town) {
                let town = stop.town.replace(/"/g, "").trim().toLowerCase();
                if (town.length > 0) {
                    stopMap[town] = stopCode;
                    stopNames.push(town);
                }
            }
        });

        console.log("Haltes geladen:", stopNames.length);

    } catch (err) {
        console.error("Fout in loadStops():", err);
    }
}

// -----------------------------
// 2. Fuzzy matching
// -----------------------------
function findBestMatch(input) {
    input = input.toLowerCase().trim();

    // Exacte match
    if (stopMap[input]) return input;

    let best = null;
    let bestScore = 0;

    stopNames.forEach(name => {
        let score = 0;

        if (name.includes(input)) score += 3;
        if (name.startsWith(input)) score += 2;

        input.split(" ").forEach(word => {
            if (name.includes(word)) score += 1;
        });

        if (score > bestScore) {
            bestScore = score;
            best = name;
        }
    });

    return best;
}

// -----------------------------
// 3. Vertrektijden ophalen
// -----------------------------
async function loadDepartures() {
    const inputEl = document.getElementById("stationInput");
    const output = document.getElementById("departures");

    const input = inputEl.value.trim().toLowerCase();

    if (!input) {
        output.innerHTML = "Voer een halte of station in.";
        return;
    }

    const matchedName = findBestMatch(input);

    if (!matchedName) {
        output.innerHTML = "Geen halte gevonden die lijkt op: " + input;
        return;
    }

    const stopCode = stopMap[matchedName];

    output.innerHTML = `Laden… (gevonden: ${matchedName})`;

    try {
        const url = `https://v0.ovapi.nl/stopareacode/${encodeURIComponent(stopCode)}`;
        const response = await fetch(url);
        const data = await response.json();

        const stopData = data[stopCode];
        const passes = stopData?.Passes;

        if (!passes || Object.keys(passes).length === 0) {
            output.innerHTML = "Geen vertrektijden gevonden.";
            return;
        }

        output.innerHTML = "";

        Object.values(passes).forEach(pass => {
            const div = document.createElement("div");
            div.className = "departure";

            const lijn = pass.LinePublicNumber || "?";
            const richting = pass.DestinationName50 || "?";
            const tijd = pass.ExpectedDepartureTime || pass.TargetDepartureTime || "?";
            const perron = pass.Platform || pass.Quay || "?";

            div.innerHTML = `
                <strong>${lijn}</strong> → ${richting}<br>
                Tijd: ${tijd}<br>
                Perron: ${perron}
            `;

            output.appendChild(div);
        });

    } catch (err) {
        output.innerHTML = "Fout bij laden van data.";
        console.error(err);
    }
}

// -----------------------------
// 4. Haltes laden bij start
// -----------------------------
loadStops();
();
