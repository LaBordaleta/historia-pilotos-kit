// La llave de contacto y el cuentavueltas. En cada giro el motor intenta arrancar y se muere; con `cambia`, ahí arranca de verdad.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {H, TITULAR, W, muelle, suave, useTema} from '../comun';
import {cabe} from '../Piezas';
import {PlanoBase} from '../tipos';

type P = PlanoBase & {titulo?: string; color?: string; giros: {entra: number; texto?: string}[]; arranca?: boolean; cambia?: number};
const LUCES = ['#FFB020', '#E5322D', '#E5322D', '#FFB020'];
const ICONOS = ['M-22 -10 h8 v-8 h16 v8 h10 l10 8 v18 h-40 l-4 -6 Z', 'M-26 -14 h52 v30 h-52 Z M-16 -20 v6 M16 -20 v6 M-16 2 h12 M6 2 h12 M12 -4 v12', 'M-28 8 l12 -16 h14 l6 -6 l4 4 l20 -2 l-18 20 h-24 Z', 'M0 -24 l26 44 h-52 Z M0 -8 v14 M0 12 v3'];

const Contacto: React.FC<{p: P; f: number}> = ({p, f}) => {
  const t = useTema(), acento = p.color ?? t.acento;
  const vivo = p.arranca && p.cambia !== undefined ? p.cambia : undefined;
  const todos = [...p.giros.map((g) => g.entra), ...(vivo !== undefined ? [vivo - 12] : [])];
  let llave = 0, rpm = 0, luz = 0, tiembla = 0;
  for (const g of todos) {
    const d = f - g;
    if (d < -5) continue;
    const real = vivo !== undefined && g === vivo - 12;
    const gira = suave(d, -5, 2), suelta = suave(d, 24, 31);
    llave = Math.max(llave, gira * (real ? 1 - 0.35 * suave(d, 14, 20) : 1 - suelta));
    const intento = d >= 0 && d < 26 ? 1 : 0;
    rpm = Math.max(rpm, intento * (0.07 + 0.055 * Math.abs(Math.sin(d * 0.85))) * (1 - suave(d, 18, 26)));
    luz = Math.max(luz, suave(d, -3, 1) * (real ? 1 - suave(d, 12, 18) : 0.35 + 0.65 * (1 - suave(d, 24, 40))));
    tiembla += intento * Math.sin(d * 2.7) * 7 * (1 - d / 30);
  }
  const on = vivo !== undefined && f >= vivo ? f - vivo : -1;
  if (on >= 0) {
    rpm = 0.82 * suave(on, 0, 9) - 0.5 * suave(on, 12, 30) + 0.34 * suave(on, 34, 42) - 0.34 * suave(on, 46, 62) + Math.sin(on * 1.3) * 0.012;
    tiembla = Math.sin(on * 2.3) * (3 + 8 * Math.exp(-on / 12));
  }
  const brillo = on >= 0 ? suave(on, 0, 14) : 0;
  const ang = -130 + 260 * Math.max(0, Math.min(1, rpm)), zoom = 1 + f * 0.00045;
  const R = 350, cx = 1300, cy = 560;
  const pto = (a: number, r: number) => [Math.sin((a * Math.PI) / 180) * r, -Math.cos((a * Math.PI) / 180) * r];
  const textos = p.giros.filter((g) => g.texto && f >= g.entra + 20);
  const ult = textos[textos.length - 1];
  return (
    <AbsoluteFill style={{background: '#15131b', overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: `translate(${tiembla}px, ${tiembla * 0.6}px) scale(${zoom})`}}>
        <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
          <defs>
            <radialGradient id="gl" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor={acento} stopOpacity={0.55} /><stop offset="1" stopColor={acento} stopOpacity={0} /></radialGradient>
            <linearGradient id="met" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f3f1ec" /><stop offset="0.5" stopColor="#a8a5b0" /><stop offset="1" stopColor="#5f5c69" /></linearGradient>
            <linearGradient id="sal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2f2b39" /><stop offset="1" stopColor="#1b1822" /></linearGradient>
          </defs>
          <path d="M-60 190 Q960 40 1980 190 V1200 H-60 Z" fill="url(#sal)" stroke="#0a090d" strokeWidth={14} />
          <path d="M-60 214 Q960 64 1980 214" fill="none" stroke="#fff" strokeOpacity={0.12} strokeWidth={6} />
          <circle cx={cx} cy={cy} r={620} fill="url(#gl)" opacity={0.15 + brillo * 0.85} />
          <g transform={`translate(${cx} ${cy})`}>
            <circle r={R + 46} fill="#0a090d" /><circle r={R + 30} fill="url(#met)" /><circle r={R + 4} fill="#121018" />
            {Array.from({length: 41}, (_, i) => {
              const a = -130 + i * 6.5, g = i % 5 === 0, [x1, y1] = pto(a, R - 18), [x2, y2] = pto(a, R - (g ? 66 : 42));
              return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={i > 32 ? '#E5322D' : '#f3efe6'} strokeWidth={g ? 11 : 5} strokeLinecap="round" />;
            })}
            {Array.from({length: 9}, (_, i) => { const [x, y] = pto(-130 + i * 32.5, R - 108); return <text key={i} x={x} y={y + 20} textAnchor="middle" fontFamily={TITULAR} fontSize={58} fill={i > 6 ? '#E5322D' : '#f3efe6'}>{i}</text>; })}
            <g transform={`rotate(${ang})`}><path d={`M-13 46 L0 ${-(R - 74)} L13 46 Z`} fill="#FF5A36" stroke="#0a090d" strokeWidth={5} /></g>
            <circle r={44} fill="url(#met)" stroke="#0a090d" strokeWidth={8} />
            {LUCES.map((c, i) => <g key={i} transform={`translate(${-129 + i * 86} 188)`} opacity={0.16 + 0.84 * luz}><circle r={37} fill={c} opacity={0.25 * luz} /><path d={ICONOS[i]} fill="none" stroke={c} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" /></g>)}
          </g>
          <g transform="translate(510 600)">
            <circle r={238} fill="#0a090d" /><circle r={222} fill="url(#met)" /><circle r={168} fill="#23202b" stroke="#0a090d" strokeWidth={10} />
            {[0, 70].map((a, i) => { const [x, y] = pto(a, 196); return <circle key={i} cx={x} cy={y} r={13} fill={i ? (on >= 0 ? '#39C26B' : '#FFB020') : '#E5322D'} stroke="#0a090d" strokeWidth={5} />; })}
            <g transform={`rotate(${llave * 70})`}>
              <circle r={104} fill="url(#met)" stroke="#0a090d" strokeWidth={9} />
              <rect x={-13} y={-92} width={26} height={150} rx={8} fill="#0a090d" />
              <path d="M-30 -60 H30 V70 C112 92 122 236 0 250 C-122 236 -112 92 -30 70 Z" fill={acento} stroke="#0a090d" strokeWidth={10} strokeLinejoin="round" />
              <path d="M-18 -52 V78 C-72 98 -86 190 -34 224" fill="none" stroke="#fff" strokeOpacity={0.4} strokeWidth={11} strokeLinecap="round" />
              <circle cy={176} r={27} fill="#23202b" stroke="#0a090d" strokeWidth={8} />
              <path d="M0 200 C10 280 -46 300 -28 372" fill="none" stroke="url(#met)" strokeWidth={13} strokeLinecap="round" />
            </g>
          </g>
        </svg>
        {ult ? <div style={{position: 'absolute', left: cx, top: 905, transform: `translate(-50%,0) scale(${muelle(f, ult.entra + 20, 1.2)}) rotate(-2deg)`, background: t.papel, color: t.tinta, fontFamily: TITULAR, fontSize: cabe(ult.texto ?? '', 700, 92), padding: '12px 40px 2px', borderRadius: 16, border: '7px solid #0a090d', whiteSpace: 'nowrap'}}>{ult.texto}</div> : null}
      </div>
      {p.titulo ? <div style={{position: 'absolute', left: 80, top: 190, transform: `scale(${muelle(f, 2)})`, transformOrigin: '0 50%', background: t.papel, color: t.tinta, fontFamily: TITULAR, fontSize: cabe(p.titulo, 700, 60), padding: '12px 30px 4px', borderRadius: 12, borderLeft: `18px solid ${acento}`, whiteSpace: 'nowrap'}}>{p.titulo}</div> : null}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 60% 55%, transparent 45%, rgba(0,0,0,0.6) 100%)', opacity: 1 - brillo * 0.6, pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};
export default Contacto;
