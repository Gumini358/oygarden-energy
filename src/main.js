
import "./style.css";

// Importerer npm-pakker
import { format } from "date-fns";
import { nb } from "date-fns/locale";

// Importerer egne moduler
import { getEnergyPrices } from "./energyApi.js";

import {
    initCharts,
    updatePriceChart,
    resetPriceChart
} from "./charts.js";

import {
    initCalculator,
    updateAutomaticPrice
} from "./calculator.js";

import {
    updateSmartCharging,
    resetSmartCharging
} from "./smartCharging.js";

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

        <!-- Oversikt over energiforbruk -->
        <section class="energy-grid">

            <article class="energy-card">

                <h3>⚡ Dagens forbruk</h3>
                <p class="energy-value">24,8 kWh</p>

            </article>

            <article class="energy-card">

                <h3>💰 Dagens kostnad</h3>
                <p class="energy-value">32,50 kr</p>

            </article>

            <article class="energy-card">

                <h3>📊 Månedsforbruk</h3>
                <p class="energy-value">684 kWh</p>

            </article>

            <article class="energy-card">

                <h3 id="region-title">🔋 Strømpris – NO5</h3>

                <p class="energy-value" id="current-price">
                    Laster...
                </p>

                <small id="price-status">Henter strømpris</small>

                <small id="last-updated">
                    Sist oppdatert: –
                </small>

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
                    step="0.01" required>

                <button type="submit">
                    Beregn ladekostnad
                </button>

            </form>

            <div id="charging-result"></div>

        </section>

        <!-- Dagens strømpriser -->
        <section class="chart-card">

            <h2 id="chart-region-title">
                ⚡ Dagens strømpriser – NO5
            </h2>

            <p>Strømpris gjennom døgnet (kr/kWh)</p>

            <div class="energy-grid price-grid">

                <article class="energy-card">

                    <h3>Laveste pris</h3>

                    <p class="energy-value" id="lowest-price">--</p>

                </article>

                <article class="energy-card">

                    <h3>Gjennomsnitt</h3>

                    <p class="energy-value" id="average-price">--</p>

                </article>

                <article class="energy-card">

                    <h3>Høyeste pris</h3>

                    <p class="energy-value" id="highest-price">--</p>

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

                    <p class="energy-value" id="best-time">--</p>

                </article>

                <article>

                    <h3>Laveste kommende pris</h3>

                    <p class="energy-value" id="best-price">--</p>

                </article>

                <article>

                    <h3>Strømpris nå</h3>

                    <p class="energy-value" id="smart-current-price">--</p>

                </article>

                <article>

                    <h3>Mulig besparelse i prosent</h3>

                    <p class="energy-value" id="saving-percent">--</p>

                </article>

            </div>

            <div class="smart-tip">

                💡 <span id="charging-tip">
                    Analyserer strømpriser...
                </span>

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

// Henter HTML-elementer
const regionSelect = document.querySelector("#region-select");
const priceElement = document.querySelector("#current-price");
const statusElement = document.querySelector("#price-status");
const lastUpdated = document.querySelector("#last-updated");

// Gjenoppretter lagret strømområde
regionSelect.value = selectedRegion;

// Kontrollerer samtidige API-forespørsler
let requestId = 0;
let pendingRegion = null;

// Oppdaterer datoen automatisk
function updateDate() {

    document.querySelector(".date").textContent =
        format(new Date(), "EEEE d. MMMM yyyy", {
            locale: nb
        });
}

// Oppdaterer overskrifter for valgt strømområde
function updateRegionTitles() {

    document.querySelector("#region-title").textContent =
        `🔋 Strømpris – ${selectedRegion}`;

    document.querySelector("#chart-region-title").textContent =
        `⚡ Dagens strømpriser – ${selectedRegion}`;
}

// Oppdaterer dagens strømpris
function updateEnergyPrice(prices, now) {

    const currentPrice = prices.find(price =>
        now >= new Date(price.time_start) &&
        now < new Date(price.time_end)
    );

    if (!currentPrice) {

        priceElement.textContent = "Ikke tilgjengelig";

        statusElement.textContent =
            "Fant ingen gjeldende strømpris";

        lastUpdated.textContent = "Sist oppdatert: –";

        updateAutomaticPrice(null);

        return;
    }

    const price = currentPrice.NOK_per_kWh;

    // Oppdaterer ladekalkulatoren
    updateAutomaticPrice(price);

    // Viser gjeldende strømpris
    priceElement.textContent =
        `${price.toFixed(2).replace(".", ",")} kr/kWh`;

    statusElement.textContent =
        "✓ Oppdatert fra strømpris-API";

    lastUpdated.textContent =
        `Sist oppdatert: ${format(now, "HH:mm:ss")}`;
}

// Nullstiller gamle strømprisdata
function resetEnergyData(hasError = false) {

    priceElement.textContent =
        hasError ? "Ikke tilgjengelig" : "Laster...";

    statusElement.textContent =
        hasError
            ? "Kunne ikke hente strømpris"
            : "Henter strømpris...";

    lastUpdated.textContent = "Sist oppdatert: –";

    // Nullstiller graf og prisstatistikk
    resetPriceChart();

    // Nullstiller anbefalinger for smart lading
    resetSmartCharging(
        hasError
            ? "Kunne ikke analysere strømprisene."
            : "Analyserer strømpriser..."
    );

    // Nullstiller automatisk strømpris
    updateAutomaticPrice(null);
}

// Felles funksjon for oppdatering av energisenteret
async function refreshDashboard() {

    updateDate();

    const requestedRegion = selectedRegion;

    // Unngår parallelle forespørsler for samme strømområde
    if (pendingRegion === requestedRegion) {
        return;
    }

    const currentRequest = ++requestId;
    pendingRegion = requestedRegion;

    try {

        // Henter strømprisene én gang
        const prices = await getEnergyPrices(requestedRegion);

        // Ignorerer svar fra tidligere forespørsler
        if (currentRequest !== requestId ||
            requestedRegion !== selectedRegion) {

            return;
        }

        // Kontrollerer mottatte data
        if (!Array.isArray(prices) ||
            prices.length === 0 ||
            !prices.every(price =>
                Number.isFinite(price.NOK_per_kWh) &&
                Number.isFinite(Date.parse(price.time_start)) &&
                Number.isFinite(Date.parse(price.time_end))
            )) {

            throw new Error("Fant ingen gyldige strømpriser");
        }

        const now = new Date();

        // Sender de samme dataene til alle modulene
        updateEnergyPrice(prices, now);
        updatePriceChart(prices);
        updateSmartCharging(prices, now);

    } catch (error) {

        if (currentRequest !== requestId ||
            requestedRegion !== selectedRegion) {

            return;
        }

        resetEnergyData(true);

        console.error(
            "Kunne ikke oppdatere energidata:", error
        );

    } finally {

        if (currentRequest === requestId) {
            pendingRegion = null;
        }
    }
}

// Bytter strømområde
regionSelect.addEventListener("change", () => {

    selectedRegion = regionSelect.value;

    localStorage.setItem(
        "oygardenRegion",
        selectedRegion
    );

    // Nullstiller gamle strømprisdata én gang
    resetEnergyData();

    // Oppdaterer overskrifter og energidata
    updateRegionTitles();
    refreshDashboard();
});

// Starter grafene
initCharts();

// Starter ladekalkulatoren
initCalculator(refreshDashboard);

// Starter energisenteret
updateRegionTitles();
refreshDashboard();

// Én felles automatisk oppdatering hvert minutt
setInterval(refreshDashboard, 60000);
