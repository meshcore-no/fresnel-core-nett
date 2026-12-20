// Henter norske repeatere og romservere fra MeshCore-kartet (map.meshcore.io, laget av recrof) til fila
// meshcore-kart.json, som Fresnel Core viser som laget «MeshCore-kartet».
//
// Avtale med recrof (20.12.2026): bruk rect= for Norge, last ned en fast kopi med jevne mellomrom (høyst hver time)
// og krediter kilden. Appene henter kopien herfra, ikke fra map.meshcore.io.
// Companions er personlige enheter og tas aldri med.
//
// Bruk: node scripts/hent-meshcore-kart.js <forrige.json> <ut.json>
// Fylke og kommune slås opp hos Kartverket bare for noder som ikke var med i forrige fil.
// Skriver endret=true|false til $GITHUB_OUTPUT.
const fs = require('fs');
const [forrigeFil, utFil] = process.argv.slice(2);
const RECT = '57.9,4.0,71.5,31.5'; // min_lat,min_lon,max_lat,max_lon – Norge med litt margin
const KILDE = 'map.meshcore.io (recrof), CC BY 4.0-kreditering etter avtale';

const ost = (la) => (la < 63 ? 13 : la < 64.5 ? 14.4 : la < 66.2 ? 15.7 : la < 67.4 ? 16.9 : la < 68 ? 18.2 : la < 68.6 ? 20.2 : 31.5); // grovt øst for grensen
const iNaerheten = (n) => n.adv_lat > 57.9 && n.adv_lat < 71.5 && n.adv_lon > 4 && n.adv_lon < ost(n.adv_lat) && !(n.adv_lat < 58.95 && n.adv_lon > 11.7);
const ren = (s, max) => String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, max);

async function stedFor(n) {
  const r = await fetch(`https://ws.geonorge.no/kommuneinfo/v1/punkt?nord=${n.adv_lat}&ost=${n.adv_lon}&koordsys=4258`);
  if (r.status === 404) return null; // utenfor Norge
  if (!r.ok) throw new Error(`Kartverket HTTP ${r.status}`);
  const j = await r.json();
  return j.fylkesnavn ? { fylke: j.fylkesnavn, kommune: j.kommunenavn || '' } : null;
}

(async () => {
  let forrige = { noder: [] };
  try { forrige = JSON.parse(fs.readFileSync(forrigeFil, 'utf8')); } catch { /* første gang */ }
  const kjent = new Map((forrige.noder || []).map((n) => [n.key, n]));
  const utenfor = new Set(forrige.utenfor || []); // nøkler vi vet ligger utenfor Norge

  const r = await fetch(`https://map.meshcore.io/api/v1/nodes?rect=${RECT}`, { headers: { 'User-Agent': 'fresnel-core-nett (github.com/meshcore-no/fresnel-core-nett)' } });
  if (!r.ok) throw new Error(`map.meshcore.io HTTP ${r.status}`);
  const alle = await r.json();
  if (!Array.isArray(alle)) throw new Error('Uventet svar fra map.meshcore.io');

  const kand = alle.filter((n) => (n.type === 2 || n.type === 3) && Number.isFinite(+n.adv_lat) && Number.isFinite(+n.adv_lon) && iNaerheten(n));
  const ut = [], nyeUtenfor = [];
  let oppslag = 0, feil = 0;
  for (const n of kand) {
    const key = String(n.public_key || '').replace(/[^0-9a-f]/gi, '').slice(0, 64);
    if (!key || utenfor.has(key)) { if (key && utenfor.has(key)) nyeUtenfor.push(key); continue; }
    const gml = kjent.get(key);
    let sted = gml && Math.abs(gml.lat - n.adv_lat) < 1e-4 && Math.abs(gml.lng - n.adv_lon) < 1e-4 ? { fylke: gml.fylke, kommune: gml.kommune } : undefined;
    if (!sted) {
      try { oppslag++; sted = await stedFor(n); } catch { feil++; continue; }
      if (!sted) { nyeUtenfor.push(key); continue; }
    }
    const p = n.params || {};
    ut.push({
      key, name: ren(n.adv_name, 40) || 'Uten navn', lat: +(+n.adv_lat).toFixed(5), lng: +(+n.adv_lon).toFixed(5),
      role: n.type === 2 ? 'repeater' : 'room', fylke: sted.fylke, kommune: sted.kommune,
      seen: ren(n.updated_date, 10), auto: String(n.source || '')[0] === 'u',
      radio: p.freq ? ren(`${p.freq} MHz · SF${p.sf} · ${p.bw} kHz`, 40) : '',
    });
  }
  if (oppslag && feil > oppslag / 4) throw new Error(`For mange feil mot Kartverket (${feil} av ${oppslag}). Prøver igjen neste time.`);
  if (forrige.noder && forrige.noder.length > 50 && ut.length < forrige.noder.length / 2) throw new Error(`Bare ${ut.length} noder mot ${forrige.noder.length} sist – lar forrige fil stå.`);
  ut.sort((a, b) => a.key.localeCompare(b.key));

  const endret = JSON.stringify(ut) !== JSON.stringify(forrige.noder || []);
  const hentet = new Date().toISOString().slice(0, 16) + 'Z';
  fs.writeFileSync(utFil, JSON.stringify({ hentet, kilde: KILDE, noder: ut, utenfor: [...new Set(nyeUtenfor)].sort() }) + '\n');
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `endret=${endret}\n`);
  console.log(`${ut.length} noder i Norge (${ut.filter((x) => x.role === 'room').length} romservere), ${oppslag} nye oppslag, ${feil} feil, ${endret ? 'endret' : 'uendret'}`);
})().catch((e) => { console.error(e.message); process.exit(1); });
