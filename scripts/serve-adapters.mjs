import { serve } from "../test/browser/server.mjs";

const server = await serve("examples/adapters/dist");
console.log(`Framework examples: ${server.url}/`);
for (const signal of ["SIGINT", "SIGTERM"])
  process.once(signal, async () => {
    await server.close();
    process.exit(0);
  });
