import { library } from "@handijitcom/config/eslint";

// Section 21 layering: the core entry stands alone and carries no Zod; the zod entry reaches the
// core only by the package's published name, so the built entries share one copy of the core.
// Both run anywhere (Node, a page, a worker), hence the shared environment.
const CORE_FILES = [
  "lib/index.ts",
  "lib/constants/**",
  "lib/helpers/**",
  "lib/modules/**",
  "lib/types/**",
];
const ZOD_FILES = ["lib/zod.ts", "lib/zod/**"];

export default library({
  rootDir: import.meta.dirname,
  layers: {
    core: {
      files: CORE_FILES,
      environment: "shared",
      zod: "forbid",
      restrict: [
        {
          group: ["**/zod", "**/zod/**", "@handijitcom/*"],
          message:
            "The core entry stands alone: it must not import the zod entry or its peer.",
        },
      ],
    },
    zod: {
      files: ZOD_FILES,
      environment: "shared",
      zod: "allow",
      restrict: [
        {
          group: [
            "../*",
            "./modules/*",
            "./helpers/*",
            "./constants/*",
            "./types/*",
            "@handijitcom/decimal/*",
          ],
          message:
            "The zod entry reaches the core only through @handijitcom/decimal.",
        },
      ],
    },
  },
});
