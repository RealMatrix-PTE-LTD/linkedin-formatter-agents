# v{{VERSION}}

First public release of LinkedIn Formatter's local agent tools.

- `format_text`, `audit_post`, `convert_markdown`, and `get_constraints`.
- Standalone CLI and stdio MCP with bundled runtime dependencies.
- Portable `linkedin-publishing` Skill with an included deterministic script.
- Markdown task-list, entity, link, image-description, and quote handling.
- Input limits, structured responses, explicit-only audit repairs, and no telemetry.

Requires Node.js 20.19+. Download the tools ZIP for CLI/MCP or the Skill ZIP for
Skill-only installation. SHA-256 checksums are in `SHA256SUMS`; each archive
contains a file manifest, MIT license, and third-party notices.

This is a local stdio integration, not a hosted MCP URL. Host-specific setup varies.
LinkedIn limits are bundled reference data; the actual composer is authoritative.
