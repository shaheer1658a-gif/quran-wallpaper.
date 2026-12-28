const KAABA = { latitude: 21.4225, longitude: 39.8262 };
const rad = (d: number) => (d * Math.PI) / 180;

/** Great-circle direction to the Kaaba, in degrees clockwise from true north. */
export function qiblaBearing(latitude: number, longitude: number): number {
  const dLon = rad(KAABA.longitude - longitude);
  const y = Math.sin(dLon) * Math.cos(rad(KAABA.latitude));
  const x =
    Math.cos(rad(latitude)) * Math.sin(rad(KAABA.latitude)) -
    Math.sin(rad(latitude)) * Math.cos(rad(KAABA.latitude)) * Math.cos(dLon);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

/** How far to turn: -180..180, positive means turn right. */
export const turnAngle = (bearing: number, heading: number) => ((bearing - heading + 540) % 360) - 180;
