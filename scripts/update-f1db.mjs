#!/usr/bin/env node
// Automatická aktualizace data/base.json, data/seasons.json a data/years.json z nejnovějšího release F1DB.
// Použití:
//   node scripts/update-f1db.mjs                # stáhne nejnovější F1DB release a aktualizuje aktuální + nové sezony
//   node scripts/update-f1db.mjs --force        # vynutí přegenerování i při shodné verzi F1DB
//   node scripts/update-f1db.mjs --from 2026    # přegeneruje sezony od roku 2026 dál
//   node scripts/update-f1db.mjs --dir /cesta   # použije lokálně rozbalenou složku f1db/package/data

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const VER_FILE = path.join(DATA_DIR, '.f1db-version');

const args = process.argv.slice(2);
const flag = name => args.includes(name);
const opt = name => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : null;
};

const FORCE = flag('--force');
const LOCAL_DIR = opt('--dir');
const FROM_ARG = opt('--from') ? Number(opt('--from')) : null;

const ASP_CS = {
  TURBOCHARGED_HYBRID: 'hybridní turbo',
  TURBOCHARGED: 'turbo',
  SUPERCHARGED: 'kompresor',
  NATURALLY_ASPIRATED: 'atmosférický',
};

const NON_START = new Set(['DNS', 'DNQ', 'DNPQ', 'WD', 'EX', 'DNP']);

function readJson(p) {
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

function writeJson(p, data) {
  fs.writeFileSync(p, JSON.stringify(data) + '\n', 'utf8');
}

function parseLapMs(str) {
  if (!str || typeof str !== 'string') return Infinity;
  const m = str.trim().replace(',', '.').match(/^(?:(\d+):)?(\d+(?:\.\d+)?)$/);
  if (!m) return Infinity;
  return Math.round(((Number(m[1] || 0) * 60) + Number(m[2])) * 1000);
}

function formatEngine(eng, mfgById) {
  const mfg = mfgById.get(eng.engineManufacturerId)?.name || eng.engineManufacturerId;
  const parts = [`${mfg} ${eng.name}`.trim()];
  if (eng.capacity != null) {
    parts.push(`${String(eng.capacity).replace('.', ',')} l`);
  }
  if (eng.configuration) parts.push(eng.configuration);
  let out = parts.join(' ');
  const asp = ASP_CS[eng.aspiration];
  if (asp) out += `, ${asp}`;
  return out;
}

async function resolveF1dbDir() {
  if (LOCAL_DIR) {
    return { dir: path.resolve(LOCAL_DIR), tag: 'local', cleanup: () => {} };
  }
  const headers = { 'User-Agent': 'f1tree-updater' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

  const relRes = await fetch('https://api.github.com/repos/f1db/f1db/releases/latest', { headers });
  if (!relRes.ok) throw new Error(`GitHub API error: ${relRes.status} ${relRes.statusText}`);
  const rel = await relRes.json();
  const tag = rel.tag_name;

  const currentTag = fs.existsSync(VER_FILE) ? fs.readFileSync(VER_FILE, 'utf8').trim() : '';
  if (!FORCE && currentTag === tag) {
    console.log(`F1DB je aktuální (${tag}), žádná změna.`);
    return null;
  }

  const asset = rel.assets.find(a => a.name === 'f1db-json-splitted.tgz');
  if (!asset) throw new Error(`V release ${tag} nebyl nalezen f1db-json-splitted.tgz`);

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'f1db-'));
  const tgzPath = path.join(tmp, 'f1db.tgz');
  console.log(`Stahuji F1DB ${tag} (${Math.round(asset.size / 1024)} KB)...`);

  const dlRes = await fetch(asset.browser_download_url, { headers });
  if (!dlRes.ok) throw new Error(`Download failed: ${dlRes.status}`);
  fs.writeFileSync(tgzPath, Buffer.from(await dlRes.arrayBuffer()));

  execFileSync('tar', ['-xzf', tgzPath, '-C', tmp]);
  return {
    dir: path.join(tmp, 'package', 'data'),
    tag,
    cleanup: () => fs.rmSync(tmp, { recursive: true, force: true }),
  };
}

async function main() {
  const src = await resolveF1dbDir();
  if (!src) return;

  try {
    const f1 = name => readJson(path.join(src.dir, name));

    const base = readJson(path.join(DATA_DIR, 'base.json'));
    const oldSeasons = readJson(path.join(DATA_DIR, 'seasons.json'));
    const oldYears = readJson(path.join(DATA_DIR, 'years.json'));

    const roundsMap = { ...base[0].rounds };
    const oldTeams = base[1];
    const oldDrivers = new Map(base[2]);
    const specs = base[3];

    const maxOldYear = Math.max(...oldYears.map(y => y.y));
    const fromYear = FROM_ARG ?? maxOldYear;

    // Zachovat mapování fotek vozů (line|year|chassisId -> ph[])
    const oldPhotosByKey = new Map();
    for (const s of oldSeasons) {
      for (const k of s.k) {
        if (k.ph?.length) oldPhotosByKey.set(`${s.l}|${s.y}|${k.i}`, k.ph);
      }
    }

    // Načíst potřebné F1DB tabulky
    const countries = new Map(f1('f1db-countries.json').map(c => [c.id, c]));
    const constructors = new Map(f1('f1db-constructors.json').map(c => [c.id, c]));
    const chronology = f1('f1db-constructors-chronology.json');
    const driversDb = new Map(f1('f1db-drivers.json').map(d => [d.id, d]));
    const gps = new Map(f1('f1db-grands-prix.json').map(g => [g.id, g]));
    const circuits = new Map(f1('f1db-circuits.json').map(c => [c.id, c]));
    const entrants = new Map(f1('f1db-entrants.json').map(e => [e.id, e]));
    const chassisDb = new Map(f1('f1db-chassis.json').map(c => [c.id, c]));
    const enginesDb = new Map(f1('f1db-engines.json').map(e => [e.id, e]));
    const engineMfgs = new Map(f1('f1db-engine-manufacturers.json').map(m => [m.id, m]));
    const tyreMfgs = new Map(f1('f1db-tyre-manufacturers.json').map(t => [t.id, t]));

    const allRaces = f1('f1db-races.json');
    const raceResults = f1('f1db-races-race-results.json');
    const sprintResults = f1('f1db-races-sprint-race-results.json');
    const fastestLaps = f1('f1db-races-fastest-laps.json');
    const raceDrvStandings = f1('f1db-races-driver-standings.json');
    const raceConStandings = f1('f1db-races-constructor-standings.json');
    const seaDrvStandings = f1('f1db-seasons-driver-standings.json');
    const seaConStandings = f1('f1db-seasons-constructor-standings.json');
    const entConstructors = f1('f1db-seasons-entrants-constructors.json');
    const entChassis = f1('f1db-seasons-entrants-chassis.json');
    const entEngines = f1('f1db-seasons-entrants-engines.json');
    const entTyres = f1('f1db-seasons-entrants-tyre-manufacturers.json');
    const entDrivers = f1('f1db-seasons-entrants-drivers.json');

    const targetYears = [...new Set(allRaces.map(r => r.year).filter(y => y >= fromYear))].sort((a, b) => a - b);
    console.log(`Aktualizuji sezony: ${targetYears.join(', ')} (F1DB ${src.tag})`);

    // Mapování constructorId -> team lineage id (l); při shodě (např. mercedes vs. mercedes-w) vyhrává novější tým
    const teamsById = new Map(oldTeams.map(t => [t.i, structuredClone(t)]));
    const activeConToLine = new Map();
    for (const t of [...teamsById.values()].sort((a, b) => a.b - b.b)) {
      const lastEra = t.e[t.e.length - 1];
      if (lastEra) activeConToLine.set(lastEra.c, t.i);
    }

    // Zjistit případná přejmenování z F1DB chronology
    const chronByParent = new Map();
    for (const row of chronology) {
      if (!chronByParent.has(row.parentConstructorId)) chronByParent.set(row.parentConstructorId, []);
      chronByParent.get(row.parentConstructorId).push(row);
    }

    function resolveLineage(constructorId, year) {
      if (activeConToLine.has(constructorId)) {
        const lineId = activeConToLine.get(constructorId);
        const team = teamsById.get(lineId);
        const lastEra = team.e[team.e.length - 1];
        if (lastEra.c === constructorId) {
          if (year > lastEra.b) lastEra.b = year;
        } else {
          team.e.push({ c: constructorId, n: constructors.get(constructorId)?.name || constructorId, a: year, b: year });
        }
        return lineId;
      }
      // Zkusit najít předchůdce v chronology
      const hist = chronByParent.get(constructorId) || [];
      for (const h of [...hist].reverse()) {
        if (activeConToLine.has(h.constructorId)) {
          const lineId = activeConToLine.get(h.constructorId);
          const team = teamsById.get(lineId);
          const cObj = constructors.get(constructorId);
          team.n = cObj?.name || constructorId;
          team.e.push({ c: constructorId, n: team.n, a: year, b: year });
          activeConToLine.set(constructorId, lineId);
          return lineId;
        }
      }
      // Zcela nový tým
      const cObj = constructors.get(constructorId);
      const co = countries.get(cObj?.countryId)?.alpha3Code || 'GBR';
      const newTeam = {
        i: constructorId,
        n: cObj?.name || constructorId,
        g: 'now',
        a: year,
        b: year,
        e: [{ c: constructorId, n: cObj?.name || constructorId, a: year, b: year }],
        s: 0,
        w: 0,
        kt: 0,
        dt: [],
        co,
      };
      teamsById.set(constructorId, newTeam);
      activeConToLine.set(constructorId, constructorId);
      return constructorId;
    }

    // Indexovat tabulky pro cílové roky
    const keptSeasons = oldSeasons.filter(s => s.y < fromYear);
    const keptYears = oldYears.filter(y => y.y < fromYear);
    const newSeasons = [];
    const newYears = [];

    for (const year of targetYears) {
      const yRaces = allRaces.filter(r => r.year === year).sort((a, b) => a.round - b.round);
      if (!yRaces.length) continue;

      roundsMap[String(year)] = yRaces.map(r => gps.get(r.grandPrixId)?.abbreviation || r.grandPrixId.slice(0, 3).toUpperCase());

      const yRaceResults = raceResults.filter(r => r.year === year);
      const ySprintResults = sprintResults.filter(r => r.year === year);
      const yFastest = fastestLaps.filter(r => r.year === year && r.positionNumber === 1);
      const yRaceDrvSt = raceDrvStandings.filter(r => r.year === year);
      const yRaceConSt = raceConStandings.filter(r => r.year === year);
      const ySeaDrvSt = seaDrvStandings.filter(r => r.year === year).sort((a, b) => a.positionDisplayOrder - b.positionDisplayOrder);
      const ySeaConSt = seaConStandings.filter(r => r.year === year).sort((a, b) => a.positionDisplayOrder - b.positionDisplayOrder);

      // 1) years.json záznam pro `year`
      const completedRounds = new Set(yRaceResults.map(r => r.round));
      const maxCompletedRound = completedRounds.size ? Math.max(...completedRounds) : 0;

      const rArr = yRaces.map(race => {
        const rr = yRaceResults.filter(x => x.round === race.round);
        const pole = rr.find(x => x.polePosition)?.driverId || null;
        const fl = yFastest.find(x => x.round === race.round)?.driverId || rr.find(x => x.fastestLap)?.driverId || null;
        const done = completedRounds.has(race.round);
        return [
          race.grandPrixId,
          race.date,
          circuits.get(race.circuitId)?.name || race.circuitId,
          pole,
          fl,
          done ? race.laps : null,
        ];
      });

      // Průběžné body po každém odjetém závodě
      const drvPtsByRound = new Map();
      for (const st of yRaceDrvSt) {
        if (!drvPtsByRound.has(st.driverId)) drvPtsByRound.set(st.driverId, Array(maxCompletedRound).fill(0));
        if (st.round <= maxCompletedRound) drvPtsByRound.get(st.driverId)[st.round - 1] = st.points || 0;
      }
      // Doplnit mezery (pokud jezdec neodjel některé závody uprostřed, drží si předchozí body)
      for (const arr of drvPtsByRound.values()) {
        for (let i = 1; i < arr.length; i++) if (arr[i] === 0 && arr[i - 1] > 0) arr[i] = arr[i - 1];
      }

      const dStand = (ySeaDrvSt.length
        ? ySeaDrvSt
        : yRaceDrvSt.filter(x => x.round === maxCompletedRound).sort((a, b) => a.positionDisplayOrder - b.positionDisplayOrder)
      ).map(st => {
        const pos = st.positionNumber ?? st.positionText ?? '–';
        const row = [st.driverId, pos, drvPtsByRound.get(st.driverId) || Array(maxCompletedRound).fill(0)];
        if (st.championshipWon) row.push(1);
        return row;
      });

      const conPtsByRound = new Map();
      const conNames = {};
      for (const st of yRaceConSt) {
        const key = `${st.constructorId}|${st.engineManufacturerId}`;
        conNames[key] = constructors.get(st.constructorId)?.name || st.constructorId;
        if (!conPtsByRound.has(key)) conPtsByRound.set(key, Array(maxCompletedRound).fill(0));
        if (st.round <= maxCompletedRound) conPtsByRound.get(key)[st.round - 1] = st.points || 0;
      }
      for (const arr of conPtsByRound.values()) {
        for (let i = 1; i < arr.length; i++) if (arr[i] === 0 && arr[i - 1] > 0) arr[i] = arr[i - 1];
      }

      const tStand = (ySeaConSt.length
        ? ySeaConSt
        : yRaceConSt.filter(x => x.round === maxCompletedRound).sort((a, b) => a.positionDisplayOrder - b.positionDisplayOrder)
      ).map(st => {
        const key = `${st.constructorId}|${st.engineManufacturerId}`;
        conNames[key] = constructors.get(st.constructorId)?.name || st.constructorId;
        const pos = st.positionNumber ?? st.positionText ?? '–';
        const row = [key, pos, conPtsByRound.get(key) || Array(maxCompletedRound).fill(0)];
        if (st.championshipWon) row.push(1);
        return row;
      });

      newYears.push({ y: year, r: rArr, d: dStand, t: tStand, n: conNames });

      // 2) seasons.json záznamy pro `year`
      const yEntCon = entConstructors.filter(x => x.year === year);
      const yEntCh = entChassis.filter(x => x.year === year);
      const yEntEng = entEngines.filter(x => x.year === year);
      const yEntTyr = entTyres.filter(x => x.year === year);
      const yEntDrv = entDrivers.filter(x => x.year === year && !x.testDriver);

      const conIds = [...new Set([
        ...yEntCon.map(x => x.constructorId),
        ...yRaceResults.map(x => x.constructorId),
      ])];

      const drvChampMap = new Map(ySeaDrvSt.map(s => [s.driverId, s]));
      const conChampByCon = new Map();
      for (const s of ySeaConSt) {
        if (!conChampByCon.has(s.constructorId)) conChampByCon.set(s.constructorId, s);
      }

      for (const cid of conIds) {
        const lineId = resolveLineage(cid, year);
        const cName = constructors.get(cid)?.name || cid;

        const enIds = [...new Set(yEntCon.filter(x => x.constructorId === cid).map(x => x.entrantId))];
        const enNames = enIds.map(id => entrants.get(id)?.name || id);

        const cRes = yRaceResults.filter(x => x.constructorId === cid);
        const cSpr = ySprintResults.filter(x => x.constructorId === cid);

        // Seznam jezdců tohoto konstruktéra v sezoně
        const drvIds = [...new Set([
          ...cRes.map(x => x.driverId),
          ...yEntDrv.filter(x => x.constructorId === cid).map(x => x.driverId),
        ])];

        const dList = drvIds.map(did => {
          const dr = cRes.filter(x => x.driverId === did);
          const ds = cSpr.filter(x => x.driverId === did);
          const rPerRound = yRaces.map(race => {
            const x = dr.find(r => r.round === race.round);
            if (!x) return '';
            return x.positionNumber ?? x.positionText ?? '';
          });

          const started = dr.filter(x => !NON_START.has(x.positionText));
          const wins = dr.filter(x => x.positionNumber === 1).length;
          const podiums = dr.filter(x => x.positionNumber >= 1 && x.positionNumber <= 3).length;
          const poles = dr.filter(x => x.polePosition).length;
          const fls = dr.filter(x => x.fastestLap).length;
          const pts = dr.reduce((a, x) => a + (x.points || 0), 0) + ds.reduce((a, x) => a + (x.points || 0), 0);
          const num = dr.find(x => x.driverNumber)?.driverNumber || null;
          const best = dr.reduce((m, x) => (x.positionNumber && (!m || x.positionNumber < m) ? x.positionNumber : m), null);
          const cst = drvChampMap.get(did);

          const entry = {
            i: did,
            s: started.length,
            w: wins,
            p: podiums,
            q: poles,
            f: fls,
            t: pts,
            r: rPerRound,
          };
          if (num) entry.n = String(num);
          if (best != null) entry.b = best;
          if (cst) {
            entry.c = cst.positionNumber ?? cst.positionText;
            entry.ct = cst.points ?? 0;
            if (cst.championshipWon) entry.m = 1;
          }
          return entry;
        }).sort((a, b) => b.t - a.t || b.s - a.s);

        // Šasi, motory, pneumatiky
        const chIds = [...new Set(yEntCh.filter(x => x.constructorId === cid).map(x => x.chassisId))];
        const engIds = [...new Set(yEntEng.filter(x => x.constructorId === cid).map(x => x.engineId))];
        const tyrIds = [...new Set(yEntTyr.filter(x => x.constructorId === cid).map(x => x.tyreManufacturerId))];

        const engStrings = engIds.map(id => {
          const e = enginesDb.get(id);
          return e ? formatEngine(e, engineMfgs) : id;
        });
        const tyrStrings = tyrIds.map(id => tyreMfgs.get(id)?.name || id);

        const kList = (chIds.length ? chIds : [`${cid}-${year}`]).map(chid => {
          const ch = chassisDb.get(chid);
          return {
            i: chid,
            n: ch?.fullName || `${cName} ${year}`,
            e: engStrings,
            t: tyrStrings,
            ph: oldPhotosByKey.get(`${lineId}|${year}|${chid}`) || [],
          };
        });

        const teamStartedRounds = new Set(cRes.filter(x => !NON_START.has(x.positionText)).map(x => x.round));
        const teamWins = cRes.filter(x => x.positionNumber === 1).length;
        const teamPodiums = cRes.filter(x => x.positionNumber >= 1 && x.positionNumber <= 3).length;
        const teamPoles = cRes.filter(x => x.polePosition).length;
        const teamFls = cRes.filter(x => x.fastestLap).length;
        const conSt = conChampByCon.get(cid);

        const sObj = {
          l: lineId,
          y: year,
          c: cid,
          n: cName,
          s: teamStartedRounds.size,
          w: teamWins,
          p: teamPodiums,
          q: teamPoles,
          f: teamFls,
          en: enNames.length ? enNames : [cName],
          d: dList,
          k: kList,
        };
        if (conSt) {
          sObj.o = conSt.positionNumber ?? conSt.positionText;
          sObj.t = conSt.points ?? 0;
          if (conSt.championshipWon) sObj.m = 1;
        }
        newSeasons.push(sObj);
      }
    }

    const mergedSeasons = [...keptSeasons, ...newSeasons];
    const mergedYears = [...keptYears, ...newYears].sort((a, b) => a.y - b.y);
    const latestYear = Math.max(...mergedYears.map(y => y.y));

    // 3) Aktualizovat kariérní statistiky jezdců v base[2] + přidat nové jezdce
    const activeDriverIds = new Set(mergedSeasons.flatMap(s => s.d.map(o => o.i)));
    const nextDrivers = new Map();
    for (const did of new Set([...oldDrivers.keys(), ...activeDriverIds])) {
      const prev = oldDrivers.get(did);
      const d = driversDb.get(did);
      if (!d && prev) {
        nextDrivers.set(did, prev);
        continue;
      }
      if (!d) continue;
      nextDrivers.set(did, {
        n: d.name,
        f: d.firstName,
        l: d.lastName,
        a: d.abbreviation || prev?.a || d.lastName.slice(0, 3).toUpperCase(),
        c: countries.get(d.nationalityCountryId)?.alpha3Code || prev?.c || '',
        b: d.dateOfBirth || null,
        x: d.dateOfDeath || null,
        t: d.totalChampionshipWins || 0,
        s: d.totalRaceStarts || 0,
        w: d.totalRaceWins || 0,
        p: d.totalPodiums || 0,
        q: d.totalPolePositions || 0,
        k: prev?.k || ['en', d.name],
      });
    }

    // 4) Přepočítat souhrny týmů v base[1] podle mergedSeasons
    const byLine = new Map();
    for (const s of mergedSeasons) {
      if (!byLine.has(s.l)) byLine.set(s.l, []);
      byLine.get(s.l).push(s);
    }

    const nextTeams = [];
    for (const team of teamsById.values()) {
      const rows = (byLine.get(team.i) || []).sort((a, b) => a.y - b.y);
      if (!rows.length) continue;
      team.a = rows[0].y;
      team.b = rows[rows.length - 1].y;
      if (team.g !== 'indy') team.g = team.b === latestYear ? 'now' : 'old';
      team.s = rows.reduce((acc, r) => acc + (r.s || 0), 0);
      team.w = rows.reduce((acc, r) => acc + (r.w || 0), 0);
      team.kt = rows.filter(r => r.m).length;
      team.dt = rows.flatMap(r => r.d.filter(o => o.m).map(o => [r.y, o.i]));
      nextTeams.push(team);
    }

    const nextBase = [{ rounds: roundsMap }, nextTeams, [...nextDrivers.entries()], specs];

    writeJson(path.join(DATA_DIR, 'base.json'), nextBase);
    writeJson(path.join(DATA_DIR, 'seasons.json'), mergedSeasons);
    writeJson(path.join(DATA_DIR, 'years.json'), mergedYears);
    if (src.tag !== 'local') fs.writeFileSync(VER_FILE, src.tag + '\n', 'utf8');

    // 5) Aktualizovat data/circuits.json (příznak `now` podle posledních 2 sezon + nové traťové rekordy `rec`)
    const circuitsPath = path.join(DATA_DIR, 'circuits.json');
    if (fs.existsSync(circuitsPath)) {
      const circuitsRaw = fs.readFileSync(circuitsPath, 'utf8');
      const circuitsJson = JSON.parse(circuitsRaw);
      const recentCircuitNames = new Set(
        mergedYears.filter(y => y.y >= latestYear - 1).flatMap(y => y.r.map(r => r[2]))
      );

      // Nejrychlejší závodní kola v aktualizovaných sezonách podle názvu okruhu
      const flByRace = new Map();
      for (const fl of fastestLaps) {
        if (fl.positionNumber === 1 && fl.year >= fromYear) {
          flByRace.set(`${fl.year}|${fl.round}`, fl);
        }
      }
      const bestLapByCircuit = new Map();
      for (const race of allRaces) {
        if (race.year < fromYear) continue;
        const fl = flByRace.get(`${race.year}|${race.round}`);
        if (!fl || !fl.time) continue;
        const ms = fl.timeMillis || parseLapMs(fl.time);
        if (!Number.isFinite(ms)) continue;
        const ckName = circuits.get(race.circuitId)?.name || race.circuitId;
        const prev = bestLapByCircuit.get(ckName);
        if (!prev || ms < prev.ms) {
          bestLapByCircuit.set(ckName, {
            ms,
            time: String(fl.time).replace('.', ','),
            driver: driversDb.get(fl.driverId)?.name || fl.driverId,
            year: race.year,
          });
        }
      }

      let circuitsChanged = false;
      for (const c of circuitsJson) {
        const nextNow = recentCircuitNames.has(c.k) ? 1 : 0;
        if (c.now !== nextNow) {
          c.now = nextNow;
          circuitsChanged = true;
        }
        const cand = bestLapByCircuit.get(c.k);
        if (cand) {
          const curYear = Array.isArray(c.rec) ? Number(c.rec[2]) || 0 : 0;
          const curMs = Array.isArray(c.rec) ? parseLapMs(c.rec[0]) : Infinity;
          if (!c.rec || (cand.year >= curYear && cand.ms < curMs)) {
            c.rec = [cand.time, cand.driver, cand.year];
            circuitsChanged = true;
          }
        }
      }
      if (circuitsChanged) {
        const fmtArr = a => '[' + a.map(x => JSON.stringify(x)).join(', ') + ']';
        const formatCircuits = arr => '[\n' + arr.map(c => {
          const lines = Object.entries(c).map(([k, v]) => {
            if (k === 'turns' && Array.isArray(v)) {
              return `    "turns": [\n${v.map(t => `      ${fmtArr(t)}`).join(',\n')}\n    ]`;
            }
            if (k === 'rec' && Array.isArray(v)) {
              return `    "rec": ${fmtArr(v)}`;
            }
            return `    ${JSON.stringify(k)}: ${JSON.stringify(v)}`;
          });
          return `  {\n${lines.join(',\n')}\n  }`;
        }).join(',\n') + '\n]\n';
        fs.writeFileSync(circuitsPath, formatCircuits(circuitsJson), 'utf8');
        console.log('Aktualizován data/circuits.json (now / traťové rekordy).');
      }
    }

    // 6) Při přechodu na novou sezonu posunout rozsah let (1950–YYYY) v SEO metadatech a překladech
    if (latestYear > maxOldYear) {
      const seoFiles = [path.join(ROOT, 'index.html')];
      const langDir = path.join(ROOT, 'lang');
      if (fs.existsSync(langDir)) {
        for (const f of fs.readdirSync(langDir)) {
          if (f.endsWith('.json')) seoFiles.push(path.join(langDir, f));
        }
      }
      for (const fp of seoFiles) {
        if (!fs.existsSync(fp)) continue;
        const orig = fs.readFileSync(fp, 'utf8');
        const next = orig
          .replaceAll(`1950–${maxOldYear}`, `1950–${latestYear}`)
          .replaceAll(`od roku 1950 do ${maxOldYear}`, `od roku 1950 do ${latestYear}`)
          .replaceAll(`od roku 1950 do roku ${maxOldYear}`, `od roku 1950 do roku ${latestYear}`);
        if (next !== orig) {
          fs.writeFileSync(fp, next, 'utf8');
          console.log(`Aktualizován rozsah let v ${path.relative(ROOT, fp)} (do ${latestYear}).`);
        }
      }
    }

    // 7) Aktualizovat LASTMOD v api/sitemap.js
    const sitemapPath = path.join(ROOT, 'api', 'sitemap.js');
    if (fs.existsSync(sitemapPath)) {
      const today = new Date().toISOString().slice(0, 10);
      const orig = fs.readFileSync(sitemapPath, 'utf8');
      const next = orig.replace(/const LASTMOD = '\d{4}-\d{2}-\d{2}';/, `const LASTMOD = '${today}';`);
      if (next !== orig) {
        fs.writeFileSync(sitemapPath, next, 'utf8');
      }
    }

    console.log(`Hotovo! Sezony: ${mergedYears.length} (do ${latestYear}), týmy: ${nextTeams.length}, jezdci: ${nextDrivers.size}.`);
  } finally {
    src.cleanup();
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
