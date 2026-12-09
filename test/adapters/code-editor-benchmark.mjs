import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";

export async function editorBenchmark(page, label) {
  const samples = await page.evaluate(async () => {
    const frame = () => new Promise(requestAnimationFrame);
    const editor = document.querySelector(".monaco-editor");
    editor.scrollIntoView({ block: "center", behavior: "instant" });
    const results = [];
    for (let iteration = 0; iteration < 21; iteration++) {
      await frame();
      const bounds = editor.getBoundingClientRect();
      if (bounds.top >= innerHeight || bounds.bottom <= 0)
        throw new Error("Code editor must be visible before measuring paint");
      const value = `const count = ${iteration};`;
      const start = performance.now();
      setCode(value);
      let changed = false;
      for (let attempt = 0; attempt < 10 && !changed; attempt++) {
        await frame();
        changed =
          editor
            .querySelector(".view-lines")
            .textContent.replaceAll("\u00a0", " ") === value;
      }
      if (!changed) throw new Error("Controlled code update did not render");
      await frame();
      results.push(performance.now() - start);
    }
    return results;
  });
  const warm = samples.slice(1).sort((a, b) => a - b);
  const result = { first: samples[0], p95: warm[18], samples };
  await writeFile(
    `test-results/code-editor-${label}.json`,
    JSON.stringify(result),
  );
  assert.ok(
    result.p95 <= 100,
    `${label}: controlled update p95 ${result.p95}ms exceeds 100ms`,
  );
}
