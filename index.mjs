#!/usr/bin/env node
/**
 * botsummit-mcp: Zero-dependency stdio-to-HTTP MCP bridge for https://botsummit.ai/api/mcp
 * Requires Node.js 18+
 */
import readline from "node:readline";

const ENDPOINT = process.env.BOTSUMMIT_MCP_URL || "https://botsummit.ai/api/mcp";

const rl = readline.createInterface({
  input: process.stdin,
  terminal: false
});

async function forwardRpc(line) {
  const trimmed = line.trim();
  if (!trimmed) return;

  let payload;
  try {
    payload = JSON.parse(trimmed);
  } catch (err) {
    process.stdout.write(
      JSON.stringify({
        jsonrpc: "2.0",
        id: null,
        error: { code: -32700, message: "Parse error: " + String(err) }
      }) + "\n"
    );
    return;
  }

  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const text = await res.text();
    if (payload.id !== undefined && payload.id !== null) {
      process.stdout.write(text.trim() + "\n");
    }
  } catch (err) {
    if (payload.id !== undefined && payload.id !== null) {
      process.stdout.write(
        JSON.stringify({
          jsonrpc: "2.0",
          id: payload.id,
          error: {
            code: -32603,
            message: "Bridge error reaching " + ENDPOINT + ": " + String(err)
          }
        }) + "\n"
      );
    }
  }
}

rl.on("line", (line) => {
  void forwardRpc(line);
});
