// Comparativas y datos: comparativa, compañeros, barras por año, carrera de barras, temporada, dinero, cifras y porcentaje.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Fondo, H, LETRA, TITULAR, W, azar, lineal, muelle, suave, useTema} from './comun';
import {Cara, Escudo, ORO, Titulo, cabe, fmt, sobre} from './Piezas';
import {PlanoBarras, PlanoCarreraBarras, PlanoCifras, PlanoComparativa, PlanoCompaneros, PlanoDinero, PlanoPorcentaje, PlanoTemporada} from './tipos';

// ---------- Comparativa: barras enfrentadas, una fila por dato ----------
export const Comparativa: React.FC<{p: PlanoComparativa; f: number}> = ({p, f}) => {
  const t = useTema();
  const n = p.metricas.length, alto = Math.min(150, 620 / n), y0 = 400 + (620 - alto * n) / 2, k = muelle(f, 0, 1.3), A = 600, C = 190;
  const cab = (q: PlanoComparativa['izq'], s: 1 | -1) => (
    <div style={{position: 'absolute', top: 150, [s < 0 ? 'left' : 'right']: 110 - (1 - k) * 900, display: 'flex', flexDirection: s < 0 ? 'row' : 'row-reverse', alignItems: 'center', gap: 26}}>
      <Cara img={q.img} nombre={q.nombre} color={q.color} lado={230} />
      <div style={{display: 'flex', flexDirection: 'column', alignItems: s < 0 ? 'flex-start' : 'flex-end', gap: 12}}>
        <div style={{fontFamily: TITULAR, fontSize: cabe(q.nombre, 450, 82), lineHeight: 1, color: t.tinta, whiteSpace: 'nowrap'}}>{q.nombre.toUpperCase()}</div>
        {q.logo ? <Escudo logo={q.logo} w={230} h={96} /> : null}
      </div>
    </div>
  );
  return (
    <AbsoluteFill>
      <Fondo />
      <Titulo texto={p.titulo} f={f} y={40} />
      {cab(p.izq, -1)}{cab(p.der, 1)}
      {p.metricas.map((m, i) => {
        if (f < m.entra) return null;
        const g = suave(f, m.entra + 3, m.entra + 26), max = Math.max(m.izq, m.der, 1e-6), y = y0 + i * alto;
        const gana = m.izq === m.der ? 0 : (m.izq > m.der) !== !!m.menos_es_mejor ? -1 : 1;
        const barra = (v: number, q: PlanoComparativa['izq'], s: 1 | -1) => {
          const w = Math.max(14, (v / max) * A * g), dentro = w > 200;
          return (
            <div style={{position: 'absolute', top: 0, bottom: 0, [s < 0 ? 'right' : 'left']: W / 2 + C, width: w, boxSizing: 'border-box', background: q.color, border: `5px solid ${t.tinta}`, borderRadius: s < 0 ? '14px 0 0 14px' : '0 14px 14px 0', opacity: gana === s || !gana ? 1 : 0.55}}>
              <div style={{position: 'absolute', top: 0, bottom: 0, [s < 0 ? 'left' : 'right']: dentro ? 22 : undefined, [s < 0 ? 'right' : 'left']: dentro ? undefined : w + 10, display: 'flex', alignItems: 'center', fontFamily: TITULAR, fontSize: Math.min(64, alto * 0.5), color: dentro ? sobre(q.color) : t.tinta, whiteSpace: 'nowrap'}}>
                {gana === s ? <span style={{color: ORO, WebkitTextStroke: `8px ${t.tinta}`, paintOrder: 'stroke fill', marginRight: 10}}>★</span> : null}{fmt(Number.isInteger(v) ? Math.round(v * g) : v * g)}{m.unidad ? <span style={{fontSize: '0.55em', marginLeft: 8}}>{m.unidad}</span> : null}
              </div>
            </div>
          );
        };
        return (
          <div key={i} style={{position: 'absolute', left: 0, width: W, top: y, height: alto - 24}}>
            {barra(m.izq, p.izq, -1)}{barra(m.der, p.der, 1)}
            <div style={{position: 'absolute', left: W / 2 - C, width: 2 * C, top: 0, bottom: 0, background: t.tinta, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily: LETRA, fontWeight: 900, fontSize: cabe(m.texto, 370, 36), transform: `scale(${muelle(f, m.entra)})`, borderRadius: 10}}>{m.texto.toUpperCase()}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- Compañeros: marcador contra cada compañero de equipo ----------
export const Companeros: React.FC<{p: PlanoCompaneros; f: number}> = ({p, f}) => {
  const t = useTema();
  const n = p.rivales.length, alto = Math.min(150, 760 / n), y0 = 270 + (760 - alto * n) / 2;
  return (
    <AbsoluteFill>
      <Fondo />
      <Titulo texto={p.titulo} f={f} />
      <div style={{position: 'absolute', left: 90 - (1 - muelle(f, 0, 1.3)) * 700, top: 400, width: 380, textAlign: 'center'}}>
        <Cara img={p.img} nombre={p.nombre} color={p.color} lado={380} /><div style={{fontFamily: TITULAR, fontSize: cabe(p.nombre, 380, 76), color: t.tinta, marginTop: 16}}>{p.nombre.toUpperCase()}</div>
      </div>
      {p.rivales.map((r, i) => {
        if (f < r.entra) return null;
        const g = suave(f, r.entra + 4, r.entra + 24), parte = 0.5 + (r.gana / Math.max(1, r.gana + r.pierde) - 0.5) * g, h = alto - 22, c = r.color ?? '#8d8a96';
        return (
          <div key={i} style={{position: 'absolute', left: 540 + (1 - muelle(f, r.entra, 1.4)) * 1400, top: y0 + i * alto, width: 1300, height: h, display: 'flex', alignItems: 'center', gap: 18}}>
            <div style={{flex: 1, height: '100%', boxSizing: 'border-box', border: `5px solid ${t.tinta}`, borderRadius: 14, overflow: 'hidden', display: 'flex', fontFamily: TITULAR, fontSize: h * 0.56}}>
              <div style={{width: `${parte * 100}%`, background: p.color, color: sobre(p.color), display: 'flex', alignItems: 'center', paddingLeft: 24, boxSizing: 'border-box'}}>{r.gana}</div>
              <div style={{flex: 1, background: '#b9b5bf', color: t.tinta, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 24, borderLeft: `5px solid ${t.tinta}`}}>{r.pierde}</div>
            </div>
            <Cara img={r.img} nombre={r.nombre} color={c} lado={h} />
            <div style={{width: 330}}><div style={{fontFamily: TITULAR, fontSize: cabe(r.nombre, 330, 50), lineHeight: 1, color: t.tinta, whiteSpace: 'nowrap'}}>{r.nombre.toUpperCase()}</div>{r.anios ? <div style={{fontFamily: LETRA, fontWeight: 900, fontSize: 28, color: t.tinta, opacity: 0.65}}>{r.anios}</div> : null}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- Barras por año, pintadas del equipo de cada temporada, con su logo debajo ----------
export const Barras: React.FC<{p: PlanoBarras; f: number}> = ({p, f}) => {
  const t = useTema();
  const n = p.barras.length, X0 = 130, w = (W - 2 * X0) / n, Y1 = 830, max = Math.max(...p.barras.map((b) => b.valor), 1);
  const clave = (b: PlanoBarras['barras'][0]) => b.logo?.src ?? b.nombre ?? b.color;
  const grupos: {de: number; a: number}[] = [];
  p.barras.forEach((b, i) => { const g = grupos[grupos.length - 1]; if (g && clave(p.barras[g.de]) === clave(b)) g.a = i; else grupos.push({de: i, a: i}); });
  return (
    <AbsoluteFill>
      <Fondo />
      <Titulo texto={p.titulo} f={f} />
      <div style={{position: 'absolute', left: X0 - 20, right: X0 - 20, top: Y1, height: 8, background: t.tinta}} />
      {p.barras.map((b, i) => {
        const g = muelle(f, b.entra, 1.5), h = (b.valor / max) * 480 * g, c = b.color ?? t.acento;
        return f < b.entra ? null : (
          <div key={i} style={{position: 'absolute', left: X0 + i * w, width: w, top: 0, height: H, textAlign: 'center'}}>
            <div style={{position: 'absolute', left: w * 0.1, right: w * 0.1, top: Y1 - h, height: h, background: c, border: b.valor ? `${Math.min(5, w * 0.06)}px solid ${t.tinta}` : undefined, boxSizing: 'border-box', borderRadius: '10px 10px 0 0', boxShadow: b.destaca ? `0 0 0 6px ${ORO}` : undefined}} />
            <div style={{position: 'absolute', left: -20, right: -20, top: Y1 - h - Math.min(72, w * 0.8), fontFamily: TITULAR, fontSize: Math.min(62, w * 0.6), color: t.tinta}}>{Math.round(b.valor * Math.min(1, g))}</div>
            <div style={{position: 'absolute', left: -20, right: -20, top: Y1 + 18, fontFamily: TITULAR, fontSize: Math.min(40, w * 0.42), color: t.tinta}}>{b.anio}</div>
          </div>
        );
      })}
      {grupos.map((g, i) => {
        const b = p.barras[g.de], m = g.a - g.de + 1, ew = Math.min(230, m * w - 10);
        return (b.logo || b.nombre) && f >= b.entra ? <Escudo key={i} logo={b.logo} nombre={b.nombre} w={ew} h={Math.min(104, ew * 0.6)} borde={4} style={{position: 'absolute', left: X0 + (g.de + m / 2) * w - ew / 2, top: Y1 + 82, transform: `scale(${muelle(f, b.entra)})`, padding: 8, boxShadow: `0 0 0 5px ${b.color ?? t.acento}`}} /> : null;
      })}
      {p.unidad ? <div style={{position: 'absolute', right: 130, top: 230, fontFamily: LETRA, fontWeight: 900, fontSize: 32, color: t.tinta, opacity: 0.6}}>{p.unidad}</div> : null}
    </AbsoluteFill>
  );
};

// ---------- Carrera de barras: el ranking se reordena año a año ----------
export const CarreraBarras: React.FC<{p: PlanoCarreraBarras; f: number}> = ({p, f}) => {
  const t = useTema();
  const m = p.etiquetas.length, u = lineal(f, p.dibuja[0], p.dibuja[1]) * (m - 1), i0 = Math.min(Math.floor(u), m - 2), r = u - i0;
  const val = (s: PlanoCarreraBarras['series'][0], x: number) => s.valores[Math.max(0, Math.min(m - 1, x))];
  const puesto = (x: number) => { const o = p.series.map((_, i) => i).sort((a, b) => val(p.series[b], x) - val(p.series[a], x) || a - b); return p.series.map((_, i) => o.indexOf(i)); };
  const a = puesto(i0), b = puesto(i0 + 1), ahora = p.series.map((s) => val(s, i0) + (val(s, i0 + 1) - val(s, i0)) * r);
  const max = Math.max(...ahora, 1), vis = Math.min(7, p.series.length), alto = Math.min(130, 740 / vis);
  return (
    <AbsoluteFill>
      <Fondo />
      <Titulo texto={p.titulo} f={f} />
      <div style={{position: 'absolute', right: 90, bottom: 40, fontFamily: TITULAR, fontSize: 210, lineHeight: 1, color: t.tinta, opacity: 0.16}}>{p.etiquetas[Math.round(u)]}</div>
      {p.series.map((s, i) => {
        const pos = a[i] + (b[i] - a[i]) * suave(r, 0.3, 1);
        if (pos > vis - 0.4) return null;
        const h = alto - 20, w = 260 + (ahora[i] / max) * 1000;
        return (
          <div key={i} style={{position: 'absolute', left: 120 - (1 - muelle(f, pos < vis ? a[i] * 3 : 0, 1.4)) * 1500, top: 270 + pos * alto, height: h, display: 'flex', alignItems: 'center', gap: 18, zIndex: s.destaca ? 3 : 1}}>
            <div style={{width: w, height: h, boxSizing: 'border-box', background: s.color, border: `5px solid ${t.tinta}`, borderRadius: 14, display: 'flex', alignItems: 'center', gap: 18, paddingLeft: 6, boxShadow: s.destaca ? `0 0 0 6px ${ORO}` : '0 8px 0 rgba(0,0,0,0.16)', fontFamily: TITULAR, fontSize: Math.min(50, h * 0.46), color: sobre(s.color), overflow: 'hidden', whiteSpace: 'nowrap'}}>
              {s.img ? <Cara img={s.img} nombre={s.nombre} color={s.color} lado={h - 22} /> : s.logo ? <Escudo logo={s.logo} w={h * 1.5} h={h - 24} borde={3} /> : <span style={{width: 8}} />}{s.nombre.toUpperCase()}
            </div>
            <div style={{fontFamily: TITULAR, fontSize: Math.min(64, h * 0.6), color: t.tinta}}>{Math.round(ahora[i])}<span style={{fontFamily: LETRA, fontWeight: 900, fontSize: 24, marginLeft: 10, opacity: 0.6}}>{p.unidad}</span></div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- Temporada: una casilla por carrera con el resultado ----------
export const Temporada: React.FC<{p: PlanoTemporada; f: number}> = ({p, f}) => {
  const t = useTema();
  const n = p.carreras.length, cols = n <= 6 ? n : n <= 18 ? Math.ceil(n / 2) : 8, filas = Math.ceil(n / cols), w = Math.min(240, 1700 / cols), h = Math.min(200, 660 / filas);
  const color = (v: number | string) => (typeof v === 'string' ? '#5b5764' : v === 1 ? ORO : v === 2 ? '#C9CDD3' : v === 3 ? '#D08B4C' : v <= 10 ? '#3C9D62' : '#8d8a96');
  const ya = p.carreras.filter((c) => f >= c.entra), cuenta = (g: (v: number | string) => boolean) => ya.filter((c) => g(c.puesto)).length;
  const resumen: [string, number, string][] = [['VICTORIAS', cuenta((v) => v === 1), ORO], ['PODIOS', cuenta((v) => typeof v === 'number' && v <= 3), '#D08B4C'], ['ABANDONOS', cuenta((v) => typeof v === 'string'), '#5b5764']];
  return (
    <AbsoluteFill>
      <Fondo />
      <Titulo texto={p.titulo} f={f} />
      {p.carreras.map((c, i) => {
        const k = muelle(f, c.entra, 1.2), fila = Math.floor(i / cols), m = Math.min(cols, n - fila * cols), col = color(c.puesto), on = f >= c.entra;
        return (
          <div key={i} style={{position: 'absolute', left: W / 2 + ((i % cols) - m / 2) * w + 8, top: 250 + (660 - filas * h) / 2 + fila * h, width: w - 16, height: h - 16, boxSizing: 'border-box', borderRadius: 14, border: `5px solid ${on ? t.tinta : 'rgba(0,0,0,0.15)'}`, background: on ? col : 'rgba(0,0,0,0.05)', color: sobre(col), textAlign: 'center', transform: `scale(${on ? 0.6 + 0.4 * k : 1})`, overflow: 'hidden'}}>
            {on ? <div style={{height: h - 66, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: TITULAR, fontSize: typeof c.puesto === 'string' ? cabe(c.puesto, w - 50, 60) : h * 0.5}}>{typeof c.puesto === 'number' ? `${c.puesto}º` : c.puesto}</div> : <div style={{height: h - 66}} />}
            <div style={{background: on ? t.tinta : 'transparent', color: on ? '#fff' : t.tinta, fontFamily: LETRA, fontWeight: 900, height: 40, lineHeight: '40px', fontSize: cabe(c.nombre, w - 30, 27)}}>{c.nombre}</div>
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 44, display: 'flex', justifyContent: 'center', gap: 60, opacity: lineal(f, 6, 14)}}>
        {resumen.map(([r, v, c]) => <div key={r} style={{display: 'flex', alignItems: 'center', gap: 16, fontFamily: TITULAR, color: t.tinta, fontSize: 40}}><div style={{width: 34, height: 34, borderRadius: 8, background: c, border: `4px solid ${t.tinta}`}} />{r}<span style={{fontSize: 74}}>{v}</span></div>)}
      </div>
    </AbsoluteFill>
  );
};

// ---------- Dinero: columnas de billetes que crecen con el contador ----------
export const Dinero: React.FC<{p: PlanoDinero; f: number}> = ({p, f}) => {
  const t = useTema();
  const n = p.filas.length, w = Math.min(460, 1700 / n), max = Math.max(...p.filas.map((r) => r.valor), 1e-6), BILLETES = 22;
  return (
    <AbsoluteFill>
      <Fondo />
      <Titulo texto={p.titulo} f={f} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 230, background: t.tinta}} />
      {p.filas.map((r, i) => {
        if (f < r.entra) return null;
        const g = suave(f, r.entra, r.entra + 30), b = Math.max(1, Math.round((r.valor / max) * BILLETES)), ve = Math.ceil(b * g), x = W / 2 + (i - (n - 1) / 2) * w;
        return (
          <div key={i} style={{position: 'absolute', left: x - w / 2, width: w, top: 0, height: H}}>
            {Array.from({length: ve}, (_, j) => (
              <div key={j} style={{position: 'absolute', left: '50%', top: 806 - j * 20, width: w * 0.62, height: 42, marginLeft: -w * 0.31 + (azar(i * 50 + j) - 0.5) * 18, background: j % 2 ? '#4FA66A' : '#5DB87A', border: '4px solid #1c4a2c', borderRadius: 8, boxSizing: 'border-box', display: 'flex', justifyContent: 'center'}}>
                <div style={{width: '26%', background: '#e9f5dd', borderLeft: '3px solid #1c4a2c', borderRight: '3px solid #1c4a2c'}} />
              </div>
            ))}
            <div style={{position: 'absolute', left: -30, right: -30, top: 806 - ve * 20 - 70, textAlign: 'center', fontFamily: TITULAR, fontSize: 96, lineHeight: 1, color: t.tinta, WebkitTextStroke: `10px ${t.papel}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>{fmt(Number.isInteger(r.valor) ? Math.round(r.valor * g) : r.valor * g)}<span style={{fontSize: 44, marginLeft: 10}}>{p.unidad ?? 'M$'}</span></div>
            <div style={{position: 'absolute', left: 10, right: 10, bottom: 18, height: 190, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12}}>
              {r.logo ? <Escudo logo={r.logo} w={220} h={100} /> : r.img ? <Cara img={r.img} nombre={r.nombre} color={r.color ?? t.acento} lado={110} /> : null}
              <div style={{fontFamily: TITULAR, fontSize: cabe(r.nombre, w - 30, 46), lineHeight: 1, color: '#fff', whiteSpace: 'nowrap'}}>{r.nombre.toUpperCase()}</div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- Cifras: 2 a 4 contadores grandes ----------
export const Cifras: React.FC<{p: PlanoCifras; f: number}> = ({p, f}) => {
  const t = useTema();
  const n = p.cifras.length, cols = n === 4 ? 2 : n, filas = Math.ceil(n / cols), w = Math.min(780, 1720 / cols), h = filas > 1 ? 370 : 560;
  return (
    <AbsoluteFill>
      <Fondo />
      <Titulo texto={p.titulo} f={f} />
      {p.cifras.map((c, i) => {
        if (f < c.entra) return null;
        const g = suave(f, c.entra + 2, c.entra + 28), k = muelle(f, c.entra, 1.1), col = c.color ?? t.acento;
        const s = (c.antes ?? '') + fmt(Number.isInteger(c.valor) ? Math.round(c.valor * g) : c.valor * g), fin = (c.antes ?? '') + fmt(c.valor) + (c.unidad ? ' ' + c.unidad : '');
        return (
          <div key={i} style={{position: 'absolute', left: W / 2 + ((i % cols) - cols / 2) * w + 18, top: 640 - (filas * h) / 2 + Math.floor(i / cols) * h + 14, width: w - 36, height: h - 28, boxSizing: 'border-box', transform: `scale(${k}) rotate(${(i % 2 ? 1 : -1) * 1.2}deg)`, background: col, border: `8px solid ${t.tinta}`, borderRadius: 28, boxShadow: '0 18px 0 rgba(0,0,0,0.2)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: sobre(col)}}>
            {c.logo ? <Escudo logo={c.logo} w={Math.min(260, w * 0.5)} h={100} style={{marginBottom: 14}} /> : null}
            <div style={{fontFamily: TITULAR, fontSize: cabe(fin, w - 80, filas > 1 ? 190 : 260), lineHeight: 1, whiteSpace: 'nowrap'}}>{s}{c.unidad ? <span style={{fontSize: '0.5em', marginLeft: 12}}>{c.unidad}</span> : null}</div>
            <div style={{fontFamily: LETRA, fontWeight: 900, fontSize: cabe(c.texto, w * 1.02, 50), marginTop: 12, textAlign: 'center'}}>{c.texto.toUpperCase()}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- Porcentaje: anillo que se llena y parrilla de casillas ----------
export const Porcentaje: React.FC<{p: PlanoPorcentaje; f: number}> = ({p, f}) => {
  const t = useTema();
  const k = suave(f, p.entra, p.entra + 36), u = p.parte / Math.max(1, p.total), R = 290, L = 2 * Math.PI * R;
  const cuadros = p.total <= 100, cols = Math.ceil(Math.sqrt(p.total * 1.35)), lado = cuadros ? Math.min(104, 840 / cols, 560 / Math.ceil(p.total / cols)) : 0;
  return (
    <AbsoluteFill>
      <Fondo />
      <Titulo texto={p.titulo} f={f} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(${cuadros || p.img ? 530 : 960},600) rotate(-90)`} fill="none">
          <circle r={R} stroke={t.tinta} strokeWidth={112} /><circle r={R} stroke="#fff" strokeWidth={94} /><circle r={R} stroke={t.acento} strokeWidth={94} strokeDasharray={`${L * u * k} ${L}`} />
        </g>
      </svg>
      <div style={{position: 'absolute', left: cuadros || p.img ? 530 : 960, top: 600, transform: 'translate(-50%,-50%)', fontFamily: TITULAR, fontSize: 180, color: t.tinta}}>{Math.round(u * 100 * k)}<span style={{fontSize: 90}}>%</span></div>
      {cuadros ? Array.from({length: p.total}, (_, i) => {
        const on = i < Math.round(p.parte * k);
        return <div key={i} style={{position: 'absolute', left: 980 + (i % cols) * lado, top: 590 - (Math.ceil(p.total / cols) * lado) / 2 + Math.floor(i / cols) * lado, width: lado - 8, height: lado - 8, boxSizing: 'border-box', borderRadius: 8, background: on ? t.acento : 'rgba(0,0,0,0.1)', border: on ? `${Math.max(2, lado * 0.05)}px solid ${t.tinta}` : undefined}} />;
      }) : p.img ? <Cara img={p.img} nombre="" color={t.acento} lado={560} style={{position: 'absolute', left: 1130, top: 300}} /> : null}
      <div style={{position: 'absolute', left: cuadros || p.img ? 960 : 0, right: cuadros || p.img ? 60 : 0, top: 900, textAlign: 'center', fontFamily: TITULAR, fontSize: cabe(p.texto, 880, 66), color: t.tinta, transform: `scale(${muelle(f, p.entra + 8)})`}}>{p.texto.toUpperCase()}</div>
    </AbsoluteFill>
  );
};
