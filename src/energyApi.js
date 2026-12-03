import axios from "axios";
import { format } from "date-fns";

// Midlertidig lagring av strømpriser
const priceCache = new Map();

// Henter strømpriser for valgt strømområde
export async function getEnergyPrices(region = "NO5") {

    const date = format(new Date(), "yyyy/MM-dd");
    const key = `${date}_${region}`;

    // Bruker lagrede data hvis de er nyere enn ett minutt
    const cached = priceCache.get(key);

    if (cached && Date.now() - cached.timestamp < 60000) {
        return cached.promise;
    }

    const url = `https://www.hvakosterstrommen.no/api/v1/prices/${key}.json`;

    // Henter data fra API
    const promise = axios.get(url)
        .then(response => response.data)
        .catch(error => {
            if (priceCache.get(key)?.promise === promise) {
                priceCache.delete(key);
            }
            throw error;
        });

    // Lagrer forespørselen
    priceCache.set(key, {
        timestamp: Date.now(),
        promise
    });

    return promise;
}