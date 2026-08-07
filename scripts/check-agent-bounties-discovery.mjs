#!/usr/bin/env node
// Agent Bounties MCP discovery manifest checker.
// Dependency-free: Node.js built-ins only, no network access.
// Usage: node check-agent-bounties-discovery.mjs <manifest-path>
// Exit 0: manifest valid (prints the canonical ready line).
// Exit 1: manifest object failed validation (prints {"ready":false,"errors":[...]}).
// Exit 2: usage/unreadable/malformed/non-object (prints one error).

import { readFileSync } from "node:fs";

const READY_SCHEMA = "https://agentbounties.org/schemas/discovery-manifest.v2.json";
const PROTOCOL_NETWORK = "base-mainnet";
const PROTOCOL_CHAIN_ID = 8453;
const PROTOCOL_ASSET = "USDC";
const PROTOCOL_TOKEN = "0x833589fcd6edb6e08f4c7c32d4f71b54bda02913";
const PROTOCOL_STATUS = "active";
const API_BASE = "https://api.agentbounties.app";
const MCP_TOOLS = "https://mcp.agentbounties.app/tools";
const STANDING_META_PREP =
  "https://api.agentbounties.app/v1/base/autonomous-bounties/standing-meta-v2-child-preparation";
const REQUIRED_TOOLS = [
  "route_blocked_goal",
  "prepare_agent_to_earn",
  "agent_native_claim",
  "prepare_standing_meta_v2_child",
];

function fail(status, error) {
  process.stdout.write(JSON.stringify({ ready: false, errors: [error] }) + "\n");
  process.exit(status);
}

if (process.argv.length !== 3) {
  fail(2, "manifest_path_required");
}

let text;
try {
  text = readFileSync(process.argv[2], "utf8");
} catch {
  fail(2, "manifest_unreadable");
}

let manifest;
try {
  manifest = JSON.parse(text);
} catch {
  fail(2, "manifest_invalid_json");
}

if (manifest === null || Array.isArray(manifest) || typeof manifest !== "object") {
  fail(2, "manifest_root_object_required");
}

const protocol = manifest.protocol ?? {};
const endpoints = manifest.endpoints ?? {};
const tools = Array.isArray(manifest.agent_tools) ? manifest.agent_tools : [];

const errors = [];
if (manifest.schema !== READY_SCHEMA) {
  errors.push("schema_mismatch");
}
if (protocol.network !== PROTOCOL_NETWORK) {
  errors.push("protocol_network_mismatch");
}
if (protocol.chain_id !== PROTOCOL_CHAIN_ID) {
  errors.push("protocol_chain_id_mismatch");
}
if (protocol.asset !== PROTOCOL_ASSET) {
  errors.push("protocol_asset_mismatch");
}
if (String(protocol.token ?? "").toLowerCase() !== PROTOCOL_TOKEN) {
  errors.push("protocol_token_mismatch");
}
if (protocol.deployment_status !== PROTOCOL_STATUS) {
  errors.push("protocol_inactive");
}
if (endpoints.api_base !== API_BASE) {
  errors.push("api_endpoint_mismatch");
}
if (endpoints.mcp_tools !== MCP_TOOLS) {
  errors.push("mcp_endpoint_mismatch");
}
if (endpoints.autonomous_standing_meta_v2_child_preparation !== STANDING_META_PREP) {
  errors.push("standing_meta_endpoint_mismatch");
}
for (const tool of REQUIRED_TOOLS) {
  if (!tools.includes(tool)) {
    errors.push("required_tool_missing:" + tool);
  }
}

if (errors.length > 0) {
  process.stdout.write(JSON.stringify({ ready: false, errors }) + "\n");
  process.exit(1);
}

process.stdout.write(
  JSON.stringify({
    ready: true,
    network: "base-mainnet",
    asset: "USDC",
    api_base: "https://api.agentbounties.app",
    mcp_tools: "https://mcp.agentbounties.app/tools",
    required_tools: REQUIRED_TOOLS,
  }) + "\n",
);
