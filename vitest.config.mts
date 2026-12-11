import { fileURLToPath } from "node:url";

import { library } from "@handijitcom/config/vitest";
import { mergeConfig } from "vitest/config";

// Nothing here touches window or document: every test runs in node, at 100 % coverage. The
// logic-free entry barrels and the type-only files are measured by the surface tests.
export default mergeConfig(
  library({
    barrels: [
      "lib/index.ts",
      "lib/zod.ts",
      "lib/types/**",
      "lib/zod/*.type.ts",
    ],
  }),
  {
    resolve: {
      // The zod entry imports the core by the package name, as consumers do.
      alias: [
        {
          find: /^@handijitcom\/decimal$/,
          replacement: fileURLToPath(
            new URL("./lib/index.ts", import.meta.url)
          ),
        },
      ],
    },
  }
);
