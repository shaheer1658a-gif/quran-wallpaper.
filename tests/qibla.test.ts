import assert from 'node:assert';
import { qiblaBearing, turnAngle } from '../src/qibla.ts';

// Published Qibla directions (degrees from true north), allowed 1.5° of rounding.
for (const [city, lat, lon, expected] of [
  ['Karachi', 24.8607, 67.0011, 267.6], ['London', 51.5074, -0.1278, 119], ['New York', 40.7128, -74.006, 58.5],
  ['Jakarta', -6.2088, 106.8456, 295],
] as const) assert(Math.abs(qiblaBearing(lat, lon) - expected) < 1.5, `${city}: ${qiblaBearing(lat, lon)}`);
assert.equal(turnAngle(10, 350), 20);
assert.equal(turnAngle(350, 10), -20);
console.log('Qibla: all checks passed');
