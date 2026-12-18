import React from 'react';
import {AbsoluteFill} from 'remotion';
import {loadFont} from '@remotion/google-fonts/Anton';
import {H, Imagen, W} from './comun';
import {Img} from './tipos';

const ANTON = loadFont().fontFamily;

// Molde del canal: piloto a la izquierda (ya va en la ilustración), nombre enorme, fechas en amarillo y dorsal al lado.
export type MiniaturaPiloto = {
  modelo: 'piloto';
  fondo: Img; // ilustración entera 16:9, con el piloto a la izquierda y hueco a la derecha
  piloto?: {img: Img; x: number; alto: number}; // recorte del piloto aparte del fondo: x de su centro, apoyado abajo
  pila?: string; // nombre de pila, pequeño encima del apellido
  bandera?: Img; // bandera del país, al lado del nombre de pila
  nombre: string;
  frase?: string; // titular de 3-5 palabras debajo de los años: la idea del vídeo
  fechas: string; // años en la categoría: «1991 – 2012»; en activo, el año actual, nunca «HOY»
  dorsal?: string;
  dorsalEn?: 'fila' | 'esquina' | 'arriba'; // junto a los años, a la derecha del coche, por encima de la duración que pone YouTube, o arriba a la derecha
  colorDorsal?: string; // color propio del piloto (Schumacher rojo, Hamilton morado)
  tintaDorsal?: string;
  x?: number; // px donde empieza el texto (1920 de ancho)
  y?: number;
  letra?: number; // px del nombre
  color?: string; // fechas y dorsal
  zoom?: number; origen?: string; // acercar la ilustración, p. ej. 1.1 y «0% 60%»
};

const contorno = (px: number) => ({WebkitTextStroke: `${px}px #14121A`, paintOrder: 'stroke fill' as const});

export const MiniaturaPilotoVista: React.FC<{m: MiniaturaPiloto}> = ({m}) => {
  const L = m.letra ?? 300;
  const S = Math.min(L, 214); // nombre de pila, años y frase: igual de grandes en todas las miniaturas
  const color = m.color ?? '#FFC914';
  return (
    <AbsoluteFill style={{background: '#14121A', overflow: 'hidden'}}>
      <div style={{position: 'absolute', width: W, height: H, transform: `scale(${m.zoom ?? 1})`, transformOrigin: m.origen ?? '0% 100%'}}>
        <Imagen img={m.fondo} style={{objectFit: 'cover'}} />
      </div>
      {m.piloto ? (
        <div style={{position: 'absolute', bottom: 0, height: m.piloto.alto, width: (m.piloto.alto * m.piloto.img.w) / m.piloto.img.h, left: m.piloto.x - (m.piloto.alto * m.piloto.img.w) / m.piloto.img.h / 2}}>
          <Imagen img={m.piloto.img} style={{objectFit: 'fill'}} />
        </div>
      ) : null}
      <div style={{position: 'absolute', left: m.x ?? 800, top: m.y ?? 60, transform: 'skewX(-6deg)', transformOrigin: '0 100%', fontFamily: ANTON, filter: 'drop-shadow(0 12px 0 rgba(20,18,26,0.55))'}}>
        {m.pila ? (
          <div style={{display: 'flex', alignItems: 'center', gap: S * 0.12, marginBottom: -S * 0.02}}>
            <div style={{fontSize: S * 0.46, lineHeight: 1.15, color: '#FFFFFF', whiteSpace: 'nowrap', ...contorno(18)}}>{m.pila}</div>
            {m.bandera ? (
              <div style={{position: 'relative', height: S * 0.33, width: (S * 0.33 * m.bandera.w) / m.bandera.h, border: '9px solid #14121A', borderRadius: 12, overflow: 'hidden'}}>
                <Imagen img={m.bandera} style={{objectFit: 'fill'}} />
              </div>
            ) : null}
          </div>
        ) : null}
        <div style={{fontSize: L, lineHeight: 1.12, color: '#FFFFFF', whiteSpace: 'nowrap', ...contorno(26)}}>{m.nombre}</div>
        <div style={{display: 'flex', alignItems: 'center', gap: S * 0.12, marginTop: S * 0.06}}>
          {m.dorsal && (m.dorsalEn ?? 'fila') === 'fila' ? (
            <div style={{background: m.colorDorsal ?? color, color: m.tintaDorsal ?? '#14121A', border: '12px solid #14121A', borderRadius: 18, fontSize: S * 0.46, lineHeight: 1, padding: `${S * 0.05}px ${S * 0.11}px ${S * 0.07}px`}}>{m.dorsal}</div>
          ) : null}
          <div style={{fontSize: S * 0.56, lineHeight: 1.1, color, whiteSpace: 'nowrap', ...contorno(20)}}>{m.fechas}</div>
        </div>
        {m.frase ? (
          <div style={{display: 'inline-block', marginTop: S * 0.1, background: '#14121A', color: '#FFFFFF', borderRadius: 12, fontSize: S * 0.36, lineHeight: 1.1, padding: `${S * 0.045}px ${S * 0.13}px ${S * 0.055}px`, whiteSpace: 'nowrap'}}>{m.frase}</div>
        ) : null}
      </div>
      {m.dorsal && m.dorsalEn && m.dorsalEn !== 'fila' ? (
        <div style={{position: 'absolute', right: m.dorsalEn === 'esquina' ? 56 : 92, ...(m.dorsalEn === 'esquina' ? {bottom: 172} : {top: (m.y ?? 60) + 2}), transform: 'skewX(-6deg)', fontFamily: ANTON, background: m.colorDorsal ?? color, color: m.tintaDorsal ?? '#14121A', border: `${m.dorsalEn === 'esquina' ? 12 : 10}px solid #14121A`, boxShadow: m.dorsalEn === 'esquina' ? 'inset 0 0 0 9px #FFFFFF, 0 12px 0 rgba(20,18,26,0.55)' : '0 10px 0 rgba(20,18,26,0.55)', borderRadius: 22, fontSize: m.dorsalEn === 'esquina' ? 190 : 84, lineHeight: 1, padding: m.dorsalEn === 'esquina' ? '16px 46px 26px' : '5px 26px 9px'}}>{m.dorsal}</div>
      ) : null}
    </AbsoluteFill>
  );
};
