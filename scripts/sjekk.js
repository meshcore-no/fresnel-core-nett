// Gyldighetssjekk av noder.geojson: punkter, unike id-er, kjente verdier, ingen e-post/telefon.
const fs = require('fs');
const fc = JSON.parse(fs.readFileSync('noder.geojson', 'utf8'));
const errs = [], ids = new Set();
const EQUIP = ['dmr', 'analog', 'aprs', 'meshtastic', 'annet'];
if (fc.type !== 'FeatureCollection' || !Array.isArray(fc.features)) errs.push('Ikke en FeatureCollection');
(fc.features || []).forEach((f, i) => {
  const p = f.properties || {}, c = f.geometry && f.geometry.coordinates;
  if (!f.geometry || f.geometry.type !== 'Point' || !Array.isArray(c) || !c.every(Number.isFinite)) errs.push(`#${i}: ugyldig punkt`);
  if (!p.id || ids.has(p.id)) errs.push(`#${i}: mangler eller dobbel id`); ids.add(p.id);
  if (!p.name) errs.push(`#${i}: mangler navn`);
  if (p.role != null && !['repeater', 'room'].includes(p.role)) errs.push(`#${i}: rolle må være repeater, room eller tom`);
  if (p.meshcore != null && !['drift', 'planlagt', 'nei'].includes(p.meshcore)) errs.push(`#${i}: meshcore må være drift, planlagt eller nei`);
  if (p.meshcore === 'drift' && !p.role) errs.push(`#${i}: MeshCore i drift må ha rolle repeater eller room`);
  if (p.site != null && !['privat', 'offentlig', 'radioamator'].includes(p.site)) errs.push(`#${i}: type plass må være privat, offentlig eller radioamator`);
  if (p.equipment != null && (!Array.isArray(p.equipment) || p.equipment.some((e) => !EQUIP.includes(e)))) errs.push(`#${i}: ukjent utstyr (${EQUIP.join(', ')})`);
  if (p.powerType != null && !['', 'grid', 'solar', 'battery'].includes(p.powerType)) errs.push(`#${i}: strøm må være grid, solar eller battery`);
  if (p.access != null && !['', 'klarert', 'avtales'].includes(p.access)) errs.push(`#${i}: bruk må være klarert eller avtales`);
  if ([p.fylke, p.kommune, p.sted].some((v) => v != null && typeof v !== 'string')) errs.push(`#${i}: fylke og kommune må være tekst`);
  if (/@|\+?\d[\d\s]{7,}/.test(`${p.name || ''} ${p.owner || ''} ${p.note || ''}`)) errs.push(`#${i}: ser ut som e-post eller telefonnummer`);
});
// Fylkesfilene er kilden. Samlet fil og oversikt skal være laget av dem, og hver plass skal ligge i fila for sitt fylke.
const F = require('./filer.js'), alle = F.les();
alle.forEach((f) => { if (f.fil !== F.filnavn(f.properties.fylke)) errs.push(`${f.properties.name}: ligger i ${f.fil}, men hører til ${F.filnavn(f.properties.fylke)}`); });
for (const [fil, tekst] of Object.entries(F.innhold(alle))) if (!fs.existsSync(fil) || fs.readFileSync(fil, 'utf8') !== tekst) errs.push(`${fil} er ikke oppdatert. Kjør: node scripts/filer.js bygg`);
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
console.log(`OK: ${fc.features.length} plasser`);
