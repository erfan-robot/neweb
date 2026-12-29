import { CreateLibrary } from "@neweb/api";
import { Neweb } from "@neweb/runtime";
//import { projectRootUrl } from "@neweb/editor";

export default CreateLibrary({
  name: "neweb",
  namespace: {
    name: "neweb",
    version: "0.9.5"
  },
  url: `/packages/engine/packages/core/neweb.ts`,
  base: import.meta.url,
}, Neweb);
