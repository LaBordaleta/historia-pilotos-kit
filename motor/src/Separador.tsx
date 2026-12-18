import React from 'react';
import {AbsoluteFill} from 'remotion';
import {H, Imagen, TITULAR, W, lineal, muelle, suave} from './comun';
import {cabe, claro, oscurece} from './Piezas';
import {PlanoCapitulo} from './tipos';

// Separador de capítulo: la etapa de su vida en grande («INFANCIA»), el título debajo y, al pie, la carrera de su vida:
// una pista con una parada por capítulo por la que avanza su cara de esa época. Se lee desde el primer instante.
export const Separador: React.FC<{p: PlanoCapitulo; f: number}> = ({p, f}) => {
  const ORO = '#FFC914', n = p.numero, total = Math.max(n, p.total ?? n);
  const panel = muelle(f, -3, 1.8), k = (d: number) => muelle(f, d, 1.5);
  const PX = 1130, CORTE = 190; // ancho del panel y lo que se inclina
  const x0 = 130, paso = (W - 2 * x0) / Math.max(1, total - 1);
  const de = n > 1 ? x0 + (n - 2) * paso : -120, a = x0 + (n - 1) * paso;
  const cx = de + (a - de) * suave(f, 8, 44), y = H - 78;
  const base = claro(p.color) ? oscurece(p.color, 0.3) : oscurece(p.color, 0.42);
  return (
    <AbsoluteFill style={{background: base, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: PX - CORTE - 20, top: 0, width: W - PX + CORTE + 20, height: H, overflow: 'hidden', background: `linear-gradient(160deg, ${p.color}, ${oscurece(p.color, 0.45)})`}}>
        {p.fondo ? <Imagen img={p.fondo} style={{objectFit: 'cover', objectPosition: p.foco ?? '50% 50%', transform: `scale(${1.04 + lineal(f, 0, p.dura) * 0.07})`}} />
          : p.img ? <div style={{position: 'absolute', left: 90, bottom: 150, width: 840, height: 840}}><Imagen img={p.img} style={{objectFit: 'contain', objectPosition: '50% 100%'}} /></div> : null}
      </div>
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${(1 - panel) * -1400}px)`}}>
        <div style={{position: 'absolute', inset: 0, background: p.color, clipPath: `polygon(0 0, ${PX + 34}px 0, ${PX - CORTE + 34}px 100%, 0 100%)`}} />
        <div style={{position: 'absolute', inset: 0, background: '#fff', clipPath: `polygon(0 0, ${PX + 12}px 0, ${PX - CORTE + 12}px 100%, 0 100%)`}} />
        <div style={{position: 'absolute', inset: 0, background: `linear-gradient(180deg, ${base}, #14121A)`, clipPath: `polygon(0 0, ${PX}px 0, ${PX - CORTE}px 100%, 0 100%)`}} />
        <div style={{position: 'absolute', left: 110, top: 205, width: 900}}>
          <div style={{fontFamily: TITULAR, fontSize: 46, color: '#fff', letterSpacing: 3, opacity: 0.85}}>{`CAPÍTULO ${n}`}{p.anios ? <span style={{color: ORO, marginLeft: 26}}>{p.anios}</span> : null}</div>
          <div style={{fontFamily: TITULAR, fontSize: cabe(p.etapa ?? p.titulo, 860, 200), lineHeight: 1.08, color: '#fff', textShadow: '0 10px 0 rgba(0,0,0,0.4)', whiteSpace: 'nowrap', transformOrigin: '0 100%', transform: `scale(${0.7 + 0.3 * k(1)})`}}>{(p.etapa ?? p.titulo).toUpperCase()}</div>
          <div style={{width: 800 * suave(f, 6, 20), height: 10, background: ORO, borderRadius: 5, margin: '14px 0 28px'}} />
          {p.etapa ? <div style={{fontFamily: TITULAR, fontSize: cabe(p.titulo, 800, 88), lineHeight: 1.1, color: ORO, whiteSpace: 'nowrap', opacity: suave(f, 12, 20), transform: `translateX(${(1 - k(12)) * -70}px)`}}>{`«${p.titulo}»`}</div> : null}
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 156, background: '#3b3843', borderTop: '10px solid #fff', boxSizing: 'border-box'}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: -10, height: 10, backgroundImage: `linear-gradient(90deg, ${p.color} 50%, transparent 0)`, backgroundSize: '120px 10px'}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 66, height: 8, backgroundImage: 'linear-gradient(90deg, #ffffff66 55%, transparent 0)', backgroundSize: '70px 8px'}} />
        <div style={{position: 'absolute', left: 0, top: 64, width: Math.max(0, cx), height: 12, background: ORO}} />
      </div>
      {Array.from({length: total}, (_, i) => {
        const hecho = cx >= x0 + i * paso - 4;
        return <div key={i} style={{position: 'absolute', left: x0 + i * paso - 26, top: y - 26, width: 52, height: 52, boxSizing: 'border-box', borderRadius: '50%', background: hecho ? ORO : '#57535f', border: '6px solid #14121A',
          fontFamily: TITULAR, fontSize: 26, lineHeight: '42px', textAlign: 'center', color: hecho ? '#14121A' : '#c9c6d1'}}>{i + 1}</div>;
      })}
      {p.img ? (
        <div style={{position: 'absolute', left: cx - 66, top: y - 92 + Math.sin(f / 5) * 3, width: 132, height: 132, borderRadius: '50%', overflow: 'hidden', boxSizing: 'border-box', border: `8px solid ${ORO}`, background: '#fff', boxShadow: '0 10px 18px rgba(0,0,0,0.45)'}}>
          <Imagen img={p.img} style={{objectFit: 'cover', objectPosition: '50% 0%'}} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
