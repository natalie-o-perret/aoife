import { serve } from "../test/browser/server.mjs";

const server = await serve("dist", "/aoife/");
console.log(`Catalogue: ${server.url}/aoife/`);
for (const signal of ["SIGINT", "SIGTERM"])
  process.once(signal, async () => {
    await server.close();
    process.exit(0);
  });
