import { execSync } from "node:child_process";
import { site } from "@/content/site";

/** Which version of the site a visit saw, so changes can be compared. */
function release(): string {
  const sha = process.env.WORKERS_CI_COMMIT_SHA;
  if (sha) return sha.slice(0, 8);
  try {
    return execSync("git rev-parse --short=8 HEAD", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
  } catch {
    return "";
  }
}

/**
 * The visit measuring in measure/: first-party, no cookies. The worker there
 * decides who gets the script, so nothing runs for anyone who opted out or is
 * somewhere that asks for consent first. Renders nothing until site.measure is on.
 */
export function Analytics() {
  if (!site.measure || process.env.NODE_ENV !== "production") return null;
  return <script async fetchPriority="low" src="/_m/t.js" data-v={release()} />;
}
