// Node 24. Permite los mismos imports relativos sin extensión que Vite.
import { registerHooks } from "node:module";
registerHooks({
  resolve(specifier, context, next) {
    return next((specifier.startsWith("./")||specifier.startsWith("../")) && !/\.[a-z]+$/.test(specifier) ? specifier+".ts" : specifier,context);
  }
});
