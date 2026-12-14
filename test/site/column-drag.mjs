export async function columnDrag(frame, source, target) {
  const mouse = frame.page().mouse;
  await source.hover();
  await mouse.down();
  try {
    // Start dragging before scrolling an off-screen target into view.
    const box = await source.boundingBox();
    await mouse.move(box.x + box.width / 2 + 8, box.y + box.height / 2);
    await target.hover();
  } finally {
    await mouse.up();
  }
}
