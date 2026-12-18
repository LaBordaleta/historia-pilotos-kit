// Planos que cuentan la carrera y la historia: podio, tiempos, foto finish, estrategia, radio, portada, cuentas, relaciones,
// viñetas, antes y después, cronómetro y bandera. Y las capas de ambiente (fx).
import React from 'react';
import {AbsoluteFill, Easing, interpolate} from 'remotion';
import {Fondo, H, Imagen, LETRA, TITULAR, W, azar, lineal, muelle, suave, useTema} from './comun';
import {Cara, VehiculoLado, Escudo, ORO, Titulo, cabe, oscurece, sobre} from './Piezas';
import {Efecto, PlanoAntesDespues, PlanoBandera, PlanoCronometro, PlanoCuentas, PlanoEstrategia, PlanoFotofinish, PlanoPodio, PlanoPortada, PlanoRadio, PlanoRelaciones, PlanoTiempos, PlanoVinetas} from './tipos';

// ---------- Podio ----------
export const Podio: React.FC<{p: PlanoPodio; f: number}> = ({p, f}) => {
  const t = useTema();
  const hx = {1: W / 2, 2: W / 2 - 500, 3: W / 2 + 500}, hh = {1: 400, 2: 290, 3: 210}, col = {1: ORO, 2: '#C9CDD3', 3: '#D08B4C'};
  return (
    <AbsoluteFill>
      <Fondo />
      {p.puestos.map((q) => {
        const k = muelle(f, q.entra, 1.2), x = hx[q.puesto], h = hh[q.puesto];
        return (
          <div key={q.puesto} style={{position: 'absolute', left: x - 240, width: 480, top: 0, height: H}}>
            <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: h, background: t.papel, border: `7px solid ${t.tinta}`, borderBottom: 0, boxSizing: 'border-box', textAlign: 'center'}}>
              <div style={{height: 22, background: col[q.puesto], borderBottom: `5px solid ${t.tinta}`}} />
              <div style={{fontFamily: TITULAR, fontSize: 130, lineHeight: '130px', color: col[q.puesto], WebkitTextStroke: `12px ${t.tinta}`, paintOrder: 'stroke fill', marginTop: 8}}>{q.puesto}</div>
              {f >= q.entra && q.logo && h > 250 ? <Escudo logo={q.logo} w={220} h={92} style={{margin: '4px auto'}} /> : null}
            </div>
            {f >= q.entra ? (
              <div style={{position: 'absolute', left: 25, bottom: h - 4, width: 430, height: q.img ? 430 : 360, transform: `translateY(${(1 - k) * -700}px)`}}>
                {q.img ? <Imagen img={q.img} style={{objectFit: 'contain', objectPosition: '50% 100%'}} /> : <Cara nombre={q.nombre} color={q.color} lado={320} style={{margin: '36px 55px'}} />}
                <div style={{position: 'absolute', left: '50%', bottom: 8, transform: 'translateX(-50%)', background: q.color, color: sobre(q.color), border: `5px solid ${t.tinta}`, borderRadius: 12, fontFamily: TITULAR, fontSize: cabe(q.nombre, 380, 50), padding: '6px 24px 0', whiteSpace: 'nowrap'}}>{q.nombre.toUpperCase()}</div>
              </div>
            ) : null}
          </div>
        );
      })}
      <Titulo texto={p.titulo} f={f} y={40} />
    </AbsoluteFill>
  );
};

// ---------- Tiempos: pantalla de cronometraje ----------
export const Tiempos: React.FC<{p: PlanoTiempos; f: number}> = ({p, f}) => {
  const n = p.filas.length, h = Math.min(140, 720 / n);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #2a2733, #100f14 80%)'}}>
      <Titulo texto={p.titulo} f={f} y={110} blanco />
      {p.filas.map((r, i) => {
        if (f < r.entra) return null;
        const k = muelle(f, r.entra, 1.5), gira = f < r.entra + 16; // los dígitos bailan antes de fijarse
        const tiempo = gira ? r.tiempo.replace(/\d/g, (_, j) => String(Math.floor(azar(f * 7 + j * 13 + i) * 10))) : r.tiempo;
        return (
          <div key={i} style={{position: 'absolute', left: 190 - (1 - k) * 1900, top: 270 + (720 - n * h) / 2 + i * h, width: 1540, height: h - 16, background: r.destaca ? '#fff' : '#26232c', color: r.destaca ? '#16141a' : '#fff', borderRadius: 12, overflow: 'hidden', display: 'flex', alignItems: 'center', fontFamily: TITULAR}}>
            <div style={{width: 110, textAlign: 'center', fontSize: 62}}>{i + 1}</div><div style={{width: 16, height: '100%', background: r.color}} />
            {r.logo ? <Escudo logo={r.logo} w={170} h={h - 36} borde={0} style={{marginLeft: 20}} /> : null}
            <div style={{flex: 1, paddingLeft: 30, fontSize: cabe(r.nombre, 520, 58), whiteSpace: 'nowrap'}}>{r.nombre.toUpperCase()}</div>
            {r.diferencia && !gira ? <div style={{background: i ? '#3b3748' : '#8E3BD1', color: '#fff', borderRadius: 8, fontSize: 40, padding: '8px 20px 0', marginRight: 26}}>{r.diferencia}</div> : null}
            <div style={{width: 390, textAlign: 'right', paddingRight: 40, fontSize: 78, fontVariantNumeric: 'tabular-nums'}}>{tiempo}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- Foto finish: los dos coches llegan a la raya, se congela y sale la diferencia ----------
export const Fotofinish: React.FC<{p: PlanoFotofinish; f: number}> = ({p, f}) => {
  const t = useTema();
  const c = p.cambia, META = 1440, quieto = f >= c, v = (1 - lineal(f, Math.max(0, c - 34), c)) * 1900;
  const flash = quieto ? Math.max(0, 0.9 - (f - c) / 8) : 0, k = muelle(f, c + 8);
  return (
    <AbsoluteFill style={{overflow: 'hidden', filter: quieto ? `saturate(${1 - 0.45 * lineal(f, c, c + 8)})` : undefined}}>
      <Fondo />
      <div style={{position: 'absolute', left: 0, right: 0, top: 300, height: 620, background: '#4b4853', borderTop: `10px solid ${t.tinta}`, borderBottom: `10px solid ${t.tinta}`, boxSizing: 'border-box'}} />
      <div style={{position: 'absolute', left: META, top: 310, width: 90, height: 600, backgroundColor: '#fff', backgroundImage: 'conic-gradient(#16141a 25%, #fff 0 50%, #16141a 0 75%, #fff 0)', backgroundSize: '60px 60px'}} />
      {!quieto ? Array.from({length: 12}, (_, i) => <div key={i} style={{position: 'absolute', left: ((azar(i) * 2400 - f * 90) % 2400 + 2400) % 2400 - 300, top: 330 + azar(i + 20) * 560, width: 300, height: 6, background: 'rgba(255,255,255,0.35)'}} />) : null}
      <div style={{position: 'absolute', left: META - 640 - v, top: 350}}><VehiculoLado color={p.delante.color} ancho={660} /></div>
      <div style={{position: 'absolute', left: META - 820 - v * 1.04, top: 640}}><VehiculoLado color={p.detras.color} ancho={660} /></div>
      {quieto ? (
        <>
          <svg width={W} height={H} style={{position: 'absolute', inset: 0}}><path d={`M ${META - 158} 590 V 905 M ${META + 18} 330 V 905 M ${META - 158} 890 H ${META + 18}`} stroke={ORO} strokeWidth={8} fill="none" strokeDasharray="16 10" /></svg>
          {([[p.delante, 250, 330], [p.detras, 250, 650]] as const).map(([q, x, y], i) => (
            <div key={i} style={{position: 'absolute', left: x - 170, top: y, display: 'flex', alignItems: 'center', gap: 18, transform: `scale(${muelle(f, c + 4 + i * 5)})`}}><Cara img={q.img} nombre={q.nombre} color={q.color} lado={190} /><div style={{background: q.color, color: sobre(q.color), border: `5px solid ${t.tinta}`, borderRadius: 12, fontFamily: TITULAR, fontSize: 50, padding: '8px 22px 2px'}}>{q.nombre.toUpperCase()}</div></div>
          ))}
          <div style={{position: 'absolute', left: W / 2, bottom: 24, transform: `translateX(-50%) scale(${k})`, background: ORO, color: t.tinta, border: `8px solid ${t.tinta}`, borderRadius: 22, fontFamily: TITULAR, fontSize: 110, lineHeight: 1, padding: '16px 50px 4px', whiteSpace: 'nowrap'}}>{p.diferencia}</div>
        </>
      ) : null}
      <Titulo texto={p.titulo} f={f} />
      {flash ? <div style={{position: 'absolute', inset: 0, background: '#fff', opacity: flash}} /> : null}
    </AbsoluteFill>
  );
};

// ---------- Estrategia: tandas de neumáticos por piloto ----------
const GOMA = {blando: '#E4002B', medio: '#FFD800', duro: '#F2F2F2', intermedio: '#2FA84F', lluvia: '#1868DB'} as const;
export const Estrategia: React.FC<{p: PlanoEstrategia; f: number}> = ({p, f}) => {
  const t = useTema();
  const n = p.filas.length, h = Math.min(190, 640 / n), X0 = 470, AN = 1330, v = lineal(f, p.dibuja[0], p.dibuja[1]) * p.vueltas;
  const usadas = [...new Set(p.filas.flatMap((r) => r.tandas.map((s) => s.goma)))];
  return (
    <AbsoluteFill>
      <Fondo />
      <Titulo texto={p.titulo} f={f} />
      {p.filas.map((r, i) => {
        let ac = 0;
        const y = 270 + (600 - n * h) / 2 + i * h;
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: 70, top: y, width: 370, height: h - 40, display: 'flex', alignItems: 'center', justifyContent: 'center', background: r.color, color: sobre(r.color), border: `5px solid ${t.tinta}`, borderRadius: 14, boxSizing: 'border-box', fontFamily: TITULAR, fontSize: cabe(r.nombre, 330, 58)}}>{r.nombre.toUpperCase()}</div>
            {r.tandas.map((s, j) => {
              const de = ac, ve = Math.max(0, Math.min(s.vueltas, v - de)), w = (ve / p.vueltas) * AN, x = X0 + (de / p.vueltas) * AN, c = GOMA[s.goma];
              ac += s.vueltas;
              return ve <= 0 ? null : (
                <React.Fragment key={j}>
                  <div style={{position: 'absolute', left: x, top: y + (h - 40) * 0.2, width: w, height: (h - 40) * 0.6, background: c, border: `5px solid ${t.tinta}`, boxSizing: 'border-box', borderRadius: 10}}>{ve >= s.vueltas && w > 110 ? <div style={{position: 'absolute', right: 18, top: 0, bottom: 0, display: 'flex', alignItems: 'center', fontFamily: TITULAR, fontSize: 44, color: sobre(c)}}>{s.vueltas}</div> : null}</div>
                  <div style={{position: 'absolute', left: x - 12, top: y + (h - 40) / 2 - 48, width: 96, height: 96, boxSizing: 'border-box', borderRadius: '50%', background: '#26232c', border: `5px solid ${t.tinta}`, transform: `rotate(${f * 6}deg) scale(${Math.min(1, ve / 1.5)})`, boxShadow: `inset 0 0 0 9px #26232c, inset 0 0 0 17px ${c}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><div style={{width: 28, height: 28, borderRadius: '50%', background: '#8d8a96', border: `4px dashed ${t.tinta}`}} /></div>
                </React.Fragment>
              );
            })}
          </React.Fragment>
        );
      })}
      <div style={{position: 'absolute', left: X0 + (v / p.vueltas) * AN, top: 260, height: 620, borderLeft: `6px dashed ${t.tinta}`}}><div style={{position: 'absolute', left: 0, top: -40, transform: 'translateX(-50%)', background: t.tinta, color: '#fff', fontFamily: TITULAR, fontSize: 36, padding: '6px 18px 0', borderRadius: 8, whiteSpace: 'nowrap'}}>V. {Math.round(v)}</div></div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 56, display: 'flex', justifyContent: 'center', gap: 50}}>
        {usadas.map((g) => <div key={g} style={{display: 'flex', alignItems: 'center', gap: 14, fontFamily: LETRA, fontWeight: 900, fontSize: 36, color: t.tinta}}><div style={{width: 40, height: 40, borderRadius: '50%', background: GOMA[g], border: `9px solid ${t.tinta}`}} />{g[0].toUpperCase() + g.slice(1)}</div>)}
      </div>
    </AbsoluteFill>
  );
};

// ---------- Radio: mensaje de equipo con la onda de voz y el texto palabra a palabra ----------
export const Radio: React.FC<{p: PlanoRadio; f: number}> = ({p, f}) => {
  const t = useTema();
  const k = muelle(f, 0, 1.4), pal = p.texto.split(' '), paso = Math.min(9, Math.max(2, (p.dura - p.entra - 24) / pal.length)), habla = f >= p.entra && f < p.entra + pal.length * paso;
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 25% 50%, ${oscurece(p.color, 0.7)}, #100f14 75%)`, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 130 - (1 - k) * 900, top: 250, width: 520}}>
        <Cara img={p.img} nombre={p.nombre} color={p.color} lado={520} /><div style={{marginTop: -20, position: 'relative', background: p.color, color: sobre(p.color), border: '6px solid #16141a', borderRadius: 14, textAlign: 'center', fontFamily: TITULAR, fontSize: cabe(p.nombre, 460, 66), padding: '12px 0 2px'}}>{p.nombre.toUpperCase()}</div>
      </div>
      <div style={{position: 'absolute', left: 740 + (1 - k) * 1300, top: 190, width: 1060, height: 720, background: '#1d1a23', border: `7px solid ${p.color}`, borderRadius: 26, boxSizing: 'border-box', padding: '36px 50px'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 26}}>
          {p.logo ? <Escudo logo={p.logo} w={210} h={96} /> : null}<div style={{fontFamily: TITULAR, fontSize: 54, color: '#fff'}}>RADIO</div>
          <div style={{width: 26, height: 26, borderRadius: '50%', background: '#ff2e2e', opacity: Math.floor(f / 10) % 2 ? 0.25 : 1}} />
          <div style={{flex: 1, display: 'flex', alignItems: 'center', gap: 7, height: 96}}>{Array.from({length: 34}, (_, i) => <div key={i} style={{flex: 1, borderRadius: 4, background: p.color === '#FFFFFF' ? ORO : p.color, filter: 'brightness(1.35)', height: habla ? 10 + 84 * Math.abs(Math.sin(f * 0.55 + i * 1.7) * azar(Math.floor(f / 3) + i * 5)) : 6}} />)}</div>
        </div>
        <div style={{marginTop: 34, fontFamily: LETRA, fontWeight: 900, fontSize: Math.min(82, Math.sqrt((940 * 440) / (p.texto.length * 0.78))), lineHeight: 1.18, color: '#fff'}}>
          {(t.comillas ?? ['«', '»'])[0]}{pal.map((w, i) => <span key={i} style={{opacity: f >= p.entra + i * paso ? 1 : 0}}>{w}{i < pal.length - 1 ? ' ' : (t.comillas ?? ['«', '»'])[1]}</span>)}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Portada de periódico que llega girando ----------
export const Portada: React.FC<{p: PlanoPortada; f: number}> = ({p, f}) => {
  const k = lineal(f, p.entra, p.entra + 16), s = interpolate(k, [0, 1], [0.05, 1], {easing: Easing.out(Easing.cubic)});
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Fondo />
      {p.img ? <div style={{position: 'absolute', inset: -40, filter: 'blur(18px) brightness(0.5)'}}><Imagen img={p.img} style={{objectFit: 'cover'}} /></div> : null}
      <div style={{position: 'absolute', left: W / 2 - 560, top: 50, width: 1120, height: 980, background: '#f3eee1', transform: `scale(${s * (1 + f * 0.0006)}) rotate(${(1 - s) * 900 - 3}deg)`, boxShadow: '0 40px 80px rgba(0,0,0,0.5)', padding: '30px 50px', boxSizing: 'border-box', color: '#1b1922', overflow: 'hidden'}}>
        <div style={{textAlign: 'center', fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 84, lineHeight: 1, borderBottom: '6px double #1b1922', paddingBottom: 14}}>{p.cabecera ?? 'LA CARRERA'}</div>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Georgia, serif', fontSize: 24, padding: '8px 0', borderBottom: '2px solid #1b1922'}}><span>Edición especial</span><span>{p.dia}</span></div>
        <div style={{fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: Math.min(110, Math.sqrt((1010 * 250) / (p.titular.length * 0.62))), lineHeight: 1.04, margin: '22px 0 16px', textAlign: 'center'}}>{p.titular}</div>
        {p.entradilla ? <div style={{fontFamily: 'Georgia, serif', fontStyle: 'italic', fontSize: 34, textAlign: 'center', marginBottom: 18}}>{p.entradilla}</div> : null}
        <div style={{display: 'flex', gap: 28, height: 460}}>
          {p.img ? <div style={{flex: 2.4, border: '4px solid #1b1922', overflow: 'hidden'}}><Imagen img={p.img} style={{objectFit: 'cover', filter: 'grayscale(0.85) contrast(1.1)'}} /></div> : null}
          <div style={{flex: 1}}>{Array.from({length: 18}, (_, i) => <div key={i} style={{height: 9, marginBottom: 15, width: `${i % 6 === 5 ? 55 : 92 + azar(i) * 8}%`, background: '#b9b2a2'}} />)}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Cuentas: qué tiene que pasar; cada condición se marca cuando se resuelve ----------
export const Cuentas: React.FC<{p: PlanoCuentas; f: number}> = ({p, f}) => {
  const t = useTema();
  const n = p.condiciones.length, h = Math.min(190, 720 / n), iz = p.img ? 560 : 0;
  return (
    <AbsoluteFill>
      <Fondo />
      <Titulo texto={p.titulo} f={f} />
      {p.img ? <div style={{position: 'absolute', left: 70 - (1 - muelle(f, 0, 1.3)) * 800, bottom: 0, width: 560, height: 760}}><Imagen img={p.img} style={{objectFit: 'contain', objectPosition: '50% 100%'}} /></div> : null}
      {p.condiciones.map((c, i) => {
        if (f < c.entra) return null;
        const re = f >= c.resuelve, q = muelle(f, c.resuelve), col = re ? (c.ok ? '#2E9E57' : '#D62839') : t.papel;
        return (
          <div key={i} style={{position: 'absolute', left: 160 + iz + (1 - muelle(f, c.entra, 1.4)) * 1500, right: 120 - (1 - muelle(f, c.entra, 1.4)) * 1500, top: 270 + (720 - n * h) / 2 + i * h, height: h - 30, display: 'flex', alignItems: 'center', gap: 34, background: col, color: re ? '#fff' : t.tinta, border: `6px solid ${t.tinta}`, borderRadius: 20, boxSizing: 'border-box', padding: '0 36px', boxShadow: '0 12px 0 rgba(0,0,0,0.18)'}}>
            <div style={{width: 92, height: 92, flexShrink: 0, boxSizing: 'border-box', borderRadius: 16, border: `7px solid ${t.tinta}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              {re ? <svg viewBox="0 0 60 60" width={78} height={78} style={{transform: `scale(${q * 1.25})`}}><path d={c.ok ? 'M10 32 L25 47 L52 12' : 'M14 14 L46 46 M46 14 L14 46'} stroke={col} strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg> : null}
            </div>
            <div style={{fontFamily: TITULAR, fontSize: cabe(c.texto, 1380 - iz, 70), lineHeight: 1.1}}>{c.texto}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- Relaciones: quién es quién alrededor del piloto ----------
export const Relaciones: React.FC<{p: PlanoRelaciones; f: number}> = ({p, f}) => {
  const t = useTema();
  const CX = W / 2, CY = 560, n = p.personas.length;
  const SITIOS: Record<number, [number, number][]> = {1: [[560, 0]], 2: [[-600, 0], [600, 0]], 3: [[-600, 0], [600, -190], [600, 230]], 4: [[-600, -200], [600, -200], [-600, 230], [600, 230]],
    5: [[-620, -220], [620, -220], [-620, 220], [620, 220], [0, 360]], 6: [[-680, -240], [680, -240], [-700, 50], [700, 50], [-620, 340], [620, 340]]};
  const pos = SITIOS[Math.min(6, n)];
  return (
    <AbsoluteFill>
      <Fondo />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {p.personas.slice(0, 6).map((q, i) => {
          const k = suave(f, q.entra - 4, q.entra + 10), [dx, dy] = pos[i];
          if (k <= 0) return null;
          const m = 10, pts = Array.from({length: m + 1}, (_, j) => { const u = (j / m) * k, z = q.rival && j > 0 && j < m ? (j % 2 ? 20 : -20) : 0, L = Math.hypot(dx, dy); return `${CX + dx * u - (dy / L) * z} ${CY + dy * u + (dx / L) * z}`; });
          return <path key={i} d={'M ' + pts.join(' L ')} stroke={q.rival ? '#D62839' : t.tinta} strokeWidth={q.rival ? 13 : 10} fill="none" strokeLinejoin="round" strokeDasharray={q.rival ? undefined : '24 16'} />;
        })}
      </svg>
      <div style={{position: 'absolute', left: CX - 190, top: CY - 210, textAlign: 'center', transform: `scale(${muelle(f, 0)})`}}>
        <Cara img={p.centro.img} nombre={p.centro.nombre} color={p.centro.color} lado={380} redonda /><div style={{position: 'relative', marginTop: -34, display: 'inline-block', background: t.tinta, color: '#fff', fontFamily: TITULAR, fontSize: cabe(p.centro.nombre, 420, 58), padding: '8px 28px 0', borderRadius: 12, whiteSpace: 'nowrap'}}>{p.centro.nombre.toUpperCase()}</div>
      </div>
      {p.personas.slice(0, 6).map((q, i) => {
        if (f < q.entra) return null;
        const [dx, dy] = pos[i], c = q.color ?? (q.rival ? '#D62839' : '#3A6EA5'), l = n > 4 ? 200 : 240;
        return (
          <div key={i} style={{position: 'absolute', left: CX + dx - 200, top: CY + dy - l * 0.62, width: 400, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${muelle(f, q.entra)})`}}>
            <Cara img={q.img} nombre={q.nombre} color={c} lado={l} redonda />
            <div style={{position: 'relative', marginTop: -26, background: t.papel, border: `5px solid ${t.tinta}`, borderRadius: 14, padding: '6px 20px 4px', textAlign: 'center', lineHeight: 1.05, whiteSpace: 'nowrap'}}><div style={{fontFamily: TITULAR, fontSize: cabe(q.nombre, 360, 38), color: t.tinta}}>{q.nombre.toUpperCase()}</div><div style={{fontFamily: LETRA, fontWeight: 900, fontSize: 27, color: q.rival ? '#D62839' : t.tinta, opacity: q.rival ? 1 : 0.7}}>{q.rol}</div></div>
            {q.logo ? <Escudo logo={q.logo} w={120} h={60} borde={3} style={{position: 'absolute', right: 30, top: 0, padding: 6}} /> : null}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- Viñetas de cómic: la pantalla se parte en 2, 3 o 4 ----------
export const Vinetas: React.FC<{p: PlanoVinetas; f: number}> = ({p, f}) => {
  const t = useTema();
  const n = Math.min(4, p.vinetas.length), w = W / n, S = 70; // S = inclinación del corte
  // borde izquierdo de cada viñeta: fuera de la pantalla hasta que entra, así la anterior llena el hueco y nunca hay fondo vacío
  const borde = (i: number) => (i === 0 ? -S : i >= n ? W + S : W + S + 20 + (i * w - W - S - 20) * muelle(f, p.vinetas[i].entra, 1.9));
  return (
    <AbsoluteFill style={{background: t.tinta, overflow: 'hidden'}}>
      {p.vinetas.slice(0, n).map((v, i) => {
        const x0 = borde(i), x1 = borde(i + 1), g = i ? 9 : 0, te = v.texto_entra ?? v.entra + 7;
        if (x0 > W + S || x1 - x0 < 2) return null;
        const izq = x0 - S, an = x1 - x0 + 2 * S;
        return (
          <div key={i} style={{position: 'absolute', left: izq, top: 0, width: an, height: H, clipPath: `polygon(${2 * S + g}px 0, ${an}px 0, ${an - 2 * S}px 100%, ${g}px 100%)`}}>
            <Imagen img={v.img} style={{objectFit: 'cover', transform: `scale(${1.05 + lineal(f, v.entra, p.dura) * 0.1})`}} />
            {v.texto ? <div style={{position: 'absolute', left: '50%', bottom: 70, transform: `translateX(-50%) rotate(-2deg) scale(${muelle(f, te)})`, background: '#FFE45C', color: t.tinta, border: `6px solid ${t.tinta}`, fontFamily: TITULAR, fontSize: cabe(v.texto, w * 0.72, 58), padding: '10px 24px 2px', whiteSpace: 'nowrap'}}>{v.texto.toUpperCase()}</div> : null}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- Antes y después: cortina que barre de una imagen a la otra ----------
export const AntesDespues: React.FC<{p: PlanoAntesDespues; f: number}> = ({p, f}) => {
  const t = useTema();
  const x = W * (1 - suave(f, p.cambia, p.cambia + 34, 0, 0.94)) - 40 * (1 - lineal(f, 0, 10)) , e = 1.04 + lineal(f, 0, p.dura) * 0.06;
  const cartel = (s: string | undefined, izq: boolean, op: number) => (s ? <div style={{position: 'absolute', [izq ? 'left' : 'right']: 70, bottom: 70, opacity: op, background: izq ? t.tinta : t.acento, color: izq ? '#fff' : sobre(t.acento), border: `6px solid ${izq ? '#fff' : t.tinta}`, fontFamily: TITULAR, fontSize: 80, padding: '12px 36px 0', borderRadius: 16}}>{s.toUpperCase()}</div> : null);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0}}><Imagen img={p.despues.img} style={{objectFit: 'cover', transform: `scale(${e})`}} /></div>
      <div style={{position: 'absolute', inset: 0, clipPath: `inset(0 ${W - x}px 0 0)`, filter: 'sepia(0.35) saturate(0.8)'}}><Imagen img={p.antes.img} style={{objectFit: 'cover', transform: `scale(${e})`}} /></div>
      {cartel(p.antes.texto, true, lineal(x, 500, 800))}{cartel(p.despues.texto, false, 1 - lineal(x, 900, 1300))}
      <div style={{position: 'absolute', left: x - 7, top: 0, bottom: 0, width: 14, background: '#fff', boxShadow: '0 0 24px rgba(0,0,0,0.6)'}}><div style={{position: 'absolute', left: -43, top: 490, width: 100, height: 100, boxSizing: 'border-box', borderRadius: '50%', background: '#fff', border: `8px solid ${t.tinta}`, textAlign: 'center', fontFamily: TITULAR, fontSize: 54, lineHeight: '88px', color: t.tinta}}>‹›</div></div>
    </AbsoluteFill>
  );
};

// ---------- Cronómetro: paradas en boxes, vueltas, segundos de ventaja ----------
export const Cronometro: React.FC<{p: PlanoCronometro; f: number}> = ({p, f}) => {
  const t = useTema();
  const dec = p.decimales ?? 1, real = p.segundos * 30, dura = p.dura_cuenta ?? Math.max(24, Math.min(p.dura - p.entra - 24, real)), u = lineal(f, p.entra, p.entra + dura), v = p.segundos * u, fin = u >= 1, c = p.color ?? t.acento;
  const m = Math.floor(v / 60), s = v - m * 60, txt = (p.segundos >= 60 ? `${m}:${s < 10 ? '0' : ''}` : '') + s.toFixed(dec).replace('.', ',');
  return (
    <AbsoluteFill>
      <Fondo />
      <Titulo texto={p.titulo} f={f} />
      <div style={{position: 'absolute', left: W / 2 - 46, top: 222, width: 92, height: 70, background: t.tinta, borderRadius: 12}} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <circle cx={W / 2} cy={610} r={340} fill={t.tinta} /><circle cx={W / 2} cy={610} r={306} fill="#fff" />
        {Array.from({length: 60}, (_, i) => { const a = (i * Math.PI) / 30, r = i % 5 ? 284 : 268; return <line key={i} x1={W / 2 + 298 * Math.sin(a)} y1={610 - 298 * Math.cos(a)} x2={W / 2 + r * Math.sin(a)} y2={610 - r * Math.cos(a)} stroke={t.tinta} strokeWidth={i % 5 ? 4 : 10} />; })}
        <circle cx={W / 2} cy={610} r={240} fill="none" stroke={c} strokeWidth={26} strokeDasharray={`${2 * Math.PI * 240 * u} 2000`} transform={`rotate(-90 ${W / 2} 610)`} />
      </svg>
      <div style={{position: 'absolute', left: W / 2, top: 610, transform: `translate(-50%,-50%) scale(${fin ? 1 + 0.14 * (1 - muelle(f, p.entra + dura)) : 1})`, fontFamily: TITULAR, fontSize: cabe(txt, 400, 170), color: fin ? c : t.tinta, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap'}}>{txt}</div>
      {p.texto && fin ? <div style={{position: 'absolute', left: W / 2, bottom: 36, transform: `translateX(-50%) scale(${muelle(f, p.entra + dura)})`, background: c, color: sobre(c), border: `6px solid ${t.tinta}`, borderRadius: 16, fontFamily: TITULAR, fontSize: cabe(p.texto, 1300, 64), padding: '10px 36px 0', whiteSpace: 'nowrap'}}>{p.texto.toUpperCase()}</div> : null}
    </AbsoluteFill>
  );
};

// ---------- Bandera que ondea a pantalla completa ----------
const PANO = {amarilla: '#FFD21E', roja: '#E1121B', verde: '#23A455', azul: '#1868DB', negra: '#16141a', blanca: '#F6F6F6', cuadros: '#F6F6F6'} as const;
export const Bandera: React.FC<{p: PlanoBandera; f: number}> = ({p, f}) => {
  const N = 192, w = 1540 / N, k = muelle(f, 0, 1.5), c = PANO[p.bandera];
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #9fc9ea, #dcecf7)', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 250, top: 60 + (1 - k) * 1100, width: 30, height: 1300, background: 'linear-gradient(90deg,#e6e6ea,#8d8a96)', border: '5px solid #16141a', borderRadius: 14}} />
      {Array.from({length: N}, (_, i) => {
        const a = i / N, y = Math.sin(f * 0.22 - i * 0.06) * 62 * a, luz = Math.cos(f * 0.22 - i * 0.06);
        return <div key={i} style={{position: 'absolute', left: 285 + i * w, top: 150 + y + (1 - k) * 1100, width: w + 1.5, height: 630, background: c, backgroundImage: p.bandera === 'cuadros' ? `repeating-linear-gradient(180deg, ${Math.floor(i / 16) % 2 ? '#16141a 0 126px, #f6f6f6 126px 252px' : '#f6f6f6 0 126px, #16141a 126px 252px'})` : undefined, filter: `brightness(${1 + luz * 0.13})`, borderTop: '7px solid #16141a', borderBottom: '7px solid #16141a', boxSizing: 'border-box'}} />;
      })}
      {p.texto ? <div style={{position: 'absolute', left: W / 2, bottom: 80, transform: `translateX(-50%) scale(${f < p.entra ? 0 : muelle(f, p.entra)})`, background: '#16141a', color: '#fff', border: `8px solid ${p.bandera === 'negra' || p.bandera === 'cuadros' ? '#fff' : c}`, borderRadius: 18, fontFamily: TITULAR, fontSize: cabe(p.texto, 1500, 92), padding: '14px 50px 2px', whiteSpace: 'nowrap'}}>{p.texto.toUpperCase()}</div> : null}
    </AbsoluteFill>
  );
};

// ---------- Capas de ambiente: se ponen encima de una escena con «FX lluvia» ----------
export const Fx: React.FC<{fx?: Efecto[]; f: number}> = ({fx = [], f}) => (
  <>
    {fx.map((e) => {
      if (e === 'lluvia') return (
        <div key={e} style={{position: 'absolute', inset: 0, background: 'rgba(20,35,60,0.26)'}}><svg width={W} height={H}>{Array.from({length: 190}, (_, i) => {
          const v = 46 + azar(i) * 34, y = ((azar(i + 200) * 1500 + f * v) % 1500) - 200, x = azar(i + 400) * 2200 - y * 0.22, l = 60 + azar(i + 9) * 70;
          return <line key={i} x1={x} y1={y} x2={x - l * 0.22} y2={y + l} stroke="#dcecff" strokeWidth={2.5 + azar(i + 7) * 3} opacity={0.4 + azar(i + 3) * 0.4} strokeLinecap="round" />;
        })}</svg></div>);
      if (e === 'humo') return <React.Fragment key={e}>{Array.from({length: 26}, (_, i) => { const u = ((f + azar(i) * 90) % 90) / 90, r = 160 + u * 460; return <div key={i} style={{position: 'absolute', left: azar(i + 5) * W + u * 220 - r / 2, top: H - 60 - u * 420 - r / 2, width: r, height: r, borderRadius: '50%', background: 'radial-gradient(circle, rgba(235,235,240,0.75), rgba(235,235,240,0) 70%)', opacity: Math.sin(u * Math.PI)}} />; })}</React.Fragment>;
      if (e === 'velocidad') return <svg key={e} width={W} height={H} style={{position: 'absolute', inset: 0}}>{Array.from({length: 80}, (_, i) => { const a = azar(i + Math.floor(f / 3) * 50) * Math.PI * 2, r = 520 + azar(i * 3 + Math.floor(f / 3)) * 240; return <path key={i} d={`M ${W / 2 + Math.cos(a) * r * 1.25} ${H / 2 + Math.sin(a) * r * 0.75} L ${W / 2 + Math.cos(a - 0.008) * 1700} ${H / 2 + Math.sin(a - 0.008) * 1200} L ${W / 2 + Math.cos(a + 0.008) * 1700} ${H / 2 + Math.sin(a + 0.008) * 1200}Z`} fill="#fff" opacity={0.6} />; })}</svg>;
      if (e === 'confeti') return <React.Fragment key={e}>{Array.from({length: 90}, (_, i) => { const y = ((azar(i) * 1500 + f * (6 + azar(i + 60) * 7)) % 1400) - 150; return <div key={i} style={{position: 'absolute', left: azar(i + 30) * W + Math.sin(f / 12 + i) * 34, top: y, width: 18, height: 28, background: ['#FFC93C', '#E4002B', '#1868DB', '#2FA84F', '#fff'][i % 5], transform: `rotate(${f * 7 + i * 40}deg) scaleX(${Math.cos(f / 6 + i)})`}} />; })}</React.Fragment>;
      if (e === 'chispas') return <React.Fragment key={e}>{Array.from({length: 46}, (_, i) => { const u = ((f + azar(i) * 22) % 22) / 22, a = -0.15 - azar(i + 8) * 0.8, d = u * (500 + azar(i + 5) * 900); return <div key={i} style={{position: 'absolute', left: W * 0.5 - Math.cos(a) * d, top: H * 0.82 + Math.sin(a) * d * 0.55 + u * u * 220, width: 30 * (1 - u) + 6, height: 6, borderRadius: 3, background: i % 3 ? '#FFC93C' : '#fff', boxShadow: '0 0 14px 4px rgba(255,160,30,0.8)', opacity: 1 - u, transform: 'rotate(18deg)'}} />; })}</React.Fragment>;
      if (e === 'flashes') return <React.Fragment key={e}>{Array.from({length: 7}, (_, i) => { const c = 22 + Math.floor(azar(i + 3) * 26), q = (f + Math.floor(azar(i) * 48)) % c, g = Math.floor((f + i * 11) / c); return q < 5 ? <div key={i} style={{position: 'absolute', left: azar(i * 7 + g) * W - 220, top: azar(i * 3 + g + 9) * H * 0.3 - 180, width: 440, height: 440, borderRadius: '50%', background: 'radial-gradient(circle, #fff 0%, rgba(255,255,255,0.7) 12%, rgba(255,255,255,0) 60%)', opacity: 1 - q / 5}} /> : null; })}</React.Fragment>;
      // recuerdo: grano cálido, viñeta y rayas de película para los flashbacks
      return <div key={e} style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, rgba(190,130,50,0.22) 40%, rgba(50,25,5,0.72) 100%)'}}>{[0, 1].map((i) => <div key={i} style={{position: 'absolute', left: azar(Math.floor(f / 5) + i * 9) * W, top: 0, bottom: 0, width: 3, background: 'rgba(255,245,220,0.4)'}} />)}</div>;
    })}
  </>
);
