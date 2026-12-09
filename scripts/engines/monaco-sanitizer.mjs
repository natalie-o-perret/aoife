import { resolve } from "node:path";

// Monaco embeds an older sanitizer, so use the maintained, pinned package instead.
export const monacoSanitizer = {
  name: "monaco-sanitizer",
  setup(build) {
    build.onResolve({ filter: /dompurify\/dompurify\.js$/ }, ({ importer }) => {
      if (importer.includes("/node_modules/monaco-editor/"))
        return { path: resolve("node_modules/dompurify/dist/purify.es.mjs") };
    });
  },
};
