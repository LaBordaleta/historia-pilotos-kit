// La vida y los momentos de pista: carné, escalera de categorías, lesiones, sanción, balanza, gran premio, hito, cromos y maniobra.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Fondo, H, Imagen, LETRA, TITULAR, W, lineal, muelle, suave, useTema} from './comun';
import {Vehiculo as Veh} from './Carreras';
import {FondoEquipo} from './Equipos';
import {Cara, Escudo, ORO, Titulo, cabe, oscurece, sobre} from './Piezas';
import {Fx} from './Relato';
import {Img, PlanoBalanza, PlanoCarnet, PlanoCromos, PlanoEscalera, PlanoGranPremio, PlanoHito, PlanoLesiones, PlanoManiobra, PlanoSancion} from './tipos';

const Bandera: React.FC<{img: Img; w: number; style?: React.CSSProperties}> = ({img, w, style}) => {
  const t = useTema();
  return <div style={{width: w, height: w * 0.64, boxSizing: 'border-box', border: `${Math.max(3, w * 0.02)}px solid ${t.tinta}`, borderRadius: w * 0.05, overflow: 'hidden', ...style}}><Imagen img={img} style={{objectFit: 'cover'}} /></div>;
};

// ---------- Carné de piloto: quién es, dónde y cuándo nace ----------
export const Carnet: React.FC<{p: PlanoCarnet; f: number}> = ({p, f}) => {
  const t = useTema(), k = muelle(f, 0, 1.2), n = p.datos.length;
  return (
    <AbsoluteFill>
      <Fondo />
      <div style={{position: 'absolute', left: 210, top: 150 + (1 - k) * 1000, width: 1500, height: 840, boxSizing: 'border-box', background: t.papel, border: `9px solid ${t.tinta}`, borderRadius: 46, overflow: 'hidden', transform: `rotate(${-2 + (1 - k) * 14}deg)`, boxShadow: '0 30px 50px rgba(0,0,0,0.25)'}}>
        <div style={{height: 150, background: p.color, color: sobre(p.color), display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 50px', fontFamily: TITULAR, fontSize: 74, borderBottom: `9px solid ${t.tinta}`, boxSizing: 'border-box'}}>{(p.titulo ?? 'Licencia de piloto').toUpperCase()}{p.bandera ? <Bandera img={p.bandera} w={150} /> : null}</div>
        <div style={{display: 'flex', gap: 60, padding: '46px 50px'}}>
          <Cara img={p.img} nombre={p.nombre} color={p.color} lado={500} />
          <div style={{flex: 1}}>
            <div style={{fontFamily: TITULAR, fontSize: cabe(p.nombre, 780, 96), lineHeight: 1, color: t.tinta, whiteSpace: 'nowrap', marginBottom: 18}}>{p.nombre.toUpperCase()}</div>
            {p.datos.map((d, i) => (
              <div key={i} style={{height: Math.min(122, 400 / n), opacity: lineal(f, d.entra, d.entra + 5), transform: `translateX(${(1 - suave(f, d.entra, d.entra + 10)) * 70}px)`}}>
                <div style={{fontFamily: LETRA, fontWeight: 900, fontSize: 26, color: t.tinta, opacity: 0.55, lineHeight: 1}}>{d.texto.toUpperCase()}</div><div style={{fontFamily: LETRA, fontWeight: 900, fontSize: cabe(d.valor, 800, 56), lineHeight: 1.15, color: t.tinta}}>{d.valor}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Escalera: las categorías que sube hasta llegar arriba ----------
export const Escalera: React.FC<{p: PlanoEscalera; f: number}> = ({p, f}) => {
  const t = useTema(), n = p.peldanos.length, w = 1640 / n, alto = (i: number) => 150 + (470 * i) / Math.max(1, n - 1);
  let i = -1;
  p.peldanos.forEach((q, j) => { if (f >= q.entra) i = j; });
  const k = i >= 0 ? suave(f, p.peldanos[i].entra, p.peldanos[i].entra + 14) : 0, X = (j: number) => 140 + (Math.max(-0.75, j) + 0.5) * w, Y = (j: number) => H - (j < 0 ? 40 : alto(j)), L = Math.min(230, w * 0.85);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Fondo /><Titulo texto={p.titulo} f={f} y={140} />
      {p.peldanos.map((q, j) => {
        const on = f >= q.entra, c = q.color ?? t.acento;
        return (
          <div key={j} style={{position: 'absolute', left: 140 + j * w, width: w, bottom: 0, height: alto(j), boxSizing: 'border-box', border: `7px solid ${t.tinta}`, borderBottom: 0, background: on ? c : '#c9c4bb', color: on ? sobre(c) : 'rgba(0,0,0,0.3)', textAlign: 'center', paddingTop: 12, fontFamily: TITULAR, lineHeight: 1.05}}>
            <div style={{fontSize: cabe(q.texto, w - 40, 54), whiteSpace: 'nowrap'}}>{on ? q.texto.toUpperCase() : '?'}</div>{on ? <div style={{fontFamily: LETRA, fontWeight: 900, fontSize: 32}}>{q.anio}</div> : null}
            {on && q.logo && alto(j) > 230 ? <Escudo logo={q.logo} w={Math.min(230, w - 40)} h={100} style={{margin: '12px auto'}} /> : null}
          </div>
        );
      })}
      <div style={{position: 'absolute', left: X(i - 1) + (X(i) - X(i - 1)) * k - L / 2, top: Y(i - 1) + (Y(i) - Y(i - 1)) * k - L - Math.sin(k * Math.PI) * 120, transform: `scaleY(${k > 0.9 ? 1 - 0.12 * Math.sin(lineal(k, 0.9, 1) * Math.PI) : 1})`, transformOrigin: '50% 100%'}}><Cara img={p.img} nombre={p.nombre ?? ''} color={p.color ?? t.acento} lado={L} redonda /></div>
    </AbsoluteFill>
  );
};

// ---------- Lesiones: radiografía con las zonas dañadas ----------
const ZONAS: Record<string, [number, number]> = {cabeza: [300, 90], cuello: [300, 178], hombro_der: [205, 225], hombro_izq: [395, 225], clavicula_der: [245, 210], clavicula_izq: [355, 210], pecho: [300, 280], costillas: [345, 330], espalda: [300, 380], brazo_der: [165, 330], brazo_izq: [435, 330], mano_der: [120, 500], mano_izq: [480, 500], cadera: [300, 460], pierna_der: [255, 600], pierna_izq: [345, 600], rodilla_der: [250, 690], rodilla_izq: [350, 690], tobillo_der: [245, 860], tobillo_izq: [355, 860], pie_der: [235, 895], pie_izq: [365, 895]};
export const Lesiones: React.FC<{p: PlanoLesiones; f: number}> = ({p, f}) => {
  const CX = W / 2 - 300, CY = 120;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, #123a54, #061521 75%)', overflow: 'hidden'}}>
      <Titulo texto={p.titulo} f={f} y={36} blanco />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(${CX},${CY})`} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <g stroke="#5fb8e6" strokeWidth={6} fill="rgba(95,184,230,0.16)"><ellipse cx={300} cy={92} rx={62} ry={76} /><path d="M276 164 V190 Q190 196 178 240 L136 420 L104 510 L134 526 L170 440 L218 300 L222 470 L214 690 L214 880 L188 906 H276 L288 690 L300 500 L312 690 L324 906 H412 L386 880 L386 690 L378 470 L382 300 L430 440 L466 526 L496 510 L464 420 L422 240 Q410 196 324 190 V164Z" /></g>
          <g stroke="#d8f1ff" strokeWidth={9} opacity={0.85}><path d="M300 178 V450 M218 212 Q300 226 382 212 M250 462 Q300 500 350 462 M196 250 L160 400 L124 500 M404 250 L440 400 L476 500 M262 490 L252 690 L248 870 M338 490 L348 690 L352 870" />{[250, 285, 320, 355].map((y, i) => <path key={y} d={`M300 ${y} Q${246 - i * 2} ${y + 4} 246 ${y + 34} M300 ${y} Q${354 + i * 2} ${y + 4} 354 ${y + 34}`} strokeWidth={6} />)}</g>
        </g>
        <rect x={CX} y={CY + ((f * 9) % 940)} width={600} height={5} fill="#9fe3ff" opacity={0.5} />
        {p.zonas.map((z, i) => {
          const [zx, zy] = ZONAS[z.zona] ?? [300, 300], k = muelle(f, z.entra, 1.2), x = CX + zx, y = CY + zy, izq = i % 2 === 0, ex = izq ? 560 : 1360, ey = 260 + Math.floor(i / 2) * 230;
          return f < z.entra ? null : <g key={i}><circle cx={x} cy={y} r={(46 + Math.sin(f / 5) * 7) * k} fill="rgba(255,46,46,0.45)" stroke="#ff2e2e" strokeWidth={7} /><path d={`M${x} ${y} L${x + (ex - x) * k} ${y + (ey - y) * k}`} stroke="#ff2e2e" strokeWidth={6} /></g>;
        })}
      </svg>
      {p.zonas.map((z, i) => (f < z.entra ? null : <div key={i} style={{position: 'absolute', [i % 2 ? 'left' : 'right']: i % 2 ? 1350 : W - 570, top: 200 + Math.floor(i / 2) * 230, maxWidth: 500, transform: `scale(${muelle(f, z.entra + 3)})`, background: '#fff', border: '6px solid #ff2e2e', borderRadius: 16, padding: '16px 28px 8px', fontFamily: TITULAR, fontSize: cabe(z.texto, 440, 54), color: '#16141a', whiteSpace: 'nowrap'}}>{z.texto}</div>))}
    </AbsoluteFill>
  );
};

// ---------- Sanción: hoja de los comisarios con el sello del castigo ----------
export const Sancion: React.FC<{p: PlanoSancion; f: number}> = ({p, f}) => {
  const t = useTema(), k = muelle(f, 0, 1.3), s = lineal(f, p.sella, p.sella + 6), golpe = f >= p.sella + 5 && f < p.sella + 16 ? Math.sin(f * 2.7) * 12 * (1 - (f - p.sella - 5) / 11) : 0;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: 'radial-gradient(ellipse at 50% 40%, #5a3a2a, #2a1a12 80%)'}}>
      <div style={{position: 'absolute', left: 310 + golpe, top: 60 + (1 - k) * 1100, width: 1300, height: 960, background: '#fff', border: `6px solid ${t.tinta}`, boxSizing: 'border-box', padding: '46px 70px', transform: 'rotate(1.5deg)', boxShadow: '0 30px 60px rgba(0,0,0,0.5)'}}>
        <div style={{fontFamily: TITULAR, fontSize: 66, lineHeight: 1, color: t.tinta, borderBottom: `7px solid ${t.tinta}`, paddingBottom: 20}}>DECISIÓN DE LOS COMISARIOS</div>
        <div style={{display: 'flex', gap: 50, marginTop: 40, alignItems: 'center'}}><Cara img={p.img} nombre={p.nombre} color={p.color} lado={300} /><div><div style={{fontFamily: TITULAR, fontSize: cabe(p.nombre, 760, 100), lineHeight: 1, color: t.tinta}}>{p.nombre.toUpperCase()}</div>{p.logo ? <Escudo logo={p.logo} w={280} h={116} style={{marginTop: 20}} /> : null}</div></div>
        <div style={{marginTop: 34, fontFamily: LETRA, fontWeight: 900, fontSize: 30, color: t.tinta, opacity: 0.55}}>MOTIVO</div>
        <div style={{fontFamily: LETRA, fontWeight: 900, fontSize: Math.min(62, Math.sqrt((1150 * 190) / (p.motivo.length * 0.8))), lineHeight: 1.12, color: t.tinta, opacity: lineal(f, p.entra, p.entra + 8)}}>{p.motivo}</div>
      </div>
      {s > 0 ? <div style={{position: 'absolute', left: W / 2 + golpe, top: 895, transform: `translate(-50%,-50%) rotate(-5deg) scale(${3.2 - 2.2 * s})`, opacity: Math.min(1, s * 2), border: '16px solid #D62839', borderRadius: 26, color: '#D62839', background: 'rgba(255,255,255,0.86)', fontFamily: TITULAR, fontSize: cabe(p.castigo, 1050, 110), lineHeight: 1, padding: '30px 50px 10px', whiteSpace: 'nowrap'}}>{p.castigo.toUpperCase()}</div> : null}
    </AbsoluteFill>
  );
};

// ---------- Balanza: razones a un lado y a otro; se inclina según pesan ----------
export const Balanza: React.FC<{p: PlanoBalanza; f: number}> = ({p, f}) => {
  const t = useTema(), peso = (l: PlanoBalanza['izq']) => l.razones.reduce((s, r) => s + (r.peso ?? 1) * suave(f, r.entra + 4, r.entra + 22), 0), d = peso(p.der) - peso(p.izq), ang = Math.max(-13, Math.min(13, d * 4.5)) + Math.sin(f / 16) * 0.5, rad = (ang * Math.PI) / 180, B = 520, CY = 330;
  const lado = (l: PlanoBalanza['izq'], s: 1 | -1) => {
    const x = W / 2 + s * B * Math.cos(rad), y = CY + s * B * Math.sin(rad), c = l.color ?? t.acento;
    return (
      <>
        <svg width={W} height={H} style={{position: 'absolute', inset: 0}}><path d={`M${x} ${y} L${x - 260} ${y + 400} M${x} ${y} L${x + 260} ${y + 400}`} stroke={t.tinta} strokeWidth={6} /><path d={`M${x - 290} ${y + 400} H${x + 290} Q${x + 230} ${y + 490} ${x} ${y + 490} Q${x - 230} ${y + 490} ${x - 290} ${y + 400}Z`} fill={c} stroke={t.tinta} strokeWidth={8} /></svg>
        <div style={{position: 'absolute', left: x - 260, width: 520, top: y + 412, textAlign: 'center', fontFamily: TITULAR, fontSize: cabe(l.nombre, 400, 52), color: sobre(c)}}>{l.nombre.toUpperCase()}</div>
        {l.logo ? <Escudo logo={l.logo} w={230} h={96} style={{position: 'absolute', left: x - 115, top: y - 60}} /> : null}
        {l.razones.map((r, i) => (f < r.entra ? null : <div key={i} style={{position: 'absolute', left: x - 240, width: 480, height: 82, top: y + 398 - (i + 1) * 90 - (1 - muelle(f, r.entra, 1.4)) * 600, boxSizing: 'border-box', background: t.papel, border: `6px solid ${t.tinta}`, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: LETRA, fontWeight: 900, fontSize: cabe(r.texto, 480, 40), color: t.tinta, whiteSpace: 'nowrap'}}>{r.texto}</div>))}
      </>
    );
  };
  return (
    <AbsoluteFill>
      <Fondo /><Titulo texto={p.titulo} f={f} y={130} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}><path d={`M${W / 2 - 22} ${CY} L${W / 2 - 34} 960 H${W / 2 + 34} L${W / 2 + 22} ${CY}Z M${W / 2 - 210} 960 H${W / 2 + 210} V1010 H${W / 2 - 210}Z`} fill={ORO} stroke={t.tinta} strokeWidth={8} /><g transform={`rotate(${ang} ${W / 2} ${CY})`}><rect x={W / 2 - B} y={CY - 14} width={2 * B} height={28} rx={14} fill={ORO} stroke={t.tinta} strokeWidth={8} /></g><circle cx={W / 2} cy={CY} r={36} fill={ORO} stroke={t.tinta} strokeWidth={8} /></svg>
      {lado(p.izq, -1)}{lado(p.der, 1)}
    </AbsoluteFill>
  );
};

// ---------- Gran premio: presentación de la carrera ----------
const Clima: React.FC<{c: string; f: number}> = ({c, f}) => (
  <svg viewBox="0 0 200 160" width={250} height={200} style={{overflow: 'visible'}}>
    <g stroke="#16141a" strokeWidth={7} strokeLinejoin="round" strokeLinecap="round">
      {c === 'sol' ? <g transform={`rotate(${f * 0.8} 100 80)`}>{Array.from({length: 8}, (_, i) => <path key={i} d="M100 8 V-14" stroke={ORO} strokeWidth={14} transform={`rotate(${i * 45} 100 80)`} />)}<circle cx={100} cy={80} r={52} fill={ORO} /></g> : c === 'noche' ? <path d="M120 12 A72 72 0 1 0 172 112 A58 58 0 0 1 120 12Z" fill="#F4E9B8" /> : (
        <><path d="M46 112 Q8 108 14 76 Q22 48 54 54 Q66 14 108 20 Q146 26 148 60 Q186 60 184 90 Q180 112 150 112Z" fill={c === 'lluvia' ? '#9aa6b5' : '#fff'} />{c === 'lluvia' ? [50, 90, 130].map((x, i) => { const y = ((f * 3 + i * 17) % 44); return <path key={x} d={`M${x} ${122 + y} l-6 18`} stroke="#3c8fe0" strokeWidth={9} opacity={1 - y / 50} />; }) : null}</>
      )}
    </g>
  </svg>
);
export const GranPremio: React.FC<{p: PlanoGranPremio; f: number}> = ({p, f}) => {
  const t = useTema(), k = muelle(f, 4, 1.2);
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: t.tinta}}>
      {p.bandera ? <div style={{position: 'absolute', inset: -60, transform: `scale(${1.1 + f * 0.0006})`, filter: 'blur(7px) brightness(0.6)'}}><Imagen img={p.bandera} style={{objectFit: 'cover'}} /></div> : null}
      <div style={{position: 'absolute', left: 130 - (1 - k) * 1500, top: 250, width: 1150}}>
        <div style={{display: 'inline-block', background: ORO, color: t.tinta, fontFamily: TITULAR, fontSize: 54, padding: '10px 30px 0', borderRadius: 10}}>GRAN PREMIO</div>
        <div style={{fontFamily: TITULAR, fontSize: cabe(p.nombre, 1120, 210), lineHeight: 1, color: '#fff', WebkitTextStroke: `20px ${t.tinta}`, paintOrder: 'stroke fill', marginTop: 24, whiteSpace: 'nowrap'}}>{p.nombre.toUpperCase()}</div>
        {p.dia ? <div style={{fontFamily: LETRA, fontWeight: 900, fontSize: 58, color: '#fff', marginTop: 16, textShadow: '0 5px 0 rgba(0,0,0,0.6)'}}>{p.dia}</div> : null}
      </div>
      {p.bandera ? <Bandera img={p.bandera} w={460} style={{position: 'absolute', right: 130, top: 190, transform: `scale(${muelle(f, 10)}) rotate(3deg)`, boxShadow: '0 20px 40px rgba(0,0,0,0.5)'}} /> : null}
      {p.clima ? <div style={{position: 'absolute', right: 235, top: 560, transform: `scale(${muelle(f, 16)})`}}><Clima c={p.clima} f={f} /></div> : null}
      <div style={{position: 'absolute', left: 130, right: 130, bottom: 80, display: 'flex', gap: 30}}>
        {(p.datos ?? []).map((d, i) => (f < d.entra ? null : <div key={i} style={{flex: 1, background: '#fff', border: `6px solid ${t.tinta}`, borderRadius: 18, textAlign: 'center', padding: '20px 10px 12px', transform: `scale(${muelle(f, d.entra)})`}}><div style={{fontFamily: TITULAR, fontSize: cabe(d.valor, 420, 84), lineHeight: 1, color: t.tinta}}>{d.valor}</div><div style={{fontFamily: LETRA, fontWeight: 900, fontSize: 32, color: t.tinta, opacity: 0.6}}>{d.texto}</div></div>))}
      </div>
    </AbsoluteFill>
  );
};

// ---------- Hito: «primera victoria», «carrera número cien» ----------
export const Hito: React.FC<{p: PlanoHito; f: number}> = ({p, f}) => {
  const t = useTema(), k = muelle(f, p.entra, 1), pts = Array.from({length: 40}, (_, i) => { const a = (i * Math.PI) / 20, r = i % 2 ? 400 : 455; return `${480 + r * Math.cos(a)},${480 + r * Math.sin(a)}`; }).join(' ');
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <FondoEquipo c={p.color} c2={p.color2} f={f} />
      {p.confeti ? <Fx fx={['confeti']} f={f} /> : null}
      <div style={{position: 'absolute', left: p.img ? 110 : 480, top: 60, width: 960, height: 960, transform: `scale(${f < p.entra ? 0 : k})`}}>
        <svg width={960} height={960} style={{position: 'absolute', transform: `rotate(${f * 0.5}deg)`}}><polygon points={pts} fill={ORO} stroke={t.tinta} strokeWidth={12} strokeLinejoin="round" /><circle cx={480} cy={480} r={345} fill="#fff" stroke={t.tinta} strokeWidth={10} /></svg>
        <div style={{position: 'absolute', left: 150, right: 150, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily: TITULAR, color: t.tinta}}>
          <div style={{fontSize: cabe(p.grande, 560, 270), lineHeight: 1, color: '#E10600', WebkitTextStroke: `12px ${t.tinta}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>{p.grande.toUpperCase()}</div><div style={{fontSize: cabe(p.texto, 560, 96), lineHeight: 1.05, marginTop: 12}}>{p.texto.toUpperCase()}</div>{p.detalle ? <div style={{fontFamily: LETRA, fontWeight: 900, fontSize: cabe(p.detalle, 540, 42), marginTop: 12}}>{p.detalle}</div> : null}
        </div>
      </div>
      {p.img ? <div style={{position: 'absolute', right: 70 - (1 - muelle(f, 4, 1.3)) * 1000, bottom: 0, width: 740, height: 900}}><Imagen img={p.img} style={{objectFit: 'contain', objectPosition: '50% 100%', filter: 'drop-shadow(0 18px 24px rgba(0,0,0,0.4))'}} /></div> : null}
      {p.logo ? <Escudo logo={p.logo} w={260} h={110} style={{position: 'absolute', right: 60, top: 50}} /> : null}
    </AbsoluteFill>
  );
};

// ---------- Cromos: carta coleccionable que se da la vuelta, de una a tres ----------
export const Cromos: React.FC<{p: PlanoCromos; f: number}> = ({p, f}) => {
  const t = useTema(), n = p.cromos.length, w = 520, h = 820;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #4a4459, #15131a 75%)', overflow: 'hidden'}}>
      {p.cromos.map((c, i) => {
        const k = muelle(f, c.entra, 1.5), giro = 180 * (1 - suave(f, c.entra + 4, c.entra + 20)), cara = giro < 90, br = ((f - c.entra - 22) % 80) * 22 - 300;
        return f < c.entra ? null : (
          <div key={i} style={{position: 'absolute', left: W / 2 + (i - (n - 1) / 2) * 590 - w / 2, top: 130 + (1 - k) * 1000, width: w, height: h, transform: `perspective(1600px) rotateY(${cara ? giro : giro - 180}deg) rotate(${(i - (n - 1) / 2) * 3}deg)`}}>
            {!cara ? <div style={{position: 'absolute', inset: 0, background: `repeating-linear-gradient(45deg, ${c.color} 0 40px, ${oscurece(c.color)} 40px 80px)`, border: '16px solid #fff', borderRadius: 34, boxSizing: 'border-box'}} /> : (
              <div style={{position: 'absolute', inset: 0, background: `linear-gradient(160deg, ${c.color}, ${oscurece(c.color, 0.5)})`, border: `16px solid ${c.oro ? ORO : '#fff'}`, borderRadius: 34, boxSizing: 'border-box', overflow: 'hidden', boxShadow: '0 30px 50px rgba(0,0,0,0.5)'}}>
                {c.dorsal ? <div style={{position: 'absolute', right: 10, top: -10, fontFamily: TITULAR, fontSize: 230, lineHeight: 1, color: 'rgba(255,255,255,0.25)'}}>{c.dorsal}</div> : null}
                <Escudo logo={c.logo} nombre={c.escuderia ?? ''} w={180} h={84} borde={0} style={{position: 'absolute', left: 20, top: 20, opacity: c.logo || c.escuderia ? 1 : 0}} />{c.bandera ? <Bandera img={c.bandera} w={90} style={{position: 'absolute', left: 20, top: 122}} /> : null}
                <div style={{position: 'absolute', left: 30, right: 30, top: 90, height: 380}}>{c.img ? <Imagen img={c.img} style={{objectFit: 'contain', objectPosition: '50% 100%'}} /> : <Cara nombre={c.nombre} color={c.color} lado={300} style={{margin: '60px auto 0'}} />}</div>
                <div style={{position: 'absolute', left: 0, right: 0, top: 468, background: t.tinta, color: '#fff', textAlign: 'center', fontFamily: TITULAR, fontSize: cabe(c.nombre, 440, 66), lineHeight: 1, padding: '18px 0 8px', whiteSpace: 'nowrap'}}>{c.nombre.toUpperCase()}</div>
                <div style={{position: 'absolute', left: 24, right: 24, top: 570, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12}}>{c.datos.slice(0, 4).map((d, j) => <div key={j} style={{background: 'rgba(255,255,255,0.94)', borderRadius: 12, textAlign: 'center', color: t.tinta, height: 96}}><div style={{fontFamily: TITULAR, fontSize: cabe(d.valor, 190, 54), lineHeight: '60px', paddingTop: 4}}>{d.valor}</div><div style={{fontFamily: LETRA, fontWeight: 900, fontSize: cabe(d.texto, 215, 22), lineHeight: 1}}>{d.texto.toUpperCase()}</div></div>)}</div>
                <div style={{position: 'absolute', left: br, top: -100, width: 110, height: 1100, background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.5), rgba(255,255,255,0))', transform: 'rotate(20deg)'}} />
              </div>
            )}
          </div>
        );
      })}
      <Titulo texto={p.titulo} f={f} y={30} blanco />
    </AbsoluteFill>
  );
};

// ---------- Maniobra: dos coches en una curva, desde arriba: adelanta, choque, trompo o se va fuera ----------
export const Maniobra: React.FC<{p: PlanoManiobra; f: number}> = ({p, f}) => {
  const t = useTema(), R = 380, CX = 980, CY = 380, RE = 1180, ARC = (R * Math.PI) / 2;
  // recta por abajo hacia la derecha, curva a la izquierda y recta hacia arriba. lat > 0 = hacia dentro
  const en = (s: number, lat: number) => {
    if (s < RE) return {x: CX - RE + s, y: CY + R - lat, a: 0};
    if (s < RE + ARC) { const a = (s - RE) / R; return {x: CX + (R - lat) * Math.sin(a), y: CY + (R - lat) * Math.cos(a), a: (-a * 180) / Math.PI}; }
    return {x: CX + R - lat, y: CY - (s - RE - ARC), a: -90};
  };
  const c = p.cambia, g = f - c, v = 1290 / Math.max(30, c), s0 = 200, T = suave(f, c - 16, c + 12);
  const av = p.accion === 'adelanta' && g > 0 ? c * v + 120 * (1 - Math.exp(-g / 30)) : f * v; // tras adelantar, cámara lenta
  let A = en(s0 + av - 190 + (p.accion === 'adelanta' ? T * 420 : 0), p.accion === 'adelanta' ? 55 * Math.sin(Math.min(1, T) * Math.PI * 0.9) : -10), B = en(s0 + av, p.accion === 'adelanta' ? -38 * T : 0), gA = 0, gB = 0;
  if (p.accion !== 'adelanta' && g > 0) {
    const u = 1 - Math.exp(-g / 13), base = en(s0 + c * v - (p.accion === 'choque' ? 95 : 190), p.accion === 'choque' ? 34 : -10), rad = (base.a * Math.PI) / 180, d = (p.accion === 'fuera' ? 560 : 330) * u;
    A = {x: base.x + Math.cos(rad) * d + (p.accion === 'choque' ? 60 * u : 0), y: base.y + Math.sin(rad) * d + (p.accion === 'choque' ? 70 * u : 0), a: base.a};
    gA = p.accion === 'fuera' ? Math.sin(g / 3) * 7 * (1 - u) : 620 * u;
    if (p.accion === 'choque') { const q = en(s0 + c * v, 0), r2 = (q.a * Math.PI) / 180; B = {x: q.x + Math.cos(r2) * 270 * u + 110 * u, y: q.y + Math.sin(r2) * 270 * u + 130 * u, a: q.a}; gB = -470 * u; }
  }
  // la cámara sigue a los coches de cerca, sin salirse del dibujo
  const Z = 1.6, mx = p.b ? (A.x + B.x) / 2 : A.x, my = p.b ? (A.y + B.y) / 2 : A.y, lim = (q: number, n: number) => Math.max(n / 2 / Z, Math.min(n - n / 2 / Z, q)), cx = lim(mx, W), cy = lim(my - 40, H);
  const pista = `M ${CX - RE - 300} ${CY + R} H ${CX} A ${R} ${R} 0 0 0 ${CX + R} ${CY} V -200`, tiembla = p.accion === 'choque' && g >= 0 && g < 14 ? Math.sin(g * 2.8) * 22 * (1 - g / 14) : 0;
  const coche = (q: typeof A, r: PlanoManiobra['a'], giro: number, arriba: boolean) => (
    <div style={{position: 'absolute', left: q.x, top: q.y, zIndex: arriba ? 4 : 3}}><div style={{position: 'absolute', left: -85, top: -40, transform: `rotate(${q.a + giro}deg)`}}><Veh color={r.color} largo={170} /></div><div style={{position: 'absolute', left: 0, top: arriba ? -118 : 66, transform: 'translateX(-50%)', background: r.color, color: sobre(r.color), border: `4px solid ${t.tinta}`, borderRadius: 10, fontFamily: TITULAR, fontSize: 36, padding: '6px 18px 0', whiteSpace: 'nowrap'}}>{r.nombre.toUpperCase()}</div></div>
  );
  return (
    <AbsoluteFill style={{background: '#7fb45e', overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transformOrigin: '0 0', transform: `translate(${W / 2 - cx * Z + tiembla}px,${H / 2 - cy * Z - tiembla * 0.6}px) scale(${Z})`}}>
        <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(115deg, rgba(0,0,0,0.045) 0 90px, transparent 90px 180px)'}} />
        <svg width={W} height={H} style={{position: 'absolute', inset: 0}} fill="none"><path d={`M ${CX - 60} ${CY + R + 60} L ${CX + R + 560} ${CY + R + 400} L ${CX + R + 560} ${CY - 120} L ${CX + R + 60} ${CY + 60}Z`} fill="#e6cf9c" /><path d={pista} stroke={t.tinta} strokeWidth={272} /><path d={pista} stroke="#fff" strokeWidth={258} /><path d={pista} stroke={t.acento} strokeWidth={258} strokeDasharray="60 60" /><path d={pista} stroke="#55515d" strokeWidth={222} /><path d={pista} stroke="rgba(255,255,255,0.25)" strokeWidth={5} strokeDasharray="50 40" />
          {(p.accion === 'trompo' || p.accion === 'choque') && g > 0 ? Array.from({length: Math.min(24, Math.floor(g))}, (_, i) => { const u = 1 - Math.exp(-i / 13), b = en(s0 + c * v - (p.accion === 'choque' ? 95 : 190), -10), r = (b.a * Math.PI) / 180; return <circle key={i} cx={b.x + Math.cos(r) * 330 * u} cy={b.y + Math.sin(r) * 330 * u} r={26 + (g - i) * 0.7} fill="rgba(240,240,245,0.16)" />; }) : null}
        </svg>
        {p.b ? coche(B, p.b, gB, false) : null}{coche(A, p.a, gA, true)}
        {p.accion === 'choque' && g >= 0 && g < 18 ? <svg width={500} height={500} viewBox="-250 -250 500 500" style={{position: 'absolute', left: (A.x + B.x) / 2 - 250, top: (A.y + B.y) / 2 - 250, zIndex: 6, transform: `scale(${muelle(f, c)})`, opacity: 1 - lineal(g, 11, 18)}}><polygon points={Array.from({length: 24}, (_, i) => { const a = (i * Math.PI) / 12, r = i % 2 ? 110 : 225; return `${r * Math.cos(a)},${r * Math.sin(a)}`; }).join(' ')} fill={ORO} stroke={t.tinta} strokeWidth={10} /><text textAnchor="middle" y={26} fontFamily={TITULAR} fontSize={76} fill="#E10600">¡CRAC!</text></svg> : null}
      </div>
      {p.texto && g > 6 ? <div style={{position: 'absolute', left: 110, top: 190, transform: `scale(${muelle(f, c + 6)}) rotate(-3deg)`, background: t.tinta, color: '#fff', border: `7px solid ${ORO}`, borderRadius: 18, fontFamily: TITULAR, fontSize: cabe(p.texto, 800, 84), padding: '16px 36px 4px', whiteSpace: 'nowrap'}}>{p.texto.toUpperCase()}</div> : null}
      <Titulo texto={p.titulo} f={f} y={36} />
    </AbsoluteFill>
  );
};
