export function preparePaint({ kind, expected }) {
  const output = document.querySelector("output");
  const count = Number(output.value) + 1;
  const ready = () => {
    if (kind !== "key") return Number(output.value) === count;
    const tab = document.querySelector('[role="tab"][aria-selected="true"]');
    return (
      tab.textContent.trim() === expected && document.activeElement === tab
    );
  };
  window.paintSample = new Promise((resolve) => {
    const event =
      kind === "tap" ? "pointerdown" : kind === "click" ? "click" : "keydown";
    document.addEventListener(
      event,
      () => {
        const start = performance.now();
        let inputReady = start;
        let rendered = null;
        const frames = [];
        if (kind === "tap") {
          document.addEventListener(
            "click",
            () => {
              inputReady = performance.now();
            },
            { once: true, capture: true },
          );
        }
        const observer = new MutationObserver(() => {
          if (rendered === null && ready()) rendered = performance.now();
        });
        observer.observe(document.querySelector("main"), {
          attributes: true,
          childList: true,
          characterData: true,
          subtree: true,
        });
        const painted = (frame) => {
          frames.push(frame);
          if (!ready()) return requestAnimationFrame(painted);
          requestAnimationFrame((frame) => {
            frames.push(frame);
            observer.disconnect();
            const end = performance.now();
            resolve({
              elapsed: end - start,
              inputDelay: inputReady - start,
              renderDelay: rendered === null ? null : rendered - inputReady,
              paintDelay: rendered === null ? null : end - rendered,
              frameGaps: frames.map(
                (time, index) => time - (frames[index - 1] ?? start),
              ),
            });
          });
        };
        requestAnimationFrame(painted);
      },
      { once: true, capture: true },
    );
  });
}
