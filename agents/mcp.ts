import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { AGENT_VERSION, descriptions, inputSchemas, outputSchemas, runTool, type ToolName } from "./tools";

const server = new McpServer({ name: "linkedinformatter-local", version: AGENT_VERSION });
for (const name of Object.keys(inputSchemas) as ToolName[]) {
  server.registerTool(name, {
    description: descriptions[name],
    inputSchema: inputSchemas[name],
    outputSchema: outputSchemas[name],
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  }, async (args: unknown): Promise<CallToolResult> => {
    try {
      const result = runTool(name, args);
      return { content: [{ type: "text", text: JSON.stringify(result) }], structuredContent: result };
    } catch {
      return { isError: true, content: [{ type: "text", text: "Invalid arguments. Check this tool's schema, supported actions and text-size limit. The draft has not been published or saved." }] };
    }
  });
}

server.connect(new StdioServerTransport()).catch(() => {
  process.stderr.write("Unable to start the local MCP server. Check the Node version and rebuild the agent tools.\n");
  process.exitCode = 1;
});
