import { serve } from "../test/browser/server.mjs";

const server = await serve("dist", "/meridian/");
console.log(`Catalogue: ${server.url}/meridian/`);
for (const signal of ["SIGINT", "SIGTERM"])
  process.once(signal, async () => {
    await server.close();
    process.exit(0);
  });
