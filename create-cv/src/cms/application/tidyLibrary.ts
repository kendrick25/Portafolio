// Mueve a su carpeta los archivos de la biblioteca y guarda el contenido con las rutas nuevas.
import { planMoves, type LibraryMove } from "../domain/libraryFolders";
import { replaceSrc } from "../domain/mediaLibrary";
import type { Content } from "../domain/types";
import type { LibraryStore } from "../domain/ports";

/**
 * Ordena los archivos en uso y guarda. Devuelve cuántos movió; con 0 no guarda nada.
 * Si el contenido no se puede guardar, los archivos vuelven a su sitio y lanza un error.
 * @param library dónde están los archivos
 * @param getContent contenido actual: se lee otra vez tras mover, por si se siguió editando
 */
export async function tidyLibrary(
  library: LibraryStore,
  getContent: () => Content,
  commitContent: (next: Content) => Promise<boolean>
): Promise<number> {
  const existing = await library.list();
  const moves = planMoves(getContent(), existing);
  if (!moves.length) return 0;
  const apply = (list: LibraryMove[]) => list.reduce((acc, { from, to }) => replaceSrc(acc, from, to), getContent());
  await library.move(moves);
  if (!(await commitContent(apply(moves)))) {
    const back = moves.map(({ from, to }) => ({ from: to, to: from }));
    await library.move(back);
    await commitContent(apply(back));
    throw new Error("No se pudo guardar el contenido: los archivos vuelven a estar donde estaban.");
  }
  return moves.length;
}
