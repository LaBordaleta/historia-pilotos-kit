// Un montón de karts iguales vistos desde arriba, a través de unos prismáticos que buscan a uno. Cuando lo encuentran, su casco se enciende.
import React from 'react';
import {AbsoluteFill, interpolateColors} from 'remotion';
import {H, TITULAR, W, muelle, suave, useTema} from '../comun';
import {sobre} from '../Piezas';
import {PlanoBase} from '../tipos';

type P = PlanoBase & {color: string; encuentra?: boolean; cambia: number; nombre?: string};

const azar = (n: number) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const TRAJES = ['#4a4e5c', '#5c5148', '#46555a', '#57495c'];
const N = 26, ELEGIDO = 11;

const Kart: React.FC<{casco: string; traje: string}> = ({casco, traje}) => (
  <svg viewBox="0 0 260 160" width={260} height={160} style={{display: 'block', overflow: 'visible'}}>
    <g stroke="#16141a" strokeWidth={7} strokeLinejoin="round">
      {[[24, 4], [24, 124], [176, 8], [176, 124]].map(([x, y], i) => <rect key={i} x={x} y={y} width={54} height={30} rx={9} fill="#26232c" />)}
      <path d="M40 46 H70 V114 H40Z" fill="#7d7a86" />
      <path d="M62 40 H190 L236 62 V98 L190 120 H62Z" fill="#b9b7c0" />
      <path d="M214 44 H246 V116 H214Z" fill="#9a98a4" />
      <path d="M84 48 Q130 34 168 60 V100 Q130 126 84 112Z" fill={traje} />
      <circle cx={112} cy={80} r={37} fill={casco} />
      <path d="M128 52 Q152 80 128 108 Q140 80 128 52Z" fill="#16141a" />
    </g>
  </svg>
);

const Manada: React.FC<{p: P; f: number}> = ({p, f}) => {
  const t = useTema();
  const ve = p.encuentra === false ? 0 : suave(f, p.cambia, p.cambia + 8);
  // cada kart va en su hueco y se mueve un poco respecto al grupo
  const sitio = (i: number) => {
    const fila = i % 5, col = Math.floor(i / 5);
    return [
      60 + col * 345 + (fila % 2) * 150 + Math.sin(f / (17 + azar(i) * 15) + i) * 46 + azar(i + 5) * 60,
      215 + fila * 165 + Math.sin(f / (21 + azar(i + 9) * 12) + i * 2) * 20,
    ];
  };
  // los prismáticos saltan de un kart a otro; cada salto dura 10 fotogramas y se para 12
  const orden = [3, 17, 8, 21, 6, 14, 22, 2, 18, 9];
  const paso = Math.floor(f / 22), k = suave(f % 22, 0, 10);
  const de = sitio(orden[(paso + orden.length - 1) % orden.length]), a = sitio(orden[paso % orden.length]);
  const el = sitio(ELEGIDO);
  const mira = [0, 1].map((e) => { const b = de[e] + (a[e] - de[e]) * k; return b + (el[e] - b) * ve; });
  const r = 300 - 20 * ve, zoom = 1 + 0.35 * muelle(f, p.cambia, 1.2) * (ve > 0 ? 1 : 0);
  const gris = '#d7d5dc';
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#17151c'}}>
      <AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: `${mira[0] + 130}px ${mira[1] + 10}px`}}>
        <AbsoluteFill style={{background: '#7aa65a'}} />
        <div style={{position: 'absolute', left: -200, right: -200, top: 100, height: 880, background: '#64616d', borderTop: '14px solid #fff', borderBottom: '14px solid #fff'}} />
        {[70, 994].map((y) => <div key={y} style={{position: 'absolute', left: -400, width: W + 800, top: y, height: 30, backgroundImage: 'linear-gradient(90deg,#3b3945 50%,#fff 50%)', backgroundSize: '170px 100%', backgroundPositionX: -f * 30}} />)}
        {Array.from({length: 18}, (_, i) => <div key={i} style={{position: 'absolute', left: ((((i * 331 - f * 46) % 2600) + 2600) % 2600) - 350, top: 150 + ((i * 137) % 780), width: 230, height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.22)'}} />)}
        {Array.from({length: N}, (_, i) => {
          const [x, y] = sitio(i), es = i === ELEGIDO;
          return (
            <div key={i} style={{position: 'absolute', left: x, top: y - 70, zIndex: es ? 5 : 1, transform: `rotate(${Math.sin(f / 13 + i * 1.7) * 5}deg) scale(${es ? 1 + 0.12 * ve : 1})`, filter: es ? undefined : `brightness(${1 - 0.28 * ve}) saturate(${1 - 0.6 * ve})`}}>
              <Kart casco={es ? interpolateColors(ve, [0, 1], [gris, p.color]) : gris} traje={TRAJES[i % 4]} />
            </div>
          );
        })}
        {/* prismáticos: dos círculos de luz y lo demás en penumbra */}
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, zIndex: 9, overflow: 'visible'}}>
          <defs><mask id="prism"><rect x={-900} y={-900} width={3800} height={2900} fill="#fff" />{[-185, 185].map((dx) => <circle key={dx} cx={mira[0] + 130 + dx} cy={mira[1] + 10} r={r} fill="#000" />)}</mask></defs>
          <rect x={-900} y={-900} width={3800} height={2900} fill="#0d0c11" opacity={0.8} mask="url(#prism)" />
        </svg>
      </AbsoluteFill>
      {p.nombre && ve > 0 ? <div style={{position: 'absolute', left: W / 2, bottom: 90, transform: `translateX(-50%) scale(${muelle(f, p.cambia + 8)})`, background: p.color, color: sobre(p.color), border: `5px solid ${t.tinta}`, borderRadius: 14, fontFamily: TITULAR, fontSize: 70, padding: '8px 36px 2px', whiteSpace: 'nowrap'}}>{p.nombre.toUpperCase()}</div> : null}
    </AbsoluteFill>
  );
};
export default Manada;
