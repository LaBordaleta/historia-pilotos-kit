import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, OffthreadVideo, staticFile} from 'remotion';
import {Fondo, Grano, H, Imagen, LETRA, TITULAR, W, lineal, muelle, suave, useTema} from './comun';
import {Calendario, Elementos, Etiqueta, Marcas, Rotulos} from './Elementos';
import {Capitulo, Plano, PlanoEscena, PlanoGaleria, PlanoMapa} from './tipos';
import {Suscribir} from './Suscribir';
import {Separador} from './Separador';
import {Circuito, Clasificacion, Duelo, Evolucion, Palmares, Parrilla, Trayectoria, Velocimetro} from './Carreras';
import {Coche, Dorsal, Escuderia, Fichaje, Taquilla, Vestuario, Vitrina} from './Equipos';
import {Barras, CarreraBarras, Cifras, Comparativa, Companeros, Dinero, Porcentaje, Temporada} from './Datos';
import {AntesDespues, Bandera, Cronometro, Cuentas, Estrategia, Fotofinish, Fx, Podio, Portada, Radio, Relaciones, Tiempos, Vinetas} from './Relato';
import {TablaPilotos, TablaConstructores, Distancia, RepartoPuntos, Campeon, Mercado, Contrato, Oficial, Llamada} from './Mundial';
import {Carnet, Escalera, Lesiones, Sancion, Balanza, GranPremio, Hito, Cromos, Maniobra} from './Vida';
import {CON_CABECERA, NUEVOS} from './nuevos';

// planos que llenan la pantalla y no llevan la cabecera del capítulo
const SIN_CABECERA = new Set(['galeria', 'capitulo', 'duelo', 'vestuario', 'fichaje', 'escuderia', 'coche', 'dorsal', 'comparativa', 'radio', 'portada', 'vinetas', 'antes_despues', 'bandera', 'podio', 'tabla_pilotos', 'tabla_constructores', 'campeon', 'contrato', 'oficial', 'lesiones', 'sancion', 'gran_premio', 'hito', 'cromos', 'maniobra']);

export const PlanoVista: React.FC<{p: Plano; cap?: Capitulo; fija?: boolean}> = ({p, cap, fija}) => {
  const f = useCurrentFrame();
  let cuerpo: React.ReactNode;
  if (p.tipo === 'escena') cuerpo = <Escena p={p} f={f} />;
  else if (p.tipo === 'mapa') cuerpo = <Mapa p={p} f={f} />;
  else if (p.tipo === 'galeria') cuerpo = <Galeria p={p} f={f} fija={fija} />;
  else if (p.tipo === 'suscribir') cuerpo = <Suscribir p={p} f={f} />;
  else if (p.tipo === 'capitulo') cuerpo = <Separador p={p} f={f} />;
  else if (p.tipo === 'circuito') cuerpo = <Circuito p={p} f={f} />;
  else if (p.tipo === 'clasificacion') cuerpo = <Clasificacion p={p} f={f} />;
  else if (p.tipo === 'evolucion') cuerpo = <Evolucion p={p} f={f} />;
  else if (p.tipo === 'duelo') cuerpo = <Duelo p={p} f={f} />;
  else if (p.tipo === 'trayectoria') cuerpo = <Trayectoria p={p} f={f} />;
  else if (p.tipo === 'palmares') cuerpo = <Palmares p={p} f={f} />;
  else if (p.tipo === 'velocimetro') cuerpo = <Velocimetro p={p} f={f} />;
  else if (p.tipo === 'parrilla') cuerpo = <Parrilla p={p} f={f} />;
  else if (p.tipo === 'vestuario') cuerpo = <Vestuario p={p} f={f} />;
  else if (p.tipo === 'taquilla') cuerpo = <Taquilla p={p} f={f} />;
  else if (p.tipo === 'fichaje') cuerpo = <Fichaje p={p} f={f} />;
  else if (p.tipo === 'escuderia') cuerpo = <Escuderia p={p} f={f} />;
  else if (p.tipo === 'coche') cuerpo = <Coche p={p} f={f} />;
  else if (p.tipo === 'dorsal') cuerpo = <Dorsal p={p} f={f} />;
  else if (p.tipo === 'vitrina') cuerpo = <Vitrina p={p} f={f} />;
  else if (p.tipo === 'comparativa') cuerpo = <Comparativa p={p} f={f} />;
  else if (p.tipo === 'companeros') cuerpo = <Companeros p={p} f={f} />;
  else if (p.tipo === 'barras') cuerpo = <Barras p={p} f={f} />;
  else if (p.tipo === 'carrera_barras') cuerpo = <CarreraBarras p={p} f={f} />;
  else if (p.tipo === 'temporada') cuerpo = <Temporada p={p} f={f} />;
  else if (p.tipo === 'dinero') cuerpo = <Dinero p={p} f={f} />;
  else if (p.tipo === 'cifras') cuerpo = <Cifras p={p} f={f} />;
  else if (p.tipo === 'porcentaje') cuerpo = <Porcentaje p={p} f={f} />;
  else if (p.tipo === 'podio') cuerpo = <Podio p={p} f={f} />;
  else if (p.tipo === 'tiempos') cuerpo = <Tiempos p={p} f={f} />;
  else if (p.tipo === 'fotofinish') cuerpo = <Fotofinish p={p} f={f} />;
  else if (p.tipo === 'estrategia') cuerpo = <Estrategia p={p} f={f} />;
  else if (p.tipo === 'radio') cuerpo = <Radio p={p} f={f} />;
  else if (p.tipo === 'portada') cuerpo = <Portada p={p} f={f} />;
  else if (p.tipo === 'cuentas') cuerpo = <Cuentas p={p} f={f} />;
  else if (p.tipo === 'relaciones') cuerpo = <Relaciones p={p} f={f} />;
  else if (p.tipo === 'vinetas') cuerpo = <Vinetas p={p} f={f} />;
  else if (p.tipo === 'antes_despues') cuerpo = <AntesDespues p={p} f={f} />;
  else if (p.tipo === 'cronometro') cuerpo = <Cronometro p={p} f={f} />;
  else if (p.tipo === 'bandera') cuerpo = <Bandera p={p} f={f} />;
  else if (p.tipo === 'tabla_pilotos') cuerpo = <TablaPilotos p={p} f={f} />;
  else if (p.tipo === 'tabla_constructores') cuerpo = <TablaConstructores p={p} f={f} />;
  else if (p.tipo === 'distancia') cuerpo = <Distancia p={p} f={f} />;
  else if (p.tipo === 'reparto_puntos') cuerpo = <RepartoPuntos p={p} f={f} />;
  else if (p.tipo === 'campeon') cuerpo = <Campeon p={p} f={f} />;
  else if (p.tipo === 'mercado') cuerpo = <Mercado p={p} f={f} />;
  else if (p.tipo === 'contrato') cuerpo = <Contrato p={p} f={f} />;
  else if (p.tipo === 'oficial') cuerpo = <Oficial p={p} f={f} />;
  else if (p.tipo === 'llamada') cuerpo = <Llamada p={p} f={f} />;
  else if (p.tipo === 'carnet') cuerpo = <Carnet p={p} f={f} />;
  else if (p.tipo === 'escalera') cuerpo = <Escalera p={p} f={f} />;
  else if (p.tipo === 'lesiones') cuerpo = <Lesiones p={p} f={f} />;
  else if (p.tipo === 'sancion') cuerpo = <Sancion p={p} f={f} />;
  else if (p.tipo === 'balanza') cuerpo = <Balanza p={p} f={f} />;
  else if (p.tipo === 'gran_premio') cuerpo = <GranPremio p={p} f={f} />;
  else if (p.tipo === 'hito') cuerpo = <Hito p={p} f={f} />;
  else if (p.tipo === 'cromos') cuerpo = <Cromos p={p} f={f} />;
  else if (p.tipo === 'maniobra') cuerpo = <Maniobra p={p} f={f} />;
  else if (NUEVOS[p.tipo]) { const Nuevo = NUEVOS[p.tipo]; cuerpo = <Nuevo p={p} f={f} />; } // nacidos en cada vídeo: scripts/planos_nuevos.py
  else cuerpo = <Fondo suelo />;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {cuerpo}
      {p.tipo !== 'escena' ? <Marcas marcas={p.marcas} f={f} W={W} H={H} /> : null}
      <Fx fx={p.fx} f={f} />
      <Elementos elems={p.elementos} f={f} />
      <Rotulos rotulos={p.rotulos} f={f} />
      <Calendario fecha={p.fecha} f={f} />
      {p.cabecera !== false && cap && !SIN_CABECERA.has(p.tipo) && (!NUEVOS[p.tipo] || CON_CABECERA.has(p.tipo)) ? <Cabecera cap={cap} /> : null}
    </AbsoluteFill>
  );
};

// Ilustración a pantalla completa con movimiento lento de cámara
const Escena: React.FC<{p: PlanoEscena; f: number}> = ({p, f}) => {
  const k = lineal(f, 0, p.dura);
  const mov = p.mov ?? 'acerca';
  const [fx, fy] = p.foco ?? [0.5, 0.5];
  let esc = 1.04, dx = 0, dy = 0;
  if (mov === 'acerca') esc = interpolate(k, [0, 1], [1.03, 1.16]);
  if (mov === 'aleja') esc = interpolate(k, [0, 1], [1.16, 1.03]);
  if (mov === 'izq') { esc = 1.12; dx = interpolate(k, [0, 1], [70, -70]); }
  if (mov === 'der') { esc = 1.12; dx = interpolate(k, [0, 1], [-70, 70]); }
  if (mov === 'sube') { esc = 1.12; dy = interpolate(k, [0, 1], [45, -45]); }
  if (mov === 'baja') { esc = 1.12; dy = interpolate(k, [0, 1], [-45, 45]); }
  // golpe fuerte: tirón de zoom, temblor que se apaga y destello blanco
  let destello = 0, rojo = 0;
  for (const g of p.golpes ?? []) {
    const t = f - g;
    if (t < 0 || t > 16) continue;
    const q = 1 - t / 16;
    esc += 0.12 * q * q;
    dx += Math.sin(t * 2.9) * 34 * q;
    dy += Math.cos(t * 3.7) * 22 * q;
    destello = Math.max(destello, t < 5 ? 0.7 * (1 - t / 5) : 0);
    rojo = Math.max(rojo, 0.35 * q);
  }
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, transform: `translate(${dx}px, ${dy}px) scale(${esc})`, transformOrigin: `${fx * 100}% ${fy * 100}%`}}>
        {p.video ? <OffthreadVideo src={staticFile(p.video)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} /> : <Imagen img={p.img} style={{objectFit: 'cover'}} />}
        <Marcas marcas={p.marcas} f={f} W={W} H={H} />
      </div>
      <Viñeta />
      {rojo > 0 ? <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(170,0,0,0.9) 100%)', opacity: rojo}} /> : null}
      {destello > 0 ? <div style={{position: 'absolute', inset: 0, background: '#fff', opacity: destello}} /> : null}
    </AbsoluteFill>
  );
};

const Viñeta: React.FC = () => (
  <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 60%, rgba(0,0,0,0.28) 100%)'}} />
);

// Satélite: viaja del nivel más lejano al más cercano. Cada nivel está 4 veces más cerca que el anterior y
// comparte el centro, así que el siguiente se dibuja encima, cada vez más grande, hasta cubrir la pantalla.
const Mapa: React.FC<{p: PlanoMapa; f: number}> = ({p, f}) => {
  const t = useTema();
  const n = p.niveles.length;
  const k = suave(f, p.zoom[0], p.zoom[1]);
  const S = Math.pow(4, k * (n - 1)) * (1 + lineal(f, p.zoom[1], p.dura) * 0.06);
  const capas = p.niveles.map((img, i) => {
    const e = S / Math.pow(4, i); // escala de este nivel
    if (e < 0.25 || (i < n - 1 && e > 4.2)) return null;
    const op = i === 0 ? 1 : lineal(e, 0.3, 0.6);
    const ancho = W * 1.25, alto = (ancho * img.h) / img.w;
    return (
      <div key={i} style={{position: 'absolute', left: W / 2 - ancho / 2, top: H / 2 - alto / 2, width: ancho, height: alto, transform: `scale(${e})`, opacity: op}}>
        <Imagen img={img} style={{objectFit: 'cover'}} />
      </div>
    );
  });
  // Puntos y rutas: en píxeles del último nivel, que se ve a escala Sfinal
  const ult = p.niveles[n - 1];
  const sUlt = S / Math.pow(4, n - 1);
  const escPx = ((W * 1.25) / ult.w) * sUlt;
  const aPantalla = (x: number, y: number) => [W / 2 + (x - ult.w / 2) * escPx, H / 2 + (y - ult.h / 2) * escPx];
  return (
    <AbsoluteFill style={{background: '#0b2a3d'}}>
      {capas}
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.35) 100%)'}} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {(p.rutas ?? []).map((r, i) => {
          if (f < r.entra) return null;
          const [x1, y1] = aPantalla(...r.de), [x2, y2] = aPantalla(...r.a);
          const cx = (x1 + x2) / 2, cy = Math.min(y1, y2) - Math.abs(x2 - x1) * 0.28 - 40;
          const d = `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`;
          const prog = suave(f, r.entra, r.entra + r.dura);
          return (
            <g key={i}>
              <path d={d} stroke="rgba(0,0,0,0.35)" strokeWidth={13} fill="none" pathLength={1} strokeDasharray={`${prog} 1`} strokeLinecap="round" transform="translate(0,6)" />
              <path d={d} stroke={t.papel} strokeWidth={10} fill="none" pathLength={1} strokeDasharray={`${prog} 1`} strokeLinecap="round" />
              <path d={d} stroke={t.acento} strokeWidth={5} fill="none" pathLength={1} strokeDasharray={`${prog} 1`} strokeLinecap="round" />
            </g>
          );
        })}
      </svg>
      {(p.puntos ?? []).map((pt, i) => {
        if (f < pt.entra) return null;
        const [x, y] = aPantalla(pt.x, pt.y);
        const q = muelle(f, pt.entra);
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y}}>
            <div style={{position: 'absolute', left: -32, top: -82 - (1 - q) * 120, width: 64, height: 82, opacity: Math.min(1, q * 2)}}>
              <svg viewBox="0 0 64 82" width={64} height={82}>
                <path d="M32 80 C32 80 4 46 4 30 A28 28 0 1 1 60 30 C60 46 32 80 32 80Z" fill={t.acento} stroke={t.tinta} strokeWidth={5} />
                <circle cx={32} cy={30} r={11} fill={t.papel} />
              </svg>
            </div>
            <div style={{position: 'absolute', left: 0, top: 0, width: 24, height: 10, marginLeft: -12, marginTop: -5, borderRadius: '50%', background: 'rgba(0,0,0,0.35)', transform: `scale(${q})`}} />
            {pt.texto ? <Etiqueta texto={pt.texto} p={muelle(f, pt.entra + 6)} y={18} x="0px" /> : null}
          </div>
        );
      })}
      {(p.rutas ?? []).map((r, i) => {
        if (f < r.entra || !r.icono) return null;
        const prog = suave(f, r.entra, r.entra + r.dura);
        const [x1, y1] = aPantalla(...r.de), [x2, y2] = aPantalla(...r.a);
        const cx = (x1 + x2) / 2, cy = Math.min(y1, y2) - Math.abs(x2 - x1) * 0.28 - 40;
        const u = prog;
        const x = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * cx + u * u * x2;
        const y = (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * cy + u * u * y2;
        const tx = 2 * (1 - u) * (cx - x1) + 2 * u * (x2 - cx), ty = 2 * (1 - u) * (cy - y1) + 2 * u * (y2 - cy);
        const ang = (Math.atan2(ty, tx) * 180) / Math.PI;
        return (
          <div key={'i' + i} style={{position: 'absolute', left: x - 60, top: y - 60, width: 120, height: 120, transform: `rotate(${ang}deg)`}}>
            <Imagen img={r.icono} style={{objectFit: 'contain'}} />
          </div>
        );
      })}
      {p.credito ? (
        <div style={{position: 'absolute', right: 18, bottom: 10, fontFamily: LETRA, fontWeight: 800, fontSize: 15, color: 'rgba(255,255,255,0.75)'}}>{p.credito}</div>
      ) : null}
    </AbsoluteFill>
  );
};

// Galería de todos los protagonistas: el que viene crece al centro y los demás se apagan
export const ESPERA = 60; // fotogramas con la galería entera antes de acercarse al protagonista
const Galeria: React.FC<{p: PlanoGaleria; f: number; fija?: boolean}> = ({p, f, fija}) => {
  const t = useTema();
  const n = p.retratos.length;
  const cols = n <= 8 ? n : Math.ceil(n / 2);
  const filas = Math.ceil(n / cols);
  const gx = Math.min(330, 1700 / cols);
  const lado = Math.min(270, gx - 34);
  const altoFila = lado + 70;
  const y0 = H / 2 - (filas * altoFila) / 2;
  const foco = p.foco;
  const espera = fija ? 26 : ESPERA; // ya llevaba un rato en pantalla
  // 2 s con la galería entera y luego crece el que viene
  const k = foco >= 0 ? suave(f, espera, espera + 24) : 0;
  return (
    <AbsoluteFill>
      <Fondo />
      {p.retratos.map((r, i) => {
        const fila = Math.floor(i / cols), col = i % cols;
        const enFila = Math.min(cols, n - fila * cols);
        const x0 = W / 2 - (enFila * gx) / 2 + col * gx + gx / 2;
        const yy = y0 + fila * altoFila + lado / 2;
        const entra = fija ? 1 : muelle(f, Math.min(i * 2, 16)); // fija: la galería ya estaba en pantalla
        const esFoco = i === foco;
        const x = esFoco ? interpolate(k, [0, 1], [x0, W / 2]) : x0;
        const y = esFoco ? interpolate(k, [0, 1], [yy, H / 2 - 40]) : yy;
        const esc = esFoco ? interpolate(k, [0, 1], [1, 2.3]) : 1 - k * 0.1;
        const op = esFoco || foco < 0 ? 1 : 1 - k * 0.75;
        const cara = lado * esc;
        return (
          <div key={i} style={{position: 'absolute', left: x - cara / 2, top: y - cara / 2, width: cara, height: cara, transform: `scale(${entra})`, opacity: op, zIndex: esFoco ? 5 : 1}}>
            <div style={{width: '100%', height: '100%', borderRadius: 22, background: t.papel, border: `${esFoco ? 7 : 5}px solid ${esFoco ? t.acento : t.tinta}`, overflow: 'hidden',
              boxShadow: '0 12px 26px rgba(0,0,0,0.25)', filter: !esFoco && k > 0.2 ? 'grayscale(1)' : undefined}}>
              <Imagen img={r.img} style={{objectFit: 'cover'}} />
            </div>
            <div style={{position: 'absolute', left: '50%', top: cara + 8, width: esFoco ? interpolate(k, [0, 1], [gx - 14, 900]) : gx - 14, transform: 'translateX(-50%)',
              textAlign: 'center', lineHeight: 1.05, fontFamily: LETRA, fontWeight: 900, fontSize: esFoco ? interpolate(k, [0, 1], [20, 44]) : 20, color: t.tinta,
              opacity: esFoco ? 1 : 1 - k, zIndex: 6}}>
              <span style={esFoco && k > 0.3 ? {background: t.papel, border: `4px solid ${t.tinta}`, borderRadius: 14, padding: '2px 18px'} : undefined}>{r.nombre.toUpperCase()}</span>
            </div>
          </div>
        );
      })}
      {foco >= 0 && p.numero ? (
        <div style={{position: 'absolute', left: W / 2, top: 120, transform: `translateX(-50%) scale(${muelle(f, espera + 14)})`, fontFamily: TITULAR, fontSize: 64, color: t.papel,
          background: t.acento, border: `5px solid ${t.tinta}`, borderRadius: 16, padding: '4px 30px 0'}}>{p.numero}</div>
      ) : null}
      {foco >= 0 && p.anios ? (
        <div style={{position: 'absolute', left: W / 2, top: 900, transform: `translateX(-50%) scale(${muelle(f, espera + 22)})`, fontFamily: LETRA, fontWeight: 900, fontSize: 40, color: t.tinta}}>{p.anios}</div>
      ) : null}
    </AbsoluteFill>
  );
};

// Ficha del protagonista arriba a la izquierda: cara, nombre y años
export const Cabecera: React.FC<{cap: Capitulo}> = ({cap}) => {
  const t = useTema();
  return (
    <div style={{position: 'absolute', left: 36, top: 30, display: 'flex', alignItems: 'center', gap: 16, background: t.papel, border: `4px solid ${t.tinta}`, borderRadius: 999,
      padding: '6px 28px 6px 6px', boxShadow: '0 8px 0 rgba(0,0,0,0.18)'}}>
      {cap.avatar ? (
        <div style={{width: 74, height: 74, borderRadius: '50%', overflow: 'hidden', border: `3px solid ${t.tinta}`, background: t.fondo}}>
          <Imagen img={cap.avatar} style={{objectFit: 'cover'}} />
        </div>
      ) : null}
      <div style={{display: 'flex', flexDirection: 'column', lineHeight: 1}}>
        <div style={{fontFamily: TITULAR, fontSize: 38, color: t.tinta, letterSpacing: 1}}>{cap.nombre.toUpperCase()}</div>
        {cap.anios ? <div style={{fontFamily: LETRA, fontWeight: 900, fontSize: 22, color: t.acento, marginTop: 4}}>{cap.anios}</div> : null}
      </div>
    </div>
  );
};

export {Grano};
