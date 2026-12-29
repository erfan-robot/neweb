import { inject, input, onDestroy, onReady, Component, registerMethod, NewebCommunication } from "@neweb/api";


function HttpServer() {
  const logger = inject("logger");
  const host = input({
    name: "host",
    namespace: {
      name: "neweb.editor",
      package: "open.api.server"
    }
  }, { data: "127.0.0.1" });
  const port = input({
    name: "port",
    namespace: {
      name: "neweb.editor",
      package: "open.api.server"
    }
  }, { data: 8000 });
  const allowedOrigin = input({ name: "allowedOrigin", namespace: { name: "neweb.editor", package: "open.api.server" } }, { data: "" });
  const config = inject("config");
  const sockets = new Map<string, WebSocket>();
  let httpServer: Deno.HttpServer | undefined;

  onReady(() => {
    const communication: NewebCommunication = config.communication;
    httpServer = Deno.serve({ port: port.data, hostname: host.data }, async (request: Request) => {
      if (allowedOrigin.data && request.headers.get("origin") !== allowedOrigin.data) return new Response(null, { status: 403 });
      try {
        const response = await communication.httpEmitter(request);
        if (response) return response;
        return new Response("File Not Found", { status: 404 });
      } catch (e) {
        logger.warn(`❌ failed to load`, request.url, e);
        return new Response("File Not Found", { status: 404 });
      }
    });
  });

  onDestroy(async () => {
    if (httpServer) {
      logger.log("stop Deno websocket server");
      for (const socket of sockets.values()) {
        socket.close();
      }
      sockets.clear();
      await httpServer.shutdown();
    }
  });
}

export default Component(HttpServer, {
  name: "server",
  namespace: {
    name: "neweb.editor",
    package: "http"
  },
  runtime: "deno",
});
