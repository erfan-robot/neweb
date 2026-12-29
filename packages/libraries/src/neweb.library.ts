import { CreateLibrary } from "@neweb/api";
import { Neweb } from "../../engine/packages/core/neweb.ts";

export default CreateLibrary({
  name: "neweb",
  namespace: {
    name: "neweb",
    version: "0.9.5"
  },
  url: "../../engine/packages/core/neweb.ts",
  base: import.meta.url,
}, Neweb);
