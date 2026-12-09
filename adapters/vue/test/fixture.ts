import { Root, type Theme } from "@meridian-ui/vue";
import { createApp, h, reactive } from "vue";
import { NativeFixture } from "./native-fixture.js";
import { ControlledFixture } from "./controlled-fixture.js";

const state = reactive({ theme: "system" as Theme, show: true });
const app = createApp({
  render: () =>
    h(Root, { theme: state.theme }, () =>
      state.show ? [h(NativeFixture), h(ControlledFixture)] : [],
    ),
});
Object.assign(window, {
  vueAppearance: state,
  unmountVue: () => app.unmount(),
});
app.mount("#app");
