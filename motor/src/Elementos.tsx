import React from 'react';
import {interpolate} from 'remotion';
import {Imagen, LETRA, TITULAR, azar, lineal, muelle, salida, suave, useTema} from './comun';
import {Burbuja, Elemento, Fecha, Marca, Rotulo} from './tipos';

const ALTO = 660; // alto por defecto de una pegatina
const SUELO = 975; // línea de los pies
const MEDIO = 560; // centro de los objetos «flotantes»
const HUECO = 70;
const ANCHO_UTIL = 1720;

type Caja = {x: number; escala: number};

// Coloca en fila, centrados, los elementos visibles (sin x fija). Si no caben, encoge todos.
function fila(elems: Elemento[], visibles: number[]): Record<number, Caja> {
  const anchos = visibles.map((i) => ancho(elems[i]));
  const total = anchos.reduce((a, b) => a + b, 0) + HUECO * Math.max(0, visibles.length - 1);
  const escala = Math.min(1, ANCHO_UTIL / Math.max(1, total));
  let x = 960 - (total * escala) / 2;
  const out: Record<number, Caja> = {};
  visibles.forEach((i, k) => {
    out[i] = {x: x + (anchos[k] * escala) / 2, escala};
    x += (anchos[k] + HUECO) * escala;
  });
  return out;
}

// Tarjeta de logo: mismo peso visual para todos (misma superficie), con topes para los muy alargados o muy altos
const esLogo = (e: Elemento) => e.img.src.startsWith('logos/');
const AIRE = 36;
const cajaLogo = (e: Elemento) => {
  const r = e.img.w / e.img.h, k = (e.alto ?? 100) / 100; // «a=120» en planos.txt = 20 % más grande
  const w = Math.min(500, 260 * r, Math.sqrt(72000 * r)) * k;
  return {w: w + 2 * AIRE, h: w / r + 2 * AIRE};
};
const alto = (e: Elemento) => (esLogo(e) ? cajaLogo(e).h : e.alto ?? (e.tarjeta ? 420 : ALTO));
const ancho = (e: Elemento) => (esLogo(e) ? cajaLogo(e).w : (alto(e) * e.img.w) / e.img.h + (e.tarjeta ? 28 : 0));
const visible = (e: Elemento, f: number) => f >= e.entra && (e.sale === undefined || f < e.sale);

// Posición de cada elemento en el fotograma f: la fila se reordena con un muelle cada vez que entra o sale uno.
export function posiciones(elems: Elemento[], f: number): Record<number, Caja> {
  const libres = elems.map((e, i) => i).filter((i) => elems[i].x === undefined);
  const cambios = [...new Set(libres.flatMap((i) => [elems[i].entra, elems[i].sale ?? Infinity]))].filter((t) => t <= f && isFinite(t)).sort((a, b) => a - b);
  const ahora = fila(elems, libres.filter((i) => visible(elems[i], f)));
  const res: Record<number, Caja> = {};
  if (cambios.length) {
    const t = cambios[cambios.length - 1];
    const antes = fila(elems, libres.filter((i) => visible(elems[i], t - 1)));
    const p = muelle(f, t, 1.6);
    for (const i of libres) {
      const a = antes[i], b = ahora[i];
      if (a && b) res[i] = {x: interpolate(p, [0, 1], [a.x, b.x]), escala: interpolate(p, [0, 1], [a.escala, b.escala])};
      else if (b) res[i] = b;
      else if (a) res[i] = a; // está saliendo: se queda donde estaba
    }
  }
  for (const i of elems.keys()) if (elems[i].x !== undefined) res[i] = {x: elems[i].x!, escala: 1};
  return res;
}

export const Elementos: React.FC<{elems?: Elemento[]; f: number}> = ({elems = [], f}) => {
  if (!elems.length) return null;
  const pos = posiciones(elems, f);
  return (
    <>
      {elems.map((e, i) => (pos[i] && f >= e.entra && (e.sale === undefined || f < e.sale + 8) ? <Pieza key={i} e={e} i={i} f={f} caja={pos[i]} /> : null))}
    </>
  );
};

const Pieza: React.FC<{e: Elemento; i: number; f: number; caja: Caja}> = ({e, i, f, caja}) => {
  const t = useTema();
  const h = alto(e) * caja.escala;
  const w = ancho(e) * caja.escala;
  const ancla = e.ancla ?? (e.tarjeta ? 'centro' : 'suelo');
  const logo = e.img.src.startsWith('logos/');
  const cy = e.y ?? (ancla === 'suelo' ? SUELO - h / 2 : MEDIO);
  const p = muelle(f, e.entra);
  const fuera = salida(f, e.sale);
  const anim = e.anim ?? 'pop';
  let dx = 0, dy = 0, esc = 1;
  if (anim === 'pop') esc = interpolate(p, [0, 1], [0.2, 1]);
  if (anim === 'izq') dx = interpolate(p, [0, 1], [-1300, 0]);
  if (anim === 'der') dx = interpolate(p, [0, 1], [1300, 0]);
  if (anim === 'arriba') dy = interpolate(p, [0, 1], [-900, 0]);
  if (anim === 'abajo') dy = interpolate(p, [0, 1], [700, 0]);
  const opEntrada = anim === 'aparece' ? suave(f, e.entra, e.entra + 10) : lineal(f, e.entra, e.entra + 4);
  // vida: respira y se balancea un poco
  const vida = Math.sin((f + i * 23) / 19) * 4;
  const balanceo = Math.sin((f + i * 41) / 27) * 0.9;
  let temblor = 0;
  if (e.sacudida !== undefined && f >= e.sacudida && f < e.sacudida + 12) temblor = Math.sin((f - e.sacudida) * 2.6) * 14 * (1 - (f - e.sacudida) / 12);
  let op = opEntrada * fuera;
  if (e.atenua) op *= interpolate(f, [e.atenua[0], e.atenua[0] + 8, e.atenua[1], e.atenua[1] + 8], [1, 0.32, 0.32, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const escalaFinal = esc * (e.sale !== undefined && f >= e.sale ? fuera : 1);
  return (
    <div style={{position: 'absolute', left: caja.x - w / 2 + dx + temblor, top: cy - h / 2 + dy + (e.tarjeta ? 0 : vida), width: w, height: h, opacity: op,
      transform: `scale(${escalaFinal}) rotate(${(e.giro ?? 0) + (e.tarjeta ? 0 : balanceo)}deg)`, transformOrigin: ancla === 'suelo' ? '50% 100%' : '50% 50%'}}>
      {e.tarjeta ? (
        <div style={{width: '100%', height: '100%', background: e.img.oscura ? '#17151c' : t.papel, padding: (logo ? AIRE : 14) * caja.escala, boxSizing: 'border-box', borderRadius: 10,
          boxShadow: '0 18px 40px rgba(0,0,0,0.28)', transform: `rotate(${(azar(i) - 0.5) * 4}deg)`}}>
          <Imagen img={e.img} style={{objectFit: logo ? 'contain' : 'cover', borderRadius: 4}} />
        </div>
      ) : (
        <Imagen img={e.img} style={{objectFit: 'contain', transform: e.voltear ? 'scaleX(-1)' : undefined, filter: 'drop-shadow(0 14px 14px rgba(0,0,0,0.22))'}} />
      )}
      {e.burbuja ? <BurbujaPensar b={e.burbuja} f={f} lado={caja.x > 960 ? -1 : 1} w={w} h={h} /> : null}
      {e.rotulo && f >= e.rotulo.entra ? <Etiqueta texto={e.rotulo.texto} p={muelle(f, e.rotulo.entra)} y={-60} /> : null}
      {e.nombre && f >= e.nombre.entra ? <Placa texto={e.nombre.texto} p={muelle(f, e.nombre.entra)} y={Math.min(h - 30, h * 0.86)} /> : null}
      {e.senal && f >= e.senal.entra ? <Senal texto={e.senal.texto} f={f} entra={e.senal.entra} lado={e.senal.lado ?? (caja.x > 960 ? -1 : 1)} w={w} h={h} /> : null}
    </div>
  );
};

// Bocadillo de pensamiento sobre la cabeza: tres bolitas y una nube con un icono o un texto corto
const BurbujaPensar: React.FC<{b: Burbuja; f: number; lado: number; w: number; h: number}> = ({b, f, lado, w}) => {
  const t = useTema();
  if (f < b.entra || (b.sale !== undefined && f > b.sale + 8)) return null;
  const p = muelle(f, b.entra) * salida(f, b.sale);
  // la nube crece con el texto para que quepa entero
  const d = b.texto ? Math.max(190, Math.min(380, b.texto.length * 24 + 40)) : 190;
  const cx = w / 2 + lado * w * 0.32;
  return (
    <div style={{position: 'absolute', left: cx - d / 2, top: -d - 40, width: d, height: d, transform: `scale(${p})`, transformOrigin: '50% 120%'}}>
      {[0, 1, 2].map((k) => (
        <div key={k} style={{position: 'absolute', left: d / 2 - lado * (k * 18) - 9 + k * 2, top: d + 8 + k * 22, width: 22 - k * 6, height: 22 - k * 6,
          borderRadius: '50%', background: t.papel, border: `4px solid ${t.tinta}`}} />
      ))}
      <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: t.papel, border: `5px solid ${t.tinta}`, boxShadow: '0 10px 24px rgba(0,0,0,0.2)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden'}}>
        {b.img ? <div style={{width: '74%', height: '74%'}}><Imagen img={b.img} style={{objectFit: 'contain'}} /></div> : null}
        {b.texto ? <div style={{fontFamily: TITULAR, fontSize: Math.min(40, (d * 0.8) / (Math.max(1, b.texto.length) * 0.55)), color: t.tinta, textAlign: 'center', lineHeight: 1, padding: '0 8%'}}>{b.texto}</div> : null}
      </div>
    </div>
  );
};

export const Etiqueta: React.FC<{texto: string; p: number; y?: number; x?: string}> = ({texto, p, y = 0, x = '50%'}) => {
  const t = useTema();
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, 0) scale(${p})`, whiteSpace: 'nowrap', background: t.tinta, color: t.papel,
      fontFamily: LETRA, fontWeight: 900, fontSize: 30, letterSpacing: 1.5, padding: '8px 20px', borderRadius: 999, boxShadow: '0 8px 18px rgba(0,0,0,0.25)'}}>
      {texto.toUpperCase()}
    </div>
  );
};

// Hoja de calendario arrancada con la fecha (arriba a la izquierda)
export const Calendario: React.FC<{fecha?: Fecha; f: number}> = ({fecha, f}) => {
  const t = useTema();
  if (!fecha || f < fecha.entra) return null;
  const p = muelle(f, fecha.entra) * salida(f, fecha.sale);
  return (
    <div style={{position: 'absolute', left: 90, top: 150, width: 250, transform: `scale(${p}) rotate(${-5 + (1 - p) * 20}deg)`, transformOrigin: '20% 0%',
      background: t.papel, borderRadius: 14, boxShadow: '0 16px 34px rgba(0,0,0,0.3)', overflow: 'hidden', border: `4px solid ${t.tinta}`}}>
      <div style={{background: t.acento, height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', color: t.papel, fontFamily: TITULAR, fontSize: 38, letterSpacing: 2}}>
        {fecha.peque ? fecha.peque.toUpperCase() : ''}
      </div>
      <div style={{fontFamily: TITULAR, fontSize: 92, color: t.tinta, textAlign: 'center', padding: '8px 0 12px', lineHeight: 1}}>{fecha.grande}</div>
    </div>
  );
};

export const Rotulos: React.FC<{rotulos?: Rotulo[]; f: number}> = ({rotulos = [], f}) => {
  const t = useTema();
  return (
    <>
      {rotulos.map((r, i) => {
        if (f < r.entra || (r.sale !== undefined && f > r.sale + 8)) return null;
        const p = muelle(f, r.entra) * salida(f, r.sale);
        const estilo = r.estilo ?? 'cartel';
        const x = r.x ?? 960, y = r.y ?? (estilo === 'cifra' ? 470 : 150);
        if (estilo === 'cifra')
          return (
            <div key={i} style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${p}) rotate(-3deg)`, fontFamily: TITULAR, fontSize: Math.min(170, 1050 / (0.55 * r.texto.length)), color: t.papel,
              WebkitTextStroke: `10px ${t.tinta}`, paintOrder: 'stroke fill', textShadow: '0 14px 0 rgba(0,0,0,0.25)', whiteSpace: 'nowrap'}}>{r.texto}</div>
          );
        if (estilo === 'ficha')
          return (
            <div key={i} style={{position: 'absolute', left: r.x ?? 1530, top: r.y ?? 230, transform: `translate(-50%,0) scale(${p}) rotate(2deg)`, width: 520, background: t.papel,
              border: `5px solid ${t.tinta}`, borderRadius: 18, overflow: 'hidden', boxShadow: '0 14px 0 rgba(0,0,0,0.22)'}}>
              <div style={{background: t.tinta, color: t.papel, fontFamily: TITULAR, fontSize: 46, padding: '10px 24px 4px', letterSpacing: 1, lineHeight: 1.05}}>{r.texto.toUpperCase()}</div>
              {(r.lineas ?? []).map((l, k) => (
                <div key={k} style={{fontFamily: LETRA, fontWeight: 900, fontSize: 32, color: t.tinta, padding: '8px 24px', borderTop: k ? `3px dashed ${t.fondo2}` : undefined,
                  opacity: lineal(f, r.entra + 8 + k * 6, r.entra + 14 + k * 6), transform: `translateX(${(1 - suave(f, r.entra + 8 + k * 6, r.entra + 16 + k * 6)) * 40}px)`}}>
                  <span style={{color: t.acento}}>■ </span>{l}
                </div>
              ))}
            </div>
          );
        if (estilo === 'dato')
          return (
            <div key={i} style={{position: 'absolute', left: r.x ?? 70, top: r.y ?? 880, transform: `translateX(${(1 - p) * -500}px)`, display: 'flex', alignItems: 'stretch',
              border: `5px solid ${t.tinta}`, borderRadius: 14, overflow: 'hidden', boxShadow: '0 10px 0 rgba(0,0,0,0.22)', whiteSpace: 'nowrap'}}>
              <div style={{width: 22, background: t.acento}} />
              <div style={{background: t.tinta, color: t.papel, fontFamily: LETRA, fontWeight: 900, fontSize: 40, padding: '10px 28px'}}>{r.texto}</div>
            </div>
          );
        if (estilo === 'cita')
          return (
            <div key={i} style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,0) scale(${p})`, maxWidth: 1300, background: t.papel, border: `5px solid ${t.tinta}`,
              borderRadius: 26, padding: '22px 36px', fontFamily: LETRA, fontWeight: 900, fontSize: 46, color: t.tinta, textAlign: 'center', boxShadow: '0 14px 30px rgba(0,0,0,0.25)'}}>
              {(t.comillas ?? ['«', '»'])[0]}{r.texto.replace(/^[«"“\s]+|[»"”\s]+$/g, '')}{(t.comillas ?? ['«', '»'])[1]}
            </div>
          );
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,0) scale(${p}) rotate(-1.5deg)`, background: t.tinta, color: t.papel, fontFamily: TITULAR,
            fontSize: 58, padding: '10px 34px 6px', borderRadius: 12, border: `5px solid ${t.tinta}`, boxShadow: '0 12px 0 rgba(0,0,0,0.25)', whiteSpace: 'nowrap', letterSpacing: 1}}>
            {r.texto.toUpperCase()}
          </div>
        );
      })}
    </>
  );
};

// Cartel con el nombre de una persona, a sus pies: placa blanca con borde y pestaña roja
export const Placa: React.FC<{texto: string; p: number; y: number}> = ({texto, p, y}) => {
  const t = useTema();
  return (
    <div style={{position: 'absolute', left: '50%', top: y, transform: `translate(-50%, 0) scale(${p}) rotate(-2deg)`, display: 'flex', alignItems: 'stretch', whiteSpace: 'nowrap',
      border: `5px solid ${t.tinta}`, borderRadius: 12, overflow: 'hidden', boxShadow: '0 10px 0 rgba(0,0,0,0.22)', zIndex: 3}}>
      <div style={{width: 18, background: t.acento}} />
      <div style={{background: t.papel, color: t.tinta, fontFamily: TITULAR, fontSize: 42, letterSpacing: 1, padding: '6px 24px 2px', lineHeight: 1.05}}>{texto.toUpperCase()}</div>
    </div>
  );
};

// Flecha dibujada a mano desde un texto al lado de la pieza hasta la pieza
const Senal: React.FC<{texto: string; f: number; entra: number; lado: number; w: number; h: number}> = ({texto, f, entra, lado, w, h}) => {
  const t = useTema();
  const q = muelle(f, entra);
  const dib = suave(f, entra + 4, entra + 16);
  const tx = w / 2 + lado * (w / 2 + 150), ty = h * 0.18; // texto
  const ax = w / 2 + lado * (w * 0.32), ay = h * 0.42; // punta
  const x1 = tx - lado * 10, y1 = ty + 46;
  const cx = (x1 + ax) / 2 + lado * 40, cy = Math.max(y1, ay) + 30;
  const d = `M ${x1} ${y1} Q ${cx} ${cy} ${ax} ${ay}`;
  const ang = Math.atan2(ay - cy, ax - cx);
  const pa = (k: number) => `${ax - 34 * Math.cos(ang + k)},${ay - 34 * Math.sin(ang + k)}`;
  const minX = Math.min(x1, ax) - 60, minY = Math.min(y1, ay) - 60;
  return (
    <>
      <svg style={{position: 'absolute', left: minX, top: minY, overflow: 'visible'}} width={10} height={10}>
        <g transform={`translate(${-minX},${-minY})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={d} stroke={t.tinta} strokeWidth={17} pathLength={1} strokeDasharray={`${dib} 1`} />
          <path d={d} stroke={t.acento} strokeWidth={9} pathLength={1} strokeDasharray={`${dib} 1`} />
          {dib > 0.95 ? (
            <>
              <polyline points={`${pa(0.5)} ${ax},${ay} ${pa(-0.5)}`} stroke={t.tinta} strokeWidth={17} />
              <polyline points={`${pa(0.5)} ${ax},${ay} ${pa(-0.5)}`} stroke={t.acento} strokeWidth={9} />
            </>
          ) : null}
        </g>
      </svg>
      <div style={{position: 'absolute', left: tx, top: ty, transform: `translate(-50%,-50%) scale(${q}) rotate(${lado * 3}deg)`, whiteSpace: 'nowrap', background: t.papel, color: t.tinta,
        border: `5px solid ${t.tinta}`, borderRadius: 14, fontFamily: TITULAR, fontSize: 40, padding: '6px 22px 2px', boxShadow: '0 8px 0 rgba(0,0,0,0.2)', zIndex: 4}}>
        {texto.toUpperCase()}
      </div>
    </>
  );
};

// Marcas sobre la imagen: círculo a mano, flecha o cruz, con texto opcional. Coordenadas 0-1 del cuadro.
export const Marcas: React.FC<{marcas?: Marca[]; f: number; W: number; H: number}> = ({marcas = [], f, W, H}) => {
  const t = useTema();
  return (
    <>
      {marcas.map((m, i) => {
        if (f < m.entra || (m.sale !== undefined && f > m.sale + 8)) return null;
        const op = salida(f, m.sale);
        const dib = suave(f, m.entra, m.entra + 14);
        const x = m.x * W, y = m.y * H, r = (m.r ?? 0.11) * W;
        let d = '';
        let tx = x, ty = y - r * 0.8 - 70;
        if (m.tipo === 'circulo') {
          // elipse algo irregular que se pasa de la vuelta, como hecha con rotulador
          const pts: string[] = [];
          for (let k = 0; k <= 64; k++) {
            const a = -2.2 + (k / 64) * Math.PI * 2.15;
            const rr = r * (1 + 0.05 * Math.sin(a * 3 + i) + 0.04 * (k / 64));
            pts.push(`${x + rr * Math.cos(a)},${y + rr * 0.72 * Math.sin(a)}`);
          }
          d = 'M ' + pts.join(' L ');
          ty = y - r * 0.72 - 64;
        } else if (m.tipo === 'flecha') {
          const x0 = x + (x > W / 2 ? -1 : 1) * r * 1.6, y0 = y - r * 1.3;
          d = `M ${x0} ${y0} Q ${(x0 + x) / 2} ${y0 + r * 0.2} ${x} ${y}`;
          tx = x0; ty = y0 - 46;
        } else {
          d = `M ${x - r * 0.5} ${y - r * 0.5} L ${x + r * 0.5} ${y + r * 0.5} M ${x + r * 0.5} ${y - r * 0.5} L ${x - r * 0.5} ${y + r * 0.5}`;
        }
        let punta: string | null = null;
        if (m.tipo === 'flecha' && dib > 0.95) {
          const x0 = x + (x > W / 2 ? -1 : 1) * r * 1.6, y0 = y - r * 1.3;
          const qx = (x0 + x) / 2, qy = y0 + r * 0.2;
          const ang = Math.atan2(y - qy, x - qx);
          const pa = (k: number) => `${x - 40 * Math.cos(ang + k)},${y - 40 * Math.sin(ang + k)}`;
          punta = `${pa(0.5)} ${x},${y} ${pa(-0.5)}`;
        }
        return (
          <React.Fragment key={i}>
            <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: op}}>
              <g fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d={d} stroke={t.tinta} strokeWidth={20} pathLength={1} strokeDasharray={`${dib} 1`} opacity={0.85} />
                <path d={d} stroke={m.tipo === 'circulo' ? '#FFD23F' : t.acento} strokeWidth={11} pathLength={1} strokeDasharray={`${dib} 1`} />
                {punta ? <polyline points={punta} stroke={t.tinta} strokeWidth={20} /> : null}
                {punta ? <polyline points={punta} stroke={t.acento} strokeWidth={11} /> : null}
              </g>
            </svg>
            {m.texto ? (
              <div style={{position: 'absolute', left: Math.max(170, Math.min(W - 170, tx)), top: Math.max(130, ty), transform: `translate(-50%,0) scale(${muelle(f, m.entra + 8) * op}) rotate(-2deg)`,
                whiteSpace: 'nowrap', background: t.papel, color: t.tinta, border: `5px solid ${t.tinta}`, borderRadius: 12, fontFamily: TITULAR, fontSize: 44,
                padding: '6px 22px 2px', boxShadow: '0 8px 0 rgba(0,0,0,0.25)'}}>
                {m.texto.toUpperCase()}
              </div>
            ) : null}
          </React.Fragment>
        );
      })}
    </>
  );
};
