
import { format } from "date-fns";

// Analyserer strømpriser for smart lading
export function updateSmartCharging(prices, now) {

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

        resetSmartCharging("Ingen tilgjengelige strømpriser.");
        return;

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

    // Beregner mulig besparelse i prosent
    const saving = current.NOK_per_kWh > 0
        ? (
            (current.NOK_per_kWh - cheapest.NOK_per_kWh)
            / current.NOK_per_kWh
        ) * 100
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
}

// Nullstiller gamle anbefalinger
export function resetSmartCharging(
    message = "Analyserer strømpriser..."
) {

    document.querySelector("#best-time").textContent = "--";
    document.querySelector("#best-price").textContent = "--";
    document.querySelector("#smart-current-price").textContent = "--";
    document.querySelector("#saving-percent").textContent = "--";

    document.querySelector("#charging-tip").textContent = message;
}
