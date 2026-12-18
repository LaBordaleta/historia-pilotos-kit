// Dos sitios a la vez y un reloj que corre. Empieza con uno a pantalla completa; en `cambia` entra el otro y la pantalla se parte.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {H, Imagen, TITULAR, W, lineal, muelle, useTema} from '../comun';
import {cabe} from '../Piezas';
import {Img, PlanoBase} from '../tipos';

type Lado = {img: Img; texto?: string};
type P = PlanoBase & {izq: Lado; der: Lado; segundos: number; cambia: number; color?: string};

const RelojPartido: React.FC<{p: P; f: number}> = ({p, f}) => {
  const t = useTema(), S = 110, c = p.color ?? '#FFC914';
  const k = muelle(f, p.cambia, 1.8), x = W + S + 20 - (W / 2 + S + 20) * k; // corte en el centro, inclinado
  const v = Math.min(p.segundos, Math.floor(lineal(f, 4, p.dura - 8) * p.segundos + 0.001));
  const giro = lineal(f, 4, p.dura - 8), late = 1 + 0.05 * Math.max(0, Math.sin(f / 4.2));
  const rot = (s: string | undefined, cx: number, entra: number) => (s ? <div style={{position: 'absolute', left: cx, bottom: 60, transform: `translateX(-50%) scale(${muelle(f, entra)})`, background: t.tinta, color: '#fff', borderBottom: `10px solid ${c}`, borderRadius: 12, fontFamily: TITULAR, fontSize: cabe(s, 620, 64), padding: '12px 32px 4px', whiteSpace: 'nowrap'}}>{s.toUpperCase()}</div> : null);
  const R = 150, L = 2 * Math.PI * R;
  return (
    <AbsoluteFill style={{background: t.tinta, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: -(W / 4) * k, top: 0, width: W, height: H}}><Imagen img={p.izq.img} style={{objectFit: 'cover', transform: `scale(${1.04 + lineal(f, 0, p.dura) * 0.08})`}} /></div>
      <div style={{position: 'absolute', inset: 0, background: '#fff', clipPath: `polygon(${x + S - 12}px 0, ${W}px 0, ${W}px 100%, ${x - S - 12}px 100%)`}} />
      <div style={{position: 'absolute', inset: 0, clipPath: `polygon(${x + S}px 0, ${W}px 0, ${W}px 100%, ${x - S}px 100%)`}}>
        <div style={{position: 'absolute', left: W / 4, top: 0, width: W, height: H}}><Imagen img={p.der.img} style={{objectFit: 'cover', transform: `scale(${1.04 + lineal(f, p.cambia, p.dura) * 0.1})`}} /></div>
      </div>
      {rot(p.izq.texto, W / 2 - (W / 4 + 30) * k, 10)}
      {f >= p.cambia ? rot(p.der.texto, W * 0.76, p.cambia + 8) : null}
      <div style={{position: 'absolute', left: W / 2 - 190, top: 50, width: 380, height: 380, transform: `scale(${late})`}}>
        <svg width={380} height={380} viewBox="0 0 380 380" style={{position: 'absolute', inset: 0, filter: 'drop-shadow(0 14px 20px rgba(0,0,0,0.5))'}}>
          <circle cx={190} cy={190} r={178} fill="#14121A" stroke="#fff" strokeWidth={10} />
          <circle cx={190} cy={190} r={R} fill="none" stroke="#3b3843" strokeWidth={22} />
          <circle cx={190} cy={190} r={R} fill="none" stroke={c} strokeWidth={22} strokeDasharray={L} strokeDashoffset={L * (1 - giro)} transform="rotate(-90 190 190)" />
        </svg>
        <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: TITULAR, fontSize: 170, color: '#fff', paddingTop: 10}}>{v}</div>
      </div>
    </AbsoluteFill>
  );
};
export default RelojPartido;
