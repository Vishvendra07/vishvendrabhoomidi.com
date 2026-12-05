import fs from "node:fs";
import { chromium } from "@playwright/test";
import { DeploymentCheckError, waitForPagesDeployment } from "../src/lib/deployment-status";
let stage = "published snapshot validation";
async function main() {
  const { commit } = JSON.parse(fs.readFileSync(".private/published.json", "utf8"));
  const expected = JSON.parse(fs.readFileSync("src/data/activity.json", "utf8"));
  if (!/^[a-f0-9]{40}$/.test(commit)) throw new Error("Invalid commit");
  stage = "Cloudflare deployment status";
  const publishedAt = expected.metadata.updatedAt;
  if (typeof publishedAt !== "string" || !Number.isFinite(Date.parse(publishedAt))) throw new Error("Invalid snapshot date");
  const evidence = await waitForPagesDeployment({readState: async () => {
    const response = await fetch(`https://api.github.com/repos/Vishvendra07/vishvendrabhoomidi.com/commits/${commit}/check-runs`, { headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}`, "accept": "application/vnd.github+json" }, signal: AbortSignal.timeout(30_000) });
    if (!response.ok) throw new Error("Check status unavailable");
    const result = await response.json() as { check_runs: { name: string; status: string; conclusion: string }[] };
    const pages = result.check_runs.find(check => check.name === "Cloudflare Pages");
    return pages?.status === "completed" ? (pages.conclusion === "success" ? "success" : "failure") : "pending";
  }, isPublished: async () => {
    const response = await fetch("https://vishvendrabhoomidi.com", {headers:{"cache-control":"no-cache"}, signal:AbortSignal.timeout(30_000)});
    return response.ok && (response.headers.get("content-type") || "").includes("text/html") && (await response.text()).includes(publishedAt);
  }, onProgress: elapsed => console.log(`Waiting for Cloudflare Pages: ${Math.floor(elapsed / 60_000)} of 25 minutes elapsed.`)});
  console.log(evidence === "public" ? "The exact refreshed snapshot is live; continuing browser verification despite a pending Pages callback." : "Cloudflare Pages confirmed deployment; continuing browser verification.");
  stage = "public browser verification";
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const errors: string[] = []; page.on("pageerror", error => errors.push(error.message));
    const response = await page.goto("https://vishvendrabhoomidi.com", { waitUntil: "networkidle" });
    if (response?.status() !== 200) throw new Error("Public site unavailable");
    await page.locator(".activity-section").scrollIntoViewIfNeeded();
    const badge = page.locator(".source-badge"); await badge.waitFor();
    const summary = expected.metadata.accountSummary;
    await page.waitForFunction(() => !!document.querySelector(".activity-summary strong"));
    const values = await page.locator(".activity-summary strong").allTextContents();
    const total = await page.locator(".activity-summary strong").first().getAttribute("title");
    if (await badge.innerText() !== "In sync" || total !== `${new Intl.NumberFormat("en-US").format(summary.lifetimeTokens)} tokens`
      || values[2] !== (summary.currentStreakDays === null ? "—" : `${summary.currentStreakDays}d`) || values[3] !== `${summary.longestStreakDays}d` || errors.length) throw new Error("Public data verification failed");
    const html = await page.content(); if (!html.includes(publishedAt)) throw new Error("Public snapshot is stale");
    if (/refresh_token|access_token|accountKey/.test(html)) throw new Error("Private field exposure");
    console.log("Verified live lifetime total, both streaks, sync state and privacy boundaries.");
  } finally { await browser.close(); }
}
main().catch(error => { const code = error instanceof DeploymentCheckError ? error.code : "verification_failed"; console.error(`Hosted verification failed at ${stage} (${code}). No private data was logged.`); process.exitCode = 1; });
