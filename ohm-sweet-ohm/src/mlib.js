// Ayudas para escribir misiones (compartidas por todos los archivos de misiones)
import { CATALOG } from './sim.js';

export const msg = (text, extra = {}) => ({ t: 'msg', who: 'them', text, ...extra });
export const lola = text => ({ t: 'msg', who: 'lola', text });
export const img = d => ({ t: 'img', draw: d });
export const card = () => ({ t: 'card' });
export const goal = (text, done, extra = {}) => ({ t: 'goal', text, done, ...extra });
export const ask = o => ({ t: 'ask', ...o });
export const fill = slot => ({ t: 'fill', slot });
export const unlock = (...ids) => ({ t: 'do', fn: c => ids.length ? ids.forEach(i => c.locked.delete(i)) : c.locked.clear() });
export const labelSlots = ids => Object.fromEntries(ids.map(id => ['W_' + id, { label: 'Potencia ' + lc(CATALOG[id].name), src: { label: id }, unit: 'W', d: 0 }]));
export const lc = s => /^[A-ZÁÉÍÓÚ]{2}/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1);
export const ART = { horno: 'el horno', vitro: 'la vitrocerámica', nevera: 'la nevera', microondas: 'el microondas', lavadora: 'la lavadora', termo: 'el termo eléctrico', tele: 'la tele', router: 'el router', estufa: 'la estufa', bombilla: 'la bombilla', secador: 'el secador', hervidor: 'el hervidor', pc: 'el PC', monitor: 'el monitor', radiador: 'el radiador', calefactor: 'el calefactor', cargador: 'el cargador', grabadora: 'la grabadora', foco: 'el foco', lampara: 'la lámpara' };
export const art = id => ART[id] || lc(CATALOG[id].name);
export const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
export const labelsGoal = (ids, where) => goal(c => `Lee las etiquetas (Q) de: ${ids.map(i => lc(CATALOG[i].name)).join(', ')}${where ? ' (' + where + ')' : ''} · ${ids.filter(i => c.slots['W_' + i] != null).length}/${ids.length}`, c => ids.every(i => c.slots['W_' + i] != null));
export const sumW = (list, W) => list.reduce((s, id) => s + W[id], 0);
export const ALL_LIGHTS = ['salon', 'cocina', 'pasillo', 'dormitorio', 'bano', 'lavadero'];
export const BASE = ['router', 'tele', 'pc', 'monitor', 'estufa', 'cargador', 'nevera', 'microondas', 'hervidor', 'horno', 'vitro', 'secador', 'lavadora', 'termo'];
export function baseHouse(sim, { lights = true } = {}) {
  for (const id of BASE) sim.appl[id].present = true;
  sim.appl.nevera.on = true; sim.appl.router.on = true;
  if (lights) for (const r of ALL_LIGHTS) sim.appl['luz_' + r].on = true;
}
export const E12 = [100, 150, 220, 330, 470, 680, 1000, 1500, 2200, 3300, 4700];