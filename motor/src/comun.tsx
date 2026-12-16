import React from 'react';
import {Easing, Img as RImg, interpolate, spring, staticFile} from 'remotion';
import {loadFont as cargarLilita} from '@remotion/google-fonts/LilitaOne';
import {loadFont as cargarNunito} from '@remotion/google-fonts/Nunito';
import {Img, Tema} from './tipos';

export const TITULAR = cargarLilita().fontFamily;
export const LETRA = cargarNunito('normal', {weights: ['800', '900'], subsets: ['latin', 'latin-ext']}).fontFamily;

export const FPS = 30;
export const W = 1920;
export const H = 1080;

export const TEMA_BASE: Tema = {
  fondo: '#F3E7D3',
  fondo2: '#E9D7BC',
  tinta: '#1F1B24',
  acento: '#D62839',
  papel: '#FFFDF8',
  textura: true,
};

export const TemaCtx = React.createContext<Tema>(TEMA_BASE);
export const useTema = () => React.useContext(TemaCtx);

export const src = (i: Img | string) => {
  const s = typeof i === 'string' ? i : i.src;
  return /^(https?:|data:)/.test(s) ? s : staticFile(s);
};

export const Imagen: React.FC<{img: Img; style?: React.CSSProperties}> = ({img, style}) => (
  <RImg src={src(img)} style={{display: 'block', width: '100%', height: '100%', ...style}} />
);

// Muelle de entrada (0 → 1 con un pequeño rebote)
export const muelle = (f: number, desde: number, fuerza = 1) =>
  spring({frame: f - desde, fps: FPS, config: {damping: 11 * fuerza, stiffness: 170, mass: 0.7}});

// Si el tramo está vacío (a >= b) saltan de golpe: así nunca fallan con duraciones cero.
export const suave = (f: number, a: number, b: number, de = 0, hasta = 1) =>
  b <= a ? (f < a ? de : hasta) : interpolate(f, [a, b], [de, hasta], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});

export const lineal = (f: number, a: number, b: number, de = 0, hasta = 1) =>
  b <= a ? (f < a ? de : hasta) : interpolate(f, [a, b], [de, hasta], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

// Salida rápida: 1 → 0 en 7 fotogramas
export const salida = (f: number, sale?: number) => (sale === undefined ? 1 : 1 - suave(f, sale, sale + 7));

// Ruido pseudoaleatorio estable
export const azar = (n: number) => {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

export const Fondo: React.FC<{suelo?: boolean}> = ({suelo}) => {
  const t = useTema();
  return (
    <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 42%, ${t.fondo} 0%, ${t.fondo} 45%, ${t.fondo2} 100%)`}}>
      {/* franjas de velocidad del color del equipo y, en los planos de personajes, piano y asfalto donde pisan */}
      {t.pista !== false ? <div style={{position: 'absolute', inset: 0, opacity: 0.07, background: `repeating-linear-gradient(115deg, transparent 0 210px, ${t.acento} 210px 250px, transparent 250px 300px, ${t.acento} 300px 312px, transparent 312px 420px)`}} /> : null}
      {suelo && t.pista !== false ? (
        <>
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 128, background: '#4b4853'}} />
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 128, height: 26, backgroundImage: `linear-gradient(90deg, ${t.acento} 50%, #fff 0)`, backgroundSize: '160px 26px', borderTop: `5px solid ${t.tinta}`, borderBottom: `5px solid ${t.tinta}`}} />
        </>
      ) : null}
      {t.textura ? <Grano /> : null}
    </div>
  );
};

// Grano de papel muy suave (estático)
export const Grano: React.FC<{opacidad?: number}> = ({opacidad = 0.11}) => (
  <svg width={W} height={H} style={{position: 'absolute', inset: 0, mixBlendMode: 'multiply', opacity: opacidad}}>
    <filter id="grano">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" stitchTiles="stitch" />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <rect width="100%" height="100%" filter="url(#grano)" />
  </svg>
);
