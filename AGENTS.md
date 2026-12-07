# Agent tools repository

Core behavior lives in src/lib; CLI/MCP adapters in agents. Keep functions deterministic and browser-independent. Run npm run check before proposing changes. Keep the committed Skill script synchronized with the built CLI using npm run build; copy build/skills/linkedin-publishing/scripts/linkedin-tools.cjs to skills/linkedin-publishing/scripts/linkedin-tools.cjs after core changes. Keep licenses and notices with bundles. Never log draft contents or write non-protocol output to MCP stdout. Publishing a release is separate from building.
