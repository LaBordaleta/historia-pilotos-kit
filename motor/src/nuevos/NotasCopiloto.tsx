// El coche avanza por una carretera en perspectiva y el copiloto va cantando la curva que viene: la nota sale justo antes de que la carretera gire.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {H, TITULAR, W, muelle, suave, useTema} from '../comun';
import {cabe} from '../Piezas';
import {PlanoBase} from '../tipos';

type Nota = {texto: string; giro?: string; entra: number};
type P = PlanoBase & {notas: Nota[]; color?: string; noche?: boolean};
const DIR: Record<string, number> = {derecha: 1, izquierda: -1, frena: 0, fondo: 0};
const FLECHA: Record<string, string> = {
  derecha: 'M-46 70 V4 Q-46 -44 4 -44 H30 M10 -78 L48 -44 L10 -10', izquierda: 'M46 70 V4 Q46 -44 -4 -44 H-30 M-10 -78 L-48 -44 L-10 -10',
  frena: 'M0 -78 V26 M0 62 V66', fondo: 'M0 74 V-64 M-44 -22 L0 -68 L44 -22',
};

const NotasCopiloto: React.FC<{p: P; f: number}> = ({p, f}) => {
  const t = useTema(), acento = p.color ?? t.acento;
  let curva = 0, v = 1;
  p.notas.forEach((n, i) => {
    const sig = p.notas[i + 1]?.entra ?? n.entra + 60, k = suave(f, n.entra + 5, n.entra + 18) * (1 - suave(f, sig + 4, sig + 16));
    curva += (DIR[n.giro ?? ''] ?? 0) * k;
    if (n.giro === 'frena') v -= 0.6 * k;
    if (n.giro === 'fondo') v += 0.7 * suave(f, n.entra + 4, n.entra + 18);
  });
  const avance = f * 0.052 + p.notas.reduce((s, n, i) => s + (n.giro === 'fondo' ? Math.max(0, f - n.entra) * 0.04 : 0), 0);
  const HZ = 430, N = 46;
  const en = (z: number) => { const k = 1 / (1 + z * 5.4), y = HZ + (H + 90 - HZ) * k; return {y, x: W / 2 - curva * 130 * (1 - k) + curva * 1250 * z * z * 0.8, a: 1120 * k}; };
  const pts = Array.from({length: N + 1}, (_, i) => en(i / N));
  const cinta = (m: number, e: number) => `M${pts.map((q) => `${q.x - q.a * m - e * q.a} ${q.y}`).join(' L')} L${pts.slice().reverse().map((q) => `${q.x + q.a * m + e * q.a} ${q.y}`).join(' L')} Z`;
  const cielo = p.noche ? ['#0d1230', '#2a2f5c'] : ['#8ec9ea', '#f4e3c0'], campo = p.noche ? '#1d3128' : '#6f9b52';
  const bache = Math.sin(f * 0.9) * 4 * v, act = p.notas.filter((n) => f >= n.entra - 3);
  const ult = act[act.length - 1];
  return (
    <AbsoluteFill style={{background: campo, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${bache}px) rotate(${curva * 2.2}deg) scale(1.07)`}}>
        <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          <defs><linearGradient id="ci" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={cielo[0]} /><stop offset="1" stopColor={cielo[1]} /></linearGradient></defs>
          <rect x={-100} y={-100} width={W + 200} height={HZ + 104} fill="url(#ci)" />
          <g transform={`translate(${-curva * 190} 0)`}><path d="M-400 434 L-60 250 L160 356 L420 190 L700 366 L980 270 L1240 372 L1520 214 L1780 350 L2040 250 L2400 434 Z" fill={p.noche ? '#141b3c' : '#7fa7b0'} /><path d="M-400 434 L-100 350 L240 408 L560 330 L900 410 L1300 340 L1700 412 L2000 350 L2400 434 Z" fill={p.noche ? '#182a30' : '#55804f'} /></g>
          {Array.from({length: 15}, (_, i) => { const z = 1 - (((avance * 0.5 + i / 15) % 1) ** 1.7), q = en(z), q2 = en(Math.max(0, z - 0.02)); return <path key={i} d={`M-100 ${q.y} H${W + 100} V${q2.y} H-100 Z`} fill="#000" opacity={0.06} />; })}
          <path d={cinta(1, 0.14)} fill={p.noche ? '#3b3440' : '#b98f5e'} /><path d={cinta(1, 0)} fill={p.noche ? '#34323e' : '#5f5b66'} />
          {Array.from({length: 12}, (_, i) => { const z = 1 - ((avance * 0.6 + i / 12) % 1); if (z > 0.94) return null; const a = en(z), b = en(Math.max(0, z - 0.035)); return <path key={i} d={`M${a.x - a.a * 0.022} ${a.y} L${a.x + a.a * 0.022} ${a.y} L${b.x + b.a * 0.022} ${b.y} L${b.x - b.a * 0.022} ${b.y} Z`} fill="#f4efe2" opacity={0.9} />; })}
          {Array.from({length: 18}, (_, i) => i).sort((a, b) => ((avance * 0.42 + a / 18) % 1) - ((avance * 0.42 + b / 18) % 1)).map((i) => {
            const z = 1 - ((avance * 0.42 + i / 18) % 1), q = en(z), lado = i % 2 ? 1 : -1, h = q.a * 1.15;
            return <g key={i} transform={`translate(${q.x + lado * q.a * (1.55 + (i % 3) * 0.35)} ${q.y})`}><rect x={-h * 0.04} y={-h * 0.3} width={h * 0.08} height={h * 0.3} fill="#3b2a20" /><path d={`M0 ${-h} L${h * 0.24} ${-h * 0.2} H${-h * 0.24} Z`} fill={p.noche ? '#12302a' : i % 3 ? '#2f6b45' : '#3d7c4c'} stroke="#14121A" strokeWidth={Math.max(1, h * 0.012)} strokeLinejoin="round" /></g>;
          })}
        </svg>
      </div>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <path d="M-20 1100 V930 Q420 830 960 826 Q1500 830 1940 930 V1100 Z" fill="#211d29" stroke="#0a090d" strokeWidth={12} />
        <g transform={`translate(560 1010) rotate(${curva * 95})`}><circle r={190} fill="none" stroke="#0a090d" strokeWidth={50} /><circle r={190} fill="none" stroke="#39343f" strokeWidth={32} /><path d="M-176 0 H176 M0 0 V176" stroke="#39343f" strokeWidth={34} /><circle r={52} fill={acento} stroke="#0a090d" strokeWidth={10} /></g>
        <path d="M-20 -20 H110 L-20 560 Z M1940 -20 H1810 L1940 560 Z" fill="#211d29" /><path d="M-20 -20 H1940 V34 H-20 Z" fill="#211d29" />
      </svg>
      {act.map((n, i) => {
        const e = muelle(f, n.entra - 3, 1.2), k = act.length - 1 - i;
        if (k > 2) return null;
        return <div key={i} style={{position: 'absolute', left: 1070 + k * -24, top: 610 + k * -188, width: 700, height: 172, transform: `rotate(${-2 + k * 1.4}deg) scale(${e * (1 - k * 0.12)})`, transformOrigin: '80% 50%', background: n === ult ? '#FBF6E9' : '#e2dac6', border: '7px solid #14121A', borderRadius: 18, display: 'flex', alignItems: 'center', gap: 26, padding: '0 34px', boxSizing: 'border-box', boxShadow: '0 12px 0 rgba(0,0,0,0.3)', opacity: 1 - k * 0.3}}>
          <svg width={128} height={150} viewBox="-70 -92 140 184"><path d={FLECHA[n.giro ?? 'fondo']} fill="none" stroke={n.giro === 'frena' ? '#D8322A' : n.giro === 'fondo' ? '#1F9A55' : '#14121A'} strokeWidth={25} strokeLinecap="round" strokeLinejoin="round" /></svg>
          <div style={{fontFamily: TITULAR, fontSize: cabe(n.texto, 480, 104), color: t.tinta, whiteSpace: 'nowrap', paddingTop: 12}}>{n.texto}</div>
        </div>;
      })}
    </AbsoluteFill>
  );
};
export default NotasCopiloto;
