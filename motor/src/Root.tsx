import React from 'react';
import {AbsoluteFill, Composition, Sequence, interpolate, useCurrentFrame} from 'remotion';
import {Fondo, H, Imagen, TEMA_BASE, TITULAR, TemaCtx, W} from './comun';
import {PlanoVista} from './Planos';
import {BotonDiscreto} from './BotonDiscreto';
import {Miniatura, Video} from './tipos';
import {MiniaturaPiloto, MiniaturaPilotoVista} from './MiniaturaPiloto';

const FUNDIDO = 8;

const Fundido: React.FC<{activo: boolean; children: React.ReactNode}> = ({activo, children}) => {
  const f = useCurrentFrame();
  const op = activo ? interpolate(f, [0, FUNDIDO], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
  return <AbsoluteFill style={{opacity: op}}>{children}</AbsoluteFill>;
};

const VACIO: Video = {fps: 30, total: 90, tema: TEMA_BASE, capitulos: [], planos: []};

const VideoComp: React.FC<{video: Video}> = ({video}) => (
  <TemaCtx.Provider value={{...TEMA_BASE, ...video.tema}}>
    <AbsoluteFill style={{background: video.tema?.fondo ?? TEMA_BASE.fondo}}>
      {video.planos.map((p, i) => {
        const corte = video.tema?.corte === true;
        const fija = corte && p.tipo === 'galeria' && video.planos[i - 1]?.tipo === 'galeria';
        const cap = video.capitulos.find((c) => p.desde >= c.desde && p.desde < c.hasta);
        return (
          // cada plano dura FUNDIDO fotogramas más y el siguiente entra encima fundiéndose: sin saltos secos
          <Sequence key={i} from={p.desde} durationInFrames={Math.max(1, p.dura) + (!corte && i + 1 < video.planos.length ? FUNDIDO : 0)} premountFor={15}>
            <Fundido activo={i > 0 && !corte}>
              <TemaCtx.Provider value={{...TEMA_BASE, ...video.tema, ...(cap?.color ? {acento: cap.color} : {})}}>
                <PlanoVista p={p} cap={cap} fija={fija} />
              </TemaCtx.Provider>
            </Fundido>
          </Sequence>
        );
      })}
      {(video.avisos ?? []).map((a, i) => (
        <Sequence key={`aviso${i}`} from={a.desde} durationInFrames={a.dura}>
          <BotonDiscreto a={a} />
        </Sequence>
      ))}
    </AbsoluteFill>
  </TemaCtx.Provider>
);

// Miniatura: banda de texto arriba, dos escenas a los lados y la cabeza en el centro invadiendo la banda
const MiniaturaComp: React.FC<{m: Miniatura | MiniaturaPiloto | null}> = ({m}) => {
  if (!m) return <AbsoluteFill style={{background: '#333'}} />;
  if ('modelo' in m) return <MiniaturaPilotoVista m={m} />;
  const banda = m.bandaAlto ?? 185; // antes 150: el usuario la quería un poco más ancha
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <div style={{position: 'absolute', left: 0, top: banda, width: W / 2, height: H - banda, overflow: 'hidden'}}>
        <Imagen img={m.izq} style={{objectFit: 'cover'}} />
      </div>
      <div style={{position: 'absolute', left: W / 2, top: banda, width: W / 2, height: H - banda, overflow: 'hidden'}}>
        <Imagen img={m.der} style={{objectFit: 'cover'}} />
      </div>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: banda, background: m.banda, display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: TITULAR, fontSize: m.bandaLetra ?? Math.round(banda * 0.7), color: m.tinta, letterSpacing: 3, borderBottom: `8px solid ${m.tinta}`}}>{m.texto}</div>
      {/* centroTop: dónde empieza el busto (invade la banda); centroDx: corrige el centrado (px, negativo = izquierda); centroSobra: px que sobresalen por abajo para ocultar el contorno blanco */}
      <div style={{position: 'absolute', left: W / 2 - 700 + (m.centroDx ?? 0), top: m.centroTop ?? 110, width: 1400, height: H - (m.centroTop ?? 110) + (m.centroSobra ?? 40)}}>
        <Imagen img={m.centro} style={{objectFit: 'contain', objectPosition: '50% 100%', filter: 'drop-shadow(0 0 2px #000) drop-shadow(0 34px 16px rgba(0,0,0,0.45))'}} />
      </div>
    </AbsoluteFill>
  );
};

// Banner/cartel suelto: el fondo de los planos animados con un texto grande en el centro
const BannerComp: React.FC<{texto: string; tema: Record<string, unknown>}> = ({texto, tema}) => (
  <TemaCtx.Provider value={{...TEMA_BASE, ...tema}}>
    <AbsoluteFill>
      <Fondo />
      <AbsoluteFill style={{display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: TITULAR, fontSize: 190,
        color: (tema.tinta as string) ?? '#1F1B24', letterSpacing: 4}}>{texto}</AbsoluteFill>
    </AbsoluteFill>
  </TemaCtx.Provider>
);

export const Root: React.FC = () => (
  <>
    <Composition id="Video" component={VideoComp} width={W} height={H} fps={30} durationInFrames={90} defaultProps={{video: VACIO}}
      calculateMetadata={({props}) => ({durationInFrames: Math.max(1, Math.round(props.video.total))})} />
    <Composition id="Banner" component={BannerComp} width={W} height={H} fps={30} durationInFrames={1} defaultProps={{texto: 'SUSCRÍBETE', tema: {}}} />
    <Composition id="Miniatura" component={MiniaturaComp} width={W} height={H} fps={30} durationInFrames={1} defaultProps={{m: null as Miniatura | MiniaturaPiloto | null}} />
  </>
);
