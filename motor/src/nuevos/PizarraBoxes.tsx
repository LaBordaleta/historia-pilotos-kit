// Pizarra de boxes: el mecánico la saca por el muro y el piloto pasa a toda velocidad.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {H, LETRA, TITULAR, W, lineal, muelle, useTema} from '../comun';
import {VehiculoLado, Escudo, ORO, cabe} from '../Piezas';
import {Img, PlanoBase} from '../tipos';

type P = PlanoBase & {nombre?: string; color: string; color2?: string; logo?: Img; cambia: number; lineas: {texto: string; rotulo?: string; color?: string; entra: number}[]};

const PizarraBoxes: React.FC<{p: P; f: number}> = ({p, f}) => {
  const t = useTema(), k = muelle(f, 0, 1.3), n = p.lineas.length, pasa = lineal(f, p.cambia, p.cambia + 16), viento = f > p.cambia + 6 ? Math.sin((f - p.cambia) / 2.2) * 5 * Math.exp(-(f - p.cambia - 6) / 14) : 0;
  const alto = Math.min(190, 620 / n);
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: 'linear-gradient(180deg, #9fd0ee 0 34%, #7fb45e 34% 44%, #55515d 44%)'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 440, height: 36, backgroundImage: `linear-gradient(90deg, ${t.acento} 50%, #fff 50%)`, backgroundSize: '180px 100%', backgroundPositionX: -f * 26, border: `5px solid ${t.tinta}`, boxSizing: 'border-box'}} />
      {Array.from({length: 9}, (_, i) => <div key={i} style={{position: 'absolute', left: ((((i * 277 - f * 62) % 2500) + 2500) % 2500) - 300, top: 530 + ((i * 97) % 280), width: 260, height: 7, background: 'rgba(255,255,255,0.28)'}} />)}
      {pasa > 0 && pasa < 1 ? <div style={{position: 'absolute', left: -1200 + pasa * 3600, top: 520, filter: 'blur(2px)'}}><VehiculoLado color={p.color} color2={p.color2} ancho={1050} /></div> : null}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 130, background: '#d9d5dd', borderTop: `10px solid ${t.tinta}`}} />
      <div style={{position: 'absolute', left: W / 2 - 400, top: 60 + (1 - k) * 1100, width: 800, height: H, transformOrigin: '50% 95%', transform: `rotate(${(1 - k) * 12 + Math.sin(f / 22) * 0.7 + viento}deg)`}}>
        <div style={{position: 'absolute', left: 372, top: 700, width: 56, height: 420, background: '#b9bcc4', border: `7px solid ${t.tinta}`, boxSizing: 'border-box'}} />
        <div style={{position: 'absolute', left: 0, top: 0, width: 800, height: 770, boxSizing: 'border-box', background: '#17151c', border: `12px solid ${p.color}`, outline: `7px solid ${t.tinta}`, borderRadius: 18, padding: '16px 34px', boxShadow: '0 26px 40px rgba(0,0,0,0.4)'}}>
          <div style={{height: 96, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}><div style={{fontFamily: TITULAR, fontSize: cabe(p.nombre ?? '', 440, 66), color: '#fff', whiteSpace: 'nowrap'}}>{(p.nombre ?? '').toUpperCase()}</div>{p.logo ? <Escudo logo={p.logo} w={230} h={90} /> : null}</div>
          {p.lineas.map((x, i) => {
            const e = muelle(f, x.entra, 1.5);
            return (
              <div key={i} style={{height: alto, borderTop: '4px solid #3a3742', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxSizing: 'border-box'}}>
                <div style={{fontFamily: LETRA, fontWeight: 900, fontSize: 38, color: '#b9b5bf', opacity: f >= x.entra ? 1 : 0}}>{x.rotulo}</div>
                <div style={{fontFamily: TITULAR, fontSize: cabe(x.texto, x.rotulo ? 470 : 700, alto * 0.86), lineHeight: 1, color: x.color ?? ORO, transform: `perspective(700px) rotateX(${(1 - Math.min(1, e)) * 90}deg)`, whiteSpace: 'nowrap'}}>{x.texto}</div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
export default PizarraBoxes;
