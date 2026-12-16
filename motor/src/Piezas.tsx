// Piezas compartidas por los gráficos: título, placa de logo, piloto y coche dibujados con los colores del equipo.
import React from 'react';
import {Imagen, TITULAR, W, muelle, useTema} from './comun';
import {Img} from './tipos';

export const ORO = '#FFC93C';
export const NEGRO = '#17151c';
export const fmt = (v: number, dec = Number.isInteger(v) ? 0 : 1) => {
  const [a, b] = v.toFixed(dec).split('.');
  return (a.length > 4 ? a.replace(/\B(?=(\d{3})+$)/g, '.') : a) + (b ? ',' + b : '');
};
export const cabe = (texto: string, ancho: number, max: number) => Math.min(max, ancho / (0.58 * Math.max(1, texto.length)));
const rgb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) || 0);
export const claro = (c: string) => { const [r, g, b] = rgb(c); return 0.299 * r + 0.587 * g + 0.114 * b > 165; };
export const sobre = (c: string) => (claro(c) ? NEGRO : '#fff'); // color de letra que se lee encima de c
export const oscurece = (c: string, k = 0.6) => `rgb(${rgb(c).map((v) => Math.round(v * k)).join(',')})`;

export const Titulo: React.FC<{texto?: string; f: number; y?: number; blanco?: boolean}> = ({texto, f, y = 148, blanco}) => {
  const t = useTema();
  if (!texto) return null;
  return (
    <div style={{position: 'absolute', left: W / 2, top: y, zIndex: 6, transform: `translate(-50%,0) scale(${muelle(f, 2)}) rotate(-1deg)`, background: blanco ? t.papel : t.tinta, color: blanco ? t.tinta : t.papel, fontFamily: TITULAR,
      fontSize: cabe(texto, 1300, 54), letterSpacing: 1, padding: '10px 34px 6px', borderRadius: 12, borderLeft: `18px solid ${t.acento}`, whiteSpace: 'nowrap', boxShadow: '0 10px 0 rgba(0,0,0,0.2)'}}>{texto.toUpperCase()}</div>
  );
};

// Logo real sobre una placa que garantiza que se lea en cualquier fondo. Sin logo, el nombre escrito.
export const Escudo: React.FC<{logo?: Img; nombre?: string; w: number; h: number; borde?: number; style?: React.CSSProperties}> = ({logo, nombre = '', w, h, borde = 5, style}) => {
  const t = useTema();
  const m = Math.min(w, h) * 0.14;
  return (
    <div style={{width: w, height: h, boxSizing: 'border-box', background: logo?.oscura ? NEGRO : '#fff', border: `${borde}px solid ${t.tinta}`, borderRadius: Math.min(22, h * 0.18), padding: `${m * 0.8}px ${m}px`, display: 'flex',
      alignItems: 'center', justifyContent: 'center', overflow: 'hidden', ...style}}>
      {logo ? <Imagen img={logo} style={{objectFit: 'contain'}} /> : <div style={{fontFamily: TITULAR, fontSize: cabe(nombre, w - 2 * m, h * 0.5), color: t.tinta, whiteSpace: 'nowrap'}}>{nombre.toUpperCase()}</div>}
    </div>
  );
};

// Busto en un marco del color del equipo. Sin busto, la inicial.
export const Cara: React.FC<{img?: Img; nombre: string; color: string; lado: number; redonda?: boolean; style?: React.CSSProperties}> = ({img, nombre, color, lado, redonda, style}) => {
  const t = useTema();
  return (
    <div style={{width: lado, height: lado, boxSizing: 'border-box', borderRadius: redonda ? '50%' : lado * 0.12, background: `linear-gradient(160deg, ${color}, ${oscurece(color)})`, border: `${Math.max(3, lado * 0.025)}px solid ${t.tinta}`,
      overflow: 'hidden', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', ...style}}>
      {img ? <Imagen img={img} style={{objectFit: 'contain', objectPosition: '50% 100%'}} /> : <div style={{fontFamily: TITULAR, fontSize: lado * 0.62, lineHeight: `${lado * 0.95}px`, color: sobre(color)}}>{nombre[0]?.toUpperCase()}</div>}
    </div>
  );
};

// Mono de carreras con los colores del equipo y su logo real en el pecho. Con «casco», piloto de cuerpo entero.
export const Mono: React.FC<{color: string; color2?: string; color3?: string; logo?: Img; nombre?: string; alto: number; casco?: boolean; percha?: boolean; style?: React.CSSProperties}> = ({color, color2 = '#16141a', color3, logo, nombre, alto, casco, percha, style}) => {
  const c3 = color3 ?? color2;
  const k = alto / 720;
  return (
    <div style={{position: 'relative', width: 420 * k, height: alto, ...style}}>
      <svg viewBox="0 0 420 720" width={420 * k} height={alto} style={{display: 'block', overflow: 'visible'}}>
        <g stroke="#16141a" strokeWidth={8} strokeLinejoin="round" strokeLinecap="round">
          {percha ? <path d="M120 168 L210 96 L300 168 M210 96 V58" fill="none" stroke="#8d8a96" strokeWidth={10} /> : null}
          <path d="M130 420 L122 640 L198 640 L208 480 L222 640 L298 640 L290 420Z" fill={color} />
          <path d="M130 440 L122 640 L146 640 L152 440Z M290 440 L298 640 L274 640 L268 440Z" fill={color2} strokeWidth={4} />
          {percha ? null : <path d="M120 636 h80 v34 q0 16 -14 16 h-84 q-10 -26 18 -32Z M300 636 h-80 v34 q0 16 14 16 h84 q10 -26 -18 -32Z" fill="#26232c" />}
          <path d="M126 170 Q74 184 62 250 L40 400 L96 412 L132 290Z" fill={color} /><path d="M294 170 Q346 184 358 250 L380 400 L324 412 L288 290Z" fill={color} />
          <path d="M66 236 L120 258 L112 296 L59 280Z M354 236 L300 258 L308 296 L361 280Z" fill={color2} strokeWidth={4} />
          {percha ? null : <><ellipse cx={66} cy={424} rx={31} ry={34} fill="#26232c" /><ellipse cx={354} cy={424} rx={31} ry={34} fill="#26232c" /></>}
          <path d="M150 158 Q210 182 270 158 L306 180 L294 440 H126 L114 180Z" fill={color} />
          <path d="M114 182 L150 158 L170 168 L158 440 H126Z M306 182 L270 158 L250 168 L262 440 H294Z" fill={color2} strokeWidth={4} />
          <path d="M210 176 V420" strokeWidth={5} /><path d="M152 154 Q210 190 268 154 L262 132 H158Z" fill={c3} />
          <rect x={126} y={410} width={168} height={34} fill={c3} /><rect x={188} y={406} width={44} height={42} rx={6} fill="#c9cdd3" />
          {casco ? (
            <>
              <path d="M112 78 C106 4 160 -32 212 -32 C276 -32 318 14 312 84 L306 124 Q300 146 270 146 H152 Q120 146 116 118Z" fill={color} />
              <path d="M124 -2 Q210 -60 300 4 L306 26 Q210 -30 116 24Z" fill={color2} strokeWidth={4} />
              <path d="M122 42 Q210 22 304 44 L306 88 Q210 106 118 86Z" fill="#26232c" /><path d="M142 50 Q200 38 256 44 L236 62 Q190 58 146 68Z" fill="rgba(255,255,255,0.55)" stroke="none" />
              <path d="M150 118 H268" stroke={c3} strokeWidth={10} />
            </>
          ) : null}
        </g>
      </svg>
      {logo || nombre ? <Escudo logo={logo} nombre={nombre} w={152 * k} h={88 * k} borde={Math.max(2, 4 * k)} style={{position: 'absolute', left: 134 * k, top: 214 * k, borderRadius: 10 * k, padding: `${7 * k}px ${9 * k}px`}} /> : null}
    </div>
  );
};

// Monoplaza de lado, por si no hay ilustración del coche. Mira hacia la derecha.
// Moto de perfil con el piloto agachado; mira a la derecha. «centro» la coloca en medio en vez de con la rueda en la meta
const MotoLado: React.FC<{color: string; color2?: string; ancho: number; centro?: boolean}> = ({color, color2 = '#16141a', ancho, centro}) => (
  <svg viewBox="0 0 800 240" width={ancho} height={(ancho * 240) / 800} style={{display: 'block', overflow: 'visible'}}>
    <g stroke="#16141a" strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" transform={centro ? 'translate(-166 0)' : undefined}>
      {[398, 728].map((x) => <g key={x}><circle cx={x} cy={166} r={64} fill="#26232c" /><circle cx={x} cy={166} r={38} fill="#8d8a96" /><circle cx={x} cy={166} r={12} fill="#26232c" /></g>)}
      <path d="M398 166 L520 150" strokeWidth={20} /><path d="M728 166 L672 44" strokeWidth={18} />
      <path d="M352 40 L470 56 L500 110 L440 104 L366 62Z" fill={color2} />
      <path d="M462 62 Q520 26 590 36 L668 20 Q712 30 722 62 L690 92 L664 176 Q600 214 506 200 L486 128Z" fill={color} /><path d="M520 130 L676 104 L662 150 L532 176Z" fill={color2} />
      <path d="M654 18 Q690 -18 712 34Z" fill="rgba(220,235,245,0.9)" /><path d="M690 66 L716 60" stroke="#fff" />
      <path d="M440 46 Q424 4 470 -22 Q530 -58 598 -34 L634 4 L588 26 L500 34Z" fill={color} /><path d="M470 -22 Q530 -58 598 -34 L590 -14 Q530 -30 476 0Z" fill={color2} strokeWidth={4} />
      <path d="M452 40 L540 58 L512 118 L470 154" fill="none" stroke="#16141a" strokeWidth={46} /><path d="M452 40 L540 58 L512 118 L470 154" fill="none" stroke={color} strokeWidth={33} /><path d="M462 162 h38" strokeWidth={24} />
      <path d="M580 -10 L604 34 L662 40" fill="none" strokeWidth={36} /><path d="M580 -10 L604 34 L656 40" fill="none" stroke={color} strokeWidth={23} />
      <path d="M586 -34 Q584 -92 642 -94 Q694 -90 694 -40 L684 -14 H624 Q590 -12 586 -34Z" fill={color} /><path d="M694 -52 L646 -58 Q632 -42 648 -28 L688 -24Z" fill="#26232c" />
    </g>
  </svg>
);
const TurismoLado: React.FC<{color: string; color2?: string; ancho: number}> = ({color, color2 = '#16141a', ancho}) => (
  <svg viewBox="0 0 800 240" width={ancho} height={(ancho * 240) / 800} style={{display: 'block', overflow: 'visible'}}>
    <g stroke="#16141a" strokeWidth={7} strokeLinejoin="round">
      <path d="M18 34 H112 V50 H92 L102 96 H74 L62 50 H18Z" fill={color2} />
      <path d="M26 100 Q24 84 60 82 L190 76 L286 14 Q300 6 330 6 H450 Q476 8 494 22 L574 80 L744 100 Q786 110 792 158 L788 192 H20Z" fill={color} />
      <path d="M226 78 L298 28 H372 V80Z M390 28 H446 Q462 30 474 40 L526 82 H390Z" fill="#26232c" /><path d="M26 130 H790 L788 160 H22Z" fill={color2} strokeWidth={4} /><path d="M20 192 H788 V206 H20Z" fill="#26232c" />
      {[170, 632].map((x) => <g key={x}><circle cx={x} cy={172} r={60} fill="#26232c" /><circle cx={x} cy={172} r={36} fill="#8d8a96" /><circle cx={x} cy={172} r={10} fill="#26232c" /></g>)}
    </g>
  </svg>
);
export const VehiculoLado: React.FC<{color: string; color2?: string; ancho: number; centro?: boolean}> = (q) => {
  const v = useTema().vehiculo;
  return v === 'moto' ? <MotoLado {...q} /> : v === 'turismo' ? <TurismoLado {...q} /> : <CocheLado {...q} />;
};
const CocheLado: React.FC<{color: string; color2?: string; ancho: number}> = ({color, color2 = '#16141a', ancho}) => (
  <svg viewBox="0 0 800 240" width={ancho} height={(ancho * 240) / 800} style={{display: 'block', overflow: 'visible'}}>
    <g stroke="#16141a" strokeWidth={7} strokeLinejoin="round">
      <path d="M24 34 H110 V58 H92 L104 150 H60 L48 58 H24Z" fill={color2} />
      <path d="M70 168 L120 118 Q190 60 300 56 L352 92 L420 98 L470 124 L690 158 L770 178 L768 196 H70Z" fill={color} />
      <path d="M250 196 Q262 126 330 126 H470 L560 196Z" fill={color2} /><path d="M358 92 Q372 60 402 62 Q428 66 428 100Z" fill="#fff" />
      <path d="M352 92 Q420 44 486 126" fill="none" strokeWidth={11} /><path d="M690 196 H792 V210 H690Z" fill={color2} />
      {[170, 640].map((x) => <g key={x}><circle cx={x} cy={166} r={64} fill="#26232c" /><circle cx={x} cy={166} r={34} fill="#8d8a96" /><circle cx={x} cy={166} r={10} fill="#26232c" /></g>)}
    </g>
  </svg>
);
