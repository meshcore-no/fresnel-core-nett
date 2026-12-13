// Utfører en godkjent korrigering: plassen er tatt ned, flyttet eller har fått nye opplysninger.
// Tidligere versjoner ligger alltid i historikken til fila, så en fjerning kan angres.
const F = require('./filer.js'), skjema = require('./skjema.js');
const stopp = (t) => { console.error(t); process.exit(1); };
(async () => {
  const { props, pos, posTekst, id, handling } = skjema(process.env.ISSUE_BODY), alle = F.les(), i = alle.findIndex((f) => f.properties.id === id);
  if (i < 0) stopp(`Fant ingen plass med ID «${F.safe(id)}»`);
  const f = alle[i], navn = f.properties.name;
  if (/fjern|tatt ned/i.test(handling)) { alle.splice(i, 1); F.skriv(alle); console.log(`Fjernet ${navn} (${id})`); return; }
  if (posTekst && !pos) stopp('Den nye posisjonen er ikke gyldig');
  if (/flytt/i.test(handling) && !pos) stopp('Mangler ny posisjon');
  if (/MeshCore er satt opp/i.test(handling) && !props.role) Object.assign(props, { role: 'repeater', meshcore: 'drift', preset: 'MC_NARROW' });
  if (pos) { f.geometry.coordinates = [+pos[1].toFixed(5), +pos[0].toFixed(5)]; Object.assign(f.properties, await F.finnSted(...pos)); }
  Object.assign(f.properties, props, { updated: new Date().toISOString().slice(0, 10) });
  F.skriv(alle); console.log(`Endret ${navn} (${id})${pos ? `, nå i ${f.properties.kommune}` : ''}`);
})().catch((e) => stopp(e.message));
