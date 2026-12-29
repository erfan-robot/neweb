import { CreateLibrary } from "@neweb/api";
import * as React from "https://esm.sh/react@19.1.1";

export default CreateLibrary({
  name: "react",
  namespace: {
    name: "react",
    version: "19.1.1"
  },
  url: "https://esm.sh/react@19.1.1",
  base: import.meta.url,
}, React);
