import { executeRequest, MAX_REQUEST_BYTES } from "./tools";

async function main() {
  if (process.argv.includes("--help")) {
    process.stdout.write('Read one JSON request from stdin: {"tool":"audit_post","arguments":{"text":"A draft"}}\nTools: format_text, audit_post, get_constraints, convert_markdown\n');
    return;
  }
  if (process.argv.length > 2) throw new Error("Pass the request through stdin, not command-line arguments. Use --help for the request shape.");
  const chunks: Buffer[] = [];
  let bytes = 0;
  for await (const chunk of process.stdin) {
    const data = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    bytes += data.length;
    if (bytes > MAX_REQUEST_BYTES) throw new Error("JSON request exceeds 512 KiB.");
    chunks.push(data);
  }
  const request = JSON.parse(Buffer.concat(chunks).toString("utf8")) as unknown;
  process.stdout.write(JSON.stringify(executeRequest(request)) + "\n");
}

main().catch(() => {
  // Avoid echoing input, draft content or parser diagnostics to process logs.
  process.stderr.write("Invalid request. Check the tool name, required fields, supported actions and 100,000-unit text limit. Use --help for the request shape.\n");
  process.exitCode = 1;
});
