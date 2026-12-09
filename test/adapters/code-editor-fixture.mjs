import "@angular/compiler";
import {
  Component,
  provideZonelessChangeDetection,
  signal,
} from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { CodeEditor as AngularEditor } from "@meridian-ui/angular";
import { createElement, StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import { CodeEditor as ReactEditor } from "@meridian-ui/react";
import { createApp, h, shallowRef } from "vue";
import { CodeEditor as VueEditor } from "@meridian-ui/vue";
import { mountCodeEditor } from "@meridian-ui/core/code-editor";

const initial = "const count = 1;";
const common = { language: "typescript", label: "Project code" };
function ReactFixture() {
  const [value, setValue] = useState(initial);
  const [readOnly, setReadOnly] = useState(false);
  window.setCode = setValue;
  window.setReadOnly = setReadOnly;
  window.readCode = () => value;
  return createElement(ReactEditor, {
    ...common,
    value,
    readOnly,
    onChange: (text) => {
      window.changes++;
      setValue(text);
    },
  });
}
const AngularFixture = Component({
  selector: "editor-fixture",
  standalone: true,
  imports: [AngularEditor, ReactiveFormsModule],
  template:
    '<meridian-code-editor [formControl]="code" label="Project code" language="typescript" [readOnly]="readOnly()" />',
})(
  class {
    code = new FormControl(initial, { nonNullable: true });
    readOnly = signal(false);
  },
);

window.startEditor = async (framework) => {
  const host = document.getElementById("host");
  window.changes = 0;
  if (framework === "react") {
    const root = createRoot(host);
    root.render(createElement(StrictMode, {}, createElement(ReactFixture)));
    window.stopEditor = () => root.unmount();
  } else if (framework === "vue") {
    const app = createApp({
      setup() {
        const value = shallowRef(initial);
        const readOnly = shallowRef(false);
        window.setCode = (text) => {
          value.value = text;
        };
        window.setReadOnly = (flag) => {
          readOnly.value = flag;
        };
        window.readCode = () => value.value;
        return () =>
          h(VueEditor, {
            ...common,
            modelValue: value.value,
            readOnly: readOnly.value,
            "onUpdate:modelValue": (text) => {
              window.changes++;
              value.value = text;
            },
          });
      },
    });
    app.mount(host);
    window.stopEditor = () => app.unmount();
  } else if (framework === "angular") {
    host.append(document.createElement("editor-fixture"));
    const app = await bootstrapApplication(AngularFixture, {
      providers: [provideZonelessChangeDetection()],
    });
    const instance = app.components[0].instance;
    instance.code.valueChanges.subscribe(() => window.changes++);
    window.setCode = (text) =>
      instance.code.setValue(text, { emitEvent: false });
    window.setReadOnly = (flag) => instance.readOnly.set(flag);
    window.setDisabled = (flag) =>
      flag ? instance.code.disable() : instance.code.enable();
    window.readCode = () => instance.code.value;
    window.isTouched = () => instance.code.touched;
    window.stopEditor = () => {
      app.destroy();
      host.replaceChildren();
    };
  } else {
    let value = initial;
    const surface = document.createElement("div");
    host.append(surface);
    const editor = mountCodeEditor(surface, {
      ...common,
      value,
      onChange: (text) => {
        window.changes++;
        value = text;
        editor.update({ value });
      },
    });
    window.editorReady = editor.ready;
    window.setCode = (text) => {
      value = text;
      editor.update({ value });
    };
    window.setReadOnly = (readOnly) => editor.update({ readOnly });
    window.readCode = () => value;
    window.stopEditor = () => {
      editor.dispose();
      host.replaceChildren();
    };
  }
};
