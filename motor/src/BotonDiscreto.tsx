import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {H, TITULAR, W, muelle, suave, useTema} from './comun';
import {Aviso} from './tipos';

// Aviso pequeño de like + suscríbete en una esquina, encima de la historia (a mitad del capítulo 1). No para el vídeo.
export const BotonDiscreto: React.FC<{a: Aviso}> = ({a}) => {
  const f = useCurrentFrame();
  const t = useTema();
  const ancho = 590, alto = 112, margen = 48;
  const entra = muelle(f, 0), fuera = suave(f, a.dura - 12, a.dura - 1);
  const pulsa = (g: number) => (f >= g - 3 && f < g + 6 ? interpolate(f, [g - 3, g, g + 6], [1, 0.86, 1]) : 1);
  const like = f >= a.like, sus = f >= a.clic;
  const [antes, despues] = a.boton;
  const x0 = a.lado === 'izq' ? margen : W - margen - ancho;
  const baja = (1 - Math.min(1, entra)) * 200 + fuera * 220;
  return (
    <div style={{position: 'absolute', left: x0, top: H - margen - alto, width: ancho, height: alto, transform: `translateY(${baja}px)`,
      borderRadius: 999, background: '#FFFFFF', border: `5px solid ${t.tinta}`, boxShadow: '0 8px 0 rgba(0,0,0,0.28)', boxSizing: 'border-box'}}>
      <div style={{position: 'absolute', left: 10, top: 9, width: 84, height: 84, borderRadius: '50%', background: like ? '#2E7DF2' : '#E9E5DE',
        display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pulsa(a.like)}) rotate(${like ? Math.sin(Math.min(Math.PI, (f - a.like) / 5)) * -16 : 0}deg)`}}>
        <svg width={50} height={50} viewBox="0 0 24 24">
          <path d="M2 10h4v11H2zM8 21V10.2l4.6-8c1.5 0 2.5 1.2 2.2 2.7L14 9h6c1.2 0 2 1.1 1.8 2.2l-1.6 8C20 20.300 19.100 21 18 21z" fill={like ? '#fff' : t.tinta} />
        </svg>
      </div>
      <div style={{position: 'absolute', left: 108, top: 9, width: ancho - 130, height: 84, borderRadius: 999, background: sus ? '#D9D4CC' : '#E3262F',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, transform: `scale(${pulsa(a.clic)})`,
        fontFamily: TITULAR, fontSize: 50, letterSpacing: 1, color: sus ? t.tinta : '#fff', whiteSpace: 'nowrap'}}>
        {sus ? (
          <svg width={44} height={44} viewBox="0 0 24 24" style={{transform: `scale(${muelle(f, a.clic, 0.8)})`}}>
            <path d="M4 12.5l5 5L20 6.5" stroke={t.tinta} strokeWidth={3.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : null}
        {sus ? despues : antes}
      </div>
    </div>
  );
};
