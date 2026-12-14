// Animación de escritura del saludo del hero (contenido: home.typing).
import { clampNumber } from "./number";

/** Milisegundos por letra: menos = más rápido */
export const TYPING_SPEED = Object.freeze({ min: 20, max: 200, step: 5, default: 70 });

/** Pausa extra tras la puntuación (× velocidad), como al escribir de verdad */
const PUNCTUATION_PAUSE = 5;
const PUNCTUATION = /[,.;:!?¡¿]/;

/**
 * Lee la configuración del contenido con valores seguros.
 * @param {{ enabled?: boolean, speed?: number } | undefined} cfg
 */
export function readTyping(cfg) {
  return {
    enabled: cfg?.enabled !== false,
    speed: clampNumber(cfg?.speed, TYPING_SPEED.min, TYPING_SPEED.max, TYPING_SPEED.default),
  };
}

/** Espera antes de escribir la letra `i` (pausa si la anterior es puntuación) */
export function typingDelay(text, i, speed) {
  return PUNCTUATION.test(text[i - 1] ?? "") ? speed * PUNCTUATION_PAUSE : speed;
}

/** Duración total aproximada (ms) de escribir `text` */
export function typingDuration(text, speed) {
  let ms = 0;
  for (let i = 1; i < text.length; i++) ms += typingDelay(text, i, speed);
  return ms;
}
