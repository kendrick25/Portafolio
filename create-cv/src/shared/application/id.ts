/** Id único y legible para un elemento nuevo: «p-mb1x9k2f7a3c» */
export const newId = (prefix: string): string =>
  `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
