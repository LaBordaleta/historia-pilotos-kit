// Planos de escuderías: cambio de mono, taquillas, fichaje, presentación del equipo, ficha del coche, dorsal y vitrina.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Fondo, H, Imagen, LETRA, TITULAR, W, lineal, muelle, suave, useTema} from './comun';
import {VehiculoLado, Escudo, Mono, ORO, Titulo, cabe, oscurece, sobre} from './Piezas';
import {Equipo, PlanoCoche, PlanoDorsal, PlanoEscuderia, PlanoFichaje, PlanoTaquilla, PlanoVestuario, PlanoVitrina} from './tipos';

export const FondoEquipo: React.FC<{c: string; c2?: string; f: number}> = ({c, c2 = '#16141a', f}) => (
  <div style={{position: 'absolute', inset: 0, background: `linear-gradient(115deg, ${c} 0%, ${c} 52%, ${oscurece(c, 0.55)} 100%)`, overflow: 'hidden'}}>
    {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', top: -200, left: 900 + i * 150 + f * 0.25, width: 62, height: 1500, background: c2, opacity: 0.28 - i * 0.07, transform: 'rotate(18deg)'}} />)}
  </div>
);
const Figura: React.FC<{e: Equipo; alto: number}> = ({e, alto}) => (e.img
  ? <div style={{width: alto * 0.8, height: alto}}><Imagen img={e.img} style={{objectFit: 'contain', objectPosition: '50% 100%', filter: 'drop-shadow(0 18px 22px rgba(0,0,0,0.4))'}} /></div>
  : <Mono color={e.color} color2={e.color2} color3={e.color3} logo={e.logo} nombre={e.nombre} alto={alto * 0.94} casco style={{marginTop: alto * 0.06}} />);

// ---------- Vestuario: el piloto cambia de mono (y todo el fondo de color) cada vez que se nombra un equipo ----------
export const Vestuario: React.FC<{p: PlanoVestuario; f: number}> = ({p, f}) => {
  const t = useTema();
  let i = 0;
  p.equipos.forEach((e, k) => { if (k && f >= e.entra) i = k; });
  const e = p.equipos[i], ant = p.equipos[i - 1], ini = i ? e.entra : 0;
  const barre = i ? suave(f, ini, ini + 13) : 1, k = muelle(f, ini + 3, 1.2);
  const n = p.equipos.length, cw = Math.min(250, 1640 / n);
  const vieja = i > 0 && f < ini + 5;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: e.color}}>
      {ant ? <FondoEquipo c={ant.color} c2={ant.color2} f={f} /> : null}
      <div style={{position: 'absolute', inset: 0, clipPath: `circle(${barre * 125}% at 27% 50%)`}}><FondoEquipo c={e.color} c2={e.color2} f={f} /></div>
      <div style={{position: 'absolute', left: 520, top: 80, transform: `translateX(-50%) scaleX(${vieja ? 1 - lineal(f, ini, ini + 5) : lineal(f, ini + 5, ini + 10, i ? 0 : 1)})`}}><Figura e={vieja ? ant : e} alto={800} /></div>
      <div style={{position: 'absolute', left: 1000, top: 170, width: 800, transform: `translateX(${(1 - k) * 900}px)`}}>
        <Escudo logo={e.logo} nombre={e.nombre} w={720} h={300} borde={8} style={{boxShadow: '0 18px 0 rgba(0,0,0,0.25)'}} />
        <div style={{fontFamily: TITULAR, fontSize: cabe(e.nombre, 760, 120), lineHeight: 1, color: sobre(e.color), marginTop: 44, whiteSpace: 'nowrap'}}>{e.nombre.toUpperCase()}</div>
        {e.anios ? <div style={{display: 'inline-block', marginTop: 16, background: t.tinta, color: '#fff', fontFamily: TITULAR, fontSize: 54, padding: '8px 26px 2px', borderRadius: 10}}>{e.anios}</div> : null}
        {e.texto ? <div style={{fontFamily: LETRA, fontWeight: 900, fontSize: cabe(e.texto, 900, 42), color: sobre(e.color), marginTop: 18}}>{e.texto}</div> : null}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 150, background: t.tinta}} />
      <div style={{position: 'absolute', left: W / 2 - (n * cw) / 2, bottom: 24, display: 'flex'}}>
        {p.equipos.map((q, j) => (
          <div key={j} style={{width: cw, display: 'flex', justifyContent: 'center', opacity: j <= i ? 1 : 0.25, transform: `translateY(${j === i ? -14 * k : 0}px)`}}>
            <Escudo logo={j <= i ? q.logo : undefined} nombre={j <= i ? q.nombre : '?'} w={cw - 26} h={102} style={{borderColor: j === i ? ORO : t.tinta}} />
          </div>
        ))}
      </div>
      <Titulo texto={p.titulo} f={f} y={36} />
    </AbsoluteFill>
  );
};

// ---------- Taquilla: una puerta por equipo; al abrirse, su mono colgado con el logo ----------
export const Taquilla: React.FC<{p: PlanoTaquilla; f: number}> = ({p, f}) => {
  const t = useTema();
  const n = p.equipos.length, w = Math.min(330, 1720 / n), alto = 690;
  return (
    <AbsoluteFill>
      <Fondo />
      <Titulo texto={p.titulo} f={f} y={130} />
      {p.equipos.map((e, i) => {
        const a = suave(f, e.entra, e.entra + 14), k = muelle(f, e.entra + 4), g = Math.max(0, f - e.entra);
        return (
          <div key={i} style={{position: 'absolute', left: W / 2 + (i - n / 2) * w, top: 260, width: w, height: alto, perspective: 1300}}>
            <div style={{position: 'absolute', inset: 0, background: `linear-gradient(180deg, ${oscurece(e.color, 0.55)}, ${oscurece(e.color, 0.28)})`, border: `7px solid ${t.tinta}`, boxSizing: 'border-box', overflow: 'hidden'}}>
              <div style={{position: 'absolute', left: 0, right: 0, top: 44, height: 12, background: '#8d8a96'}} />
              <div style={{position: 'absolute', left: '50%', top: 8, transform: `translateX(-50%) rotate(${Math.sin(g / 5) * 7 * Math.exp(-g / 22)}deg)`, transformOrigin: '50% 40px'}}>
                <Mono color={e.color} color2={e.color2} color3={e.color3} logo={e.logo} nombre={e.nombre} alto={Math.min(560, (w - 24) * 1.71)} percha />
              </div>
            </div>
            <div style={{position: 'absolute', inset: 0, background: '#6f7f95', border: `7px solid ${t.tinta}`, boxSizing: 'border-box', transform: `rotateY(${-118 * a}deg)`, transformOrigin: '0 50%', backfaceVisibility: 'hidden'}}>
              {[0, 1, 2, 3].map((j) => <div key={j} style={{position: 'absolute', left: '25%', right: '25%', top: 70 + j * 26, height: 10, borderRadius: 5, background: 'rgba(0,0,0,0.35)'}} />)}
              <div style={{position: 'absolute', right: 20, top: '48%', width: 18, height: 70, borderRadius: 9, background: t.tinta}} />
              <div style={{position: 'absolute', left: 0, right: 0, bottom: 80, textAlign: 'center', fontFamily: TITULAR, fontSize: 90, color: 'rgba(0,0,0,0.35)'}}>{i + 1}</div>
            </div>
            {a > 0.3 ? (
              <div style={{position: 'absolute', left: 14, right: 14, bottom: 18, textAlign: 'center', transform: `scale(${k})`, background: e.color, color: sobre(e.color), border: `5px solid ${t.tinta}`, borderRadius: 14, padding: '10px 6px 4px', fontFamily: TITULAR, lineHeight: 1.05}}>
                <div style={{fontSize: cabe(e.nombre, w - 60, 42), whiteSpace: 'nowrap'}}>{e.nombre.toUpperCase()}</div>{e.anios ? <div style={{fontSize: cabe(e.anios, w - 60, 32)}}>{e.anios}</div> : null}
              </div>
            ) : null}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- Fichaje: deja un equipo y cruza al otro cuando se cuenta el traspaso ----------
export const Fichaje: React.FC<{p: PlanoFichaje; f: number}> = ({p, f}) => {
  const t = useTema();
  const k = suave(f, p.cambia, p.cambia + 20);
  const x = 600 + 720 * k, raya = W / 2 - 40 * k;
  const e = k < 0.5 ? p.de : p.a;
  const placa = (q: Equipo, cx: number, vivo: number) => (
    <div style={{position: 'absolute', left: cx - 260, top: 110, opacity: 0.45 + 0.55 * vivo, filter: vivo < 0.5 ? 'grayscale(1)' : undefined, transform: `scale(${0.88 + 0.12 * vivo})`}}>
      <Escudo logo={q.logo} nombre={q.nombre} w={520} h={200} borde={7} style={{boxShadow: '0 14px 0 rgba(0,0,0,0.25)'}} />
    </div>
  );
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, filter: `grayscale(${k * 0.85})`}}><FondoEquipo c={p.de.color} c2={p.de.color2} f={f} /></div>
      <div style={{position: 'absolute', inset: 0, clipPath: `polygon(${raya + 90}px 0, 100% 0, 100% 100%, ${raya - 90}px 100%)`}}><FondoEquipo c={p.a.color} c2={p.a.color2} f={f} /></div>
      <div style={{position: 'absolute', left: raya - 8, top: -40, width: 16, height: 1180, background: '#fff', transform: 'rotate(9.5deg)'}} />
      {placa(p.de, 430, 1 - k)}{placa(p.a, 1490, Math.max(0.15, k))}
      <div style={{position: 'absolute', left: x, top: 330 - Math.sin(k * Math.PI) * 70, transform: `translateX(-50%) scaleX(${k > 0 && k < 1 ? Math.max(0.05, Math.abs(1 - 2 * k)) : 1})`}}><Figura e={{...e, img: e.img ?? p.img}} alto={710} /></div>
      {p.anio ? <div style={{position: 'absolute', left: W / 2, bottom: 40, transform: `translateX(-50%) scale(${muelle(f, p.cambia + 8)})`, background: t.tinta, color: '#fff', fontFamily: TITULAR, fontSize: 96, padding: '14px 44px 2px', borderRadius: 18, border: '6px solid #fff'}}>{p.anio}</div> : null}
      <Titulo texto={p.titulo} f={f} y={20} />
    </AbsoluteFill>
  );
};

// ---------- Escudería: presentación con el logo enorme y sus datos ----------
export const Escuderia: React.FC<{p: PlanoEscuderia; f: number}> = ({p, f}) => {
  const t = useTema();
  const n = p.datos?.length ?? 0, hay = n > 0 || !!p.img;
  const k = muelle(f, 0, 1.1), s = hay ? suave(f, 22, 38) : 0;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <FondoEquipo c={p.color} c2={p.color2} f={f} />
      <div style={{position: 'absolute', left: W / 2 - 450 - s * 400, top: 250 - s * 20, transform: `scale(${k * (1 - 0.14 * s)}) rotate(${(1 - k) * -8}deg)`}}>
        <Escudo logo={p.logo} nombre={p.nombre} w={900} h={440} borde={10} style={{boxShadow: '0 26px 0 rgba(0,0,0,0.28)'}} />
      </div>
      <div style={{position: 'absolute', left: hay ? 165 : 0, width: hay ? 790 : W, top: 740, textAlign: 'center', fontFamily: TITULAR, fontSize: cabe(p.nombre, hay ? 760 : 1500, 130), color: sobre(p.color), opacity: hay ? s : k}}>{p.nombre.toUpperCase()}</div>
      {p.img ? <div style={{position: 'absolute', right: (n ? 170 : 60) - (1 - s) * 900, bottom: 0, width: n ? 520 : 760, height: n ? Math.max(380, 960 - n * 190) : 760}}><Imagen img={p.img} style={{objectFit: 'contain', objectPosition: '50% 100%'}} /></div> : null}
      {(p.datos ?? []).map((d, i) => (f < d.entra ? null : (
        <div key={i} style={{position: 'absolute', left: 1060 + (1 - muelle(f, d.entra, 1.3)) * 900, top: (p.img ? 90 : 520 - n * 95) + i * 190, width: 760, height: 160, background: t.papel, border: `6px solid ${t.tinta}`, borderRadius: 18, display: 'flex', alignItems: 'center',
          boxSizing: 'border-box', overflow: 'hidden', boxShadow: '0 12px 0 rgba(0,0,0,0.22)', zIndex: 3}}>
          <div style={{width: 300, height: '100%', background: t.tinta, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: TITULAR, fontSize: cabe(d.valor, 260, 84)}}>{d.valor}</div>
          <div style={{flex: 1, padding: '0 26px', fontFamily: LETRA, fontWeight: 900, fontSize: 38, lineHeight: 1.1, color: t.tinta}}>{d.texto}</div>
        </div>
      )))}
    </AbsoluteFill>
  );
};

// ---------- Coche: plano técnico con líneas que señalan cada parte ----------
export const Coche: React.FC<{p: PlanoCoche; f: number}> = ({p, f}) => {
  const ah = p.img ? Math.min(520, (1180 * p.img.h) / p.img.w) : 354, w = p.img ? (ah * p.img.w) / p.img.h : 1180;
  const x0 = W / 2 - w / 2, y0 = 620 - ah / 2, k = muelle(f, 2, 1.4);
  return (
    <AbsoluteFill style={{background: '#12305c', overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, opacity: 0.2, backgroundImage: 'linear-gradient(#fff 2px,transparent 2px),linear-gradient(90deg,#fff 2px,transparent 2px),linear-gradient(rgba(255,255,255,.5) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.5) 1px,transparent 1px)', backgroundSize: '160px 160px,160px 160px,32px 32px,32px 32px'}} />
      <div style={{position: 'absolute', left: 70, top: 44, display: 'flex', alignItems: 'center', gap: 30, transform: `translateX(${(1 - k) * -1400}px)`}}>
        {p.logo ? <Escudo logo={p.logo} w={300} h={130} /> : null}
        <div style={{color: '#fff', fontFamily: TITULAR, fontSize: cabe(p.nombre, 900, 92), lineHeight: 1, whiteSpace: 'nowrap'}}>{p.nombre.toUpperCase()}{p.anio ? <span style={{color: ORO, marginLeft: 28}}>{p.anio}</span> : null}</div>
      </div>
      <div style={{position: 'absolute', left: x0 - (1 - k) * 1700, top: y0, width: w, height: ah, filter: 'drop-shadow(0 0 3px #fff) drop-shadow(0 0 3px #fff)'}}>{p.img ? <Imagen img={p.img} style={{objectFit: 'contain'}} /> : <VehiculoLado centro color={p.color} color2={p.color2} ancho={w} />}</div>
      {p.notas.map((q, i) => {
        if (f < q.entra) return null;
        const arriba = i % 2 === 0, lado = p.notas.map((z, j) => ({x: z.x, j})).filter((z) => z.j % 2 === i % 2).sort((a, b) => a.x - b.x), m = lado.length, c = lado.findIndex((z) => z.j === i); // de izquierda a derecha, sin cruzar líneas
        const g = muelle(f, q.entra, 1.2), px = x0 + q.x * w, py = y0 + q.y * ah, ex = W / 2 + (c - (m - 1) / 2) * Math.min(580, 1700 / m), ey = arriba ? 280 : 975;
        return (
          <React.Fragment key={i}>
            <svg width={W} height={H} style={{position: 'absolute', inset: 0}}><path d={`M ${px} ${py} L ${px + (ex - px) * g} ${py + (ey - py) * g}`} stroke={ORO} strokeWidth={6} /><circle cx={px} cy={py} r={14} fill={ORO} stroke="#12305c" strokeWidth={5} /></svg>
            <div style={{position: 'absolute', left: ex, top: ey, transform: `translate(-50%,-50%) scale(${g})`, background: '#fff', border: `5px solid ${ORO}`, borderRadius: 14, padding: '10px 26px 6px', textAlign: 'center', whiteSpace: 'nowrap'}}>
              {q.valor ? <div style={{fontFamily: TITULAR, fontSize: 56, lineHeight: 1, color: '#12305c'}}>{q.valor}</div> : null}<div style={{fontFamily: LETRA, fontWeight: 900, fontSize: 30, color: '#16141a'}}>{q.texto}</div>
            </div>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- Dorsal: el número llena la pantalla ----------
export const Dorsal: React.FC<{p: PlanoDorsal; f: number}> = ({p, f}) => {
  const k = muelle(f, p.entra, 1.1), c2 = p.color2 ?? '#16141a';
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <FondoEquipo c={p.color} c2={c2} f={f} />
      <div style={{position: 'absolute', left: p.img ? 620 : W / 2, top: 490, transform: `translate(-50%,-50%) scale(${f < p.entra ? 0 : 2.4 - 1.4 * k}) rotate(-6deg)`, fontFamily: TITULAR, fontSize: p.numero.length > 1 ? 700 : 820, lineHeight: 1, color: '#fff', WebkitTextStroke: '44px #16141a', paintOrder: 'stroke fill', textShadow: '0 34px 0 rgba(0,0,0,0.25)'}}>{p.numero}</div>
      {p.img ? <div style={{position: 'absolute', right: 70 - (1 - muelle(f, 2, 1.3)) * 900, bottom: 0, width: 760, height: 900}}><Imagen img={p.img} style={{objectFit: 'contain', objectPosition: '50% 100%', filter: 'drop-shadow(0 18px 24px rgba(0,0,0,0.4))'}} /></div> : null}
      {p.nombre ? <div style={{position: 'absolute', left: p.img ? 620 : W / 2, bottom: 60, transform: `translateX(-50%) scale(${muelle(f, p.entra + 8)})`, background: '#16141a', color: '#fff', fontFamily: TITULAR, fontSize: 76, padding: '12px 40px 2px', borderRadius: 14, whiteSpace: 'nowrap'}}>{p.nombre.toUpperCase()}</div> : null}
    </AbsoluteFill>
  );
};

// ---------- Vitrina: cascos, coches o trofeos sobre pedestales, con foco de luz ----------
export const Vitrina: React.FC<{p: PlanoVitrina; f: number}> = ({p, f}) => {
  const t = useTema();
  const n = p.objetos.length, v = Math.min(n, 4), w = Math.min(480, 1760 / v);
  let act = 0;
  p.objetos.forEach((o, i) => { if (f >= o.entra) act = i; });
  const lugar = (a: number) => Math.max(0, Math.min(n - v, a - v + 1));
  const c = act ? lugar(act - 1) + (lugar(act) - lugar(act - 1)) * suave(f, p.objetos[act].entra, p.objetos[act].entra + 14) : 0;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 30%, #3b3748, #15131a 75%)', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 170, background: '#0d0c11'}} />
      <Titulo texto={p.titulo} f={f} y={120} blanco />
      {p.objetos.map((o, i) => {
        const k = muelle(f, o.entra), on = f >= o.entra, x = W / 2 + (i - c - (v - 1) / 2) * w, col = o.color ?? t.acento;
        return (
          <div key={i} style={{position: 'absolute', left: x - w / 2, top: 0, width: w, height: H}}>
            {on ? <div style={{position: 'absolute', left: '50%', top: 0, width: w * 0.95, height: 780, transform: 'translateX(-50%)', clipPath: 'polygon(38% 0,62% 0,100% 100%,0 100%)', background: 'linear-gradient(180deg, rgba(255,240,200,0.4), rgba(255,240,200,0.05))', opacity: Math.min(1, k)}} /> : null}
            <div style={{position: 'absolute', left: '50%', top: 740, width: w * 0.78, height: 300, transform: 'translateX(-50%)', background: col, filter: on ? undefined : 'grayscale(1) brightness(0.4)', borderTop: '14px solid rgba(255,255,255,0.6)', color: sobre(col), textAlign: 'center', boxSizing: 'border-box', paddingTop: 22}}>
              {on ? <><div style={{fontFamily: TITULAR, fontSize: 62, lineHeight: 1}}>{o.anio}</div><div style={{fontFamily: LETRA, fontWeight: 900, fontSize: cabe(o.texto, w * 0.8, 34), marginTop: 8}}>{o.texto}</div></> : null}
            </div>
            {on ? (
              <div style={{position: 'absolute', left: '50%', top: 360, width: w * 0.82, height: 380, transform: `translate(-50%, ${(1 - k) * -260}px)`}}>
                {o.img ? <Imagen img={o.img} style={{objectFit: 'contain', objectPosition: '50% 100%'}} /> : <div style={{position: 'absolute', bottom: 10, left: '8%'}}><Escudo logo={o.logo} nombre={o.texto} w={w * 0.69} h={210} /></div>}
              </div>
            ) : null}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
