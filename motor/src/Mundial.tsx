// El mundial y los fichajes: tablas de pilotos y constructores, distancia entre rivales, reparto de puntos, campeón, mercado, contrato, oficial y llamada.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Fondo, H, Imagen, LETRA, TITULAR, W, lineal, muelle, suave, useTema} from './comun';
import {Vehiculo as Veh} from './Carreras';
import {FondoEquipo} from './Equipos';
import {Cara, Escudo, Mono, ORO, Titulo, cabe, fmt, oscurece, sobre} from './Piezas';
import {Fx} from './Relato';
import {PlanoCampeon, PlanoContrato, PlanoDistancia, PlanoLlamada, PlanoMercado, PlanoOficial, PlanoRepartoPuntos, PlanoTablaConstructores, PlanoTablaPilotos} from './tipos';

const ordenar = (v: number[]) => { const o = v.map((_, i) => i).sort((a, b) => v[b] - v[a] || a - b); return v.map((_, i) => o.indexOf(i)); };

const Cabezal: React.FC<{titulo: string; sub?: string; f: number; logo?: PlanoTablaPilotos['logo']}> = ({titulo, sub, f, logo}) => {
  const t = useTema(), k = muelle(f, 0, 1.4);
  return (
    <div style={{position: 'absolute', left: 160, width: 1600, top: 34 - (1 - k) * 200, height: 130, display: 'flex', alignItems: 'center', gap: 30}}>
      <div style={{width: 18, height: 100, background: t.acento, transform: 'skewX(-12deg)'}} /><div style={{width: 18, height: 100, background: '#fff', transform: 'skewX(-12deg)', marginLeft: -18}} />
      <div style={{flex: 1}}><div style={{fontFamily: TITULAR, fontSize: cabe(titulo, 1150, 84), lineHeight: 1, color: '#fff', whiteSpace: 'nowrap'}}>{titulo.toUpperCase()}</div>{sub ? <div style={{fontFamily: LETRA, fontWeight: 900, fontSize: 34, color: '#b9b5bf', marginTop: 6}}>{sub}</div> : null}</div>
      {logo ? <Escudo logo={logo} w={230} h={104} /> : null}
    </div>
  );
};
const FONDO_TV = 'radial-gradient(ellipse at 50% 20%, #34303f 0%, #17151c 60%, #0d0c11 100%)';

// ---------- Mundial de pilotos: hasta 10 filas con cara, escudería, victorias, distancia al líder y puntos ----------
export const TablaPilotos: React.FC<{p: PlanoTablaPilotos; f: number}> = ({p, f}) => {
  const n = p.filas.length, h = Math.min(132, 820 / n), y0 = 200 + (820 - n * h) / 2, k = p.cambia === undefined ? 1 : suave(f, p.cambia, p.cambia + 34);
  const antes = p.filas.map((r) => (p.cambia === undefined ? r.puntos : r.antes ?? r.puntos)), a = ordenar(antes), b = ordenar(p.filas.map((r) => r.puntos));
  const vals = p.filas.map((r, i) => antes[i] + (r.puntos - antes[i]) * k), lider = Math.max(...vals), medio = [...p.filas.map((r) => r.puntos), ...antes].some((v) => !Number.isInteger(v));
  const num = (v: number) => fmt(medio ? Math.round(v * 2) / 2 : Math.round(v));
  return (
    <AbsoluteFill style={{background: FONDO_TV, overflow: 'hidden'}}>
      <Cabezal titulo={p.titulo ?? 'Mundial de pilotos'} sub={p.sub} f={f} logo={p.logo} />
      {p.filas.map((r, i) => {
        const pos = a[i] + (b[i] - a[i]) * k, e = muelle(f, 6 + (n - 1 - a[i]) * 3, 1.5), salto = a[i] - b[i], mueve = k > 0 && k < 1 && salto > 0, ult = Math.round(pos) + 1, H1 = h - 10, brilla = r.destaca ? (Math.sin(f / 7) + 1) / 2 : 0;
        return (
          <div key={i} style={{position: 'absolute', left: 160 - (1 - e) * 2000, top: y0 + pos * h, width: 1600, height: H1, display: 'flex', alignItems: 'center', zIndex: mueve ? 5 : r.destaca ? 4 : 1, transform: `scale(${mueve ? 1.035 : 1})`, background: `linear-gradient(90deg, ${r.color} 0%, ${oscurece(r.color, 0.5)} 34%, #26232c 62%)`,
            borderRadius: 14, overflow: 'hidden', boxShadow: r.destaca ? `0 0 0 5px ${ORO}, 0 0 ${20 + 26 * brilla}px ${ORO}88` : '0 8px 18px rgba(0,0,0,0.35)', fontFamily: TITULAR, color: '#fff'}}>
            <div style={{width: 110, height: '100%', background: ult === 1 ? ORO : '#fff', color: '#17151c', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: H1 * 0.66, clipPath: 'polygon(0 0,100% 0,82% 100%,0 100%)'}}>{ult}</div>
            <div style={{width: 66, textAlign: 'center', fontSize: H1 * 0.34, color: salto > 0 ? '#59e08a' : '#ff7a7a'}}>{p.cambia !== undefined && k === 1 && salto ? `${salto > 0 ? '▲' : '▼'}${Math.abs(salto)}` : ''}</div>
            <Cara img={r.img} nombre={r.nombre} color={r.color} lado={H1 - 10} redonda />
            <div style={{flex: 1, paddingLeft: 24, fontSize: cabe(r.nombre, 480, H1 * 0.54), whiteSpace: 'nowrap', textShadow: '0 3px 6px rgba(0,0,0,0.5)'}}>{r.nombre.toUpperCase()}</div>
            {r.bandera ? <div style={{width: H1 * 0.72, height: H1 * 0.48, marginRight: 22, border: '2px solid rgba(255,255,255,0.6)', borderRadius: 4, overflow: 'hidden'}}><Imagen img={r.bandera} style={{objectFit: 'cover'}} /></div> : null}
            <Escudo logo={r.logo} nombre={r.escuderia ?? ''} w={210} h={H1 - 16} borde={0} style={{padding: '6px 12px'}} />
            <div style={{width: 130, textAlign: 'center', fontSize: H1 * 0.4, opacity: lineal(f, 24, 32)}}>{r.victorias !== undefined ? <>{r.victorias}<span style={{fontFamily: LETRA, fontWeight: 900, fontSize: 24, marginLeft: 5, opacity: 0.7}}>VIC</span></> : null}</div>
            <div style={{width: 140, textAlign: 'center', fontSize: H1 * 0.36, color: '#b9b5bf'}}>{pos < 0.5 ? 'LÍDER' : `-${num(lider - vals[i])}`}</div>
            <div style={{width: 210, height: '100%', background: r.destaca ? ORO : '#fff', color: '#17151c', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: H1 * 0.64, clipPath: 'polygon(14% 0,100% 0,100% 100%,0 100%)'}}>{num(vals[i] * suave(f, 8, 30))}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- Mundial de constructores: cada fila es del color del equipo, con su logo y lo que suma cada piloto ----------
export const TablaConstructores: React.FC<{p: PlanoTablaConstructores; f: number}> = ({p, f}) => {
  const t = useTema();
  const n = p.filas.length, h = Math.min(168, 830 / n), y0 = 200 + (830 - n * h) / 2, k = p.cambia === undefined ? 1 : suave(f, p.cambia, p.cambia + 34);
  const antes = p.filas.map((r) => (p.cambia === undefined ? r.puntos : r.antes ?? r.puntos)), a = ordenar(antes), b = ordenar(p.filas.map((r) => r.puntos)), max = Math.max(...p.filas.map((r) => r.puntos), ...antes, 1);
  return (
    <AbsoluteFill style={{background: FONDO_TV, overflow: 'hidden'}}>
      <Cabezal titulo={p.titulo ?? 'Mundial de constructores'} sub={p.sub} f={f} logo={p.logo} />
      {p.filas.map((r, i) => {
        const pos = a[i] + (b[i] - a[i]) * k, e = muelle(f, 6 + (n - 1 - a[i]) * 4, 1.5), v = (antes[i] + (r.puntos - antes[i]) * k) * suave(f, 10, 36), H1 = h - 12, sube = k > 0 && k < 1 && b[i] < a[i], c = sobre(r.color);
        const sitio = r.pilotos?.length && H1 > 70, total = Math.max(1, (r.pilotos ?? []).reduce((s, q) => s + q.puntos, 0));
        return (
          <div key={i} style={{position: 'absolute', left: 160 + (1 - e) * 2000, top: y0 + pos * h, width: 1600, height: H1, zIndex: sube ? 5 : r.destaca ? 4 : 1, transform: `scale(${sube ? 1.035 : 1})`, background: `linear-gradient(100deg, ${r.color} 0%, ${r.color} 60%, ${oscurece(r.color, 0.72)} 100%)`,
            borderRadius: 16, overflow: 'hidden', boxShadow: r.destaca ? `0 0 0 6px ${ORO}` : '0 8px 18px rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', fontFamily: TITULAR, color: c}}>
            <div style={{position: 'absolute', left: 900, top: -60, width: 60, height: 400, background: r.color2 ?? '#16141a', opacity: 0.35, transform: 'rotate(18deg)'}} /><div style={{position: 'absolute', left: 990, top: -60, width: 26, height: 400, background: r.color2 ?? '#16141a', opacity: 0.35, transform: 'rotate(18deg)'}} />
            <div style={{width: 120, height: '100%', background: Math.round(pos) === 0 ? ORO : '#17151c', color: Math.round(pos) === 0 ? '#17151c' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: H1 * 0.62, clipPath: 'polygon(0 0,100% 0,80% 100%,0 100%)', zIndex: 1}}>{Math.round(pos) + 1}</div>
            <Escudo logo={r.logo} nombre={r.nombre} w={Math.min(330, H1 * 2.5)} h={H1 - 18} borde={0} style={{marginLeft: 12, zIndex: 1}} />
            <div style={{flex: 1, paddingLeft: 30, zIndex: 1}}>
              <div style={{fontSize: cabe(r.nombre, 620, H1 * (sitio ? 0.42 : 0.5)), lineHeight: 1, whiteSpace: 'nowrap'}}>{r.nombre.toUpperCase()}</div>
              {sitio ? (
                <div style={{display: 'flex', gap: 12, marginTop: 8, width: 120 + 560 * (r.puntos / max), minWidth: 420, height: H1 * 0.34, opacity: lineal(f, 26, 36)}}>
                  {r.pilotos!.map((q, j) => <div key={j} style={{flexGrow: Math.max(0.35, q.puntos / total), flexBasis: 0, background: j ? 'rgba(255,255,255,0.92)' : t.tinta, color: j ? t.tinta : '#fff', border: `3px solid ${t.tinta}`, boxSizing: 'border-box', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '0 14px', fontSize: Math.min(30, H1 * 0.23), whiteSpace: 'nowrap', overflow: 'hidden'}}><span>{q.nombre}</span><span>{fmt(q.puntos)}</span></div>)}
                </div>
              ) : null}
            </div>
            <div style={{width: 280, textAlign: 'right', paddingRight: 40, fontSize: H1 * 0.7, zIndex: 1, color: '#fff', WebkitTextStroke: `10px ${t.tinta}`, paintOrder: 'stroke fill'}}>{fmt(Number.isInteger(r.puntos) && Number.isInteger(antes[i]) ? Math.round(v) : v)}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- Distancia: dos rivales avanzan por su carril según los puntos; en medio, lo que les separa ----------
export const Distancia: React.FC<{p: PlanoDistancia; f: number}> = ({p, f}) => {
  const t = useTema();
  let i = 0;
  p.etapas.forEach((e, j) => { if (j && f >= e.entra) i = j; });
  const e = p.etapas[i], q = p.etapas[i - 1] ?? {izq: 0, der: 0}, k = suave(f, i ? e.entra : 8, (i ? e.entra : 8) + 22), vi = q.izq + (e.izq - q.izq) * k, vd = q.der + (e.der - q.der) * k;
  const max = Math.max(...p.etapas.flatMap((x) => [x.izq, x.der]), 1), min = p.desde_puntos ?? 0, X = (v: number) => 470 + 1130 * Math.max(0, (v - min) / (max - min || 1)), dif = Math.abs(e.izq - e.der);
  const carril = (r: PlanoDistancia['izq'], v: number, y: number) => (
    <>
      <Cara img={r.img} nombre={r.nombre} color={r.color} lado={210} style={{position: 'absolute', left: 80, top: y + 5}} />
      <div style={{position: 'absolute', left: 330, right: 0, top: y, height: 220, background: '#4b4853', borderTop: `8px solid ${t.tinta}`, borderBottom: `8px solid ${t.tinta}`, boxSizing: 'border-box'}}><div style={{position: 'absolute', left: 0, right: 0, top: 97, height: 8, backgroundImage: 'linear-gradient(90deg,#fff 55%,transparent 0)', backgroundSize: '110px 8px', opacity: 0.6}} /></div>
      <div style={{position: 'absolute', left: 330, width: X(v) - 380, top: y + 82, height: 56, background: r.color, opacity: 0.75, borderRadius: '0 28px 28px 0'}} />
      <div style={{position: 'absolute', left: X(v) - 110, top: y + 50}}><Veh color={r.color} largo={250} /></div>
      <div style={{position: 'absolute', left: X(v) + 165, top: y + 50, fontFamily: TITULAR, fontSize: 104, lineHeight: '120px', color: '#fff', WebkitTextStroke: `12px ${t.tinta}`, paintOrder: 'stroke fill'}}>{Math.round(vi === v ? vi : v)}</div>
      <div style={{position: 'absolute', left: 350, top: y + 16, fontFamily: TITULAR, fontSize: 42, color: '#fff'}}>{r.nombre.toUpperCase()}</div>
      {r.logo ? <Escudo logo={r.logo} w={130} h={64} borde={3} style={{position: 'absolute', left: 350, top: y + 142, padding: 6}} /> : null}
    </>
  );
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Fondo /><Titulo texto={p.titulo} f={f} y={130} />
      {carril(p.izq, vi, 270)}{carril(p.der, vd, 690)}
      <div style={{position: 'absolute', left: 0, right: 0, top: 500, height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 34}}>
        {e.texto ? <div style={{background: t.tinta, color: '#fff', fontFamily: TITULAR, fontSize: cabe(e.texto, 600, 58), padding: '14px 30px 4px', borderRadius: 14}}>{e.texto.toUpperCase()}</div> : null}
        <div style={{background: ORO, color: t.tinta, border: `7px solid ${t.tinta}`, fontFamily: TITULAR, fontSize: 84, lineHeight: 1, padding: '16px 40px 4px', borderRadius: 20, opacity: k > 0.7 ? 1 : 0, transform: `scale(${muelle(f, (i ? e.entra : 8) + 16)}) rotate(-2deg)`}}>{dif ? `${fmt(dif)} PUNTO${dif === 1 ? '' : 'S'}` : 'EMPATADOS'}</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Reparto de puntos: cuánto vale cada puesto en esa época ----------
export const RepartoPuntos: React.FC<{p: PlanoRepartoPuntos; f: number}> = ({p, f}) => {
  const t = useTema(), n = p.sistema.length, w = Math.min(230, 1720 / n), max = Math.max(...p.sistema);
  return (
    <AbsoluteFill>
      <Fondo /><Titulo texto={p.titulo} f={f} />
      {p.sistema.map((v, i) => {
        const k = muelle(f, 8 + i * 3, 1.3), h = 190 + 420 * (v / max), m = p.marca === i + 1 && f >= p.entra, c = [ORO, '#C9CDD3', '#D08B4C'][i] ?? t.papel;
        return (
          <div key={i} style={{position: 'absolute', left: W / 2 + (i - n / 2) * w + 8, width: w - 16, bottom: 110 - (1 - k) * 800, height: h, background: c, border: `6px solid ${t.tinta}`, borderRadius: 18, boxSizing: 'border-box', textAlign: 'center', fontFamily: TITULAR, color: t.tinta, overflow: 'visible', boxShadow: m ? `0 0 0 10px ${t.acento}` : '0 12px 0 rgba(0,0,0,0.16)', opacity: p.marca && f >= p.entra && !m ? 0.45 : 1, transform: `scale(${m ? 1 + 0.06 * muelle(f, p.entra) : 1})`, transformOrigin: '50% 100%'}}>
            <div style={{fontSize: Math.min(96, w * 0.5), lineHeight: 1, marginTop: 22}}>{v}</div><div style={{fontFamily: LETRA, fontWeight: 900, fontSize: 24}}>PTS</div>
            <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, background: t.tinta, color: '#fff', fontSize: 44, padding: '8px 0 0'}}>{i + 1}º</div>
            {m && p.nombre ? <div style={{position: 'absolute', left: '50%', top: -90, transform: `translateX(-50%) scale(${muelle(f, p.entra)})`, background: t.acento, color: sobre(t.acento), border: `5px solid ${t.tinta}`, borderRadius: 12, fontSize: 46, padding: '8px 22px 0', whiteSpace: 'nowrap'}}>{p.nombre.toUpperCase()}</div> : null}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- Campeón del mundo ----------
export const Campeon: React.FC<{p: PlanoCampeon; f: number}> = ({p, f}) => {
  const t = useTema(), k = muelle(f, 4, 1.1);
  return (
    <AbsoluteFill style={{background: p.color, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: -400, top: -860, width: 2720, height: 2720, borderRadius: '50%', background: `repeating-conic-gradient(${oscurece(p.color, 0.72)} 0 9deg, ${p.color} 9deg 18deg)`, transform: `rotate(${f * 0.35}deg)`}} />
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 32% 50%, rgba(255,230,140,0.6), rgba(0,0,0,0.35) 70%)'}} />
      <Fx fx={['confeti']} f={f} />
      <div style={{position: 'absolute', left: 130, bottom: 0, width: 800, height: 960, transform: `translateY(${(1 - k) * 900}px)`}}>{p.img ? <Imagen img={p.img} style={{objectFit: 'contain', objectPosition: '50% 100%', filter: 'drop-shadow(0 0 5px #fff) drop-shadow(0 18px 22px rgba(0,0,0,0.45))'}} /> : <Mono color={p.color} color2={p.color2} logo={p.logo} nombre={p.nombre} alto={860} casco style={{margin: '90px auto 0'}} />}</div>
      <div style={{position: 'absolute', left: 960, width: 880, top: 120, textAlign: 'center', fontFamily: TITULAR}}>
        <div style={{fontSize: 290, lineHeight: 0.95, color: ORO, WebkitTextStroke: `26px ${t.tinta}`, paintOrder: 'stroke fill', transform: `scale(${muelle(f, 10)})`}}>{p.anio}</div>
        <div style={{display: 'inline-block', marginTop: 24, background: t.tinta, color: '#fff', fontSize: 84, lineHeight: 1, padding: '22px 40px 10px', borderRadius: 18, border: `7px solid ${ORO}`, transform: `scale(${muelle(f, 18)}) rotate(-2deg)`, whiteSpace: 'nowrap'}}>{p.texto ?? 'CAMPEÓN DEL MUNDO'}</div>
        <div style={{marginTop: 44, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 30, transform: `scale(${muelle(f, 28)})`}}>
          <Escudo logo={p.logo} nombre={p.escuderia ?? ''} w={340} h={150} />{p.puntos ? <div style={{background: '#fff', color: t.tinta, border: `5px solid ${t.tinta}`, borderRadius: 22, height: 150, boxSizing: 'border-box', padding: '18px 36px', fontSize: 100, lineHeight: 1}}>{fmt(p.puntos)}<span style={{fontSize: 40, marginLeft: 10}}>PTS</span></div> : null}
        </div>
        <div style={{marginTop: 34, fontSize: cabe(p.nombre, 860, 120), color: '#fff', WebkitTextStroke: `14px ${t.tinta}`, paintOrder: 'stroke fill', opacity: lineal(f, 34, 42), whiteSpace: 'nowrap'}}>{p.nombre.toUpperCase()}</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Mercado: garajes con sus dos asientos; los pilotos saltan de uno a otro ----------
export const Mercado: React.FC<{p: PlanoMercado; f: number}> = ({p, f}) => {
  const t = useTema(), n = p.equipos.length, w = Math.min(600, 1760 / n), L = Math.min(220, w * 0.42), xE = (e: number) => W / 2 + (e - (n - 1) / 2) * w;
  // sitio de cada piloto tras cada movimiento: equipo y asiento (-1 = fuera)
  type S = {e: number; s: number};
  const est: Record<string, S> = {};
  p.equipos.forEach((q, e) => (q.pilotos ?? []).forEach((r, s) => { est[r.nombre] = {e, s}; }));
  const datos = p.equipos.flatMap((q, e) => (q.pilotos ?? []).map((r) => ({...r, e})));
  (p.nuevos ?? []).forEach((r) => { est[r.nombre] = {e: -1, s: 0}; datos.push({...r, e: -1}); });
  const punto = (q: S): [number, number] => (q.e < 0 ? [W / 2, 1300] : [xE(q.e) + (q.s % 2 ? 1 : -1) * L * 0.56, 560 + Math.floor(q.s / 2) * 250]);
  const pos: Record<string, {x: number; y: number; vuela: number; e: number}> = {};
  datos.forEach((r) => { const [x, y] = punto(est[r.nombre]); pos[r.nombre] = {x, y, vuela: 0, e: est[r.nombre].e}; });
  p.movimientos.forEach((m) => {
    if (!est[m.piloto]) return;
    const de = {...est[m.piloto]};
    est[m.piloto] = {e: -1, s: 0};
    let s = 0;
    if (m.a >= 0) while (Object.values(est).some((q) => q.e === m.a && q.s === s)) s++;
    est[m.piloto] = {e: m.a, s};
    const k = suave(f, m.entra, m.entra + 22);
    if (f < m.entra) return;
    const [x0, y0] = punto(de), [x1, y1] = punto(est[m.piloto]);
    pos[m.piloto] = {x: x0 + (x1 - x0) * k, y: y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * 230, vuela: Math.sin(k * Math.PI), e: k > 0.5 ? m.a : de.e};
  });
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Fondo /><Titulo texto={p.titulo} f={f} y={130} />
      {p.equipos.map((q, e) => {
        const k = muelle(f, e * 4, 1.4);
        return (
          <div key={e} style={{position: 'absolute', left: xE(e) - w / 2 + 14, top: 240 + (1 - k) * 1000, width: w - 28, height: 760, boxSizing: 'border-box', border: `8px solid ${t.tinta}`, borderRadius: 24, overflow: 'hidden', background: `linear-gradient(180deg, ${q.color} 0 190px, ${oscurece(q.color, 0.35)} 190px)`}}>
            <div style={{height: 190, display: 'flex', alignItems: 'center', justifyContent: 'center', borderBottom: `8px solid ${t.tinta}`, boxSizing: 'border-box'}}><Escudo logo={q.logo} nombre={q.nombre} w={Math.min(420, w - 80)} h={142} /></div>
            <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 170, background: '#8d8a96', borderTop: `8px solid ${t.tinta}`}} />
            <div style={{position: 'absolute', left: '50%', bottom: 28, transform: 'translateX(-50%)'}}><Veh color={q.color} largo={w * (t.vehiculo === 'moto' ? 0.42 : 0.52)} /></div>
            {[0, 1].map((s) => <div key={s} style={{position: 'absolute', left: (w - 44) / 2 + (s ? 1 : -1) * L * 0.56 - L / 2, top: 312 - L / 2, width: L, height: L, border: '6px dashed rgba(255,255,255,0.45)', borderRadius: L * 0.12, boxSizing: 'border-box'}} />)}
          </div>
        );
      })}
      {datos.map((r) => {
        const q = pos[r.nombre], c = p.equipos[q.e]?.color ?? '#8d8a96';
        return (
          <div key={r.nombre} style={{position: 'absolute', left: q.x - L / 2, top: q.y - L / 2, width: L, zIndex: q.vuela ? 8 : 2, transform: `scale(${muelle(f, 10 + (q.e + 1) * 4) * (1 + q.vuela * 0.35)}) rotate(${q.vuela * 8}deg)`}}>
            <Cara img={r.img} nombre={r.nombre} color={c} lado={L} style={{boxShadow: q.vuela ? `0 40px 40px rgba(0,0,0,0.4), 0 0 0 8px ${ORO}` : undefined}} />
            <div style={{position: 'relative', marginTop: -22, marginLeft: -10, marginRight: -10, background: t.tinta, color: '#fff', fontFamily: TITULAR, fontSize: cabe(r.nombre, L, 38), textAlign: 'center', borderRadius: 10, padding: '8px 4px 2px', whiteSpace: 'nowrap'}}>{r.nombre.toUpperCase()}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- Contrato: cláusulas que aparecen y firma que se escribe ----------
export const Contrato: React.FC<{p: PlanoContrato; f: number}> = ({p, f}) => {
  const t = useTema(), k = muelle(f, 0, 1.3), firma = suave(f, p.firma, p.firma + 26), n = p.clausulas.length;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <FondoEquipo c={p.color} c2={p.color2} f={f} />
      {p.img ? <div style={{position: 'absolute', right: 40 - (1 - k) * 900, bottom: 0, width: 620, height: 820}}><Imagen img={p.img} style={{objectFit: 'contain', objectPosition: '50% 100%', filter: 'drop-shadow(0 18px 24px rgba(0,0,0,0.4))'}} /></div> : null}
      <div style={{position: 'absolute', left: p.img ? 130 : 410, top: 50 + (1 - k) * 1100, width: 1100, height: 980, background: '#FBF7EC', border: `6px solid ${t.tinta}`, boxSizing: 'border-box', transform: 'rotate(-2deg)', boxShadow: '0 30px 60px rgba(0,0,0,0.4)', padding: '40px 70px'}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `6px solid ${t.tinta}`, paddingBottom: 24}}><div style={{fontFamily: TITULAR, fontSize: 96, lineHeight: 1, color: t.tinta}}>CONTRATO</div><Escudo logo={p.logo} nombre={p.escuderia ?? ''} w={330} h={130} /></div>
        {p.clausulas.map((c, i) => (
          <div key={i} style={{display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 20, height: Math.min(130, 480 / n), borderBottom: '3px dashed #cfc7b2', opacity: lineal(f, c.entra, c.entra + 5), transform: `translateX(${(1 - suave(f, c.entra, c.entra + 10)) * 60}px)`, paddingTop: 20, boxSizing: 'border-box'}}>
            <div style={{fontFamily: LETRA, fontWeight: 900, fontSize: 42, color: t.tinta, opacity: 0.7}}>{c.texto}</div><div style={{fontFamily: TITULAR, fontSize: cabe(c.valor, 540, 72), color: t.tinta, whiteSpace: 'nowrap'}}>{c.valor}</div>
          </div>
        ))}
        <div style={{position: 'absolute', left: 70, right: 70, bottom: 50, height: 190}}>
          <div style={{position: 'absolute', left: 0, bottom: 34, width: 620, height: 5, background: t.tinta}} /><div style={{position: 'absolute', left: 0, bottom: -6, fontFamily: LETRA, fontWeight: 900, fontSize: 26, color: t.tinta, opacity: 0.6}}>Firma del piloto</div>
          <div style={{position: 'absolute', left: 10, bottom: 40, width: 640, clipPath: `inset(-40px ${(1 - firma) * 100}% -40px 0)`, fontFamily: '"Segoe Script", cursive', fontWeight: 700, fontSize: cabe(p.nombre, 560, 88), color: '#1b3fae', transform: 'rotate(-4deg)', whiteSpace: 'nowrap'}}>{p.nombre}</div>
          {firma > 0 && firma < 1 ? <svg width={120} height={160} style={{position: 'absolute', left: firma * 560, bottom: 60}}><path d="M8 152 L22 112 L86 10 L112 28 L48 128Z" fill={p.color} stroke={t.tinta} strokeWidth={6} /><path d="M8 152 L22 112 L48 128Z" fill="#e8c9a0" stroke={t.tinta} strokeWidth={5} /></svg> : null}
          {p.sello && firma >= 1 ? <div style={{position: 'absolute', right: -20, bottom: 20, border: '10px solid #D62839', color: '#D62839', borderRadius: 18, fontFamily: TITULAR, fontSize: 66, padding: '12px 26px 0', transform: `rotate(-12deg) scale(${3 - 2 * lineal(f, p.firma + 28, p.firma + 34)})`, opacity: lineal(f, p.firma + 28, p.firma + 32)}}>{p.sello.toUpperCase()}</div> : null}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Oficial: anuncio del fichaje ----------
export const Oficial: React.FC<{p: PlanoOficial; f: number}> = ({p, f}) => {
  const t = useTema(), k = suave(f, p.entra, p.entra + 14), cinta = `${(p.cinta ?? p.titular).toUpperCase()}   •   `.repeat(8);
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: t.tinta}}>
      <div style={{position: 'absolute', inset: 0, clipPath: `polygon(0 0, ${k * 130}% 0, ${k * 130 - 25}% 100%, 0 100%)`}}><FondoEquipo c={p.color} c2={p.color2} f={f} /></div>
      <div style={{position: 'absolute', left: 120, bottom: 120, width: 760, height: 880, transform: `translateX(${(1 - muelle(f, p.entra + 6, 1.3)) * -1000}px)`}}>{p.img ? <Imagen img={p.img} style={{objectFit: 'contain', objectPosition: '50% 100%', filter: 'drop-shadow(0 18px 24px rgba(0,0,0,0.45))'}} /> : <Mono color={p.color} color2={p.color2} logo={p.logo} nombre={p.nombre} alto={790} casco style={{margin: '80px auto 0'}} />}</div>
      <div style={{position: 'absolute', left: 930, top: 110, width: 900}}>
        <div style={{display: 'inline-block', background: '#E10600', color: '#fff', fontFamily: TITULAR, fontSize: 130, lineHeight: 1, padding: '24px 46px 8px', border: '8px solid #fff', borderRadius: 18, transform: `rotate(-4deg) scale(${f < p.entra ? 0 : 3 - 2 * lineal(f, p.entra + 10, p.entra + 17)})`, opacity: lineal(f, p.entra + 10, p.entra + 13)}}>{(p.sello ?? 'OFICIAL').toUpperCase()}</div>
        <div style={{marginTop: 50, transform: `scale(${muelle(f, p.entra + 20)})`, transformOrigin: '0 50%'}}><Escudo logo={p.logo} nombre={p.escuderia ?? ''} w={640} h={240} borde={8} /></div>
        <div style={{marginTop: 36, fontFamily: TITULAR, fontSize: Math.min(100, Math.sqrt((880 * 230) / (p.titular.length * 0.6))), lineHeight: 1.05, color: '#fff', WebkitTextStroke: `12px ${t.tinta}`, paintOrder: 'stroke fill', opacity: lineal(f, p.entra + 26, p.entra + 32)}}>{p.titular}</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 120, background: '#fff', borderTop: `8px solid ${t.tinta}`, overflow: 'hidden', whiteSpace: 'pre', fontFamily: TITULAR, fontSize: 60, lineHeight: '122px', color: t.tinta}}><div style={{transform: `translateX(${-f * 5}px)`}}>{cinta}</div></div>
    </AbsoluteFill>
  );
};

// ---------- Llamada: el móvil vibra con quien llama ----------
export const Llamada: React.FC<{p: PlanoLlamada; f: number}> = ({p, f}) => {
  const t = useTema(), k = muelle(f, 0, 1.2), coge = p.contesta !== undefined && f >= p.contesta, vib = coge ? 0 : Math.sin(f * 2.2) * 9 * (Math.floor(f / 18) % 2 ? 0 : 1), s = coge ? Math.floor((f - p.contesta!) / 30) : 0;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Fondo />
      {!coge ? [0, 1, 2].map((i) => { const u = ((f + i * 14) % 42) / 42; return <div key={i} style={{position: 'absolute', left: W / 2 - 300 - u * 420, top: H / 2 - 300 - u * 420, width: 600 + u * 840, height: 600 + u * 840, borderRadius: '50%', border: `12px solid ${p.color}`, opacity: (1 - u) * 0.6, boxSizing: 'border-box'}} />; }) : null}
      <div style={{position: 'absolute', left: W / 2 - 260 + vib, top: 40 + (1 - k) * 1100, width: 520, height: 1000, boxSizing: 'border-box', background: `linear-gradient(180deg, ${oscurece(p.color, 0.75)}, #100f14)`, border: '18px solid #16141a', borderRadius: 70, transform: `rotate(${vib * 0.25}deg)`, boxShadow: '0 40px 60px rgba(0,0,0,0.35)', textAlign: 'center', color: '#fff', overflow: 'hidden'}}>
        <div style={{width: 150, height: 30, borderRadius: 15, background: '#16141a', margin: '12px auto 40px'}} />
        <div style={{fontFamily: LETRA, fontWeight: 900, fontSize: 34, opacity: 0.8}}>{coge ? `0:${String(Math.min(59, s)).padStart(2, '0')}` : 'Llamada entrante'}</div>
        <div style={{fontFamily: TITULAR, fontSize: cabe(p.nombre, 440, 74), lineHeight: 1.1, margin: '10px 0 26px', whiteSpace: 'nowrap'}}>{p.nombre}</div>
        <Cara img={p.img} nombre={p.nombre} color={p.color} lado={330} redonda style={{margin: '0 auto'}} />
        {p.logo ? <Escudo logo={p.logo} w={210} h={90} style={{margin: '24px auto 0'}} /> : null}
        <div style={{position: 'absolute', left: 60, right: 60, bottom: 60, display: 'flex', justifyContent: coge ? 'center' : 'space-between'}}>
          {(coge ? ['#E1121B'] : ['#E1121B', '#23A455']).map((c, i) => <div key={i} style={{width: 120, height: 120, borderRadius: '50%', background: c, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${i && !coge ? 1 + 0.08 * Math.sin(f / 4) : 1})`}}><svg viewBox="0 0 24 24" width={64} height={64} style={{transform: `rotate(${i ? 0 : 135}deg)`}}><path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.600 21 3 13.400 3 4c0-.6.4-1 1-1h3.500c.6 0 1 .4 1 1 0 1.300.2 2.500.6 3.600.1.4 0 .7-.2 1z" fill="#fff" /></svg></div>)}
        </div>
      </div>
      {p.texto ? <div style={{position: 'absolute', left: 1240, top: 400, width: 600, transform: `scale(${muelle(f, p.entra)})`, transformOrigin: '0 50%', opacity: f >= p.entra ? 1 : 0, background: t.papel, border: `6px solid ${t.tinta}`, borderRadius: 30, padding: '30px 40px', boxSizing: 'border-box', fontFamily: LETRA, fontWeight: 900, fontSize: Math.min(60, Math.sqrt((520 * 300) / (p.texto.length * 0.8))), lineHeight: 1.15, color: t.tinta}}>{p.texto}</div> : null}
    </AbsoluteFill>
  );
};
