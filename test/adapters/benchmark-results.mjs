export function benchmarkResults(samples) {
  const result = {};
  for (const action of new Set(samples.map((sample) => sample.action))) {
    const rows = samples.filter((sample) => sample.action === action);
    const warm = rows
      .filter((sample) => !sample.cold)
      .map((sample) => sample.milliseconds)
      .sort((a, b) => a - b);
    const p95 = warm[Math.ceil(warm.length * 0.95) - 1];
    result[action] = {
      cold: rows[0].milliseconds,
      p50: warm[9],
      p95,
      max: warm.at(-1),
      samples: warm.length,
      raw: rows,
    };
  }
  return result;
}
