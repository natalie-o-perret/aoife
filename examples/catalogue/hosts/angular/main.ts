// The catalogue compiles Angular in the browser. CLI apps compile ahead of time
// and don't need this import.
import "@angular/compiler";
import { provideZonelessChangeDetection } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import type { Example } from "../example";
import { CatalogueExample, EXAMPLE } from "./catalogue-example.component";

export async function start(host: HTMLElement, example: Example) {
  host.append(host.ownerDocument.createElement("catalogue-example"));
  const app = await bootstrapApplication(CatalogueExample, {
    providers: [
      provideZonelessChangeDetection(),
      { provide: EXAMPLE, useValue: example },
    ],
  });
  return () => app.destroy();
}
