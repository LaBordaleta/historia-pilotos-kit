import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {Fondo, H, Imagen, LETRA, TITULAR, W, azar, lineal, muelle, suave, useTema} from './comun';
import {PlanoSuscribir} from './tipos';

// Pausa de suscripción a mitad de vídeo: titular, fila de bustos, botón rojo que el cursor pulsa (pasa a «suscrito»
// con confeti) y campana que suena. clic y campana son fotogramas relativos al plano.
const ROJO = '#E3262F';

export const Suscribir: React.FC<{p: PlanoSuscribir; f: number}> = ({p, f}) => {
  const t = useTema();
  const clic = p.clic, campana = p.campana;
  const [txtBoton, txtSuscrito] = p.boton ?? ['SUSCRIBIRSE', 'SUSCRITO'];
  const suscrito = f >= clic;

  // Titular: entra con rebote y late suave
  const eTit = muelle(f, 0);
  const late = 1 + 0.025 * Math.sin(f / 7);

  // Tarjeta con botón y campana
  const eTarj = muelle(f, 8);
  const cx = W / 2, cy = 560;
  const bAncho = 620, bAlto = 150;
  const bx = cx - 90, by = cy; // centro del botón
  const kx = cx + 330, ky = cy; // centro de la campana
  // pulsación del botón
  const pulsa = f >= clic - 3 && f < clic + 6 ? interpolate(f, [clic - 3, clic, clic + 6], [1, 0.9, 1]) : 1;
  const tras = muelle(f, clic, 0.8);
  const brillo = suscrito ? 0 : 0.5 + 0.5 * Math.sin(f / 5);

  // Cursor: entra desde abajo a la derecha, va al botón, pulsa; luego a la campana, pulsa; se va
  const ida = suave(f, Math.max(12, clic - 30), clic - 4);
  const aCampana = suave(f, clic + 14, campana - 4);
  const fuera = suave(f, campana + 24, campana + 44);
  let mx = interpolate(ida, [0, 1], [W + 120, bx + 120]);
  let my = interpolate(ida, [0, 1], [H + 140, by + 30]);
  mx = interpolate(aCampana, [0, 1], [mx, kx + 10]);
  my = interpolate(aCampana, [0, 1], [my, ky + 25]);
  mx = interpolate(fuera, [0, 1], [mx, W + 160]);
  my = interpolate(fuera, [0, 1], [my, H + 160]);
  const aprieta = (g: number) => (f >= g - 3 && f < g + 5 ? interpolate(f, [g - 3, g, g + 5], [1, 0.82, 1]) : 1);
  const escCursor = aprieta(clic) * aprieta(campana);

  // Campana: se balancea al pulsarla y suelta ondas
  const dt = f - campana;
  const giro = dt >= 0 && dt < 40 ? Math.sin(dt * 0.9) * 26 * (1 - dt / 40) : 0;
  const campanaActiva = dt >= 0;

  // Confeti al suscribirse
  const confeti = Array.from({length: 34}, (_, i) => {
    const d = f - clic;
    if (d < 0 || d > 40) return null;
    const ang = azar(i) * Math.PI * 2, vel = 9 + azar(i + 50) * 13;
    const x = bx + Math.cos(ang) * vel * d, y = by + Math.sin(ang) * vel * d + 0.35 * d * d;
    const colores = [t.acento, '#F7C21B', '#2EA3F2', '#3CC46B', t.papel];
    return <div key={i} style={{position: 'absolute', left: x, top: y, width: 26, height: 16, background: colores[i % colores.length],
      transform: `rotate(${d * 20 + i * 40}deg)`, opacity: 1 - d / 40, border: `2px solid ${t.tinta}`}} />;
  });

  // Fila de bustos de abajo: entran uno a uno y flotan
  const caras = p.caras ?? [];
  const lado = 150, hueco = 26;
  const anchoFila = caras.length * lado + (caras.length - 1) * hueco;

  return (
    <AbsoluteFill>
      <Fondo />
      {/* rayos suaves detrás */}
      <div style={{position: 'absolute', inset: 0, opacity: 0.18 * eTarj,
        background: `repeating-conic-gradient(from ${f * 0.4}deg at 50% 52%, ${t.papel} 0deg 10deg, transparent 10deg 20deg)`}} />
      <div style={{position: 'absolute', left: W / 2, top: 175, transform: `translate(-50%, -50%) scale(${eTit * late})`, fontFamily: TITULAR, fontSize: 118,
        color: t.tinta, whiteSpace: 'nowrap', textShadow: `6px 6px 0 ${t.papel}`}}>{p.titular}</div>

      {/* tarjeta */}
      <div style={{position: 'absolute', left: cx - 560, top: cy - 140, width: 1120, height: 280, borderRadius: 40, background: t.papel,
        border: `6px solid ${t.tinta}`, boxShadow: '0 16px 0 rgba(0,0,0,0.2)', transform: `scale(${eTarj})`, transformOrigin: `${cx}px ${cy}px`}} />
      {/* botón */}
      <div style={{position: 'absolute', left: bx - bAncho / 2, top: by - bAlto / 2, width: bAncho, height: bAlto, borderRadius: 999,
        background: suscrito ? '#D9D4CC' : ROJO, border: `6px solid ${t.tinta}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20,
        transform: `scale(${eTarj * pulsa * (suscrito ? 1 : 1 + 0.03 * brillo)})`,
        boxShadow: suscrito ? '0 8px 0 rgba(0,0,0,0.25)' : `0 10px 0 #8E1218, 0 0 ${30 * brillo}px rgba(227,38,47,0.7)`}}>
        {suscrito ? (
          <svg width={64} height={64} viewBox="0 0 24 24" style={{transform: `scale(${tras})`}}>
            <path d="M4 12.5l5 5L20 6.5" stroke={t.tinta} strokeWidth={3.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : null}
        <div style={{fontFamily: TITULAR, fontSize: 70, color: suscrito ? t.tinta : '#fff', letterSpacing: 2}}>{suscrito ? txtSuscrito : txtBoton}</div>
      </div>
      {/* campana */}
      <div style={{position: 'absolute', left: kx - 85, top: ky - 85, width: 170, height: 170, borderRadius: '50%',
        background: campanaActiva ? '#F7C21B' : t.fondo, border: `6px solid ${t.tinta}`, transform: `scale(${muelle(f, 16) * aprieta(campana)})`,
        display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 0 rgba(0,0,0,0.2)'}}>
        <svg width={104} height={104} viewBox="0 0 24 24" style={{transform: `rotate(${giro}deg)`, transformOrigin: '50% 10%'}}>
          <path d="M12 2.5c-.9 0-1.6.7-1.6 1.6v.5C7.6 5.3 6 7.7 6 10.5v4.2l-1.8 2.2c-.4.5 0 1.1.6 1.1h14.4c.6 0 1-.6.6-1.1L18 14.7v-4.2c0-2.8-1.6-5.2-4.4-5.9v-.5c0-.9-.7-1.6-1.6-1.6z"
            fill={t.tinta} />
          <path d="M9.6 19.5a2.4 2.4 0 004.8 0z" fill={t.tinta} />
        </svg>
      </div>
      {campanaActiva && dt < 36
        ? [0, 12].map((r0) => {
            const q = lineal(dt, r0, r0 + 24);
            return q > 0 && q < 1 ? (
              <div key={r0} style={{position: 'absolute', left: kx, top: ky, width: 170 + 160 * q, height: 170 + 160 * q, borderRadius: '50%',
                border: `6px solid ${t.tinta}`, opacity: 1 - q, transform: 'translate(-50%, -50%)'}} />
            ) : null;
          })
        : null}
      {confeti}

      {/* bustos */}
      {caras.map((c, i) => {
        const e = muelle(f, 20 + i * 4);
        const flota = Math.sin((f + i * 9) / 9) * 6;
        const salta = suscrito ? Math.max(0, Math.sin(Math.min(Math.PI, (f - clic - i * 2) / 6))) * -26 : 0;
        return (
          <div key={i} style={{position: 'absolute', left: W / 2 - anchoFila / 2 + i * (lado + hueco), top: 830 + flota + salta, width: lado, height: lado,
            borderRadius: '50%', overflow: 'hidden', border: `5px solid ${t.tinta}`, background: t.papel, transform: `scale(${e})`,
            boxShadow: '0 8px 0 rgba(0,0,0,0.18)'}}>
            <Imagen img={c} style={{objectFit: 'cover'}} />
          </div>
        );
      })}

      {/* cursor (mano) */}
      {f >= 10 && fuera < 1 ? (
        <svg width={120} height={140} viewBox="0 0 24 28" style={{position: 'absolute', left: mx - 34, top: my - 8, transform: `scale(${escCursor})`, transformOrigin: '30% 5%',
          filter: 'drop-shadow(4px 6px 0 rgba(0,0,0,0.3))'}}>
          <path d="M8 2.2c0-1 .8-1.7 1.7-1.7s1.7.8 1.7 1.7v8.3l.3-.1c.1-1 .9-1.6 1.8-1.5.8.1 1.4.7 1.5 1.5l.2.1c.3-.8 1.1-1.3 2-1.1.8.2 1.3.9 1.3 1.7.4-.5 1-.7 1.6-.6.9.1 1.5.9 1.5 1.8v5.6c0 4.5-3 8.3-7.6 8.3h-1c-2.5 0-4.4-1.1-5.8-3.1L2 16.6c-.6-.8-.4-1.9.4-2.4.7-.5 1.7-.4 2.3.3L8 17.6z"
            fill="#fff" stroke={t.tinta} strokeWidth={1.3} strokeLinejoin="round" />
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};
