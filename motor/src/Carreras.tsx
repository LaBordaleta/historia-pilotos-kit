// Gráficos de carreras: semáforo de capítulo, circuito, clasificación, evolución, duelo, trayectoria, palmarés, velocímetro y parrilla.
// Los datos salen de <P>/graficos.json (preparar.py convierte los anclajes «en» en fotogramas).
import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {Fondo, H, Imagen, LETRA, TITULAR, W, azar, lineal, muelle, suave, useTema} from './comun';
import {Escudo} from './Piezas';
import {PlanoCapitulo, PlanoCircuito, PlanoClasificacion, PlanoDuelo, PlanoEvolucion, PlanoPalmares, PlanoParrilla, PlanoTrayectoria, PlanoVelocimetro} from './tipos';

const ORO = '#FFC93C';
const num = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(1).replace('.', ','));
const cabe = (texto: string, ancho: number, max: number) => Math.min(max, ancho / (0.56 * Math.max(1, texto.length)));

const Titulo: React.FC<{texto?: string; f: number; y?: number}> = ({texto, f, y = 148}) => {
  const t = useTema();
  if (!texto) return null;
  const p = muelle(f, 2);
  return (
    <div style={{position: 'absolute', left: W / 2, top: y, transform: `translate(-50%,0) scale(${p}) rotate(-1deg)`, background: t.tinta, color: t.papel, fontFamily: TITULAR, fontSize: cabe(texto, 1300, 54),
      letterSpacing: 1, padding: '10px 34px 6px', borderRadius: 12, borderLeft: `18px solid ${t.acento}`, whiteSpace: 'nowrap', boxShadow: '0 10px 0 rgba(0,0,0,0.2)'}}>{texto.toUpperCase()}</div>
  );
};

const Cuadros: React.FC<{w: number; h: number; lado: number; style?: React.CSSProperties}> = ({w, h, lado, style}) => (
  <div style={{width: w, height: h, backgroundColor: '#fff', backgroundImage: 'conic-gradient(#16141a 25%, #fff 0 50%, #16141a 0 75%, #fff 0)', backgroundSize: `${lado * 2}px ${lado * 2}px`, ...style}} />
);

// Coche visto desde arriba (parrilla, circuito y trayectoria). Mira hacia la derecha.
export const CocheArriba: React.FC<{color: string; largo?: number}> = ({color, largo = 150}) => (
  <svg viewBox="0 0 150 70" width={largo} height={(largo * 70) / 150} style={{display: 'block', overflow: 'visible'}}>
    <g stroke="#16141a" strokeWidth={4} strokeLinejoin="round">
      <rect x={18} y={2} width={30} height={16} rx={4} fill="#2b2930" /><rect x={18} y={52} width={30} height={16} rx={4} fill="#2b2930" />
      <rect x={100} y={5} width={25} height={13} rx={4} fill="#2b2930" /><rect x={100} y={52} width={25} height={13} rx={4} fill="#2b2930" />
      <path d="M33 18V52M112 18V52" strokeWidth={5} />
      <rect x={3} y={12} width={12} height={46} rx={3} fill={color} />
      <path d="M14 26 L40 18 L78 20 L96 29 L140 31 L140 39 L96 41 L78 50 L40 52 L14 44Z" fill={color} />
      <rect x={133} y={10} width={11} height={50} rx={3} fill={color} />
      <ellipse cx={72} cy={35} rx={14} ry={9} fill="#16141a" /><circle cx={70} cy={35} r={6.5} fill="#fff" />
    </g>
  </svg>
);

// Moto vista desde arriba, para los vídeos de MotoGP
export const MotoArriba: React.FC<{color: string; largo?: number}> = ({color, largo = 120}) => (
  <svg viewBox="0 0 120 60" width={largo} height={(largo * 60) / 120} style={{display: 'block', overflow: 'visible'}}>
    <g stroke="#16141a" strokeWidth={4} strokeLinejoin="round">
      <rect x={2} y={24} width={34} height={12} rx={6} fill="#2b2930" /><rect x={86} y={25} width={32} height={10} rx={5} fill="#2b2930" />
      <path d="M80 10V50" strokeWidth={6} /><path d="M18 24 L52 18 L96 22 L108 30 L96 38 L52 42 L18 36Z" fill={color} />
      <ellipse cx={50} cy={30} rx={16} ry={17} fill={color} /><circle cx={62} cy={30} r={10} fill="#fff" />
    </g>
  </svg>
);
// Turismo visto desde arriba: NASCAR, rallies, resistencia
export const TurismoArriba: React.FC<{color: string; largo?: number}> = ({color, largo = 120}) => (
  <svg viewBox="0 0 120 60" width={largo} height={(largo * 60) / 120} style={{display: 'block', overflow: 'visible'}}>
    <g stroke="#16141a" strokeWidth={4} strokeLinejoin="round">
      {[[18, 2], [82, 2], [18, 50], [82, 50]].map(([x, y]) => <rect key={`${x}${y}`} x={x} y={y} width={22} height={8} rx={3} fill="#2b2930" />)}
      <path d="M8 10 Q4 30 8 50 L96 52 Q116 46 117 30 Q116 14 96 8Z" fill={color} /><path d="M32 14 H74 L86 10 V50 L74 46 H32 L22 48 V12Z" fill="#2b2930" /><rect x={36} y={14} width={36} height={32} rx={5} fill={color} />
      <path d="M4 8 V52" strokeWidth={7} /><path d="M92 26 H114 M92 34 H114" stroke="#fff" strokeWidth={3} />
    </g>
  </svg>
);
export const Vehiculo: React.FC<{color: string; largo: number}> = (q) => {
  const v = useTema().vehiculo;
  return v === 'moto' ? <MotoArriba {...q} /> : v === 'turismo' ? <TurismoArriba {...q} /> : <CocheArriba {...q} />;
};

// ---------- Semáforo: abre cada capítulo. Se encienden las cinco luces, se apagan y sale el título ----------
export const Capitulo: React.FC<{p: PlanoCapitulo; f: number}> = ({p, f}) => {
  const paso = p.apaga / 6;
  const fuera = suave(f, p.apaga + 2, p.apaga + 14);
  const k = muelle(f, p.apaga + 6, 1.3);
  const linea = suave(f, p.apaga, p.apaga + 16);
  return (
    <AbsoluteFill style={{background: '#17151c', overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 45%, ${p.color}${f >= p.apaga ? '66' : '22'} 0%, rgba(0,0,0,0) 65%)`}} />
      {Array.from({length: 14}, (_, i) => {
        const x = ((azar(i) * 2600 + f * (26 + azar(i + 40) * 40)) % 2900) - 500;
        return <div key={i} style={{position: 'absolute', left: x, top: 90 + azar(i + 9) * 800, width: 220 + azar(i + 3) * 260, height: 5, borderRadius: 3, background: p.color, opacity: 0.35 * linea}} />;
      })}
      <div style={{position: 'absolute', left: W / 2 - 560, top: 400 - fuera * 660, width: 1120, height: 250, background: '#0c0b0f', border: '6px solid #35323c', borderRadius: 34, boxSizing: 'border-box', display: 'flex',
        alignItems: 'center', justifyContent: 'space-evenly', boxShadow: '0 26px 60px rgba(0,0,0,0.6)'}}>
        {[0, 1, 2, 3, 4].map((i) => {
          const on = f >= Math.round(paso * (i + 0.4)) && f < p.apaga;
          return <div key={i} style={{width: 158, height: 158, borderRadius: '50%', background: on ? 'radial-gradient(circle at 38% 34%, #ff8a7a, #ff1e1e 45%, #b30000)' : '#26232c', border: '6px solid #000',
            boxShadow: on ? '0 0 70px 12px rgba(255,30,30,0.65)' : 'inset 0 8px 18px rgba(0,0,0,0.7)'}} />;
        })}
      </div>
      {f > p.apaga + 5 ? (
        <>
          {p.img ? (
            <div style={{position: 'absolute', right: 120 - (1 - k) * 900, bottom: 168, width: 660, height: 660}}>
              <Imagen img={p.img} style={{objectFit: 'contain', objectPosition: '50% 100%', filter: 'drop-shadow(0 18px 30px rgba(0,0,0,0.5))'}} />
            </div>
          ) : null}
          <div style={{position: 'absolute', left: 150 - (1 - k) * 1100, top: 330, width: p.img ? 1000 : 1620}}>
            <div style={{display: 'inline-block', background: p.color, color: '#fff', fontFamily: TITULAR, fontSize: 46, padding: '8px 28px 4px', borderRadius: 10, letterSpacing: 2}}>{p.anios ?? `CAPÍTULO ${p.numero}`}</div>
            {p.logo ? <Escudo logo={p.logo} w={250} h={110} style={{position: 'absolute', left: 0, top: -140}} /> : null}
            <div style={{fontFamily: TITULAR, fontSize: cabe(p.titulo, p.img ? 1000 : 1620, 150), lineHeight: 1.05, color: '#fff', marginTop: 24, textShadow: '0 10px 0 rgba(0,0,0,0.45)'}}>{p.titulo.toUpperCase()}</div>
          </div>
        </>
      ) : null}
      <Cuadros w={W} h={84} lado={42} style={{position: 'absolute', left: -W * (1 - linea), bottom: 84}} />
    </AbsoluteFill>
  );
};

// ---------- Circuito: el trazado real se dibuja, se marcan curvas y tramos, y dan vueltas los coches ----------
export const Circuito: React.FC<{p: PlanoCircuito; f: number}> = ({p, f}) => {
  const t = useTema();
  const xs = p.puntos.map((q) => q[0]), ys = p.puntos.map((q) => q[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const esc = Math.min(1000 / (x1 - x0), 670 / (y1 - y0));
  const CX = 1220, CY = 590;
  const pts = p.puntos.map(([x, y]) => [CX + (x - (x0 + x1) / 2) * esc, CY + (y - (y0 + y1) / 2) * esc]);
  const cerrado = [...pts, pts[0]];
  const ac = [0];
  for (let i = 1; i < cerrado.length; i++) ac.push(ac[i - 1] + Math.hypot(cerrado[i][0] - cerrado[i - 1][0], cerrado[i][1] - cerrado[i - 1][1]));
  const tot = ac[ac.length - 1];
  const punto = (s: number) => {
    let i = 1;
    while (i < ac.length - 1 && ac[i] < s) i++;
    const u = (s - ac[i - 1]) / Math.max(1e-6, ac[i] - ac[i - 1]);
    const [a, b] = [cerrado[i - 1], cerrado[i]];
    return {x: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * u};
  };
  const en = (fr: number) => {
    const s = (((fr % 1) + 1) % 1) * tot;
    const q = punto(s), a = punto((s - 12 + tot) % tot), b = punto((s + 12) % tot); // ángulo suavizado
    return {...q, ang: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI};
  };
  const d = 'M ' + pts.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' L ') + ' Z';
  const dib = suave(f, p.dibuja[0], p.dibuja[1]);
  const meta = en(0);
  const datos = [p.km ? `${String(p.km).replace('.', ',')} km` : '', ...(p.datos ?? [])].filter(Boolean);
  return (
    <AbsoluteFill>
      <Fondo />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <g fill="none" strokeLinejoin="round" strokeLinecap="round" opacity={dib > 0 ? 1 : 0}>
          <path d={d} stroke="rgba(0,0,0,0.16)" strokeWidth={34} pathLength={1} strokeDasharray={`${dib} 2`} transform="translate(0,14)" />
          <path d={d} stroke={t.tinta} strokeWidth={32} pathLength={1} strokeDasharray={`${dib} 2`} />
          <path d={d} stroke="#6b6775" strokeWidth={20} pathLength={1} strokeDasharray={`${dib} 2`} />
          {(p.tramos ?? []).map((s, i) => (f < s.entra ? null : (
            <path key={i} d={d} stroke={s.color ?? t.acento} strokeWidth={22} pathLength={1} strokeDasharray={`0 ${s.de} ${(s.a - s.de) * suave(f, s.entra, s.entra + 18)} 2`} strokeLinecap="butt" />
          )))}
        </g>
      </svg>
      <Cuadros w={16} h={56} lado={8} style={{position: 'absolute', left: meta.x - 11, top: meta.y - 31, transform: `rotate(${meta.ang}deg) scale(${muelle(f, p.dibuja[0])})`, border: `3px solid ${t.tinta}`}} />
      {(p.curvas ?? []).map((c, i) => {
        if (f < c.entra) return null;
        const q = en(c.en_pista);
        // la etiqueta se aparta de la pista, perpendicular y hacia fuera
        const a = ((q.ang + 90) * Math.PI) / 180;
        const s = Math.cos(a) * (q.x - CX) + Math.sin(a) * (q.y - CY) >= 0 ? 1 : -1;
        const ex = Math.max(720, Math.min(W - 180, q.x + Math.cos(a) * s * 130)), ey = Math.max(190, Math.min(H - 80, q.y + Math.sin(a) * s * 90));
        const k = muelle(f, c.entra);
        return (
          <React.Fragment key={i}>
            <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
              <line x1={q.x} y1={q.y} x2={q.x + (ex - q.x) * k} y2={q.y + (ey - q.y) * k} stroke={t.tinta} strokeWidth={5} />
              <circle cx={q.x} cy={q.y} r={15 * k} fill={t.acento} stroke={t.papel} strokeWidth={5} />
            </svg>
            <div style={{position: 'absolute', left: ex, top: ey, transform: `translate(-50%,-50%) scale(${k})`, background: t.papel, color: t.tinta, border: `4px solid ${t.tinta}`, borderRadius: 12,
              fontFamily: TITULAR, fontSize: 36, padding: '6px 20px 2px', whiteSpace: 'nowrap', boxShadow: '0 7px 0 rgba(0,0,0,0.2)', zIndex: 2}}>{c.texto.toUpperCase()}</div>
          </React.Fragment>
        );
      })}
      {(p.coches ?? []).map((c, i) => {
        if (f < c.entra) return null;
        const q = en((c.desde_pista ?? 0) + ((f - c.entra) / 30) * (c.vueltas_por_segundo ?? 0.16));
        return (
          <div key={i} style={{position: 'absolute', left: q.x, top: q.y, zIndex: 3}}>
            <div style={{position: 'absolute', left: -38, top: -18, transform: `rotate(${q.ang}deg)`}}><Vehiculo color={c.color} largo={76} /></div>
            {c.texto ? <div style={{position: 'absolute', left: 0, top: -76, transform: 'translateX(-50%)', background: c.color, color: '#fff', fontFamily: LETRA, fontWeight: 900, fontSize: 25, padding: '3px 14px', borderRadius: 8, whiteSpace: 'nowrap', border: `3px solid ${t.tinta}`}}>{c.texto}</div> : null}
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 80 - (1 - muelle(f, 3, 1.3)) * 700, top: 330, width: 500}}>
        <div style={{width: 110, height: 14, background: t.acento, borderRadius: 4}} />
        <div style={{fontFamily: TITULAR, fontSize: cabe(p.nombre, 500, 96), color: t.tinta, lineHeight: 1.02, marginTop: 20}}>{p.nombre.toUpperCase()}</div>
        {datos.map((l, i) => (
          <div key={i} style={{fontFamily: LETRA, fontWeight: 900, fontSize: 38, color: t.tinta, marginTop: 14, opacity: lineal(f, 16 + i * 8, 24 + i * 8)}}><span style={{color: t.acento}}>■ </span>{l}</div>
        ))}
      </div>
      {p.credito ? <div style={{position: 'absolute', right: 18, bottom: 10, fontFamily: LETRA, fontWeight: 800, fontSize: 15, color: t.tinta, opacity: 0.55}}>{p.credito}</div> : null}
    </AbsoluteFill>
  );
};

// ---------- Clasificación: barras de puntos. Con «antes», las filas cambian de puntos y de puesto en «cambia» ----------
export const Clasificacion: React.FC<{p: PlanoClasificacion; f: number}> = ({p, f}) => {
  const t = useTema();
  const n = p.filas.length;
  const alto = Math.min(118, 740 / n);
  const y0 = 260 + (740 - alto * n) / 2;
  const k = p.cambia === undefined ? 1 : suave(f, p.cambia, p.cambia + 32);
  const antes = p.filas.map((r) => (p.cambia === undefined ? r.puntos : r.antes ?? r.puntos));
  const puesto = (vals: number[]) => {
    const o = vals.map((_, i) => i).sort((a, b) => (p.menos_es_mejor ? vals[a] - vals[b] : vals[b] - vals[a]) || a - b);
    return vals.map((_, i) => o.indexOf(i));
  };
  const a = puesto(antes), b = puesto(p.filas.map((r) => r.puntos));
  const max = Math.max(...p.filas.map((r) => r.puntos), ...antes, 1);
  const medios = [...p.filas.map((r) => r.puntos), ...antes].some((v) => !Number.isInteger(v));
  return (
    <AbsoluteFill>
      <Fondo />
      <Titulo texto={p.titulo} f={f} />
      {p.filas.map((r, i) => {
        const pos = a[i] + (b[i] - a[i]) * k;
        const entra = muelle(f, 8 + (n - 1 - a[i]) * 4, 1.4);
        const v = (antes[i] + (r.puntos - antes[i]) * k) * suave(f, 12, 34);
        const sube = k > 0 && k < 1 && b[i] < a[i];
        const ult = Math.round(pos) + 1;
        return (
          <div key={i} style={{position: 'absolute', left: 230 - (1 - entra) * 1700, top: y0 + pos * alto, width: 1400, height: alto - 14, display: 'flex', alignItems: 'center', zIndex: sube ? 4 : r.destaca ? 3 : 1,
            transform: `scale(${sube ? 1.04 : 1})`}}>
            <div style={{width: 92, textAlign: 'center', fontFamily: TITULAR, fontSize: 58, color: ult === 1 ? t.acento : t.tinta}}>{ult}</div>
            <div style={{position: 'relative', flex: 1, height: '100%', boxSizing: 'border-box', background: t.papel, border: `5px solid ${t.tinta}`, borderRadius: 14, overflow: 'hidden', boxShadow: r.destaca ? `0 0 0 6px ${ORO}` : '0 8px 0 rgba(0,0,0,0.16)'}}>
              <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${(v / max) * 100}%`, background: r.color, opacity: 0.32}} />
              <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 18, background: r.color}} />
              {r.img ? <div style={{position: 'absolute', left: 30, bottom: 0, width: alto - 26, height: alto - 26}}><Imagen img={r.img} style={{objectFit: 'contain', objectPosition: '50% 100%'}} /></div> : null}
              <div style={{position: 'absolute', left: r.img ? alto + 24 : 44, top: 4, bottom: 0, display: 'flex', alignItems: 'center', fontFamily: TITULAR, fontSize: Math.min(50, alto * 0.48), color: t.tinta}}>{r.nombre.toUpperCase()}</div>
              {r.logo ? <Escudo logo={r.logo} w={180} h={Math.min(84, alto - 34)} borde={3} style={{position: 'absolute', right: 290, top: '50%', transform: 'translateY(-50%)', padding: 8}} /> : null}
              <div style={{position: 'absolute', right: 30, top: 4, bottom: 0, display: 'flex', alignItems: 'center', fontFamily: TITULAR, fontSize: Math.min(58, alto * 0.54), color: t.tinta}}>
                {num(medios ? Math.round(v * 2) / 2 : Math.round(v))}<span style={{fontFamily: LETRA, fontWeight: 900, fontSize: 24, marginLeft: 10, opacity: 0.6}}>{p.unidad ?? 'PTS'}</span>
              </div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- Evolución: líneas carrera a carrera (puntos de un mundial, posición vuelta a vuelta…) ----------
export const Evolucion: React.FC<{p: PlanoEvolucion; f: number}> = ({p, f}) => {
  const t = useTema();
  const X0 = 190, X1 = 1440, Y0 = 290, Y1 = 900;
  const n = Math.max(...p.series.map((s) => s.valores.length));
  const todos = p.series.flatMap((s) => s.valores);
  const mx = p.max ?? Math.max(...todos), mn = p.min ?? (p.invertir ? 1 : Math.min(0, ...todos));
  const X = (i: number) => X0 + ((X1 - X0) * i) / Math.max(1, n - 1);
  const Y = (v: number) => {
    const u = (v - mn) / Math.max(1e-6, mx - mn);
    return p.invertir ? Y0 + u * (Y1 - Y0) : Y1 - u * (Y1 - Y0);
  };
  const u = lineal(f, p.dibuja[0], p.dibuja[1]) * (n - 1);
  const pasos = p.invertir ? Math.max(1, Math.min(6, mx - mn)) : 4;
  const puntas = p.series.map((s) => {
    const m = s.valores.length - 1, q = Math.min(u, m), i = Math.min(Math.floor(q), Math.max(0, m - 1)), r = m ? q - i : 0;
    const v = s.valores[i] + ((s.valores[i + 1] ?? s.valores[i]) - s.valores[i]) * r;
    return {q, i, v, x: X(q), y: Y(v), yt: Y(v)};
  });
  // etiquetas de las puntas sin pisarse
  const orden = puntas.map((_, i) => i).sort((a, b) => puntas[a].y - puntas[b].y);
  for (let j = 1; j < orden.length; j++) puntas[orden[j]].yt = Math.max(puntas[orden[j]].y, puntas[orden[j - 1]].yt + 70);
  return (
    <AbsoluteFill>
      <Fondo />
      <Titulo texto={p.titulo} f={f} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {Array.from({length: pasos + 1}, (_, i) => {
          const v = Math.round(mn + ((mx - mn) * i) / pasos);
          return (
            <g key={i}>
              <line x1={X0} x2={X1} y1={Y(v)} y2={Y(v)} stroke={t.tinta} strokeWidth={3} opacity={i === 0 && !p.invertir ? 0.8 : 0.14} />
              <text x={X0 - 22} y={Y(v) + 10} textAnchor="end" fontFamily={LETRA} fontWeight={900} fontSize={28} fill={t.tinta} opacity={0.7}>{p.invertir ? `${v}º` : v}</text>
            </g>
          );
        })}
        {(p.etiquetas ?? []).map((e, i) => (e && i < n ? <text key={i} x={X(i)} y={Y1 + 52} textAnchor="middle" fontFamily={LETRA} fontWeight={900} fontSize={26} fill={t.tinta} opacity={i <= u + 0.01 ? 0.9 : 0.3}>{e}</text> : null))}
        {p.series.map((s, k) => {
          const q = puntas[k];
          const d = 'M ' + [...s.valores.slice(0, q.i + 1).map((v, i) => `${X(i)} ${Y(v)}`), `${q.x} ${q.y}`].join(' L ');
          return (
            <g key={k} fill="none" strokeLinejoin="round" strokeLinecap="round">
              <path d={d} stroke={t.tinta} strokeWidth={17} />
              <path d={d} stroke={s.color} strokeWidth={10} />
              <circle cx={q.x} cy={q.y} r={15} fill={s.color} stroke={t.tinta} strokeWidth={5} />
            </g>
          );
        })}
      </svg>
      {(p.marcas_x ?? []).map((m, i) => (f < m.entra ? null : (
        <div key={i} style={{position: 'absolute', left: X(m.i), top: Y0 - 14, height: Y1 - Y0 + 14, borderLeft: `5px dashed ${t.acento}`}}>
          <div style={{position: 'absolute', left: 0, top: -30, transform: `translateX(-50%) scale(${muelle(f, m.entra)})`, background: t.acento, color: t.papel, fontFamily: TITULAR, fontSize: 32, padding: '5px 18px 1px', borderRadius: 10,
            border: `4px solid ${t.tinta}`, whiteSpace: 'nowrap'}}>{m.texto.toUpperCase()}</div>
        </div>
      )))}
      {p.series.map((s, k) => (
        <div key={k} style={{position: 'absolute', left: puntas[k].x + 30, top: puntas[k].yt - 32, height: 56, display: 'flex', alignItems: 'center', background: s.color, color: '#fff', border: `4px solid ${t.tinta}`, borderRadius: 12,
          padding: '4px 18px 0', fontFamily: TITULAR, fontSize: 34, whiteSpace: 'nowrap', opacity: lineal(f, p.dibuja[0], p.dibuja[0] + 6), zIndex: 4}}>
          {s.nombre.toUpperCase()}<span style={{marginLeft: 14}}>{p.invertir ? `${Math.round(puntas[k].v)}º` : Math.round(puntas[k].v)}</span>
        </div>
      ))}
    </AbsoluteFill>
  );
};

// ---------- Duelo: dos pilotos frente a frente, con datos comparados ----------
export const Duelo: React.FC<{p: PlanoDuelo; f: number}> = ({p, f}) => {
  const t = useTema();
  const k = muelle(f, 0, 1.4);
  const lado = (q: PlanoDuelo['izq'], s: 1 | -1) => (
    <div style={{position: 'absolute', top: 0, bottom: 0, left: s < 0 ? 0 : W / 2, width: W / 2, overflow: 'hidden', transform: `translateX(${(1 - k) * s * 960}px)`}}>
      <div style={{position: 'absolute', inset: 0, background: `linear-gradient(${s < 0 ? 115 : 245}deg, ${q.color} 0%, ${q.color} 45%, ${t.tinta} 135%)`}} />
      {q.img ? <div style={{position: 'absolute', [s < 0 ? 'left' : 'right']: 40, bottom: 130, width: 560, height: 640}}><Imagen img={q.img} style={{objectFit: 'contain', objectPosition: '50% 100%', filter: 'drop-shadow(0 16px 20px rgba(0,0,0,0.4))'}} /></div> : null}
      {q.logo ? <Escudo logo={q.logo} w={360} h={150} borde={6} style={{position: 'absolute', [s < 0 ? 'left' : 'right']: 60, top: 60}} /> : null}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 130, background: t.tinta, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: s < 0 ? 'flex-start' : 'flex-end', padding: '0 60px',
        fontFamily: TITULAR, fontSize: cabe(q.nombre, 780, 76)}}>{q.nombre.toUpperCase()}</div>
    </div>
  );
  const n = p.datos?.length ?? 0, sep = Math.min(150, 560 / Math.max(1, n));
  return (
    <AbsoluteFill style={{background: t.tinta}}>
      {lado(p.izq, -1)}{lado(p.der, 1)}
      <div style={{position: 'absolute', left: W / 2 - 6, top: 0, bottom: 0, width: 12, background: '#fff', transform: `scaleY(${k})`}} />
      <div style={{position: 'absolute', left: W / 2, top: n ? 190 : 480, transform: `translate(-50%,-50%) scale(${muelle(f, 8)}) rotate(-6deg)`, fontFamily: TITULAR, fontSize: n ? 120 : 200, color: '#fff', WebkitTextStroke: `16px ${t.tinta}`, paintOrder: 'stroke fill'}}>VS</div>
      {(p.datos ?? []).map((r, i) => {
        if (f < r.entra) return null;
        const q = muelle(f, r.entra, 1.2), y = 330 + i * sep;
        const gana = r.izq === r.der ? 0 : (r.izq > r.der) !== !!r.menos_es_mejor ? -1 : 1;
        const caja = (v: number, g: boolean) => <div style={{minWidth: 150, textAlign: 'center', fontFamily: TITULAR, fontSize: 66, lineHeight: '96px', color: g ? t.tinta : '#fff', background: g ? ORO : t.tinta}}>{num(v)}</div>;
        return (
          <div key={i} style={{position: 'absolute', left: W / 2, top: y, transform: `translateX(-50%) scale(${q})`, display: 'flex', border: `5px solid ${t.tinta}`, borderRadius: 16, overflow: 'hidden', background: t.papel, boxShadow: '0 12px 24px rgba(0,0,0,0.35)'}}>
            {caja(r.izq, gana < 0)}
            <div style={{width: 290, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: LETRA, fontWeight: 900, fontSize: cabe(r.texto, 250, 32), color: t.tinta, whiteSpace: 'nowrap'}}>{r.texto.toUpperCase()}</div>
            {caja(r.der, gana > 0)}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- Trayectoria: carretera con los hitos; el coche avanza hasta cada uno cuando se nombra ----------
export const Trayectoria: React.FC<{p: PlanoTrayectoria; f: number}> = ({p, f}) => {
  const t = useTema();
  const paso = 460, YC = 730;
  let pos = -1.3;
  p.hitos.forEach((h, i) => {
    const ant = i ? i - 1 : -1.3;
    if (f >= h.entra - 14) pos = ant + (i - ant) * suave(f, h.entra - 14, h.entra + 8);
  });
  const cam = Math.max(0, Math.min(Math.max(0, p.hitos.length - 3.3), pos - 1.4)) * paso;
  const X = (i: number) => 420 + i * paso - cam;
  const color = p.hitos[Math.max(0, Math.round(pos))]?.color ?? t.acento;
  return (
    <AbsoluteFill>
      <Fondo />
      <Titulo texto={p.titulo} f={f} />
      <div style={{position: 'absolute', left: 0, right: 0, top: YC - 60, height: 130, background: '#4b4853', borderTop: `8px solid ${t.tinta}`, borderBottom: `8px solid ${t.tinta}`}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: YC + 9, height: 8, backgroundImage: 'linear-gradient(90deg,#fff 55%,transparent 0)', backgroundSize: '110px 8px', backgroundPositionX: -cam}} />
      {p.hitos.map((h, i) => {
        if (f < h.entra - 2) return null;
        const q = muelle(f, h.entra, 1.2);
        return (
          <div key={i} style={{position: 'absolute', left: X(i), top: 0}}>
            <div style={{position: 'absolute', left: -4, top: YC - 60 - 50 * q, width: 8, height: 50 * q, background: t.tinta}} />
            <div style={{position: 'absolute', left: 0, top: YC - 108, transform: `translate(-50%,-100%) scale(${q})`, transformOrigin: '50% 100%', width: 400, background: t.papel, border: `5px solid ${t.tinta}`, borderRadius: 16, overflow: 'hidden', boxShadow: '0 12px 0 rgba(0,0,0,0.18)'}}>
              {h.img ? <div style={{height: 210, background: `${h.color ?? t.acento}33`, paddingTop: 12}}><Imagen img={h.img} style={{objectFit: 'contain', objectPosition: '50% 100%'}} /></div> : null}
              {h.logo ? <div style={{display: 'flex', justifyContent: 'center', padding: '12px 0'}}><Escudo logo={h.logo} w={300} h={110} borde={0} /></div> : null}
              <div style={{background: h.color ?? t.acento, color: '#fff', fontFamily: TITULAR, fontSize: 50, textAlign: 'center', padding: '10px 0 4px', lineHeight: 1}}>{h.anio}</div>
              <div style={{fontFamily: LETRA, fontWeight: 900, fontSize: 31, color: t.tinta, textAlign: 'center', padding: '12px 14px', lineHeight: 1.1}}>{h.texto}</div>
            </div>
            {h.campeon ? <div style={{position: 'absolute', left: 0, top: YC + 106, transform: `translateX(-50%) scale(${muelle(f, h.entra + 8)})`, background: ORO, color: t.tinta, fontFamily: TITULAR, fontSize: 34, padding: '8px 22px 4px', borderRadius: 999, border: `4px solid ${t.tinta}`, whiteSpace: 'nowrap'}}>★ CAMPEÓN</div> : null}
          </div>
        );
      })}
      <div style={{position: 'absolute', left: X(pos) - 95, top: YC - 34, zIndex: 4}}><Vehiculo color={color} largo={190} /></div>
    </AbsoluteFill>
  );
};

// ---------- Palmarés: copas que se encienden una a una con su año ----------
const Copa: React.FC<{on: boolean}> = ({on}) => (
  <svg viewBox="0 0 100 120" width="100%" height="100%" style={{overflow: 'visible'}}>
    <g fill={on ? ORO : 'rgba(0,0,0,0.12)'} stroke={on ? '#1F1B24' : 'rgba(0,0,0,0.2)'} strokeWidth={5} strokeLinejoin="round">
      <path d="M24 20H6c0 26 10 36 24 38M76 20h18c0 26-10 36-24 38" fill="none" />
      <path d="M22 8h56c0 42-8 62-28 66C30 70 22 50 22 8Z" /><path d="M44 72h12v18H44zM30 90h40v10H30zM22 100h56v14H22z" />
    </g>
    {on ? <path d="M33 16c0 22 4 34 10 42" stroke="rgba(255,255,255,0.75)" strokeWidth={6} fill="none" strokeLinecap="round" /> : null}
  </svg>
);
export const Palmares: React.FC<{p: PlanoPalmares; f: number}> = ({p, f}) => {
  const t = useTema();
  const n = p.copas.length, cols = n <= 8 ? n : Math.ceil(n / 2), filas = Math.ceil(n / cols);
  const gx = Math.min(250, 1640 / cols), alto = Math.min(filas > 1 ? 170 : 290, gx * 1.15), fila = alto + 110;
  const ganadas = p.copas.filter((c) => f >= c.entra).length;
  return (
    <AbsoluteFill>
      <Fondo />
      <Titulo texto={p.titulo} f={f} />
      <div style={{position: 'absolute', left: W / 2, top: 355, transform: 'translate(-50%,-50%)', fontFamily: TITULAR, fontSize: 170, color: t.acento, WebkitTextStroke: `12px ${t.tinta}`, paintOrder: 'stroke fill'}}>{ganadas}</div>
      {p.copas.map((c, i) => {
        const r = Math.floor(i / cols), m = Math.min(cols, n - r * cols), x = W / 2 + ((i % cols) - (m - 1) / 2) * gx;
        const on = f >= c.entra, q = on ? muelle(f, c.entra) : 1;
        return (
          <div key={i} style={{position: 'absolute', left: x - gx / 2, top: 740 - (filas * fila) / 2 + r * fila, width: gx, textAlign: 'center'}}>
            <div style={{height: alto, transform: `scale(${on ? 0.7 + 0.3 * q : 0.9})`}}><Copa on={on} /></div>
            <div style={{marginTop: 10, fontFamily: TITULAR, fontSize: 46, lineHeight: 1.1, color: t.tinta, opacity: on ? 1 : 0.25}}>{c.anio}</div>
            {c.texto && on ? <div style={{fontFamily: LETRA, fontWeight: 900, fontSize: 25, color: c.color ?? t.acento}}>{c.texto}</div> : null}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- Velocímetro ----------
export const Velocimetro: React.FC<{p: PlanoVelocimetro; f: number}> = ({p, f}) => {
  const t = useTema();
  const max = p.max ?? 380, R = 350, CX = W / 2, CY = 650;
  const k = suave(f, p.entra, p.entra + (p.dura_subida ?? 34));
  const v = p.valor * k + (k >= 1 ? Math.sin(f * 1.7) * 1.2 : 0); // la aguja vibra al llegar
  const ang = (x: number) => ((-210 + (240 * x) / max) * Math.PI) / 180;
  const P = (r: number, a: number) => `${CX + r * Math.cos(a)} ${CY + r * Math.sin(a)}`;
  const arco = (a: number, b: number, r: number) => `M ${P(r, ang(a))} A ${r} ${r} 0 ${((b - a) / max) * 240 > 180 ? 1 : 0} 1 ${P(r, ang(b))}`;
  const marcas = Array.from({length: Math.floor(max / 20) + 1}, (_, i) => i * 20);
  return (
    <AbsoluteFill>
      <Fondo />
      <Titulo texto={p.titulo} f={f} y={140} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <circle cx={CX} cy={CY} r={R + 46} fill={t.tinta} /><circle cx={CX} cy={CY} r={R + 26} fill="#2b2932" />
        <path d={arco(0, max, R)} stroke="#4a4753" strokeWidth={30} fill="none" />
        {v > 1 ? <path d={arco(0, Math.min(max, v), R)} stroke={t.acento} strokeWidth={30} fill="none" /> : null}
        {marcas.map((m) => (
          <g key={m}>
            <path d={`M ${P(R - 24, ang(m))} L ${P(R - (m % 60 ? 44 : 60), ang(m))}`} stroke="#fff" strokeWidth={m % 60 ? 4 : 8} />
            {m % 60 === 0 ? <text x={CX + (R - 98) * Math.cos(ang(m))} y={CY + (R - 98) * Math.sin(ang(m)) + 12} textAnchor="middle" fill="#fff" fontFamily={LETRA} fontWeight={900} fontSize={34}>{m}</text> : null}
          </g>
        ))}
        <path d={`M ${P(R - 40, ang(v))} L ${P(16, ang(v) + 1.57)} L ${P(16, ang(v) - 1.57)} Z`} fill={t.acento} stroke="#fff" strokeWidth={3} />
        <circle cx={CX} cy={CY} r={30} fill="#fff" />
      </svg>
      <div style={{position: 'absolute', left: W / 2, top: CY + 90, transform: 'translateX(-50%)', textAlign: 'center', color: '#fff', fontFamily: TITULAR, fontSize: 130, lineHeight: 1}}>{Math.round(p.valor * k)}
        <div style={{fontFamily: LETRA, fontWeight: 900, fontSize: 36}}>{p.unidad ?? 'km/h'}</div></div>
    </AbsoluteFill>
  );
};

// ---------- Parrilla: cuadrícula de salida vista desde arriba; un coche remonta (o cae) de un puesto a otro ----------
export const Parrilla: React.FC<{p: PlanoParrilla; f: number}> = ({p, f}) => {
  const t = useTema();
  const n = p.total ?? 20, PASO = 250;
  const k = suave(f, p.cambia, p.cambia + (p.dura_remontada ?? 60));
  const pos = p.de + (p.a - p.de) * k;
  const cam = Math.max(0, pos - 4);
  const X = (q: number) => 1440 - (q - 1 - cam) * PASO;
  const Y = (q: number) => 600 + Math.cos((q - 1) * Math.PI) * 105;
  return (
    <AbsoluteFill>
      <Fondo />
      <Titulo texto={p.titulo} f={f} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 370, height: 460, background: '#4b4853', borderTop: `10px solid ${t.tinta}`, borderBottom: `10px solid ${t.tinta}`, boxSizing: 'border-box'}} />
      {[342, 830].map((y) => <div key={y} style={{position: 'absolute', left: 0, right: 0, top: y, height: 28, backgroundImage: `linear-gradient(90deg,${t.acento} 50%,#fff 0)`, backgroundSize: '125px 28px', backgroundPositionX: cam * PASO}} />)}
      <Cuadros w={56} h={440} lado={28} style={{position: 'absolute', left: X(0) - 60, top: 380}} />
      {Array.from({length: n}, (_, i) => i + 1).map((q) => {
        const x = X(q);
        if (x < -300 || x > W + 300) return null;
        // los adelantados ceden un puesto cuando pasa el nuestro
        let lugar = q;
        if (p.a < p.de && q >= p.a && q < p.de) lugar = q + suave(q - pos, -1, 0);
        if (p.a > p.de && q <= p.a && q > p.de) lugar = q - suave(pos - q, -1, 0);
        return (
          <React.Fragment key={q}>
            <div style={{position: 'absolute', left: x - 110, top: Y(q) - 62, width: 220, height: 124, boxSizing: 'border-box', borderRight: '8px solid #fff', borderTop: '8px solid #fff', borderBottom: '8px solid #fff', opacity: 0.75}} />
            {q !== p.de ? <div style={{position: 'absolute', left: X(lugar) - 85, top: Y(lugar) - 40, zIndex: 2}}><Vehiculo color={['#8d8a96', '#6f7f95', '#a08f7a', '#7d9487'][q % 4]} largo={170} /></div> : null}
            <div style={{position: 'absolute', left: x - 105, top: q % 2 ? 772 : 384, fontFamily: TITULAR, fontSize: 46, lineHeight: 1, color: '#fff', opacity: 0.75}}>{q}</div>
          </React.Fragment>
        );
      })}
      <div style={{position: 'absolute', left: X(pos) - 100, top: interpolate(Math.sin(k * Math.PI), [0, 1], [Y(Math.round(k < 0.5 ? p.de : p.a)), 600]) - 47, zIndex: 4}}><Vehiculo color={p.color ?? t.acento} largo={200} /></div>
      <div style={{position: 'absolute', left: W / 2, top: 890, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 22, fontFamily: TITULAR, fontSize: 92, color: t.tinta, whiteSpace: 'nowrap'}}>
        <span style={{color: t.acento}}>{Math.round(pos)}º</span>{p.nombre ? <span style={{fontSize: 58}}>{p.nombre.toUpperCase()}</span> : null}
      </div>
    </AbsoluteFill>
  );
};
