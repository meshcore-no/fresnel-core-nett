// Leser skjemaene fra GitHub (issue-tekst). Svarene er fritekst, for GitHub kan bare fylle ut tekstfelter fra en lenke.
// Derfor tolkes de romslig. Tomme felter gir undefined, så en endring bare rører det som er fylt ut.
module.exports = function skjema(tekst) {
  const body = String(tekst || '').replace(/\r\n/g, '\n');
  const field = (label) => {
    const m = new RegExp(`### ${label}[^\\n]*\\n+([\\s\\S]*?)(?=\\n### |$)`).exec(body), v = m ? m[1].trim() : '';
    return v === '_No response_' ? '' : v;
  };
  const tall = (s, lo, hi) => { const v = parseFloat(String(s).replace(',', '.')); return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : undefined; };
  const ut = {}, note = field('Merknad');
  if (field('Navn')) ut.name = field('Navn').slice(0, 40);
  // MeshCore: i drift (repeater/romserver), planlagt eller ikke ennå. Eldre skjema hadde «Rolle».
  const mc = field('MeshCore på plassen') || field('Rolle');
  if (mc) {
    const running = /^ja\b|drift|^repeater|^romserver/i.test(mc);
    ut.role = running ? (/rom/i.test(mc) ? 'room' : 'repeater') : null; ut.meshcore = running ? 'drift' : /planlagt/i.test(mc) ? 'planlagt' : 'nei'; ut.preset = running ? 'MC_NARROW' : '';
  }
  // Avkryssede bokser («- [X] DMR-repeater») fra eldre skjema, ellers fritekst.
  const EQ = { dmr: /dmr/i, analog: /analog|\bfm\b/i, aprs: /aprs/i, meshtastic: /meshtastic/i, annet: /annet radioutstyr|annen mesh/i };
  const raw = field('Annet utstyr på plassen'), ticked = /- \[/.test(raw) ? raw.split('\n').filter((l) => /\[[xX]\]/.test(l)).join('\n') : raw;
  if (raw) ut.equipment = Object.keys(EQ).filter((k) => EQ[k].test(ticked));
  const plass = field('Type plass'); if (plass) ut.site = /offentlig/i.test(plass) ? 'offentlig' : /radioamat/i.test(plass) ? 'radioamator' : 'privat';
  const kilde = field('Strømkilde') || note, fast = field('Fast strøm');
  const pw = /solcelle/i.test(kilde) ? 'solar' : /bare batteri/i.test(kilde) ? 'battery' : /^ja/i.test(fast) || /strøm: fast/i.test(kilde) || /^fast/i.test(kilde) ? 'grid' : '';
  if (pw || field('Strømkilde') || fast) { ut.powerType = pw; ut.power = pw === 'grid'; }
  const bruk = field('Kan plassen brukes') || (/Bruk: (klarert|må avtales)/i.exec(note) || [])[1] || '';
  if (bruk) ut.access = /klarert/i.test(bruk) ? 'klarert' : /avtales/i.test(bruk) ? 'avtales' : '';
  const mast = tall(field('Antennehøyde over bakken'), 0, 300), gain = tall(field('Antennegain'), -5, 40);
  if (mast !== undefined) ut.mastH = mast; if (gain !== undefined) ut.gain = gain;
  if (field('Ansvarlig')) ut.owner = field('Ansvarlig').slice(0, 40); 
  // Tidligere appversjoner gjentok feltene i merknaden («Strøm: … · Bruk: …»). Den linja lagres ikke.
  const egen = note.split('\n').filter((l) => !/^(Utstyr: .* · )?Strøm: .* · Bruk: /.test(l)).join('\n').trim(); if (egen) ut.note = egen.slice(0, 200);
  const p = (field('Posisjon') || field('Ny posisjon')).split(/[,\s]+/).filter(Boolean).map(Number);
  const pos = p.length >= 2 && p.slice(0, 2).every(Number.isFinite) && p[0] >= 57.7 && p[0] <= 81 && p[1] >= 4 && p[1] <= 34 ? p.slice(0, 2) : null;
  return { props: ut, pos, posTekst: field('Posisjon') || field('Ny posisjon'), id: field('Node-ID'), handling: field('Hva skal gjøres') };
};
