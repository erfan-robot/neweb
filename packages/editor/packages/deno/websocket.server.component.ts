import type { UUIDDef } from "@neweb";
import type { NewebCommunication } from "@neweb/api";
import { inject, input, onDestroy, onReady, Component, } from "@neweb/api";
import { z } from "zod";

const WsConnectionSchema = z.string().uuid();

function WebSocketServer() {
  const logger = inject("logger");
  const host = input({
    name: "host",
    namespace: {
      name: "neweb.editor",
      package: "websocket.server"
    }
  }, { data: "127.0.0.1" });
  const port = input({
    name: "port",
    namespace: {
      name: "neweb.editor",
      package: "websocket.server"
    }
  }, { data: 8001 });
  const config = inject("config");
  const tool = inject("tool");
  const sockets = new Map<string, WebSocket>();
  let websocketServer: Deno.HttpServer | undefined;

  onReady(() => {
    const communication: NewebCommunication = config.communication;
    websocketServer = Deno.serve({ hostname: host.data, port: port.data }, (req) => {
      if (req.headers.get("upgrade") != "websocket") {
        return new Response(null, { status: 501 });
      }
      let engineId: string | null | undefined;
      try {
        const url = new URL(req.url);
        const params = url.searchParams;
        engineId = params.get("engineId");
        engineId = WsConnectionSchema.safeParse(engineId).data;
        if (!engineId) {
          return new Response(null, { status: 501 });
        }
        const foundedSocket = sockets.get(engineId);
        if (foundedSocket) {
          foundedSocket.close();
        }
      } catch (e) {
        logger.warn("error while trying to connect", e);
        return new Response(null, { status: 501 });
      }
      if (!engineId) {
        logger.warn("error while trying to connect, this should not happen");
        return new Response(null, { status: 501 });
      }
      const { socket, response } = Deno.upgradeWebSocket(req);
      socket.addEventListener("open", () => {
        logger.log("engine connected", engineId);
        sockets.set(engineId, socket);
        const methods = { ...tool.rpcFactory.remoteMethods };
        methods[communication.engineId] = tool.rpcFactory.hostMethods;
        communication.addWebSocket(socket, engineId as UUIDDef);
        socket.send(JSON.stringify({
          engineId: communication.engineId,
          methods
        }));
      });
      socket.addEventListener("close", () => {
        logger.log("engine disconnected", engineId);
        sockets.delete(engineId);
        socket.close();
      });
      return response;
    });
  });

  onDestroy(async () => {
    if (websocketServer) {
      logger.log("stop Deno websocket server");
      for (const socket of sockets.values()) {
        socket.close();
      }
      sockets.clear();
      await websocketServer.shutdown();
    }
  });
}

export default Component(WebSocketServer, {
  name: "server",
  namespace: {
    name: "neweb.editor",
    package: "websocket"
  },
  runtime: "deno",
});
