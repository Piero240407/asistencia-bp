/* Simulación determinista de una quincena completa. Uso: node simulate.js */
const R = require('./src/rules.js');
const assert = require('node:assert/strict');

let seed = 2026; // PRNG reproducible
const rnd = () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// [prob. puntual, prob. tolerancia] (el resto llega tarde)
const perfiles = [
  { id: 'maria', name: 'María (puntual)', p: [0.95, 0.05] },
  { id: 'luis', name: 'Luis (ocasional)', p: [0.7, 0.2] },
  { id: 'juan', name: 'Juan (irregular)', p: [0.4, 0.3] },
  { id: 'carlos', name: 'Carlos (impuntual)', p: [0.1, 0.2] }
].map(w => ({ ...w, entry: '08:00', exit: '17:00' }));

const records = [];
const opts = { tolerance: 5, maxIncidents: 3 };
for (let day = 1; day <= 15; day++) {
  if ([0, 6].includes(new Date(2026, 2, day).getDay())) continue; // sin fines de semana
  for (const w of perfiles) {
    const x = rnd();
    const min = x < w.p[0] ? -Math.floor(rnd() * 10) : x < w.p[0] + w.p[1] ? 1 + Math.floor(rnd() * 5) : 6 + Math.floor(rnd() * 20);
    const r = R.punch(records, w, 'entry', new Date(2026, 2, day, 8, min));
    records.push(r.record);
    const salidaMin = rnd() < 0.2 ? -(5 + Math.floor(rnd() * 30)) : Math.floor(rnd() * 20);
    const s = R.punch(records, w, 'exit', new Date(2026, 2, day, 17, salidaMin));
    records[records.indexOf(r.record)] = s.record;
  }
}

console.log('Simulación Quincena 1 – marzo 2026 (10 días hábiles, 4 trabajadores)\n');
console.log('Trabajador'.padEnd(22), 'Punt Tol Tard Inc Desay S.Temp  Estado');
for (const w of perfiles) {
  const mine = records.filter(r => r.workerId === w.id), s = R.summarize(mine);
  const estado = s.incidents >= 3 ? 'SIN DESAYUNO' : s.incidents === 2 ? 'EN RIESGO' : 'OK';
  console.log(w.name.padEnd(22), String(s.punctual).padStart(4), String(s.tolerance).padStart(3), String(s.late).padStart(4),
    String(s.incidents).padStart(3), String(s.breakfasts).padStart(5), String(s.earlyExits).padStart(6), ' ', estado);
}

// Invariantes que SIEMPRE deben cumplirse
const ids = new Set(records.map(r => r.id));
assert.equal(ids.size, records.length, 'un registro por trabajador y día');
for (const w of perfiles) {
  let inc = 0;
  for (const r of records.filter(r => r.workerId === w.id).sort((a, b) => a.date.localeCompare(b.date))) {
    if (r.incident) inc++;
    if (r.type === 'late') assert.equal(r.breakfast, false, 'tardanza nunca recibe desayuno');
    if (r.type === 'tolerance') assert.equal(r.breakfast, inc < 3, 'tolerancia: desayuno solo si incidencia < 3');
    if (r.type === 'punctual') assert.equal(r.breakfast, true, 'puntual siempre con desayuno');
  }
}
console.log('\n✔ Invariantes verificados sobre', records.length, 'marcaciones');
