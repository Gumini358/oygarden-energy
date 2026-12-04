
# ⚡ ØYGARDEN ENERGY

## Live demo

[Åpne ØYGARDEN ENERGY](https://gumini358.github.io/oygarden-energy/)

Applikasjonen er publisert med GitHub Pages.

## Om prosjektet

ØYGARDEN ENERGY er en responsiv webapplikasjon
for strømpriser, energiforbruk og smart elbillading.

Prosjektet er utviklet som en del av
Javascript Advanced Oppgave 4 – Vite Webpage
hos Kodehode / Jobloop.

## Funksjoner

- Aktuelle strømpriser fra et eksternt API
- Valg mellom strømområdene NO1–NO5
- Interaktive grafer med Chart.js
- Ladekalkulator for elbil
- Automatisk og manuell strømpris
- Anbefalt tidspunkt for elbillading
- Automatisk oppdatering av dato og strømpriser
- Håndtering av API-feil
- Midlertidig lagring av API-data
- Responsivt design
- Lagring av valgt strømområde med localStorage
- Visning av tidspunkt for siste oppdatering av strømpris
- Egen favicon for applikasjonen

## Teknologier

- HTML5
- CSS3
- JavaScript
- Vite
- Axios
- Chart.js
- date-fns

## Installasjon

Installer nødvendige npm-pakker:

```bash
npm install
```

Start utviklingsserveren:

```bash
npm run dev
```

Bygg prosjektet:

```bash
npm run build
```

Test produksjonsversjonen:

```bash
npm run preview
```

## CI/CD og publisering

Prosjektet bruker GitHub Actions til automatisk
bygging og publisering.

- CI: Automatisk bygging og kontroll av prosjektet.
- CD: Automatisk publisering til GitHub Pages.

Arbeidsflyten starter automatisk ved push til main-branchen.

Konfigurasjonen ligger i `.github/workflows/deploy.yml`.

## Datakilde

[Hvakosterstrommen.no](https://www.hvakosterstrommen.no/)

Strømprisene hentes fra et eksternt API.
Strømforbruk og forbrukskostnader er eksempeldata.

Ladekalkulatoren tar ikke hensyn til ladetap,
nettleie eller andre tilleggskostnader.

## Utvikler

Utviklet av Rafal – 2026.

Kodehode / Jobloop

## Formål

Målet med prosjektet er å lære Vite, npm,
JavaScript-moduler, API-integrasjon og
visualisering av data.
