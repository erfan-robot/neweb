import { CreateLibrary } from "@neweb/api";
import * as zod from "https://esm.sh/zod@4.0.14/v4";

export default CreateLibrary({
  name: "zod",
  namespace: {
    name: "zod",
    version: "4.0.14"
  },
  url: "https://esm.sh/zod@4.0.14",
  base: import.meta.url,
}, zod);