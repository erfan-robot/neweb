import { CreateLibrary } from "@neweb/api";
import * as Solid from "https://esm.sh/solid-js@1.9.7";

export default CreateLibrary({
  name: "solid",
  namespace: {
    name: "solid",
    version: "1.9.7"
  },
  url: `https://esm.sh/solid-js@1.9.7`,
  base: import.meta.url,
}, Solid);
