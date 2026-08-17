/** Une clases de Tailwind descartando falsy. Evita añadir una dependencia solo para esto. */
export function cn(...clases: (string | false | null | undefined)[]): string {
  return clases.filter(Boolean).join(' ');
}
