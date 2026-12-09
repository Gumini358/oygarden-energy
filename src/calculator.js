
// Oppdaterer automatisk strømpris
export function updateAutomaticPrice(price) {

    const autoPrice = document.querySelector("#auto-price");
    const priceInput = document.querySelector("#electricity-price");
    const result = document.querySelector("#charging-result");

    if (!autoPrice.checked) {
        return;
    }

    const newPrice = Number.isFinite(price)
        ? price.toFixed(2)
        : "";

    if (priceInput.value !== newPrice) {

        priceInput.value = newPrice;
        result.innerHTML = "";

    }
}

// Starter ladekalkulatoren
export function initCalculator(refreshDashboard) {

    const chargingForm = document.querySelector("#charging-form");
    const chargingResult = document.querySelector("#charging-result");
    const autoPriceCheckbox = document.querySelector("#auto-price");
    const electricityPriceInput = document.querySelector("#electricity-price");

    // Standardinnstilling for automatisk strømpris
    electricityPriceInput.readOnly = autoPriceCheckbox.checked;

    // Beregner ladekostnad
    chargingForm.addEventListener("submit", (event) => {

        event.preventDefault();

        const battery = Number(
            document.querySelector("#battery").value
        );

        const startLevel = Number(
            document.querySelector("#start-level").value
        );

        const endLevel = Number(
            document.querySelector("#end-level").value
        );

        // Kontrollerer om strømprisen er tilgjengelig
        if (electricityPriceInput.value.trim() === "") {

            chargingResult.textContent =
                "Strømprisen er ikke tilgjengelig. Prøv igjen eller angi prisen manuelt.";

            return;
        }

        const price = Number(electricityPriceInput.value);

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

    // Velger automatisk eller manuell strømpris
    autoPriceCheckbox.addEventListener("change", () => {

        electricityPriceInput.readOnly =
            autoPriceCheckbox.checked;

        chargingResult.innerHTML = "";

        if (autoPriceCheckbox.checked) {

            updateAutomaticPrice(null);
            refreshDashboard();

        }
    });

    // Fjerner gammelt resultat når inndata endres
    chargingForm.addEventListener("input", () => {

        chargingResult.innerHTML = "";

    });
}
