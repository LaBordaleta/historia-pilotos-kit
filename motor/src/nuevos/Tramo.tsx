// Un tramo visto desde arriba, con sus kilómetros. El coche lo recorre y, en `cambia`, se queda parado a un paso de la meta.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {H, TITULAR, W, muelle, suave, useTema} from '../comun';
import {cabe} from '../Piezas';
import {Vehiculo} from '../Carreras';
import {PlanoBase} from '../tipos';

type P = PlanoBase & {titulo?: string; km: number; color: string; inicio?: number; para: number; resta?: string; cambia?: number; llega?: number};
// Catmull-Rom por estos puntos: un camino de monte que termina en recta
const Q: [number, number][] = [[90, 860], [290, 820], [380, 640], [260, 470], [420, 320], [640, 380], [700, 590], [640, 800], [830, 910], [1030, 800], [1010, 590], [1130, 420], [1350, 440], [1430, 620], [1560, 700], [1800, 660]];
const punto = (u: number): [number, number] => {
  const n = Q.length - 1, x = Math.max(0, Math.min(0.99999, u)) * n, i = Math.floor(x), s = x - i;
  const q = (k: number) => Q[Math.max(0, Math.min(n, k))], [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)];
  const r = (j: 0 | 1) => 0.5 * (2 * b[j] + (c[j] - a[j]) * s + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * s * s + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * s * s * s);
  return [r(0), r(1)];
};
const P_ = Array.from({length: 401}, (_, i) => punto(i / 400));
const L_ = P_.reduce<number[]>((s, q, i) => (i ? [...s, s[i - 1] + Math.hypot(q[0] - P_[i - 1][0], q[1] - P_[i - 1][1])] : [0]), []);
const TOTAL = L_[400];
const en = (k: number) => { const s = k * TOTAL; let i = L_.findIndex((v) => v >= s); if (i < 1) i = 1; const r = (s - L_[i - 1]) / Math.max(0.001, L_[i] - L_[i - 1]), a = P_[i - 1], b = P_[i]; return {x: a[0] + (b[0] - a[0]) * r, y: a[1] + (b[1] - a[1]) * r, g: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI}; };
const camino = `M${P_.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' L')}`;

const Tramo: React.FC<{p: P; f: number}> = ({p, f}) => {
  const t = useTema(), fin = p.llega ?? p.cambia ?? p.dura * 0.8;
  const k0 = (p.inicio ?? 0) / p.km, k1 = p.para / p.km;
  const x = Math.max(0, Math.min(1, f / Math.max(1, fin))), k = k0 + (k1 - k0) * (1 - (1 - x) ** 1.7);
  const c = en(k), meta = en(1), roto = p.cambia !== undefined && f >= p.cambia ? f - p.cambia : -1;
  const zoom = 1 + 0.5 * suave(f, fin - 14, fin + 16), zx = W / 2 - (W / 2 - 1500) * suave(f, fin - 14, fin + 16), zy = H / 2 + 120 * suave(f, fin - 14, fin + 16);
  const golpe = roto >= 0 ? Math.exp(-roto / 5) * Math.sin(roto * 2) * 14 : 0;
  return (
    <AbsoluteFill style={{background: '#7d9b5a', overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: `translate(${W / 2 - zx * zoom + golpe}px, ${H / 2 - zy * zoom}px) scale(${zoom})`, transformOrigin: '0 0'}}>
        <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          {Array.from({length: 13}, (_, i) => <ellipse key={i} cx={(i * 613) % 1980} cy={(i * 347) % 1100} rx={220 + (i % 4) * 70} ry={130 + (i % 3) * 50} fill={i % 2 ? '#739150' : '#88a765'} />)}
          <path d={camino} fill="none" stroke="#14121A" strokeWidth={76} strokeLinecap="round" strokeLinejoin="round" /><path d={camino} fill="none" stroke="#cdb28a" strokeWidth={60} strokeLinecap="round" strokeLinejoin="round" />
          <path d={camino} fill="none" stroke={p.color} strokeWidth={22} strokeLinecap="round" strokeDasharray={`${k * TOTAL} ${TOTAL * 2}`} />
          {Array.from({length: 64}, (_, i) => { const x0 = (i * 367 + 70) % 1900, y0 = (i * 211 + 130) % 1040; if (P_.some((q) => Math.hypot(q[0] - x0, q[1] - y0) < 74)) return null; const r = 22 + (i % 4) * 7; return <g key={i}><circle cx={x0 + 6} cy={y0 + 9} r={r} fill="#000" opacity={0.18} /><circle cx={x0} cy={y0} r={r} fill={i % 3 ? '#3f6f45' : '#4d7f4c'} stroke="#14121A" strokeWidth={4} /><circle cx={x0 - r * 0.25} cy={y0 - r * 0.3} r={r * 0.4} fill="#fff" opacity={0.12} /></g>; })}
          <g transform={`translate(${meta.x} ${meta.y}) rotate(${meta.g})`}>{Array.from({length: 12}, (_, i) => <rect key={i} x={-18 + (i % 2) * 18} y={-54 + Math.floor(i / 2) * 18} width={18} height={18} fill={(i + Math.floor(i / 2)) % 2 ? '#fff' : '#14121A'} />)}</g>
        </svg>
        <div style={{position: 'absolute', left: meta.x, top: meta.y - 150, transform: 'translateX(-50%)', background: '#14121A', color: '#fff', fontFamily: TITULAR, fontSize: 40, padding: '8px 22px 0', borderRadius: 8}}>META</div>
        <div style={{position: 'absolute', left: c.x, top: c.y, transform: `translate(-50%,-50%) rotate(${c.g + (roto >= 0 ? 12 * suave(roto, 0, 10) : 0)}deg)`}}><Vehiculo color={p.color} largo={124} /></div>
        {roto >= 0 ? Array.from({length: 7}, (_, i) => { const a = (roto * 1.1 + i * 13) % 92; return <div key={i} style={{position: 'absolute', left: c.x - 24 - a * 0.3 + Math.sin(i * 2) * 18, top: c.y - 30 - a * 1.6, width: 34 + a * 0.7, height: 34 + a * 0.7, borderRadius: '50%', background: '#4a4753', opacity: Math.min(1, roto / 8) * 0.62 * (1 - a / 92)}} />; }) : null}
        {roto >= 0 && p.resta ? <div style={{position: 'absolute', left: (c.x + meta.x) / 2, top: Math.max(c.y, meta.y) + 74, transform: `translateX(-50%) scale(${muelle(f, p.cambia! + 12, 1.2)})`, textAlign: 'center'}}>
          <svg width={Math.max(150, meta.x - c.x)} height={34} style={{display: 'block', margin: '0 auto'}}><path d={`M6 4 V17 H${Math.max(150, meta.x - c.x) - 6} V4`} fill="none" stroke="#14121A" strokeWidth={9} /></svg>
          <div style={{background: '#FFC93C', color: '#14121A', border: '6px solid #14121A', borderRadius: 14, fontFamily: TITULAR, fontSize: cabe(p.resta, 420, 72), padding: '8px 24px 0', whiteSpace: 'nowrap', display: 'inline-block'}}>{p.resta}</div>
        </div> : null}
      </div>
      {p.titulo ? <div style={{position: 'absolute', left: 70, top: 165, transform: `scale(${muelle(f, 2)})`, transformOrigin: '0 50%', background: t.papel, color: t.tinta, border: `6px solid ${t.tinta}`, fontFamily: TITULAR, fontSize: cabe(p.titulo, 800, 58), padding: '12px 30px 2px', borderRadius: 14, whiteSpace: 'nowrap'}}>{p.titulo}</div> : null}
      <div style={{position: 'absolute', right: 70, top: 165, transform: `scale(${muelle(f, 6)})`, transformOrigin: '100% 50%', background: t.tinta, color: t.papel, fontFamily: TITULAR, padding: '12px 32px 2px', borderRadius: 14, fontSize: 74, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums'}}>{(k * p.km).toFixed(1).replace('.', ',')} <span style={{fontSize: 40, opacity: 0.75}}>de {p.km} km</span></div>
    </AbsoluteFill>
  );
};
export default Tramo;
