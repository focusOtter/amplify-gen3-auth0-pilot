import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { z } from "zod";

function buildServer() {
  const server = new McpServer({ name: "anna-dog-grooming", version: "0.1.0" });
  server.registerTool(
    "list_services",
    { description: "List Anna's grooming services", inputSchema: {} },
    async () => ({ content: [{ type: "text", text: "Bath & Brush, Full Groom, Nail Trim" }] }),
  );
  server.registerTool(
    "echo_dog",
    { description: "Echo a dog's name", inputSchema: { name: z.string() } },
    async ({ name }) => ({ content: [{ type: "text", text: `Booked a spot for ${name}` }] }),
  );
  return server;
}

async function handle(req: Request) {
  const server = buildServer();
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });
  await server.connect(transport);
  return transport.handleRequest(req);
}

export { handle as GET, handle as POST, handle as DELETE };
