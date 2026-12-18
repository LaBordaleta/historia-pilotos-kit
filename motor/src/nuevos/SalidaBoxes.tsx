// Desde arriba: uno sale despacio de boxes y el otro viene lanzado por la recta. En `cambia` se juntan y el de boxes sale delante.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {H, TITULAR, W, muelle, suave, useTema} from '../comun';
import {Vehiculo} from '../Carreras';
import {cabe, sobre} from '../Piezas';
import {PlanoBase} from '../tipos';

type Q = {nombre: string; color: string};
type P = PlanoBase & {sale: Q; rival: Q; limite?: string; radio?: string; en?: number; cambia: number};

const SalidaBoxes: React.FC<{p: P; f: number}> = ({p, f}) => {
  const t = useTema(), c = p.cambia;
  const lento = Math.min(1, f / Math.max(1, c)), k = suave(f, c - 4, c + 22), rv = suave(f, c - 34, c + 12);
  const tras = Math.max(0, f - c - 12);
  const xa = 260 + lento * 760 + k * 330 + Math.min(60, tras * 0.8), ya = 800 - k * 440;
  const xb = -420 + rv * 1340 + Math.sin(f / 9) * 8 * rv + Math.min(60, tras * 0.8), yb = 360;
  const r = p.radio ? muelle(f, p.en ?? 20) : 0;
  const chapa = (q: Q, x: number, y: number, e: number) => <div style={{position: 'absolute', left: x + 145, top: y, transform: `translateX(-50%) scale(${e})`, background: q.color, color: sobre(q.color), border: `6px solid ${t.tinta}`, borderRadius: 14, fontFamily: TITULAR, fontSize: cabe(q.nombre, 420, 72), padding: '8px 26px 0', whiteSpace: 'nowrap', zIndex: 6}}>{q.nombre.toUpperCase()}</div>;
  return (
    <AbsoluteFill style={{background: '#3f7a4a', overflow: 'hidden'}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <rect x={0} y={250} width={W} height={220} fill="#4a4753" />
        <path d="M0 910 H1110 C1400 910 1420 470 1640 468 L1330 468 C1190 480 1180 690 1040 690 H0 Z" fill="#5d5966" />
        <path d="M0 690 H1040 C1180 690 1190 480 1330 468" fill="none" stroke="#fff" strokeWidth={10} />
        <path d="M0 910 H1110 C1400 910 1420 470 1640 468" fill="none" stroke="#fff" strokeWidth={10} />
        <path d={`M0 250 H${W}`} stroke="#fff" strokeWidth={10} /><path d="M0 470 H1330 M1640 470 H1920" stroke="#fff" strokeWidth={10} />
        <path d="M0 800 H1000" stroke="#FFC914" strokeWidth={6} strokeDasharray="46 34" strokeDashoffset={-0} opacity={0.6} />
        {Array.from({length: 9}, (_, i) => <rect key={i} x={i * 215 + 20} y={940} width={180} height={200} rx={10} fill={i % 2 ? '#d8d4cc' : '#b9b4ab'} stroke={t.tinta} strokeWidth={6} />)}
        {Array.from({length: 8}, (_, i) => <rect key={`l${i}`} x={((((i * 331 - f * 46) % 2400) + 2400) % 2400) - 250} y={275 + ((i * 67) % 170)} width={200} height={5} rx={3} fill="#fff" opacity={0.16} />)}
      </svg>
      {p.limite ? <div style={{position: 'absolute', left: 60, top: 530, width: 130, height: 130, borderRadius: '50%', background: '#fff', border: '16px solid #D11F26', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: TITULAR, fontSize: 62, color: t.tinta, paddingTop: 8, transform: `scale(${muelle(f, 4)})`}}>{p.limite}</div> : null}
      <div style={{position: 'absolute', left: xb, top: yb - 70, zIndex: 4}}><Vehiculo color={p.rival.color} largo={290} /></div>
      <div style={{position: 'absolute', left: xa, top: ya - 70, zIndex: 5, transform: `rotate(${-34 * Math.sin(k * Math.PI)}deg)`}}><Vehiculo color={p.sale.color} largo={290} /></div>
      {chapa(p.rival, Math.max(90, xb), 125, rv > 0.15 ? 1 : 0)}
      {chapa(p.sale, xa, ya - 205 + k * -25, muelle(f, 3))}
      {p.radio ? <div style={{position: 'absolute', right: 70, bottom: 22, transform: `scale(${r})`, transformOrigin: '100% 100%', background: '#fff', border: `7px solid ${t.tinta}`, borderRadius: 34, padding: '22px 38px 14px', display: 'flex', gap: 26, alignItems: 'center', boxShadow: '0 12px 0 rgba(0,0,0,0.25)'}}>
        <svg width={92} height={70}>{[0, 1, 2, 3, 4].map((i) => {const h = 16 + Math.abs(Math.sin(f / 3 + i * 1.3)) * 48; return <rect key={i} x={i * 19} y={35 - h / 2} width={11} height={h} rx={5} fill={p.sale.color} />;})}</svg>
        <div style={{fontFamily: TITULAR, fontSize: cabe(p.radio, 560, 74), color: t.tinta, whiteSpace: 'nowrap'}}>{p.radio}</div>
      </div> : null}
    </AbsoluteFill>
  );
};
export default SalidaBoxes;
