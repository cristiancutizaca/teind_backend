import { DateTime } from 'luxon';

export const LIMA_TZ = 'America/Lima';

export function limaNow(): DateTime {
  return DateTime.now().setZone(LIMA_TZ);
}

export function limaISODate(d?: DateTime): string {
  return (d ?? limaNow()).toISODate()!; // YYYY-MM-DD
}
