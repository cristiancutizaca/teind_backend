import { DateTime } from 'luxon';

/** Devuelve la fecha contable (YYYY-MM-DD) en America/Lima */
export function limaDateISO(): string {
  return DateTime.now().setZone('America/Lima').toISODate()!;
}
