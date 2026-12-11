import typescript from "@rollup/plugin-typescript";
import { dts } from "rollup-plugin-dts";

// One build per entry and no chunks shared between them (section 21). The zod entry imports the
// core by the package's own name, so an app that uses both loads one copy of the arithmetic.
const ENTRIES = [
  { name: "index", input: "./lib/index.ts" },
  { name: "zod", input: "./lib/zod.ts" },
];

// The optional peer and the package's own entry names are never bundled.
const external = [/^zod($|\/)/, /^@handijitcom\//];

// TypeScript alone downlevels to the tsconfig target; no Babel anywhere.
const ts = () =>
  typescript({ tsconfig: "./tsconfig.json", noEmitOnError: true });

export default ENTRIES.flatMap(({ name, input }) => [
  {
    input,
    external,
    output: [
      { file: `./build/${name}.mjs`, format: "es", sourcemap: true },
      {
        file: `./build/${name}.cjs`,
        format: "cjs",
        exports: "named",
        sourcemap: true,
      },
    ],
    plugins: [ts()],
  },
  {
    // One bundled declaration per entry, written twice: TypeScript reads the format of a
    // declaration file from its extension, so the ESM entry needs a .d.mts next to the .d.ts.
    input,
    external,
    output: [
      { file: `./build/${name}.d.ts`, format: "es" },
      { file: `./build/${name}.d.mts`, format: "es" },
    ],
    plugins: [dts({ tsconfig: "./tsconfig.json" })],
  },
]);
