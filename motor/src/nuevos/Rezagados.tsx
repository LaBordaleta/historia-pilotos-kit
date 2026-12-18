// Desde arriba: el líder, los doblados y el rival que no puede acercarse. Con `pasan`, en `cambia` los doblados se van y el rival se pega al líder.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {TITULAR, W, muelle, suave, useTema} from '../comun';
import {Vehiculo} from '../Carreras';
import {sobre} from '../Piezas';
import {PlanoBase} from '../tipos';

type Q = {nombre: string; color: string};
type P = PlanoBase & {lider: Q; rival: Q; cuantos: number; pasan?: boolean; cambia: number};
const GRIS = ['#8d8a96', '#7f93a8', '#a89478', '#7da08a', '#a58599', '#8f8f70', '#6f8f9f'];

const Rezagados: React.FC<{p: P; f: number}> = ({p, f}) => {
  const t = useTema(), n = Math.min(7, p.cuantos), YC = 560;
  const xL = 1570, xR = 150, paso = (xL - xR) / (n + 1);
  const k = p.pasan ? suave(f, p.cambia + 6, p.cambia + 34) : 0;
  // sin paso, el rival amaga y tiene que volver a su sitio
  const amago = p.pasan ? 0 : Math.max(0, Math.sin((f - 20) / 13)) * 34;
  const xr = xR + amago + (xL - 250 - xR) * k;
  const chapa = (q: Q, x: number, y: number) => (
    <div style={{position: 'absolute', left: x + 105, top: y, transform: `translateX(-50%) scale(${muelle(f, 3)})`, background: q.color, color: sobre(q.color), border: `6px solid ${t.tinta}`, borderRadius: 14, fontFamily: TITULAR, fontSize: 62, padding: '8px 28px 0', whiteSpace: 'nowrap', boxShadow: '0 8px 0 rgba(0,0,0,0.3)'}}>{q.nombre.toUpperCase()}</div>
  );
  return (
    <AbsoluteFill style={{background: '#1d2b3a', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 270, height: 580, background: '#4a4753', borderTop: '12px solid #fff', borderBottom: '12px solid #fff', boxSizing: 'border-box'}} />
      {[232, 850].map((y) => <div key={y} style={{position: 'absolute', left: 0, width: W, top: y, height: 38, backgroundImage: 'linear-gradient(90deg,#00897E 50%,#fff 50%)', backgroundSize: '180px 100%', backgroundPositionX: -f * 22}} />)}
      {Array.from({length: 16}, (_, i) => <div key={i} style={{position: 'absolute', left: ((((i * 331 - f * 34) % 2500) + 2500) % 2500) - 300, top: 300 + ((i * 137) % 510), width: 210, height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.18)'}} />)}
      {Array.from({length: n}, (_, i) => {
        const va = p.pasan ? suave(f, p.cambia + i * 3, p.cambia + 26 + i * 3) : 0; // sale primero el que está más cerca del líder
        const x = xL - paso * (i + 1) + va * 2300, y = YC + Math.sin(va * Math.PI * 0.75) * 165;
        const e = muelle(f, 8 + i * 5);
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y - 44, zIndex: 3}}>
            <Vehiculo color={GRIS[i]} largo={185} />
            {p.pasan ? null : <div style={{position: 'absolute', left: 62, top: -86, width: 62, height: 62, borderRadius: '50%', background: '#fff', border: `6px solid ${t.tinta}`, boxSizing: 'border-box', fontFamily: TITULAR, fontSize: 38, lineHeight: '54px', textAlign: 'center', color: t.tinta, transform: `scale(${e})`}}>{i + 1}</div>}
          </div>
        );
      })}
      <div style={{position: 'absolute', left: xL, top: YC - 50, zIndex: 4}}><Vehiculo color={p.lider.color} largo={210} /></div>
      <div style={{position: 'absolute', left: xr, top: YC - 50, zIndex: 4}}><Vehiculo color={p.rival.color} largo={210} /></div>
      {chapa(p.lider, xL, 130)}
      {chapa(p.rival, xr, 905)}
    </AbsoluteFill>
  );
};
export default Rezagados;
