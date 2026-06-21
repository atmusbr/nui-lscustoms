import { createApp } from "vue";
import { createPinia } from "pinia";
import App from "./App.vue";
import router from "@router";
import tooltip from "@directives/tooltip";
import "./style.css";
import isBrowser from "@utils/isBrowser";

async function bootstrap() {
  if (import.meta.env.DEV && isBrowser()) {
    await import("./mock/browser");
  }
  createApp(App)
    .use(createPinia())
    .use(router)
    .directive("tooltip", tooltip)
    .mount("#app");
}

bootstrap();
