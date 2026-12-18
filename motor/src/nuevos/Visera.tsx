// Los ojos del piloto por el hueco del casco. En `cambia` baja la visera y los tapa; con `abre`, empieza bajada y se vuelve transparente.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {H, Imagen, W, lineal, muelle, suave} from '../comun';
import {Img, PlanoBase} from '../tipos';

type P = PlanoBase & {img: Img; color: string; franja?: string; abre?: boolean; cambia: number};
const HUECO = 'M250 250 Q960 130 1670 250 Q1790 275 1780 410 L1735 730 Q1715 860 1580 880 Q960 965 340 880 Q205 860 185 730 L140 410 Q130 275 250 250 Z';

const Visera: React.FC<{p: P; f: number}> = ({p, f}) => {
  const c = p.cambia, franja = p.franja ?? '#14121A';
  const baja = p.abre ? 0 : 1 - muelle(f, c, 1.4); // 1 = visera arriba
  const oscuro = p.abre ? 0.97 - 0.82 * suave(f, c - 4, c + 34) : 0.95;
  const golpe = !p.abre && f > c + 6 ? Math.exp(-(f - c - 6) / 5) * Math.sin((f - c) * 1.9) * 12 : 0;
  const brillo = ((f * 9) % 2600) - 500, zoom = 1.06 + lineal(f, 0, p.dura) * 0.12;
  const respira = Math.sin(f / 16) * 5;
  return (
    <AbsoluteFill style={{background: '#0b0a0f', overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${golpe + respira}px) scale(1.04)`}}>
        <div style={{position: 'absolute', left: 60, top: 60, width: W - 120, height: H - 70, overflow: 'hidden'}}>
          <Imagen img={p.img} style={{objectFit: 'cover', transform: `scale(${zoom})`}} />
        </div>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          <defs>
            <clipPath id="hueco"><path d={HUECO} /></clipPath>
            <linearGradient id="cristal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3a4a66" /><stop offset="0.45" stopColor="#12131c" /><stop offset="1" stopColor="#05050a" /></linearGradient>
            <linearGradient id="casco" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity={0.28} /><stop offset="0.35" stopColor="#fff" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.38} /></linearGradient>
          </defs>
          <g clipPath="url(#hueco)">
            <g transform={`translate(0 ${-860 * baja})`}>
              <path d="M60 80 H1860 V925 Q960 1010 60 925 Z" fill="url(#cristal)" opacity={oscuro} />
              <path d="M60 925 Q960 1010 1860 925" fill="none" stroke="#0b0a0f" strokeWidth={14} />
              <g opacity={0.2}><path d={`M${brillo} 80 l150 0 l-280 880 l-150 0 Z`} fill="#fff" /><path d={`M${brillo + 210} 80 l46 0 l-280 880 l-46 0 Z`} fill="#fff" /></g>
            </g>
          </g>
          <path d={`M-200 -200 H${W + 200} V${H + 200} H-200 Z ${HUECO}`} fillRule="evenodd" fill={p.color} />
          <path d={`M-200 -200 H${W + 200} V${H + 200} H-200 Z ${HUECO}`} fillRule="evenodd" fill="url(#casco)" />
          <path d="M-200 70 Q960 -50 2120 70" fill="none" stroke={franja} strokeWidth={46} />
          <path d={HUECO} fill="none" stroke="#14121A" strokeWidth={34} />
          <path d={HUECO} fill="none" stroke="#fff" strokeOpacity={0.18} strokeWidth={6} />
          {[92, 1828].map((x) => <g key={x}><circle cx={x} cy={420} r={44} fill="#2a2831" stroke="#14121A" strokeWidth={9} /><path d={`M${x - 20} 420 H${x + 20}`} stroke="#8d8a96" strokeWidth={9} /></g>)}
        </svg>
      </div>
    </AbsoluteFill>
  );
};
export default Visera;
