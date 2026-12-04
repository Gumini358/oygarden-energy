import "./style.css";

// Importerer npm-pakker
import { getEnergyPrices } from "./energyApi.js";
import Chart from "chart.js/auto";
import { format } from "date-fns";
import { nb } from "date-fns/locale";
// Standard strømområde
// Henter lagret strømområde
let selectedRegion =
    localStorage.getItem("oygardenRegion") || "NO5";
// Henter dagens dato
const today = format(new Date(), "EEEE d. MMMM yyyy", {
    locale: nb
});

// Hovedapplikasjon
document.querySelector("#app").innerHTML = `
    <header class="header">
        <div class="logo">
            <h1>⚡ ØYGARDEN ENERGY</h1>
            <p>Smart energiovervåking</p>
        </div>

        <div class="date">${today}</div>
    </header>

    <main class="dashboard">

        <section class="welcome">
            <h2>Velkommen til ditt energisenter</h2>
            <p>Få oversikt over strømforbruk og energikostnader.</p>
            <p class="demo-info">
    Strømforbruk og forbrukskostnader er eksempeldata.
    Spotprisene hentes fra et eksternt API.
</p>
        </section>

<!-- Valg av strømområde -->
<section class="region-card">

    <label for="region-select">
        📍 Velg strømområde
    </label>

    <select id="region-select">

        <option value="NO1">NO1 – Oslo</option>
        <option value="NO2">NO2 – Kristiansand</option>
        <option value="NO3">NO3 – Trondheim</option>
        <option value="NO4">NO4 – Tromsø</option>
        <option value="NO5" selected>NO5 – Bergen</option>

    </select>

    <p>Viser strømpriser for valgt område.</p>

</section>

<section class="energy-grid">
            <article class="energy-card">
                <h3>⚡ Dagens forbruk</h3>
                <h2>24,8 kWh</h2>
            </article>

            <article class="energy-card">
                <h3>💰 Dagens kostnad</h3>
                <h2>32,50 kr</h2>
            </article>

            <article class="energy-card">
                <h3>📊 Månedsforbruk</h3>
                <h2>684 kWh</h2>
            </article>

            <article class="energy-card">
    <h3 id="region-title">🔋 Strømpris – NO5</h3>
    <h2 id="current-price">Laster...</h2>
    <small id="price-status">Henter strømpris</small>
    <small id="last-updated">Sist oppdatert: –</small>
</article>

        </section>
<!-- Ladekalkulator for elbil -->
<section class="calculator-card">

    <h2>🔋 Elbil ladekalkulator</h2>

    <p>Beregn kostnaden for å lade elbilen din.</p>

    <form id="charging-form">

        <label for="battery">
            Batterikapasitet (kWh)
        </label>
        <input type="number" id="battery"
            value="40" min="1" step="0.1" required>

        <label for="start-level">
            Batterinivå nå (%)
        </label>
        <input type="number" id="start-level"
            value="20" min="0" max="100" required>

        <label for="end-level">
            Ønsket batterinivå (%)
        </label>
        <input type="number" id="end-level"
            value="80" min="0" max="100" required>

<!-- Automatisk eller manuell strømpris -->
<div class="price-option">
    <label for="auto-price">
        <input type="checkbox" id="auto-price" checked>
        Bruk automatisk strømpris fra API
    </label>
</div>

        <label for="electricity-price">
            Strømpris (kr/kWh)
        </label>
        <input type="number" id="electricity-price"
    value="1.31" step="0.01" required>

        <button type="submit">
            Beregn ladekostnad
        </button>

    </form>

    <div id="charging-result"></div>

</section>
<!-- Dagens strømpriser -->
<section class="chart-card">

   <h2 id="chart-region-title">⚡ Dagens strømpriser – NO5</h2>

    <p>Strømpris gjennom døgnet (kr/kWh)</p>

    <div class="energy-grid price-grid">

        <article class="energy-card">
            <h3>Laveste pris</h3>
            <h2 id="lowest-price">--</h2>
        </article>

        <article class="energy-card">
            <h3>Gjennomsnitt</h3>
            <h2 id="average-price">--</h2>
        </article>

        <article class="energy-card">
            <h3>Høyeste pris</h3>
            <h2 id="highest-price">--</h2>
        </article>

    </div>

    <div class="chart-container">
        <canvas id="priceChart"></canvas>
    </div>
<!-- Fargeforklaring for strømpriser -->
<div class="price-legend">

    <span>
        <i class="legend-dot cheap"></i>
        Billigst
    </span>

    <span>
        <i class="legend-dot normal"></i>
        Normalpris
    </span>

    <span>
        <i class="legend-dot expensive"></i>
        Dyrest
    </span>

</div>
    <small>
        Kilde: Hvakosterstrommen.no |
        Spotpris uten nettleie og påslag.
    </small>

</section>
<!-- Smart lading -->
<section class="smart-card">

    <h2>🔋 Smart lading</h2>

    <p>Anbefalt tidspunkt for lading i dag</p>

    <div class="smart-grid">

        <article>
            <h3>Beste tidspunkt</h3>
            <h2 id="best-time">--</h2>
        </article>

        <article>
            <h3>Laveste kommende pris</h3>
            <h2 id="best-price">--</h2>
        </article>

        <article>
            <h3>Strømpris nå</h3>
            <h2 id="smart-current-price">--</h2>
        </article>

        <article>
            <h3>Mulig besparelse per kWh</h3>
            <h2 id="saving-percent">--</h2>
        </article>

    </div>

    <div class="smart-tip">
        💡 <span id="charging-tip">Analyserer strømpriser...</span>
    </div>

</section>

    

<!-- Graf for ukentlig strømforbruk -->
<section class="chart-card">

    <h2>Strømforbruk siste 7 dager</h2>

    <p>Oversikt over energiforbruk i kWh</p>

    <div class="chart-container">
        <canvas id="energyChart"></canvas>
    </div>

    

</section>

</main>

    <footer>
        <p>© 2026 ØYGARDEN ENERGY | Utviklet av Rafal</p>
        <p>Vite • JavaScript • Axios • Chart.js • date-fns</p>
    </footer>
`;

// Data for ukentlig strømforbruk
const energyData = [22.4, 28.6, 25.2, 24.8, 32.1, 35.4, 29.7];

// Oppretter energigraf
const energyChart = new Chart(
    document.querySelector("#energyChart"),
    {
        type: "line",

        data: {
            labels: ["Man", "Tir", "Ons", "Tor", "Fre", "Lør", "Søn"],

            datasets: [{
                label: "Strømforbruk (kWh)",
                data: energyData,
                borderColor: "#34d399",
                backgroundColor: "rgba(52, 211, 153, 0.15)",
                borderWidth: 3,
                tension: 0.4,
                fill: true,
                pointRadius: 5,
                pointHoverRadius: 8
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    labels: {
                        color: "#f1f5f9"
                    }
                }
            },

            scales: {
                x: {
                    ticks: {
                        color: "#f1f5f9"
                    }
                },

                y: {
                    beginAtZero: true,
                    ticks: {
                        color: "#f1f5f9"
                    }
                }
            }
        }
    }
);

// Ladekalkulator for elbil
const chargingForm = document.querySelector("#charging-form");
const chargingResult = document.querySelector("#charging-result");


chargingForm.addEventListener("submit", (event) => {

    event.preventDefault();

    const battery = Number(document.querySelector("#battery").value);
    const startLevel = Number(document.querySelector("#start-level").value);
    const endLevel = Number(document.querySelector("#end-level").value);
    // Kontrollerer om strømprisen er tilgjengelig
if (document.querySelector("#electricity-price").value.trim() === "") {
    chargingResult.textContent =
        "Strømprisen er ikke tilgjengelig. Prøv igjen eller angi prisen manuelt.";
    return;
}
    const price = Number(document.querySelector("#electricity-price").value);

    // Kontrollerer batterinivå
    if (endLevel <= startLevel) {
        chargingResult.textContent =
            "Ønsket batterinivå må være høyere enn nåværende nivå.";
        return;
    }

    // Beregner energibehov og kostnad
    const energy = battery * (endLevel - startLevel) / 100;
    const cost = energy * price;

    // Viser resultatet
    chargingResult.innerHTML = `
        <h3>Laderesultat</h3>
        <p>Energibehov: <strong>${energy.toFixed(2)} kWh</strong></p>
        <p>Ladekostnad: <strong>${cost.toFixed(2)} kr</strong></p>
        <small>Uten hensyn til ladetap.</small>
    `;
});

// Oppdaterer dagens strømpris
async function updateEnergyPrice() {

    const priceElement = document.querySelector("#current-price");
    const statusElement = document.querySelector("#price-status");
    const requestedRegion = selectedRegion;

    try {
        const prices = await getEnergyPrices(requestedRegion);

        // Ignorerer svar fra tidligere valgt strømområde
        if (requestedRegion !== selectedRegion) {
            return;
        }

        const now = new Date();

        // Finner strømprisen for gjeldende tidspunkt
        const currentPrice = prices.find(price =>
            now >= new Date(price.time_start) &&
            now < new Date(price.time_end)
        );

        if (!currentPrice) {
            throw new Error("Fant ingen strømpris");
        }

        // Viser gjeldende strømpris
        const price = currentPrice.NOK_per_kWh;

        // Oppdaterer strømprisen i ladekalkulatoren
        const autoPrice = document.querySelector("#auto-price");

if (autoPrice.checked) {
    const priceInput = document.querySelector("#electricity-price");
    const newPrice = price.toFixed(2);

    if (priceInput.value !== newPrice) {
        priceInput.value = newPrice;
        chargingResult.innerHTML = "";
    }
}
        priceElement.textContent =
            `${price.toFixed(2).replace(".", ",")} kr/kWh`;

        statusElement.textContent = "✓ Oppdatert fra strømpris-API";
// Viser tidspunkt for siste oppdatering
document.querySelector("#last-updated").textContent =
    `Sist oppdatert: ${format(new Date(), "HH:mm:ss")}`;

    } catch (error) {
        if (requestedRegion !== selectedRegion) {
            return;
        }

        priceElement.textContent = "Ikke tilgjengelig";
        statusElement.textContent = "Kunne ikke hente strømpris";

        // Nullstiller tidspunkt ved API-feil
        document.querySelector("#last-updated").textContent =
        "Sist oppdatert: –";

// Fjerner utilgjengelig automatisk strømpris
if (document.querySelector("#auto-price").checked) {
    document.querySelector("#electricity-price").value = "";
    chargingResult.innerHTML = "";
}
        console.error(error);
    }
}

// Henter strømpris når nettsiden åpnes
updateEnergyPrice();

// Oppdaterer strømprisen hvert minutt
setInterval(updateEnergyPrice, 60000);

// Graf for dagens strømpriser
const priceChart = new Chart(
    document.querySelector("#priceChart"),
    {
        type: "bar",

        data: {
            labels: [],
            datasets: [{
                label: "Strømpris (kr/kWh)",
                data: [],
                backgroundColor: [],
                borderRadius: 5
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    labels: {
                        color: "#f1f5f9"
                    }
                }
            },

            scales: {
                x: {
                    ticks: {
                        color: "#f1f5f9"
                    }
                },
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: "#f1f5f9"
                    }
                }
            }
        }
    }
);

// Henter og viser dagens strømpriser
async function updatePriceChart() {
    const requestedRegion = selectedRegion;

    try {
        const prices = await getEnergyPrices(requestedRegion);

        // Ignorerer svar fra tidligere valgt strømområde
        if (requestedRegion !== selectedRegion) {
            return;
        }

        if (prices.length === 0) {
            throw new Error("Fant ingen strømpriser");
        }

        // Henter tidspunkt og priser
        const labels = prices.map(price =>
            format(new Date(price.time_start), "HH:mm")
        );

        const values = prices.map(price =>
            price.NOK_per_kWh
        );

        // Beregner laveste, høyeste og gjennomsnittlig pris
        const lowest = Math.min(...values);
        const highest = Math.max(...values);

        const average = values.reduce(
            (sum, price) => sum + price, 0
        ) / values.length;

        // Viser prisstatistikk
        document.querySelector("#lowest-price").textContent =
            `${lowest.toFixed(2)} kr`;

        document.querySelector("#highest-price").textContent =
            `${highest.toFixed(2)} kr`;

        document.querySelector("#average-price").textContent =
            `${average.toFixed(2)} kr`;

        // Setter farger basert på strømpris
        const colors = values.map(price => {

            if (price === lowest) {
                return "#34d399";
            }

            if (price === highest) {
                return "#fb923c";
            }

            return "#38bdf8";
        });

        // Oppdaterer grafen
        priceChart.data.labels = labels;
        priceChart.data.datasets[0].data = values;
        priceChart.data.datasets[0].backgroundColor = colors;

        priceChart.update();

    } catch (error) {
        if (requestedRegion !== selectedRegion) {
            return;
        }

// Nullstiller prisstatistikk ved API-feil
document.querySelector("#lowest-price").textContent = "--";
document.querySelector("#average-price").textContent = "--";
document.querySelector("#highest-price").textContent = "--";

// Tømmer grafen
priceChart.data.labels = [];
priceChart.data.datasets[0].data = [];
priceChart.data.datasets[0].backgroundColor = [];
priceChart.update();

        console.error("Kunne ikke hente strømpriser:", error);
    }
}

// Viser dagens strømpriser
updatePriceChart();

// Oppdaterer prisgrafen hvert femte minutt
setInterval(updatePriceChart, 300000);

// Analyserer strømpriser for smart lading
async function updateSmartCharging() {
    const requestedRegion = selectedRegion;

    try {
        const prices = await getEnergyPrices(requestedRegion);

        if (requestedRegion !== selectedRegion) {
            return;
        }

        const now = new Date();

        // Finner gjeldende strømpris
        const current = prices.find(price =>
            now >= new Date(price.time_start) &&
            now < new Date(price.time_end)
        );

        // Filtrerer bort tidligere tidsperioder
        const upcoming = prices.filter(price =>
            new Date(price.time_end) > now
        );

        if (!current || upcoming.length === 0) {
            throw new Error("Ingen tilgjengelige strømpriser");
        }

        // Finner den billigste perioden
        const cheapest = upcoming.reduce((best, price) =>
            price.NOK_per_kWh < best.NOK_per_kWh
                ? price
                : best
        );

        // Formaterer tidspunkt
        const startTime = format(
            new Date(cheapest.time_start), "HH:mm"
        );

        const endTime = format(
            new Date(cheapest.time_end), "HH:mm"
        );

        // Beregner mulig besparelse
        const saving = current.NOK_per_kWh > 0
            ? ((current.NOK_per_kWh - cheapest.NOK_per_kWh)
                / current.NOK_per_kWh) * 100
            : null;

        // Oppdaterer smart lading
        document.querySelector("#best-time").textContent =
            `${startTime}–${endTime}`;

        document.querySelector("#best-price").textContent =
            `${cheapest.NOK_per_kWh.toFixed(2)} kr/kWh`;

        document.querySelector("#smart-current-price").textContent =
            `${current.NOK_per_kWh.toFixed(2)} kr/kWh`;

        document.querySelector("#saving-percent").textContent =
            saving === null ? "—" : `${saving.toFixed(1)} %`;

        // Viser anbefaling
        const tip = document.querySelector("#charging-tip");

        if (cheapest.NOK_per_kWh < current.NOK_per_kWh) {
            tip.textContent =
                `Vent med lading til kl. ${startTime} for å spare penger.`;
        } else {
            tip.textContent =
                "Nå er et godt tidspunkt for lading!";
        }

    } catch (error) {
        if (requestedRegion !== selectedRegion) {
            return;
        }

        document.querySelector("#charging-tip").textContent =
            "Kunne ikke analysere strømprisene.";
// Fjerner gamle anbefalinger ved API-feil
document.querySelector("#best-time").textContent = "--";
document.querySelector("#best-price").textContent = "--";
document.querySelector("#smart-current-price").textContent = "--";
document.querySelector("#saving-percent").textContent = "--";
        console.error(error);
    }
}

// Starter analyse
updateSmartCharging();

// Oppdaterer anbefalingen hvert minutt
setInterval(updateSmartCharging, 60000);

// Bytter strømområde
const regionSelect = document.querySelector("#region-select");
// Gjenoppretter lagret strømområde
regionSelect.value = selectedRegion;
// Oppdaterer overskrifter ved oppstart
document.querySelector("#region-title").textContent =
    `🔋 Strømpris – ${selectedRegion}`;

document.querySelector("#chart-region-title").textContent =
    `⚡ Dagens strømpriser – ${selectedRegion}`;
regionSelect.addEventListener("change", () => {

    selectedRegion = regionSelect.value;
    localStorage.setItem("oygardenRegion", selectedRegion);

resetEnergyData();
    // Oppdaterer energidata for valgt strømområde
    resetEnergyData();
    // Oppdaterer overskrifter for valgt strømområde
    document.querySelector("#region-title").textContent =
        `🔋 Strømpris – ${selectedRegion}`;

    document.querySelector("#chart-region-title").textContent =
        `⚡ Dagens strømpriser – ${selectedRegion}`;

    // Oppdaterer energidata
    updateEnergyPrice();
    updatePriceChart();
    updateSmartCharging();

});

// Oppdaterer datoen automatisk
function updateDate() {
    document.querySelector(".date").textContent =
        format(new Date(), "EEEE d. MMMM yyyy", {
            locale: nb
        });
}

// Oppdaterer datoen hvert minutt
setInterval(updateDate, 60000);

// Velger automatisk eller manuell strømpris
const autoPriceCheckbox = document.querySelector("#auto-price");
const electricityPriceInput = document.querySelector("#electricity-price");

// Standardinnstilling
electricityPriceInput.readOnly = autoPriceCheckbox.checked;

// Endrer prismodus
autoPriceCheckbox.addEventListener("change", () => {

    electricityPriceInput.readOnly = autoPriceCheckbox.checked;

    if (autoPriceCheckbox.checked) {
        updateEnergyPrice();
    }

});

// Fjerner gammelt resultat når inndata endres
chargingForm.addEventListener("input", () => {
    chargingResult.innerHTML = "";
});

// Nullstiller gamle strømprisdata
function resetEnergyData() {

    document.querySelector("#current-price").textContent = "Laster...";
    document.querySelector("#price-status").textContent = "Henter strømpris...";
    // Nullstiller tidspunkt for siste oppdatering
    document.querySelector("#last-updated").textContent = "Sist oppdatert: –";
    document.querySelector("#lowest-price").textContent = "--";
    document.querySelector("#average-price").textContent = "--";
    document.querySelector("#highest-price").textContent = "--";

    document.querySelector("#best-time").textContent = "--";
    document.querySelector("#best-price").textContent = "--";
    document.querySelector("#smart-current-price").textContent = "--";
    document.querySelector("#saving-percent").textContent = "--";

    document.querySelector("#charging-tip").textContent =
        "Analyserer strømpriser...";

    // Tømmer prisgrafen
    priceChart.data.labels = [];
    priceChart.data.datasets[0].data = [];
    priceChart.data.datasets[0].backgroundColor = [];
    priceChart.update();

    // Nullstiller automatisk strømpris
    if (autoPriceCheckbox.checked) {
        electricityPriceInput.value = "";
        chargingResult.innerHTML = "";
    }
}