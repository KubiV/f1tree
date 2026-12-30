# Rodokmen týmů F1 (1950–2026)

Interaktivní webová encyklopedie a vizuální rodokmen týmů a jezdců Formule 1 od první sezony v roce 1950 až po rok 2026.

**Živá verze:** [f1tree.vercel.app](https://f1tree.vercel.app) · [rodokmen-tymu-f1.vercel.app](https://rodokmen-tymu-f1.vercel.app)

## Hlavní funkce

- **Časová osa a rodokmen týmů (1950–2026)** – přehledná linie každého týmu včetně všech přejmenování a změn vlastníků (např. *Toleman → Benetton → Renault → Lotus → Renault → Alpine*), s přibližným zbarvením vozů v jednotlivých letech, vyznačením mistrovských titulů a plynulým zoomováním (posuvník, `Ctrl` + kolečko, gesta na dotykových displejích).
- **Detail týmu a sezony** – celková bilance, graf umístění v Poháru konstruktérů, fotogalerie vozů s lightboxem, technické údaje (motor, šasi, převodovka, výkon, hmotnost, rozvor, pneumatiky), karty jezdců a tabulka výsledků závod po závodě.
- **Kariéry a rodokmen jezdců** – přehled jezdců s vyhledáváním, filtrováním a řazením (podle úspěchů, první sezony, počtu startů nebo příjmení).
- **Prohlížeč sezon a statistiky** – vývoj šampionátu závod po závodě a souhrnné historické statistiky.
- **Vlastní výběr a vlastní obrázky** – možnost sestavit si vlastní srovnání týmů a jezdců a hromadně či jednotlivě nahrát vlastní fotky jezdců a loga týmů (ukládají se lokálně v prohlížeči).
- **Vícejazyčné rozhraní** – čeština (výchozí), angličtina (`en`), němčina (`de`), španělština (`es`) a francouzština (`fr`).
- **Dynamický vzhled** – tmavé závodní rozhraní, jehož barevný motiv se přizpůsobuje zbarvení vozů vybraného týmu v dané sezoně.

## Technologie a architektura

Aplikace je napsaná v čistém **HTML, CSS a Vanilla JavaScriptu** bez build kroku a bez externích runtime závislostí.

- Fotografie vozů se načítají dynamicky z **Wikimedia Commons**, portréty jezdců z **Wikipedie** a loga týmů z **Wikidat** (s lokální cache v `localStorage`).
- Data šampionátu jsou uložená v optimalizovaných statických JSON souborech ve složce `data/`.

## Struktura projektu

```text
.
├── index.html      # Struktura aplikace a styly
├── app.js          # Aplikační logika, vykreslování os, routování a jazyky
├── favicon.svg     # Ikona aplikace
├── data/           # Statická data (base.json, seasons.json, years.json, photos.json)
├── lang/           # Překlady (de.json, en.json, es.json, fr.json)
├── scripts/        # Skript pro aktualizaci dat z F1DB (update-f1db.mjs)
├── .github/        # GitHub Actions workflow pro týdenní aktualizaci F1DB
├── vercel.json     # Hlavičky pro kešování JSON souborů na Vercelu
└── .vercelignore   # Soubory vyloučené z nasazení
```

## Lokální spuštění

Protože aplikace načítá JSON data přes `fetch`, spusťte ji přes libovolný lokální HTTP server v kořenové složce projektu:

```bash
python3 -m http.server 8000
```

nebo pomocí Node.js:

```bash
npx serve .
```

Poté otevřete [http://localhost:8000](http://localhost:8000) v prohlížeči.

## Nasazení na Vercel

Projekt je statický web bez nutnosti buildu. Soubor `vercel.json` nastavuje hlavičky `Cache-Control` pro složky `/data/` a `/lang/`. Po propojení repozitáře s Vercelem se každá změna ve větvi `main` nasadí automaticky.

## Zdroje dat a licence

- **Výsledky, jezdci a návaznost týmů:** databáze [F1DB](https://github.com/f1db/f1db) (CC BY 4.0).
- **Technické údaje vozů:** anglická Wikipedie (CC BY-SA 4.0).
- **Fotografie:** Wikimedia Commons (autor a licence jsou uvedeny přímo u každého snímku).

*Neoficiální fanouškovský projekt bez vazby na Formuli 1 ani jednotlivé týmy.*
