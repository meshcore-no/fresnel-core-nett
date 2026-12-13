// Leser et utfylt «Ny node»-skjema (issue-tekst) og legger noden inn i noder.geojson.
const fs = require('fs');
const body = process.env.ISSUE_BODY || '';
const field = (label) => {
  const m = new RegExp(`### ${label}[^\\n]*\\n+([\\s\\S]*?)(?=\\n### |$)`).exec(body);
  const v = m ? m[1].trim() : '';
  return v === '_No response_' ? '' : v;
};
const name = field('Navn').slice(0, 40);
const [lat, lng] = field('Posisjon').split(/[,\s]+/).filter(Boolean).map(Number);
if (!name || !Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
  console.error('Mangler navn eller gyldig posisjon'); process.exit(1);
}
const fc = JSON.parse(fs.readFileSync('noder.geojson', 'utf8'));
const id = `n${process.env.ISSUE_NUMBER || Date.now()}`;
if (fc.features.some((f) => f.properties.id === id)) { console.log('Finnes allerede'); process.exit(0); }
fc.features.push({
  type: 'Feature',
  geometry: { type: 'Point', coordinates: [+lng.toFixed(5), +lat.toFixed(5)] },
  properties: {
    id, name,
    role: /rom/i.test(field('Rolle')) ? 'room' : 'repeater',
    site: /offentlig/i.test(field('Type plass')) ? 'offentlig' : /radioamat/i.test(field('Type plass')) ? 'radioamator' : 'privat',
    mastH: +field('Antennehøyde over bakken') || 10,
    gain: +field('Antennegain') || 3,
    power: !/nei/i.test(field('Fast strøm')),
    owner: field('Ansvarlig').slice(0, 40),
    note: field('Merknad').slice(0, 200),
    preset: 'MC_NARROW',
    updated: new Date().toISOString().slice(0, 10),
  },
});
fs.writeFileSync('noder.geojson', JSON.stringify(fc, null, 2) + '\n');
console.log(`La til ${name} (${id})`);
