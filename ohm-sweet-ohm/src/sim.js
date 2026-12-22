// Modelo eléctrico simplificado: todo como continua equivalente a 230 V
// 1 s real = 1 min simulado.
export const V = 230;

export const CIRCUITS = {
  C1: { name: 'C1 · Iluminación', In: 10, cable: 1.5, adm: 14, color: '#FFD43B', hex: 0xFFD43B },
  C2: { name: 'C2 · Enchufes de uso general', In: 16, cable: 2.5, adm: 20, color: '#4dabf7', hex: 0x4dabf7 },
  C3: { name: 'C3 · Cocina y horno', In: 25, cable: 6, adm: 34, color: '#ff6b6b', hex: 0xff6b6b },
  C4: { name: 'C4 · Lavadora, lavavajillas y termo', In: 20, cable: 4, adm: 26, color: '#b197fc', hex: 0xb197fc },
  C5: { name: 'C5 · Baño y enchufes de cocina', In: 16, cable: 2.5, adm: 20, color: '#51cf66', hex: 0x51cf66 },
};
export const CIRCUIT_IDS = ['C1', 'C2', 'C3', 'C4', 'C5'];

// Catálogo base (valores típicos de ejemplo)
export const CATALOG = {
  luz_salon: { name: 'Luz del salón', W: 9, c: 'C1', leak: 0, room: 'salon', kind: 'light' },
  luz_cocina: { name: 'Luz de la cocina', W: 9, c: 'C1', leak: 0, room: 'cocina', kind: 'light' },
  luz_pasillo: { name: 'Luz del pasillo', W: 9, c: 'C1', leak: 0, room: 'pasillo', kind: 'light' },
  luz_dormitorio: { name: 'Luz del dormitorio', W: 9, c: 'C1', leak: 0, room: 'dormitorio', kind: 'light' },
  luz_bano: { name: 'Luz del baño', W: 9, c: 'C1', leak: 0, room: 'bano', kind: 'light' },
  luz_lavadero: { name: 'Luz del lavadero', W: 9, c: 'C1', leak: 0, room: 'lavadero', kind: 'light' },
  bombilla: { name: 'Bombilla LED', W: 9, c: 'C1', leak: 0, room: 'pasillo' },
  router: { name: 'Router wifi', W: 10, c: 'C2', leak: 0, room: 'salon' },
  tele: { name: 'Tele', W: 150, c: 'C2', leak: 0.5, room: 'salon' },
  radiador: { name: 'Radiador de aceite', W: 1800, c: 'C2', leak: 0, room: 'salon' },
  lampara: { name: 'Lámpara vieja', W: 60, c: 'C2', leak: 0, room: 'salon' },
  pc: { name: 'PC gamer', W: 500, c: 'C2', leak: 1, room: 'dormitorio' },
  monitor: { name: 'Monitor', W: 40, c: 'C2', leak: 0.5, room: 'dormitorio' },
  sai: { name: 'SAI', W: 10, c: 'C2', leak: 0, room: 'salon' },
  nas: { name: 'Grabadora de cámaras', W: 25, c: 'C2', leak: 0, room: 'salon' },
  foco: { name: 'Foco de la terraza', W: 30, c: 'C2', leak: 0, room: 'terraza' },
  calefactor: { name: 'Calefactor', W: 1500, c: 'C2', leak: 0, room: 'dormitorio' },
  estufa: { name: 'Estufa', W: 2000, c: 'C2', leak: 0, room: 'dormitorio' },
  cargador: { name: 'Cargador de móvil', W: 20, c: 'C2', leak: 0, room: 'dormitorio', plate: 'Entrada: 230 V~ 50 Hz · Salida: 5 V⎓ 2 A' },
  nevera: { name: 'Nevera', W: 200, c: 'C5', leak: 1, room: 'cocina' },
  microondas: { name: 'Microondas', W: 900, c: 'C5', leak: 1, room: 'cocina' },
  hervidor: { name: 'Hervidor', W: 2000, c: 'C5', leak: 0, room: 'cocina' },
  horno: { name: 'Horno', W: 2200, c: 'C3', leak: 1, room: 'cocina' },
  vitro: { name: 'Vitrocerámica', W: 2800, c: 'C3', leak: 1, room: 'cocina' },
  secador: { name: 'Secador', W: 1900, c: 'C5', leak: 0, room: 'bano' },
  lavadora: { name: 'Lavadora', W: 2000, c: 'C4', leak: 1.5, room: 'lavadero' },
  termo: { name: 'Termo eléctrico', W: 1500, c: 'C4', leak: 1, room: 'lavadero' },
};

export function tripTimeMin(ratio) {
  // Curva C simplificada (tabla de la spec)
  if (ratio <= 1.13) return Infinity;
  if (ratio <= 1.45) return 30 - 10 * (ratio - 1.13) / 0.32; // 30 → 20 min
  return Math.max(1, Math.min(10, 10 * Math.pow(1.45 / ratio, 2))); // 10 → 1 min
}

export class Sim {
  constructor() {
    this.listeners = [];
    this.reset();
  }
  on(fn) { this.listeners.push(fn); }
  emit(ev, data) { for (const f of this.listeners) f(ev, data); }

  reset(opts = {}) {
    this.appl = {};
    for (const [id, a] of Object.entries(CATALOG)) {
      this.appl[id] = { id, ...a, on: false, present: a.kind === 'light', fault: null, faultLeak: 0 };
    }
    this.circ = {};
    for (const id of CIRCUIT_IDS) {
      this.circ[id] = { id, In: CIRCUITS[id].In, cableIn: CIRCUITS[id].adm, on: true, heat: 0, I: 0, ratio: 0, temp: 25, trip: null, live: false };
    }
    this.iga = { In: 40, on: true, heat: 0, I: 0, trip: null };
    this.id = { on: true, leak: 0, va: 0, vuelve: 0, trip: null };
    this.gridDown = false;
    this.earth = { ok: true, R: 40 };
    this.ups = { present: false, on: true, Wh: 108, cap: 108, eff: 0.85, maxW: 600, overload: false, onBatt: false, load: 0 };
    this.cont = { contracted: opts.contracted || 3.45, overMin: 0, cut: false, demandW: 0 };
    this.price = opts.price ?? 0.15;
    this.pricePower = opts.pricePower ?? 0.10;
    this.minutes = opts.startMin ?? 18 * 60;
    this.kWh = 0; this.costEnergy = 0; this.costPower = 0;
    this.P = 0; this.Itot = 0;
    this.paused = false;
    this.events = [];
    this.applEnergy = {};
  }

  supplyOK() { return !this.gridDown && this.iga.on && this.id.on && !this.cont.cut; }
  isLive(cid) { return this.supplyOK() && this.circ[cid].on; }
  working(aid) {
    const a = this.appl[aid];
    if (!a || !a.present || !a.on || a.unplugged || a.fault === 'fundida') return false;
    if (this.isLive(a.c)) return !(a.ups && this.ups.present && this.ups.overload);
    return !!(a.ups && this.ups.present && this.ups.on && !this.ups.overload && this.ups.Wh > 0);
  }

  // Corriente "de diseño" de cada circuito con lo que está encendido (aunque no haya tensión)
  demandI(cid) {
    let W = 0;
    for (const a of Object.values(this.appl)) if (a.present && a.on && !a.unplugged && a.c === cid && a.fault !== 'short') W += a.W;
    return W / V;
  }
  demandW() {
    let W = 0;
    for (const a of Object.values(this.appl)) if (a.present && a.on && !a.unplugged && a.fault !== 'short') W += a.W;
    return W;
  }

  setLever(which, up) {
    if (which === 'IGA') { this.iga.on = up; if (up) { this.iga.trip = null; } }
    else if (which === 'ID') { this.id.on = up; if (up) this.id.trip = null; }
    else { const c = this.circ[which]; c.on = up; if (up) { c.trip = null; } }
    // al rearmar, se comprueba al instante si hay cortocircuito o fuga
    this.step(0);
  }

  testID() { // botón T: simula una fuga
    if (this.id.on && this.iga.on && !this.cont.cut) {
      this.id.on = false; this.id.trip = 'test';
      this.emit('trip', { what: 'ID', kind: 'test' });
    }
  }

  step(dtMin) {
    if (this.paused) dtMin = 0;
    const supply = this.supplyOK();
    let Ptot = 0, Itot = 0, leak = 0;

    // 1) circuitos
    for (const cid of CIRCUIT_IDS) {
      const c = this.circ[cid];
      c.live = supply && c.on;
      let W = 0, short = false;
      if (c.live) {
        for (const a of Object.values(this.appl)) {
          if (!a.present || a.unplugged || a.c !== cid) continue;
          if (a.fault === 'chassis' && this.earth.ok) leak += 230 / this.earth.R * 1000; // fase en la carcasa: la corriente se va por la tierra
          if (!a.on || a.fault === 'fundida') continue;
          if (a.fault === 'short') short = true;
          else W += a.W;
          leak += a.leak + (a.faultLeak || 0);
        }
      }
      c.I = W / V;
      c.W = W;
      if (short) {
        c.I = 80 * c.In; // cortocircuito: muchísima corriente
        c.on = false; c.trip = 'magnetic'; c.heat = 0; c.live = false; c.I = 0; c.W = 0;
        this.emit('trip', { what: cid, kind: 'magnetic' });
        continue;
      }
      c.ratio = c.I / c.In;
      if (c.ratio >= 10) { c.on = false; c.trip = 'magnetic'; c.heat = 0; this.emit('trip', { what: cid, kind: 'magnetic' }); c.live = false; c.I = 0; c.W = 0; continue; }
      const tt = tripTimeMin(c.ratio);
      if (isFinite(tt)) c.heat += dtMin / tt;
      else c.heat = Math.max(0, c.heat - dtMin / 10);
      if (c.heat >= 1) { c.on = false; c.trip = 'thermal'; c.heat = 0; c.live = false; this.emit('trip', { what: cid, kind: 'thermal' }); c.I = 0; c.W = 0; continue; }
      Ptot += c.W; Itot += c.I;
    }

    // 2) temperatura del cable: con su corriente admisible (orientativa) llega a 70 °C, el máximo del aislante de PVC
    for (const cid of CIRCUIT_IDS) {
      const c = this.circ[cid];
      const target = 25 + 45 * Math.pow(c.I / c.cableIn, 2);
      const k = 1 - Math.exp(-dtMin / 8);
      c.temp += (target - c.temp) * k;
    }

    // 2b) SAI: carga con red; sin red, da corriente desde la batería
    const U = this.ups;
    if (U.present) {
      let load = 0; for (const a of Object.values(this.appl)) if (a.ups && a.present && a.on && !a.unplugged) load += a.W;
      U.load = load;
      const wasOver = U.overload; U.overload = load > U.maxW;
      if (U.overload && !wasOver) this.emit('upsOver', { load });
      const mains = this.isLive('C2');
      if (mains) { if (U.onBatt) this.emit('upsBack', {}); U.onBatt = false; U.Wh = Math.min(U.cap, U.Wh + U.cap / 240 * dtMin); }
      else if (U.on && !U.overload) {
        if (!U.onBatt) { U.onBatt = true; U.tBatt = this.minutes; U.tEmpty = null; this.emit('upsBatt', {}); }
        if (U.Wh > 0) {
          const d = load / U.eff * dtMin / 60;
          // momento exacto en que se vacía (aunque el paso de tiempo sea largo)
          if (U.Wh - d <= 0) { U.tEmpty = this.minutes + (d > 0 ? dtMin * U.Wh / d : 0); U.Wh = 0; this.emit('upsEmpty', {}); } else U.Wh -= d;
        }
      }
    }
    // 3) diferencial (compara lo que va y lo que vuelve)
    this.id.leak = supply ? leak : 0;
    this.id.va = supply ? Itot + leak / 1000 : 0;
    this.id.vuelve = supply ? Itot : 0;
    if (supply && leak >= 30) {
      this.id.on = false; this.id.trip = 'leak'; this.emit('trip', { what: 'ID', kind: 'leak', leak });
    }

    // 4) IGA (mismas reglas que un PIA, In 40 A)
    this.iga.I = Itot;
    if (supply) {
      const r = Itot / this.iga.In;
      const tt = tripTimeMin(r);
      if (r >= 10) { this.iga.on = false; this.iga.trip = 'magnetic'; this.emit('trip', { what: 'IGA', kind: 'magnetic' }); }
      else {
        if (isFinite(tt)) this.iga.heat += dtMin / tt; else this.iga.heat = Math.max(0, this.iga.heat - dtMin / 10);
        if (this.iga.heat >= 1) { this.iga.on = false; this.iga.trip = 'thermal'; this.iga.heat = 0; this.emit('trip', { what: 'IGA', kind: 'thermal' }); }
      }
    }

    // 5) contador: potencia contratada
    const cont = this.cont;
    cont.demandW = this.demandW();
    if (!cont.cut) {
      if (Ptot > cont.contracted * 1000) {
        cont.overMin += dtMin;
        if (cont.overMin >= 5) { cont.cut = true; cont.overMin = 0; this.emit('cut', {}); }
      } else cont.overMin = 0;
    } else {
      // se rearma solo cuando ya no ve tanta carga (con el IGA bajado no ve ninguna)
      const seen = this.iga.on ? cont.demandW : 0;
      if (seen <= cont.contracted * 1000) { cont.overMin += dtMin; if (cont.overMin >= 1) { cont.cut = false; cont.overMin = 0; this.emit('restore', {}); } }
      else cont.overMin = 0;
    }

    if (!this.supplyOK()) { Ptot = 0; Itot = 0; for (const cid of CIRCUIT_IDS) { this.circ[cid].I = 0; this.circ[cid].W = 0; this.circ[cid].live = false; } }

    this.P = Ptot; this.Itot = Itot;

    // 6) energía y coste
    const dh = dtMin / 60;
    this.kWh += Ptot / 1000 * dh;
    this.costEnergy += Ptot / 1000 * dh * this.price;
    this.costPower += cont.contracted * this.pricePower * dtMin / 1440;
    for (const a of Object.values(this.appl)) {
      if (this.working(a.id) && a.fault !== 'short') this.applEnergy[a.id] = (this.applEnergy[a.id] || 0) + a.W / 1000 * dh;
    }
    this.minutes += dtMin;
  }

  get cost() { return this.costEnergy + this.costPower; }
  clock() {
    const m = Math.floor(this.minutes) % 1440;
    return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  }
}
