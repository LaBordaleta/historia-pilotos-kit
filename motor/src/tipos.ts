// Datos que recibe el motor (los escribe preparar.py en publico/video.json).
// Todos los tiempos van en fotogramas (30 fps) y son relativos al inicio del plano.
// Las posiciones van en píxeles de un lienzo de 1920 × 1080.

export type Img = {src: string; w: number; h: number; oscura?: boolean /* logo claro: placa oscura detrás */};

export type Burbuja = {img?: Img; texto?: string; entra: number; sale?: number};

export type Elemento = {
  img: Img;
  entra: number;
  sale?: number;
  alto?: number; // alto en pantalla (px). Por defecto 560 para pegatinas
  anim?: 'pop' | 'izq' | 'der' | 'arriba' | 'abajo' | 'aparece';
  ancla?: 'suelo' | 'centro';
  voltear?: boolean;
  tarjeta?: boolean; // imagen con marco blanco (escena o foto pequeña)
  x?: number; // posición fija (centro). Si falta, se coloca en la fila
  y?: number;
  giro?: number; // grados
  atenua?: [number, number]; // de-a: se queda transparente
  burbuja?: Burbuja;
  rotulo?: {texto: string; entra: number}; // pastilla oscura encima (palabra clave)
  nombre?: {texto: string; entra: number}; // cartel con el nombre a los pies de una persona
  senal?: {texto: string; entra: number; lado?: 1 | -1}; // flecha dibujada que señala la pieza desde un lado, con texto
  sacudida?: number; // fotograma en que tiembla (golpe, disparo)
};

export type Fecha = {grande: string; peque?: string; entra: number; sale?: number};
export type Rotulo = {texto: string; entra: number; sale?: number; estilo?: 'cartel' | 'cifra' | 'cita' | 'ficha' | 'dato'; x?: number; y?: number;
  lineas?: string[]; // ficha: líneas bajo el título
};
// Marca dibujada encima de la imagen: círculo a mano alrededor de algo, o flecha que lo señala. x, y, r en fracciones del cuadro (0-1).
export type Marca = {tipo: 'circulo' | 'flecha' | 'cruz'; x: number; y: number; r?: number; texto?: string; entra: number; sale?: number};

export type PlanoBase = {
  tipo: string;
  desde: number; // fotograma absoluto en el vídeo
  dura: number;
  cabecera?: boolean;
  fecha?: Fecha;
  rotulos?: Rotulo[];
  elementos?: Elemento[];
  marcas?: Marca[];
  fx?: Efecto[]; // capas de ambiente encima de la imagen
};
export type Efecto = 'lluvia' | 'humo' | 'velocidad' | 'confeti' | 'chispas' | 'flashes' | 'recuerdo';

export type PlanoPegatinas = PlanoBase & {tipo: 'pegatinas'};
export type PlanoEscena = PlanoBase & {
  tipo: 'escena';
  img: Img;
  mov?: 'acerca' | 'aleja' | 'izq' | 'der' | 'sube' | 'baja';
  foco?: [number, number]; // punto (0-1) hacia el que se acerca
  video?: string; // clip animado (ruta en publico/) en lugar de la imagen fija
  golpes?: number[]; // fotogramas de impacto: la cámara da un tirón, tiembla y hay un destello
};
export type PuntoMapa = {x: number; y: number; texto?: string; entra: number; icono?: Img};
export type RutaMapa = {de: [number, number]; a: [number, number]; entra: number; dura: number; icono?: Img};
export type PlanoMapa = PlanoBase & {
  tipo: 'mapa';
  niveles: Img[]; // del más lejano al más cercano; cada uno 4 veces más cerca, mismo centro
  zoom: [number, number]; // fotogramas en que viaja del primer nivel al último
  puntos?: PuntoMapa[]; // en píxeles del último nivel
  rutas?: RutaMapa[];
  credito?: string;
};
export type PlanoGaleria = PlanoBase & {
  tipo: 'galeria';
  retratos: {img: Img; nombre: string}[];
  foco: number; // índice del protagonista que viene (-1 = solo la galería)
  numero?: string; // «Nº 3»
  anios?: string;
};
// Pausa de suscripción a mitad de vídeo
export type PlanoSuscribir = PlanoBase & {
  tipo: 'suscribir';
  clic: number; // fotograma en que el cursor pulsa el botón
  campana: number; // fotograma en que toca la campana
  titular: string;
  boton?: [string, string]; // texto antes y después de pulsar
  caras?: Img[]; // bustos de los protagonistas
};
// ---- Gráficos de carreras (Carreras.tsx) ----
export type PlanoCapitulo = PlanoBase & {tipo: 'capitulo'; numero: number; titulo: string; anios?: string; color: string; img?: Img; logo?: Img; apaga: number; etapa?: string; fondo?: Img; foco?: string; total?: number};
export type PlanoCircuito = PlanoBase & {
  tipo: 'circuito';
  nombre: string;
  puntos: [number, number][]; // trazado cerrado, desde la meta y en el sentido de la marcha
  km?: number;
  datos?: string[];
  dibuja: [number, number];
  curvas?: {texto: string; en_pista: number; entra: number}[]; // en_pista: fracción de la vuelta (0-1)
  tramos?: {de: number; a: number; color?: string; entra: number}[];
  coches?: {color: string; texto?: string; entra: number; desde_pista?: number; vueltas_por_segundo?: number}[];
  credito?: string;
};
export type PlanoClasificacion = PlanoBase & {
  tipo: 'clasificacion'; titulo?: string; unidad?: string; menos_es_mejor?: boolean; cambia?: number;
  filas: {nombre: string; puntos: number; antes?: number; color: string; img?: Img; logo?: Img; destaca?: boolean}[];
};
export type PlanoEvolucion = PlanoBase & {
  tipo: 'evolucion'; titulo?: string; series: {nombre: string; color: string; valores: number[]}[]; etiquetas?: string[]; dibuja: [number, number];
  invertir?: boolean; max?: number; min?: number; marcas_x?: {i: number; texto: string; entra: number}[];
};
type Lado = {nombre: string; color: string; img?: Img; logo?: Img};
export type PlanoDuelo = PlanoBase & {tipo: 'duelo'; izq: Lado; der: Lado; datos?: {texto: string; izq: number; der: number; menos_es_mejor?: boolean; entra: number}[]};
export type PlanoTrayectoria = PlanoBase & {tipo: 'trayectoria'; titulo?: string; hitos: {anio: string; texto: string; color?: string; img?: Img; logo?: Img; campeon?: boolean; entra: number}[]};
export type PlanoPalmares = PlanoBase & {tipo: 'palmares'; titulo?: string; copas: {anio: string; texto?: string; color?: string; entra: number}[]};
export type PlanoVelocimetro = PlanoBase & {tipo: 'velocimetro'; titulo?: string; valor: number; max?: number; unidad?: string; entra: number; dura_subida?: number};
export type PlanoParrilla = PlanoBase & {tipo: 'parrilla'; titulo?: string; de: number; a: number; total?: number; nombre?: string; color?: string; cambia: number; dura_remontada?: number};
export type PlanoCarrera = PlanoCapitulo | PlanoCircuito | PlanoClasificacion | PlanoEvolucion | PlanoDuelo | PlanoTrayectoria | PlanoPalmares | PlanoVelocimetro | PlanoParrilla;

// ---- Escuderías (Equipos.tsx) ----
// «equipo» en graficos.json rellena nombre, color, color2, color3 y logo desde PILOTOS/logos/equipos.json
export type Equipo = {nombre: string; color: string; color2?: string; color3?: string; logo?: Img; img?: Img; anios?: string; texto?: string; entra: number};
type Persona = {nombre: string; color: string; img?: Img; logo?: Img};
export type PlanoVestuario = PlanoBase & {tipo: 'vestuario'; titulo?: string; equipos: Equipo[]};
export type PlanoTaquilla = PlanoBase & {tipo: 'taquilla'; titulo?: string; equipos: Equipo[]};
export type PlanoFichaje = PlanoBase & {tipo: 'fichaje'; titulo?: string; de: Equipo; a: Equipo; img?: Img; cambia: number; anio?: string};
export type PlanoEscuderia = PlanoBase & {tipo: 'escuderia'; nombre: string; color: string; color2?: string; logo?: Img; img?: Img; datos?: {texto: string; valor: string; entra: number}[]};
export type PlanoCoche = PlanoBase & {tipo: 'coche'; nombre: string; anio?: string; color: string; color2?: string; logo?: Img; img?: Img; notas: {texto: string; valor?: string; x: number; y: number; entra: number}[]};
export type PlanoDorsal = PlanoBase & {tipo: 'dorsal'; numero: string; nombre?: string; color: string; color2?: string; img?: Img; entra: number};
export type PlanoVitrina = PlanoBase & {tipo: 'vitrina'; titulo?: string; objetos: {img?: Img; logo?: Img; anio?: string; texto: string; color?: string; entra: number}[]};
// ---- Comparativas y datos (Datos.tsx) ----
export type PlanoComparativa = PlanoBase & {tipo: 'comparativa'; titulo?: string; izq: Persona; der: Persona; metricas: {texto: string; izq: number; der: number; unidad?: string; menos_es_mejor?: boolean; entra: number}[]};
export type PlanoCompaneros = PlanoBase & {tipo: 'companeros'; titulo?: string; nombre: string; color: string; img?: Img; rivales: {nombre: string; anios?: string; gana: number; pierde: number; color?: string; img?: Img; entra: number}[]};
export type PlanoBarras = PlanoBase & {tipo: 'barras'; titulo?: string; unidad?: string; barras: {anio: string; valor: number; color?: string; logo?: Img; nombre?: string; destaca?: boolean; entra: number}[]};
export type PlanoCarreraBarras = PlanoBase & {tipo: 'carrera_barras'; titulo?: string; unidad?: string; etiquetas: string[]; dibuja: [number, number]; series: {nombre: string; color: string; img?: Img; logo?: Img; valores: number[]; destaca?: boolean}[]};
export type PlanoTemporada = PlanoBase & {tipo: 'temporada'; titulo?: string; carreras: {nombre: string; puesto: number | string; entra: number}[]};
export type PlanoDinero = PlanoBase & {tipo: 'dinero'; titulo?: string; unidad?: string; filas: {nombre: string; valor: number; color?: string; img?: Img; logo?: Img; entra: number}[]};
export type PlanoCifras = PlanoBase & {tipo: 'cifras'; titulo?: string; cifras: {valor: number; texto: string; antes?: string; unidad?: string; color?: string; logo?: Img; entra: number}[]};
export type PlanoPorcentaje = PlanoBase & {tipo: 'porcentaje'; titulo?: string; parte: number; total: number; texto: string; img?: Img; entra: number};
// ---- Carrera y relato (Relato.tsx) ----
export type PlanoPodio = PlanoBase & {tipo: 'podio'; titulo?: string; puestos: {puesto: 1 | 2 | 3; nombre: string; color: string; img?: Img; logo?: Img; entra: number}[]};
export type PlanoTiempos = PlanoBase & {tipo: 'tiempos'; titulo?: string; filas: {nombre: string; tiempo: string; diferencia?: string; color: string; logo?: Img; destaca?: boolean; entra: number}[]};
export type PlanoFotofinish = PlanoBase & {tipo: 'fotofinish'; titulo?: string; diferencia: string; delante: Persona; detras: Persona; cambia: number};
export type PlanoEstrategia = PlanoBase & {tipo: 'estrategia'; titulo?: string; vueltas: number; dibuja: [number, number]; filas: {nombre: string; color: string; tandas: {goma: 'blando' | 'medio' | 'duro' | 'intermedio' | 'lluvia'; vueltas: number}[]}[]};
export type PlanoRadio = PlanoBase & {tipo: 'radio'; nombre: string; color: string; logo?: Img; img?: Img; texto: string; entra: number};
export type PlanoPortada = PlanoBase & {tipo: 'portada'; cabecera?: string; titular: string; entradilla?: string; dia?: string; img?: Img; entra: number};
export type PlanoCuentas = PlanoBase & {tipo: 'cuentas'; titulo?: string; img?: Img; condiciones: {texto: string; ok: boolean; entra: number; resuelve: number}[]};
export type PlanoRelaciones = PlanoBase & {tipo: 'relaciones'; centro: Persona; personas: {nombre: string; rol: string; color?: string; rival?: boolean; img?: Img; logo?: Img; entra: number}[]};
export type PlanoVinetas = PlanoBase & {tipo: 'vinetas'; vinetas: {img: Img; texto?: string; entra: number; texto_entra?: number}[]};
export type PlanoAntesDespues = PlanoBase & {tipo: 'antes_despues'; antes: {img: Img; texto?: string}; despues: {img: Img; texto?: string}; cambia: number};
export type PlanoCronometro = PlanoBase & {tipo: 'cronometro'; titulo?: string; segundos: number; decimales?: number; texto?: string; color?: string; entra: number; dura_cuenta?: number};
export type PlanoBandera = PlanoBase & {tipo: 'bandera'; bandera: 'amarilla' | 'roja' | 'verde' | 'azul' | 'negra' | 'cuadros' | 'blanca'; texto?: string; entra: number};
export type PlanoExtra = PlanoVestuario | PlanoTaquilla | PlanoFichaje | PlanoEscuderia | PlanoCoche | PlanoDorsal | PlanoVitrina | PlanoComparativa | PlanoCompaneros | PlanoBarras | PlanoCarreraBarras | PlanoTemporada | PlanoDinero
  | PlanoCifras | PlanoPorcentaje | PlanoPodio | PlanoTiempos | PlanoFotofinish | PlanoEstrategia | PlanoRadio | PlanoPortada | PlanoCuentas | PlanoRelaciones | PlanoVinetas | PlanoAntesDespues | PlanoCronometro | PlanoBandera;

// ---- El mundial y los fichajes (Mundial.tsx) ----
export type PlanoTablaPilotos = PlanoBase & {tipo: 'tabla_pilotos'; titulo?: string; sub?: string; logo?: Img; cambia?: number; filas: {nombre: string; escuderia?: string; puntos: number; antes?: number; victorias?: number; color: string; img?: Img; logo?: Img; bandera?: Img; destaca?: boolean}[]};
export type PlanoTablaConstructores = PlanoBase & {tipo: 'tabla_constructores'; titulo?: string; sub?: string; logo?: Img; cambia?: number; filas: {nombre: string; puntos: number; antes?: number; color: string; color2?: string; logo?: Img; destaca?: boolean; pilotos?: {nombre: string; puntos: number}[]}[]};
export type PlanoDistancia = PlanoBase & {tipo: 'distancia'; titulo?: string; izq: Persona; der: Persona; desde_puntos?: number; etapas: {texto?: string; izq: number; der: number; entra: number}[]};
export type PlanoRepartoPuntos = PlanoBase & {tipo: 'reparto_puntos'; titulo?: string; sistema: number[]; marca?: number; nombre?: string; entra: number};
export type PlanoCampeon = PlanoBase & {tipo: 'campeon'; anio: string; nombre: string; texto?: string; puntos?: number; escuderia?: string; color: string; color2?: string; logo?: Img; img?: Img};
export type PlanoMercado = PlanoBase & {tipo: 'mercado'; titulo?: string; equipos: {nombre: string; color: string; logo?: Img; entra?: number; pilotos?: {nombre: string; img?: Img}[]}[]; nuevos?: {nombre: string; img?: Img}[]; movimientos: {piloto: string; a: number; entra: number}[]};
export type PlanoContrato = PlanoBase & {tipo: 'contrato'; nombre: string; escuderia?: string; color: string; color2?: string; logo?: Img; img?: Img; clausulas: {texto: string; valor: string; entra: number}[]; firma: number; sello?: string};
export type PlanoOficial = PlanoBase & {tipo: 'oficial'; nombre: string; titular: string; escuderia?: string; sello?: string; cinta?: string; color: string; color2?: string; logo?: Img; img?: Img; entra: number};
export type PlanoLlamada = PlanoBase & {tipo: 'llamada'; nombre: string; color: string; logo?: Img; img?: Img; texto?: string; entra: number; contesta?: number};
// ---- La vida y los momentos de pista (Vida.tsx) ----
export type PlanoCarnet = PlanoBase & {tipo: 'carnet'; titulo?: string; nombre: string; color: string; img?: Img; bandera?: Img; datos: {texto: string; valor: string; entra: number}[]};
export type PlanoEscalera = PlanoBase & {tipo: 'escalera'; titulo?: string; nombre?: string; color?: string; img?: Img; peldanos: {texto: string; anio?: string; color?: string; logo?: Img; entra: number}[]};
export type PlanoLesiones = PlanoBase & {tipo: 'lesiones'; titulo?: string; zonas: {zona: string; texto: string; entra: number}[]};
export type PlanoSancion = PlanoBase & {tipo: 'sancion'; nombre: string; color: string; img?: Img; logo?: Img; motivo: string; castigo: string; entra: number; sella: number};
type Plato = {nombre: string; color?: string; logo?: Img; razones: {texto: string; peso?: number; entra: number}[]};
export type PlanoBalanza = PlanoBase & {tipo: 'balanza'; titulo?: string; izq: Plato; der: Plato};
export type PlanoGranPremio = PlanoBase & {tipo: 'gran_premio'; nombre: string; dia?: string; clima?: 'sol' | 'nubes' | 'lluvia' | 'noche'; bandera?: Img; datos?: {texto: string; valor: string; entra: number}[]};
export type PlanoHito = PlanoBase & {tipo: 'hito'; grande: string; texto: string; detalle?: string; color: string; color2?: string; img?: Img; logo?: Img; confeti?: boolean; entra: number};
export type PlanoCromos = PlanoBase & {tipo: 'cromos'; titulo?: string; cromos: {nombre: string; dorsal?: string; escuderia?: string; color: string; img?: Img; logo?: Img; bandera?: Img; oro?: boolean; datos: {texto: string; valor: string}[]; entra: number}[]};
export type PlanoManiobra = PlanoBase & {tipo: 'maniobra'; titulo?: string; accion: 'adelanta' | 'choque' | 'trompo' | 'fuera'; a: {nombre: string; color: string}; b?: {nombre: string; color: string}; texto?: string; cambia: number};
export type PlanoExtra2 = PlanoTablaPilotos | PlanoTablaConstructores | PlanoDistancia | PlanoRepartoPuntos | PlanoCampeon | PlanoMercado | PlanoContrato | PlanoOficial | PlanoLlamada | PlanoCarnet | PlanoEscalera | PlanoLesiones | PlanoSancion | PlanoBalanza | PlanoGranPremio | PlanoHito | PlanoCromos | PlanoManiobra;

export type Plano = PlanoExtra2 | PlanoExtra | PlanoPegatinas | PlanoEscena | PlanoMapa | PlanoGaleria | PlanoSuscribir | PlanoCarrera;

export type Capitulo = {color?: string; /* color del equipo: tiñe el acento de todo el capítulo */ nombre: string; anios?: string; avatar?: Img; desde: number; hasta: number};

export type Tema = {
  fondo: string; // color del fondo de las pegatinas
  fondo2: string; // segundo tono (degradado suave)
  tinta: string; // contornos y texto
  acento: string; // rojo de fechas, pines, rótulos
  papel: string; // blanco de tarjetas y bocadillos
  textura: boolean; // grano de papel
  pista?: boolean; // piano y asfalto al pie del fondo neutro (false lo quita)
  vehiculo?: 'coche' | 'moto' | 'turismo'; // dibujo de los gráficos vistos desde arriba
  corte?: boolean; // cortes secos entre planos, sin fundido
  comillas?: [string, string]; // comillas de las citas: «» en español, “” en inglés
};

export type Aviso = {desde: number; dura: number; like: number; clic: number; lado: 'izq' | 'der'; boton: string[]};

export type Video = {
  avisos?: Aviso[]; // botón discreto de like y suscríbete, encima de los planos
  fps: number;
  total: number;
  tema: Tema;
  capitulos: Capitulo[];
  planos: Plano[];
};

export type Miniatura = {
  texto: string; // «¿CÓMO MURIÓ CADA UNO?»
  centro: Img; // cabeza grande recortada
  izq: Img; // escena de la izquierda
  der: Img; // escena de la derecha
  banda: string; // color de la banda
  tinta: string;
  bandaAlto?: number; bandaLetra?: number; // px de la letra de la banda (por defecto 0.7 × bandaAlto)
  centroTop?: number; // px desde arriba donde empieza el busto (110)
  centroDx?: number; // px para centrar la cara (negativo = izquierda)
  centroSobra?: number; // px que el busto sobresale por abajo (40)
};
