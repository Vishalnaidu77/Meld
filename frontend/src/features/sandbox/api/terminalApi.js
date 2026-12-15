import { io } from "socket.io-client";

export function connectTerminal(agentOrigin, handlers) {
  const socket = io(agentOrigin, { transports: ["websocket", "polling"] });
  socket.on("connect", handlers.onConnect);
  socket.on("disconnect", handlers.onDisconnect);
  socket.on("connect_error", handlers.onDisconnect);
  socket.on("terminal-output", handlers.onOutput);
  return socket;
}
