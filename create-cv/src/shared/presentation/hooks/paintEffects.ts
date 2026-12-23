// Siluetas del pintado al cambiar de tema. Cada efecto dibuja, para un instante, las figuras que
// ya están pintadas; se crean de nuevo en cada cambio, así que ninguna sale igual.
import {
  isRound,
  type PaintDirection,
  type PaintEffect,
  type PaintParams,
  type RoundDirection,
} from "../../application/theme/themePaint";

/** Grosor (px) de la línea de acento que rodea la pintura */
const RIM = 4;
/** Fotogramas calculados del recorrido; el navegador interpola entre ellos */
const FRAMES = 32;
/** Las figuras vecinas se solapan un poco: sin rendijas entre ellas */
const OVERLAP = 1.2;
/** Lados con que se dibuja una vuelta completa en las direcciones circulares */
const ROUND_SIDES = 72;

/** [avance desde el lado de salida, posición a lo largo del borde], en px */
type Point = [along: number, across: number];
/**
 * Figuras pintadas en el instante `t` (0…1), agrandadas `grow` px. Siempre el mismo número de
 * figuras y de puntos: así se interpolan. En 0 no asoma nada y en 1 lo cubren todo.
 */
type Shapes = (t: number, grow: number) => Point[][];
/**
 * `across`: largo del borde · `along`: lo que recorre la pintura (px).
 * `round`: el borde es un círculo (`across`, la vuelta entera) y su principio y su final se tocan.
 */
interface Course {
  across: number;
  along: number;
  round: boolean;
}
type CreateShapes = (course: Course, params: PaintParams) => Shapes;
/** Figuras repartidas por la pantalla, en [x, y]; `order` dice cuándo le toca a cada punto (0…1) */
interface Field {
  width: number;
  height: number;
  order: (x: number, y: number) => number;
}
type CreateScatter = (field: Field, params: PaintParams) => Shapes;
/** «Difuminado» no tiene silueta: lo hace una máscara (ver themePaint) */
export type ShapeEffect = Exclude<PaintEffect, "fade">;

const TAU = Math.PI * 2;
const between = (min: number, max: number) => min + Math.random() * (max - min);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const smoothstep = (t: number) => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};
/** Arranca despacio y se desliza, como pintura que empieza a ceder */
const advance = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
/** Entrada y salida marcadas, para figuras rectas */
const snap = (t: number) => {
  const x = clamp01(t);
  return x < 0.5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2;
};
/** Tramo propio de una figura: empieza en `delay` y dura `span` */
const local = (t: number, delay: number, span: number) => clamp01((t - delay) / span);

/** Puntos de `start` a `end` a la altura `at`, en `sides` tramos */
const edge = (at: number, start: number, end: number, sides: number): Point[] =>
  Array.from({ length: sides + 1 }, (_, i) => [at, start + ((end - start) * i) / sides]);

/** `sides`: tramos de los bordes que cruzan el recorrido, para que se curven en las direcciones circulares */
const rect = (from: number, to: number, start: number, end: number, sides = 1): Point[] => [
  ...edge(to, start, end, sides),
  ...edge(from, end, start, sides),
];

/** Capa ondulada con gotas de cuello fino y punta redonda que se adelantan */
const melt: CreateShapes = ({ across, along, round }, { amount = 0, length = 0, thickness = 0 }) => {
  const longest = (along * length) / 100;
  const gap = thickness * (0.5 + 3.5 * (1 - amount / 100));
  const drips: { center: number; radius: number; length: number; delay: number }[] = [];
  for (let at = between(-0.5, 0.5) * thickness; at < across; ) {
    const radius = (thickness / 2) * between(0.6, 1.25);
    drips.push({
      center: at + radius,
      radius,
      // Pocas largas entre muchas cortas
      length: longest * (0.2 + 0.8 * Math.random() ** 1.7),
      delay: between(0, 0.22),
    });
    at += radius * 2 + gap * between(0.5, 1.5);
  }
  const phase = between(0, TAU);
  const steps = Math.ceil(across / 14);
  // En círculo la ondulación tiene que cerrar donde empezó
  const ripples = round ? 5 : 2.2;

  return (t, grow) => {
    const grown = drips.map((d) => smoothstep(local(t, d.delay, 0.75)));
    const front = (at: number) => {
      // La capa cede de forma desigual y se abomba donde nace cada gota
      let a = advance(t) * (along + 24) - 24;
      a += 12 * Math.sin((at / across) * TAU * ripples + phase) * Math.sin(Math.PI * t);
      let bulge = 0;
      drips.forEach((d, i) => {
        const away = Math.abs(at - d.center);
        const u = (round ? Math.min(away, across - away) : away) / (d.radius * 1.9);
        if (u < 3) bulge = Math.max(bulge, d.radius * 1.5 * grown[i]! * Math.exp(-u * u));
      });
      return a + bulge + grow;
    };

    const sheet: Point[] = [];
    for (let i = 0; i <= steps; i++) {
      const at = (i / steps) * across;
      sheet.push([front(at), i === 0 ? -grow - 1 : i === steps ? across + grow + 1 : at]);
    }
    sheet.push(...edge(-grow - 1, across + grow + 1, -grow - 1, round ? ROUND_SIDES : 1));

    const figures = drips.map((d, i) => {
      const g = grown[i]!;
      const radius = d.radius * (0.7 + 0.3 * g) + grow;
      // El cuello se afina según se estira
      const neck = d.radius * (0.8 - 0.4 * g) + grow;
      const root = front(d.center) - grow - d.radius * 2.5;
      const tip = Math.max(root, root + d.radius * 1.4 + d.length * g - d.radius);
      const side = (sign: 1 | -1) =>
        [0, 0.35, 0.65, 0.85].map((s): Point => {
          const w = neck + (radius * 0.94 - neck) * smoothstep((s - 0.45) / 0.55);
          return [root + (tip - root) * s, d.center + sign * w];
        });
      const end = Array.from({ length: 11 }, (_, k): Point => {
        const angle = -Math.PI / 2 - 0.3 + ((Math.PI + 0.6) * k) / 10;
        return [tip + Math.cos(angle) * radius, d.center + Math.sin(angle) * radius];
      });
      return [...side(-1), ...end, ...side(1).reverse()];
    });
    return [sheet, ...figures];
  };
};

/** Oleaje: crestas afiladas y valles anchos (onda trocoidal), con otra ola menor encima */
const wave: CreateShapes = ({ across, along, round }, { height = 0, count = 1, motion = 0 }) => {
  const h = Math.min(height / 2, along * 0.25);
  const k = (TAU * count) / across;
  const drift = (motion / 100) * TAU * 1.5;
  const phases = [between(0, TAU), between(0, TAU)] as const;
  // Más ancho la cresta no puede cerrarse: se cruzaría consigo misma
  const lean = Math.min(h, 0.72 / k);
  const margin = across / count / 2 + lean;
  const steps = Math.min(220, Math.max(60, count * 24));
  const reach = h * 1.4;
  // En círculo, también la ola menor da vueltas enteras
  const minor = round ? Math.round(count * 2.3) / count : 2.3;
  return (t, grow) => {
    // Nace en calma, crece a mitad de camino y se aplana al llegar
    const swell = 0.35 + 0.65 * Math.sin(Math.PI * t);
    const base = -reach - 1 + advance(t) * (along + reach * 2 + 2) + grow;
    const points: Point[] = [];
    for (let i = 0; i <= steps; i++) {
      const u = -margin + (i / steps) * (across + margin * 2);
      const a = u * k + phases[0] + t * drift;
      const b = u * k * minor + phases[1] - t * drift * 1.6;
      points.push([
        base + swell * h * (Math.cos(a) + 0.3 * Math.cos(b)),
        u - swell * lean * Math.sin(a),
      ]);
    }
    points.push(...edge(-reach - grow - 2, across + margin, -margin, round ? ROUND_SIDES : 1));
    return [points];
  };
};

/** Franjas a lo largo del recorrido que entran una tras otra */
const stairs: CreateShapes = ({ across, along, round }, { count = 1, stagger = 0, disorder = 0 }) => {
  const size = across / count;
  const span = 1 - stagger / 100;
  const mix = disorder / 100;
  const sides = round ? Math.ceil(ROUND_SIDES / count) : 1;
  const delays = Array.from({ length: count }, (_, i) => {
    const order = count > 1 ? i / (count - 1) : 0;
    return (order * (1 - mix) + Math.random() * mix) * (1 - span);
  });
  return (t, grow) =>
    delays.map((delay, i) =>
      rect(
        -grow - 1,
        snap(local(t, delay, span)) * (along + 2) - 1 + grow,
        i * size - OVERLAP - grow,
        (i + 1) * size + OVERLAP + grow,
        sides
      )
    );
};

/** Láminas atravesadas al recorrido: cada una se abre desde su propio borde */
const blinds: CreateShapes = ({ across, along, round }, { count = 1, stagger = 0 }) => {
  const size = along / count;
  const span = 1 - stagger / 100;
  return (t, grow) =>
    Array.from({ length: count }, (_, i) => {
      const open = snap(local(t, (count > 1 ? i / (count - 1) : 0) * (1 - span), span));
      const from = i * size;
      // Sin abrir no ocupa nada; el margen entra con la apertura
      const pad = Math.min(1, open * 20);
      return rect(
        from - grow * pad,
        from + open * (size + OVERLAP) + grow * pad,
        -grow - 1,
        across + grow + 1,
        round ? ROUND_SIDES : 1
      );
    });
};

/** Reparte una cuadrícula de casillas casi cuadradas, `count` en el lado corto */
const grid = ({ width, height }: Field, count: number) => {
  const size = Math.min(width, height) / count;
  const rows = Math.max(1, Math.round(height / size));
  const cols = Math.max(1, Math.round(width / size));
  return Array.from({ length: rows * cols }, (_, i) => ({
    x: ((Math.floor(i / rows) + 0.5) * width) / cols,
    y: (((i % rows) + 0.5) * height) / rows,
    width: width / cols,
    height: height / rows,
  }));
};

/** Cuadros que crecen desde su centro, antes cuanto más cerca de la salida */
const mosaic: CreateScatter = (field, { count = 1, disorder = 0 }) => {
  const span = 0.38;
  const mix = (disorder / 100) * 0.7;
  const tiles = grid(field, count).map((cell) => ({
    ...cell,
    delay: (field.order(cell.x, cell.y) * (1 - mix) + Math.random() * mix) * (1 - span),
  }));
  return (t, grow) =>
    tiles.map((tile) => {
      // Llega a ritmo, sin frenar: si no, quedan rayas finas entre los cuadros
      const scale = local(t, tile.delay, span) ** 1.5;
      const pad = scale * OVERLAP + grow * Math.min(1, scale * 20);
      const w = (scale * tile.width) / 2 + pad;
      const h = (scale * tile.height) / 2 + pad;
      return rect(tile.x - w, tile.x + w, tile.y - h, tile.y + h);
    });
};

/** Manchas de contorno irregular que se expanden hasta unirse */
const ink: CreateScatter = (field, { count = 1, irregular = 0 }) => {
  const span = 0.42;
  const rough = irregular / 100;
  const corners = 26;
  const blots = grid(field, count).map((cell) => {
    const size = Math.max(cell.width, cell.height);
    const x = cell.x + between(-0.22, 0.22) * cell.width;
    const y = cell.y + between(-0.22, 0.22) * cell.height;
    const [p2, p3, p5] = [between(0, TAU), between(0, TAU), between(0, TAU)];
    return {
      x,
      y,
      // Cubre su casilla entera aun descentrada y con el contorno hacia dentro
      radius: size * (1.05 + 0.3 * rough + between(0, 0.25)),
      delay: clamp01(field.order(x, y) * (1 - 0.35 * rough) + Math.random() * 0.35 * rough) * (1 - span),
      outline: Array.from({ length: corners }, (_, i) => {
        const angle = (i / corners) * TAU;
        const bumps =
          0.5 * Math.sin(angle * 2 + p2) + 0.3 * Math.sin(angle * 3 + p3) + 0.2 * Math.sin(angle * 5 + p5);
        return { cos: Math.cos(angle), sin: Math.sin(angle), scale: 1 + 0.2 * rough * bumps };
      }),
    };
  });
  return (t, grow) =>
    blots.map((blot) => {
      const g = local(t, blot.delay, span);
      // Salpica rápido y luego se extiende despacio
      const radius = (1 - (1 - g) ** 1.7) * blot.radius;
      const pad = grow * Math.min(1, g * 20);
      return blot.outline.map(
        ({ cos, sin, scale }): Point => [
          blot.x + cos * (radius * scale + pad),
          blot.y + sin * (radius * scale + pad),
        ]
      );
    });
};

const EFFECTS: Record<Exclude<ShapeEffect, "mosaic" | "ink">, CreateShapes> = { melt, wave, stairs, blinds };
const SCATTERED = { mosaic, ink } satisfies Partial<Record<ShapeEffect, CreateScatter>>;

/** Hacia dónde avanza cada dirección con un lado de salida: [x, y] */
const VECTORS: Record<Exclude<PaintDirection, RoundDirection>, [x: number, y: number]> = {
  right: [1, 0],
  left: [-1, 0],
  down: [0, 1],
  up: [0, -1],
  "down-right": [Math.SQRT1_2, Math.SQRT1_2],
  "down-left": [-Math.SQRT1_2, Math.SQRT1_2],
  "up-right": [Math.SQRT1_2, -Math.SQRT1_2],
  "up-left": [-Math.SQRT1_2, -Math.SQRT1_2],
};

interface Size {
  width: number;
  height: number;
}

/** Recorrido de una dirección, cómo pasar sus puntos a la pantalla y cuándo le toca a cada punto de ella */
function layCourse(direction: PaintDirection, { width, height }: Size) {
  const [cx, cy] = [width / 2, height / 2];

  if (isRound(direction)) {
    const corner = Math.hypot(cx, cy);
    // Algo más allá de las esquinas: los lados del círculo, al ser rectos, se quedan cortos
    const along = corner * 1.02;
    // La vuelta se mide a medio camino: ahí las figuras tienen su tamaño, y menos cerca del centro
    const across = Math.PI * along;
    return {
      course: { across, along, round: true },
      toScreen: ([a, b]: Point): Point => {
        const radius = Math.max(0, direction === "out" ? a : along - a);
        const angle = (b / across) * TAU - Math.PI / 2;
        return [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius];
      },
      order: (x: number, y: number) => {
        const far = Math.hypot(x - cx, y - cy) / corner;
        return direction === "out" ? far : 1 - far;
      },
    };
  }

  const [dx, dy] = VECTORS[direction];
  const along = Math.abs(dx) * width + Math.abs(dy) * height;
  const across = Math.abs(dy) * width + Math.abs(dx) * height;
  // El borde se recorre siempre de izquierda a derecha (o de arriba abajo)
  const flip = dy > 0 || (dy === 0 && dx < 0) ? -1 : 1;
  const [nx, ny] = [-dy * flip, dx * flip];
  return {
    course: { across, along, round: false },
    toScreen: ([a, b]: Point): Point => [
      cx + dx * (a - along / 2) + nx * (b - across / 2),
      cy + dy * (a - along / 2) + ny * (b - across / 2),
    ],
    order: (x: number, y: number) => ((x - cx) * dx + (y - cy) * dy) / along + 0.5,
  };
}

/**
 * Fotogramas del recorte de la página nueva (`paint`) y, con `edge`, los mismos algo más
 * grandes para la capa de acento que va debajo (`rim`).
 */
export function paintFrames(
  effect: ShapeEffect,
  direction: PaintDirection,
  params: PaintParams,
  size: Size,
  withEdge: boolean
): { paint: string[]; rim: string[] } {
  const { width, height } = size;
  const { course, toScreen, order } = layCourse(direction, size);
  const scattered = effect === "mosaic" || effect === "ink";
  const shapes = scattered
    ? SCATTERED[effect]({ width, height, order }, params)
    : EFFECTS[effect](course, params);

  // En %: el recorte vale aunque la captura no mida justo lo que la ventana
  const css = (point: Point) => {
    const [x, y] = scattered ? point : toScreen(point);
    return `${((x / width) * 100).toFixed(2)}% ${((y / height) * 100).toFixed(2)}%`;
  };
  // Un solo polígono: va y vuelve de cada figura a un punto común, y esos trazos no pintan nada
  const home: Point = [-1, -1];
  const polygon = (figures: Point[][]) => {
    const points = figures.flatMap((figure) => [home, ...figure, figure[0]!]);
    return `polygon(${[...points, home].map(css).join(",")})`;
  };

  const frames = { paint: [] as string[], rim: [] as string[] };
  for (let f = 0; f <= FRAMES; f++) {
    const t = f / FRAMES;
    frames.paint.push(polygon(shapes(t, 0)));
    // La línea no asoma antes de empezar
    if (withEdge) frames.rim.push(polygon(shapes(t, Math.min(1, t * 8) * RIM)));
  }
  return frames;
}
