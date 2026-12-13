// Nodefila er delt opp: én fil per fylke i fylker/, sortert på kommune og sted. Av dem lages
//   noder.geojson  – samlet fil som Fresnel Core leser
//   OVERSIKT.md    – lesbar liste: fylke → kommune → sted
// Rediger aldri noder.geojson eller OVERSIKT.md for hånd. Kjør: node scripts/filer.js bygg
const fs = require('fs'), path = require('path');
const MAPPE = 'fylker', UTEN = 'Uten fylke';
const cmp = (a, b) => String(a || '').localeCompare(String(b || ''), 'nb');
const filnavn = (fylke) => `${(fylke || UTEN).toLowerCase().replace(/[æä]/g, 'ae').replace(/[øö]/g, 'o').replace(/å/g, 'a').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.geojson`;
const sorter = (f) => f.sort((a, b) => cmp(a.properties.fylke, b.properties.fylke) || cmp(a.properties.kommune, b.properties.kommune) || cmp(a.properties.sted, b.properties.sted) || cmp(a.properties.name, b.properties.name) || cmp(a.properties.id, b.properties.id));
/** Tekst fra innsendere vises bare som tekst: ingen lenker, HTML eller @-omtaler. */
const safe = (s) => String(s ?? '').replace(/[\u0000-\u001f]/g, ' ').replace(/[<>@|`[\]()*_~#\\!]/g, '').slice(0, 200);
const VIS = { grid: 'Fast strøm', solar: 'Solcelle', battery: 'Batteri', klarert: 'Klarert', avtales: 'Må avtales', radioamator: 'Radioamatør', privat: 'Privat', offentlig: 'Offentlig' };

function les(rot = '.') {
  const m = path.join(rot, MAPPE); if (!fs.existsSync(m)) return [];
  return fs.readdirSync(m).filter((f) => f.endsWith('.geojson')).sort().flatMap((f) => JSON.parse(fs.readFileSync(path.join(m, f), 'utf8')).features.map((x) => Object.assign(x, { fil: f })));
}
const json = (navn, features) => JSON.stringify({ type: 'FeatureCollection', name: navn, features: features.map(({ fil, ...f }) => f) }, null, 2) + '\n';
function oversikt(alle) {
  const ut = ['# Oversikt', '', `${alle.length} ${alle.length === 1 ? 'plass' : 'plasser'}. Lista lages automatisk, så ikke rediger den for hånd.`];
  let fylke = null, kommune = null, sted = null;
  alle.forEach(({ geometry: g, properties: p }) => {
    if (p.fylke !== fylke) { fylke = p.fylke; kommune = sted = null; ut.push('', `## ${safe(fylke) || UTEN}`); }
    if (p.kommune !== kommune) { kommune = p.kommune; sted = null; ut.push('', `### ${safe(kommune) || 'Uten kommune'}`); }
    if ((p.sted || '') !== sted) { sted = p.sted || ''; if (sted !== kommune) ut.push('', `**${safe(sted) || 'Uten sted'}**`); ut.push('', '| Navn | MeshCore | Type | Strøm | Bruk | Mast | Kart |', '|---|---|---|---|---|---|---|'); }
    const [lng, lat] = g.coordinates;
    ut.push(`| ${safe(p.name)} | ${p.role === 'room' ? 'Romserver' : p.role ? 'Repeater' : p.meshcore === 'planlagt' ? 'Planlagt' : 'Nei'} | ${VIS[p.site] || ''} | ${VIS[p.powerType] || (p.power ? 'Fast strøm' : '')} | ${VIS[p.access] || ''} | ${+p.mastH || ''} m | [kart](https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=14/${lat}/${lng}) |`);
  });
  return ut.join('\n') + '\n';
}
/** Alt som skal ligge på disk for disse plassene: { filnavn: innhold }. */
function innhold(features) {
  const alle = sorter(features.slice()), per = new Map();
  alle.forEach((f) => { const n = filnavn(f.properties.fylke); if (!per.has(n)) per.set(n, [f.properties.fylke || UTEN, []]); per.get(n)[1].push(f); });
  const ut = { 'noder.geojson': json('Felles nett – MeshCore repeatere og romservere', alle), 'OVERSIKT.md': oversikt(alle) };
  per.forEach(([navn, f], fil) => { ut[`${MAPPE}/${fil}`] = json(navn, f); });
  return ut;
}
function skriv(features, rot = '.') {
  const ut = innhold(features), m = path.join(rot, MAPPE); fs.mkdirSync(m, { recursive: true });
  fs.readdirSync(m).filter((f) => f.endsWith('.geojson') && !ut[`${MAPPE}/${f}`]).forEach((f) => fs.unlinkSync(path.join(m, f)));
  Object.entries(ut).forEach(([f, t]) => fs.writeFileSync(path.join(rot, f), t));
}

/** Fylke, kommune og sted (poststed for nærmeste adresse) fra Kartverket. Posisjonen avgjør, ikke det som er skrevet. */
async function finnSted(lat, lng, hent = fetch) {
  const r = await hent(`https://ws.geonorge.no/kommuneinfo/v1/punkt?nord=${lat}&ost=${lng}&koordsys=4258`);
  if (r.status !== 404 && !r.ok) throw new Error(`Kartverket svarte ${r.status}`);
  const k = r.ok ? await r.json() : {}; let sted = '';
  for (const radius of [500, 5000, 30000]) {
    const a = await hent(`https://ws.geonorge.no/adresser/v1/punktsok?lat=${lat}&lon=${lng}&radius=${radius}&treffPerSide=1&utkoordsys=4258`); if (!a.ok) break;
    const x = (await a.json()).adresser; if (x && x[0]) { sted = tittel(x[0].poststed); break; }
  }
  return { fylke: k.fylkesnavn || '', kommune: k.kommunenavn || '', sted };
}
const tittel = (s) => String(s || '').toLowerCase().replace(/(^|[\s-])(\p{L}+)/gu, (m, a, w, at) => a + (at > 0 && ['i', 'og', 'på', 'ved'].includes(w) ? w : w[0].toUpperCase() + w.slice(1)));

module.exports = { les, skriv, innhold, filnavn, finnSted, safe };
if (require.main === module) { if (process.argv[2] === 'bygg') { const f = les(); skriv(f); console.log(`${f.length} plasser`); } else { console.error('Bruk: node scripts/filer.js bygg'); process.exit(1); } }
