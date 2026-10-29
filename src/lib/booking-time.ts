// Phase 5 chỉ hỗ trợ khung giờ tròn 30 phút theo giờ Việt Nam (UTC+7).
export const VN_OFFSET_MS = 7 * 60 * 60 * 1000;
export function vnDateParts(date: Date) {
  const local = new Date(date.getTime() + VN_OFFSET_MS);
  const day = local.getUTCDay();
  return {
    date: local.toISOString().slice(0, 10),
    dayOfWeek: day === 0 ? 7 : day,
    minutes: local.getUTCHours() * 60 + local.getUTCMinutes(),
  };
}
export function localDateMinuteToUTC(day: string, min: number) {
  return new Date(Date.parse(`${day}T00:00:00.000Z`) + min * 60000 - VN_OFFSET_MS);
}
export function validDay(day: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  const d = new Date(`${day}T00:00:00.000Z`);
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === day;
}
