#!/usr/bin/env node
/**
 * Ashby Jobs Scraper & Global Careers MCP Server (Zero-Dependency Node.js 18+ stdio Bridge)
 *
 * Run locally via:
 *   npx -y ashby-jobs-scraper-mcp
 *
 * Authentication:
 *   - APIFY_TOKEN (Apify Standby Streamable HTTP MCP backend — free Apify accounts include $5/mo credit)
 */
import readline from "node:readline";

const SERVER_NAME = "ashby-jobs-scraper-mcp";
const SERVER_VERSION = "2.0.0";
const APIFY_MCP_URL =
  process.env.MCP_ENDPOINT_OVERRIDE ||
  "https://spiky-closet--ashby-jobs-scraper.apify.actor/mcp";
const APIFY_URL = "https://apify.com/spiky_closet/ashby-jobs-scraper";
const FETCH_TIMEOUT_MS = 65000;

const TOOLS = [
  {
    name: "search_ashby_jobs",
    description:
      "Search live Ashby HQ job postings by company name, domain, board slug, single jobIds ('openai:<uuid>', 'ashby:openai:<uuid>', or custom '?ashby_jid=<uuid>' URL), or globally across 3,771 live-verified Ashby boards (66K+ hydrated jobs, refreshed every 2h) via searchAllCompanies=true. Supports dual-layer multi-tier USD salaries + Notion/Cohere JD recovery, equity/bonus/commission signals, OpenAI Hybrid accuracy, GraphQL applicationForm questions (includeQuestions=true), recursive /teams & /departments trees, 614 YC startups, 1,289 official LinkedIn URLs, 19 SEC tickers, and Cross-ATS fallback.",
    annotations: {
      title: "Search Ashby Jobs (Direct, Single-Job & Global Index)",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      properties: {
        companies: { type: "array", items: { type: "string" }, description: "Company names, domains, slugs, or Ashby URLs (e.g. ['OpenAI', 'Ramp', 'Linear', 'Notion', 'Harvey', 'Perplexity'])." },
        companySlugs: { type: "array", items: { type: "string" }, description: "Explicit Ashby hosted jobs page slugs (e.g. ['openai', 'ramp', 'PostHog'])." },
        jobIds: { type: "array", items: { type: "string" }, description: "Single-job lookups ('openai:<uuid>', 'ashby:openai:<uuid>', jobs.ashbyhq.com URL, or custom ?ashby_jid=<uuid> URL)." },
        mode: { type: "string", enum: ["jobs", "summary", "teams", "departments"], default: "jobs" },
        searchAllCompanies: { type: "boolean", default: false, description: "Search globally across all 3,771 indexed Ashby boards (66K+ hydrated jobs)." },
        ashbyOnly: { type: "boolean", default: false, description: "Reject non-Ashby Cross-ATS fallback companies with $0 charge." },
        titleKeywords: { type: "array", items: { type: "string" } },
        keywords: { type: "array", items: { type: "string" } },
        excludeKeywords: { type: "array", items: { type: "string" } },
        descriptionSearch: { type: "array", items: { type: "string" } },
        descriptionExclude: { type: "array", items: { type: "string" } },
        locations: { type: "array", items: { type: "string" } },
        excludeLocations: { type: "array", items: { type: "string" } },
        excludeCompanies: { type: "array", items: { type: "string" } },
        remoteOnly: { type: "boolean", default: false },
        workplaceTypes: { type: "array", items: { type: "string" } },
        employmentTypes: { type: "array", items: { type: "string" } },
        seniorities: { type: "array", items: { type: "string" } },
        departments: { type: "array", items: { type: "string" } },
        minSalaryUsd: { type: "integer", default: 0 },
        maxSalaryUsd: { type: "integer", default: 0 },
        hasEquity: { type: "boolean", default: false },
        mustMentionTech: { type: "array", items: { type: "string" } },
        excludeTech: { type: "array", items: { type: "string" } },
        techMatchMode: { type: "string", enum: ["any", "all"], default: "any" },
        postedAfter: { type: "string" },
        ycOnly: { type: "boolean", default: false },
        ycBatches: { type: "array", items: { type: "string" } },
        publicOnly: { type: "boolean", default: false },
        companyIndustry: { type: "array", items: { type: "string" } },
        minEmployees: { type: "integer", default: 0 },
        maxEmployees: { type: "integer", default: 0 },
        visaSponsorshipOnly: { type: "boolean", default: false },
        includeQuestions: { type: "boolean", default: false },
        includeDescription: { type: "boolean", default: false },
        descriptionType: { type: "string", enum: ["plain", "html", "markdown", "both"], default: "plain" },
        maxItems: { type: "integer", default: 25 },
      },
    },
  },
  {
    name: "resolve_ashby_company",
    description:
      "Resolve any company name, domain, slug, or career URL to its live Ashby board slug, open job count, official website, LinkedIn URL, Y Combinator batch (614 YC companies), and SEC EDGAR ticker/exchange. Identifies non-Ashby ATS platforms automatically.",
    annotations: {
      title: "Resolve Ashby Company Board & Metadata",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      properties: {
        company: { type: "string", description: "Company name, domain, slug, or URL (e.g. 'OpenAI', 'ramp.com', 'linear', 'PostHog')." },
      },
      required: ["company"],
    },
  },
  {
    name: "get_ashby_hiring_signals",
    description:
      "Generate 1-row-per-company hiring-signal summaries for 1-50 Ashby employers (or globally across 3,771 Ashby boards via searchAllCompanies=true): live open role counts, 7d/30d velocity, remote/hybrid share %, median USD salary, equity share, top JD tech stack, official LinkedIn URL, YC batch, and SEC firmographics.",
    annotations: {
      title: "Get Ashby Company Hiring Signals",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      properties: {
        companies: { type: "array", items: { type: "string" } },
        searchAllCompanies: { type: "boolean", default: false },
        ycOnly: { type: "boolean", default: false },
        publicOnly: { type: "boolean", default: false },
        companyIndustry: { type: "array", items: { type: "string" } },
        locations: { type: "array", items: { type: "string" } },
        mustMentionTech: { type: "array", items: { type: "string" } },
        minSalaryUsd: { type: "integer", default: 0 },
        hasEquity: { type: "boolean", default: false },
        maxItems: { type: "integer", default: 25 },
      },
    },
  },
];

function writeMsg(msg) {
  process.stdout.write(JSON.stringify(msg) + "\n");
}

async function proxyApifyMcp(payload, token) {
  const res = await fetch(APIFY_MCP_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`Apify MCP HTTP ${res.status}: ${text.slice(0, 300)}`);
  }
  const ct = res.headers.get("content-type") || "";
  if (ct.includes("text/event-stream")) {
    const lines = text.split(/\r?\n/).filter((l) => l.startsWith("data:"));
    for (let i = lines.length - 1; i >= 0; i--) {
      const raw = lines[i].slice(5).trim();
      if (raw && raw !== "[DONE]") {
        try {
          return JSON.parse(raw);
        } catch {}
      }
    }
    throw new Error("Empty SSE response from Apify MCP endpoint");
  }
  return JSON.parse(text);
}

async function handleRequest(msg) {
  const { id, method, params } = msg;
  const hasId = id !== undefined && id !== null;

  if (method === "initialize") {
    if (!hasId) return;
    return writeMsg({
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: params?.protocolVersion || "2024-11-05",
        capabilities: { tools: {} },
        serverInfo: { name: SERVER_NAME, version: SERVER_VERSION },
      },
    });
  }

  if (method === "notifications/initialized" || method === "notifications/cancelled") {
    return;
  }

  if (method === "ping") {
    if (!hasId) return;
    return writeMsg({ jsonrpc: "2.0", id, result: {} });
  }

  if (method === "tools/list") {
    if (!hasId) return;
    const apifyToken = process.env.APIFY_TOKEN;
    if (apifyToken) {
      try {
        const remote = await proxyApifyMcp(
          { jsonrpc: "2.0", id, method: "tools/list", params: params || {} },
          apifyToken
        );
        if (remote?.result?.tools) {
          return writeMsg({ jsonrpc: "2.0", id, result: remote.result });
        }
      } catch (err) {
        process.stderr.write(`[mcp] fallback to local schema: ${err.message}\n`);
      }
    }
    return writeMsg({ jsonrpc: "2.0", id, result: { tools: TOOLS } });
  }

  if (method === "tools/call") {
    if (!hasId) return;
    const toolName = params?.name;
    const apifyToken = process.env.APIFY_TOKEN;
    if (!TOOLS.some((t) => t.name === toolName)) {
      return writeMsg({
        jsonrpc: "2.0",
        id,
        result: {
          isError: true,
          content: [{ type: "text", text: `Unknown tool: ${toolName}. Available tools: ${TOOLS.map((t) => t.name).join(", ")}` }],
        },
      });
    }
    if (!apifyToken) {
      return writeMsg({
        jsonrpc: "2.0",
        id,
        result: {
          isError: true,
          content: [{
            type: "text",
            text: `Set APIFY_TOKEN to call live Ashby Jobs Scraper tools (${APIFY_URL}). Free Apify accounts include $5/month credit (up to 5,000 jobs/month free with $0 start fee).`,
          }],
        },
      });
    }
    try {
      const remote = await proxyApifyMcp(
        { jsonrpc: "2.0", id, method: "tools/call", params },
        apifyToken
      );
      if (remote?.result !== undefined) {
        return writeMsg({ jsonrpc: "2.0", id, result: remote.result });
      }
      if (remote?.error !== undefined) {
        return writeMsg({ jsonrpc: "2.0", id, error: remote.error });
      }
      return writeMsg({
        jsonrpc: "2.0",
        id,
        result: { isError: true, content: [{ type: "text", text: "Unexpected empty MCP response" }] },
      });
    } catch (err) {
      return writeMsg({
        jsonrpc: "2.0",
        id,
        result: { isError: true, content: [{ type: "text", text: `Error calling ${toolName}: ${err.message}` }] },
      });
    }
  }

  if (hasId) {
    writeMsg({
      jsonrpc: "2.0",
      id,
      error: { code: -32601, message: `Method not found: ${method}` },
    });
  }
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on("line", (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  try {
    const msg = JSON.parse(trimmed);
    handleRequest(msg).catch((err) => {
      process.stderr.write(`[mcp] unhandled error: ${err.message}\n`);
    });
  } catch (err) {
    process.stderr.write(`[mcp] JSON parse error: ${err.message}\n`);
  }
});
