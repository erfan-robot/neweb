import {
  Hooks,
  inject,
  input,
  Logger,
  Component,
} from "../../../engine/packages/component/index.ts";
import { createTRPCProxyClient, httpBatchLink } from "@trpc/client";
import type { AppRouter } from "./../deno/trpc-server.component.ts";

// Client erstellen
const trpc = createTRPCProxyClient<AppRouter>({
  links: [
    httpBatchLink({
      url: "/trpc", // Dein tRPC-Endpunkt
    }),
  ],
});

// Beispiel-Aufruf
async function getData(logger: Logger) {
  const components = await trpc.components.query("neweb.editor");
  const scenes = await trpc.scenes.query();
  logger.log("components", components);
  logger.log("scenes", scenes);
}

class TrpcClient implements Hooks {
  value = input<string>("neweb.trpc.path", {
    data: "/trpc",
    scope: "app",
  });
  logger = inject("logger");

  onReady() {
    getData(this.logger);
    this.logger.log(this.value.data);
  }
}

export default Component("neweb.trpc-client", TrpcClient, {
  runtime: "web",
});
