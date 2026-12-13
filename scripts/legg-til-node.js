// Legger en plass fra skjemaet «Ny plass eller node» inn i fila for riktig fylke.
const F = require('./filer.js'), skjema = require('./skjema.js');
const stopp = (t) => { console.error(t); process.exit(1); };
(async () => {
  const { props, pos } = skjema(process.env.ISSUE_BODY);
  if (!props.name || !pos) stopp('Mangler navn eller gyldig posisjon i Norge');
  const alle = F.les(), id = `n${process.env.ISSUE_NUMBER || Date.now()}`;
  if (alle.some((f) => f.properties.id === id)) { console.log('Finnes allerede'); return; }
  const her = await F.finnSted(...pos);
  alle.push({ type: 'Feature', geometry: { type: 'Point', coordinates: [+pos[1].toFixed(5), +pos[0].toFixed(5)] }, properties: {
    id, name: '', ...her, role: null, meshcore: 'nei', site: 'privat', access: '', equipment: [], mastH: 10, gain: 3, power: false, powerType: '', owner: '', note: '', preset: '',
    ...props, updated: new Date().toISOString().slice(0, 10) } });
  F.skriv(alle);
  console.log(`La til ${props.name} (${id}) i ${F.filnavn(her.fylke)}: ${[her.sted, her.kommune].join(', ')}`);
})().catch((e) => stopp(e.message));
