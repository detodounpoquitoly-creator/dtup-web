import fs from "fs";
import { transformSync } from "/home/user/carga/node_modules/esbuild/lib/main.js";
const css = fs.readFileSync("css.js","utf8").replace(/`;\s*$/, fs.readFileSync("css_extra.txt","utf8")+"`;\n");
// Cliente: cálculos del tablero (CALC) + panel + carga de comprobantes.
const calc = fs.readFileSync("/home/user/carga/calc.bundle.js","utf8");
const client = calc + "\n" + fs.readFileSync("client.js","utf8") + "\n" + transformSync(fs.readFileSync("carga_client.js","utf8") + "\n" + fs.readFileSync("prov_client.js","utf8") + "\n" + fs.readFileSync("todos_client.js","utf8") + "\n" + fs.readFileSync("privadas_client.js","utf8"), { minifyWhitespace: true, minifySyntax: true, loader: "js" }).code;
if (/<\/script/i.test(client)) throw new Error("script tag in client");
let tail = fs.readFileSync("server_tail.js","utf8");
tail = tail.replace("__AVATAR_SOLE__", fs.readFileSync("/mnt/project-files/.task-notes/cmsg_015w5o7xUPQgqPG9NpferC3RPetg4WGcDtUfMknweACWa7/avatar_sole.jpg").toString("base64"));
if (tail.includes("__AVATAR_SOLE__")) throw new Error("avatar");
if (!tail.includes('id="capa"')) throw new Error("capa");
// Servidor: rutas del tablero para la carga (CARGA), con AsyncLocalStorage para la sesión de cada pedido.
const carga = fs.readFileSync("/home/user/carga/carga.bundle.js","utf8");
const prelude = 'import { AsyncLocalStorage as __ALS } from "node:async_hooks";\nglobalThis.__ALS = __ALS;\nif (!globalThis.process) globalThis.process = { env: {} };\n';
fs.writeFileSync("panel.js", prelude + css + "\nconst APP_JS = " + JSON.stringify(client) + ";\n\n" + carga + "\n\n" + tail);
