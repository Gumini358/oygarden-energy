
import Chart from "chart.js/auto";
import { format } from "date-fns";

let priceChart;

// Felles innstillinger for grafene
function chartOptions() {
    return {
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
    };
}

// Oppretter begge grafene
export function initCharts() {

    const energyData = [
        22.4, 28.6, 25.2, 24.8, 32.1, 35.4, 29.7
    ];

    // Graf for ukentlig strømforbruk
    new Chart(document.querySelector("#energyChart"), {
        type: "line",

        data: {
            labels: [
                "Man", "Tir", "Ons", "Tor",
                "Fre", "Lør", "Søn"
            ],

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

        options: chartOptions()
    });

    // Graf for dagens strømpriser
    priceChart = new Chart(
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

            options: chartOptions()
        }
    );
}

// Oppdaterer dagens strømpriser
export function updatePriceChart(prices) {

    const labels = prices.map(price =>
        format(new Date(price.time_start), "HH:mm")
    );

    const values = prices.map(price =>
        price.NOK_per_kWh
    );

    // Beregner prisstatistikk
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
}

// Nullstiller graf og prisstatistikk
export function resetPriceChart() {

    document.querySelector("#lowest-price").textContent = "--";
    document.querySelector("#average-price").textContent = "--";
    document.querySelector("#highest-price").textContent = "--";

    priceChart.data.labels = [];
    priceChart.data.datasets[0].data = [];
    priceChart.data.datasets[0].backgroundColor = [];

    priceChart.update();
}
