import { build } from "esbuild";
const r = await build({
  entryPoints: ["src/index.ts"], bundle: true, format: "iife", globalName: "CARGA", platform: "neutral", target: "es2022",
  write: false, minify: true, legalComments: "none", mainFields: ["module", "main"], conditions: ["worker", "browser", "import"],
  external: [],
  alias: {
    "@": "./root", "next/server": "./src/shims/next-server.ts", "@supabase/supabase-js": "./src/shims/supabase-js.ts", "unpdf": "./src/shims/unpdf.ts", "node:async_hooks": "./src/shims/als.ts",
  },
  inject: ["./src/shims/buffer.ts"],
  logLevel: "warning",
});
const fs = await import("fs");
let code = r.outputFiles[0].text;
fs.writeFileSync("carga.bundle.js", code);
console.log("bytes", code.length);
const c = await build({ entryPoints: ["src/calc.ts"], bundle: true, format: "iife", globalName: "CALC", platform: "browser", target: "es2020", write: false, minify: true, legalComments: "none", alias: { "@": "./root" } });
fs.writeFileSync("calc.bundle.js", c.outputFiles[0].text);
console.log("calc bytes", c.outputFiles[0].text.length);
