// Gyldighetssjekk av noder.geojson: punkter, unike id-er, kjente roller, ingen e-post/telefon.
const fs = require('fs');
const fc = JSON.parse(fs.readFileSync('noder.geojson', 'utf8'));
const errs = [], ids = new Set();
if (fc.type !== 'FeatureCollection' || !Array.isArray(fc.features)) errs.push('Ikke en FeatureCollection');
(fc.features || []).forEach((f, i) => {
  const p = f.properties || {}, c = f.geometry && f.geometry.coordinates;
  if (!f.geometry || f.geometry.type !== 'Point' || !Array.isArray(c) || !c.every(Number.isFinite)) errs.push(`#${i}: ugyldig punkt`);
  if (!p.id || ids.has(p.id)) errs.push(`#${i}: mangler eller dobbel id`); ids.add(p.id);
  if (!p.name) errs.push(`#${i}: mangler navn`);
  if (!['repeater', 'room'].includes(p.role)) errs.push(`#${i}: rolle må være repeater eller room`);
  if (p.site != null && !['privat', 'offentlig', 'radioamator'].includes(p.site)) errs.push(`#${i}: type plass må være privat, offentlig eller radioamator`);
  if (/@|\+?\d[\d\s]{7,}/.test(`${p.owner || ''} ${p.note || ''}`)) errs.push(`#${i}: ser ut som e-post eller telefonnummer`);
});
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
console.log(`OK: ${fc.features.length} noder`);
