import type { Metadata } from "next";
import { site } from "@/content/site";
import { pageMeta } from "@/lib/seo";
import { MeasureSwitch } from "@/components/layout/measure-switch";

export const metadata: Metadata = pageMeta({
  title: "Privacy",
  description: "Privacy policy for nicholaspjm.com: analytics, hosting, embedded video and the use of Google data.",
  path: "/privacy/",
});

// The Google OAuth consent screen for the hub dashboard links here as its
// privacy policy. Keep this URL live and keep the Google data section accurate.
const updated = "26 December 2026";

/** Shown when visits are measured (site.measure). It has to stay true to
 *  measure/tracker.ts and measure/worker.ts: change them together. */
function Analytics() {
  return (
    <>
      <h2 id="measuring">Analytics</h2>
      <p>
        This website records how it is used in order to improve it: pages and
        works viewed, interactions, referring site, country, device type,
        display settings and technical performance. Names, email addresses, IP
        addresses and typed text are not recorded, and visitors are not
        identified or followed between visits or to other websites.
      </p>
      <p>
        Records are stored with Cloudflare and by the site owner, are not sold
        or shared, and are deleted after 90 days, leaving only weekly totals.
        Visitors in the EEA and the UK, and browsers that send a Do Not Track or
        Global Privacy Control signal, are not included. Opting out is
        remembered with a single cookie.
      </p>
      <MeasureSwitch />
    </>
  );
}

export default function PrivacyPage() {
  return (
    <>
      <h1>Privacy</h1>

      <div style={{ maxWidth: "64ch" }}>
        {site.measure && <Analytics />}

        <h2>Hosting and embedded content</h2>
        <p>
          The website is hosted by Cloudflare, which processes request data,
          including IP addresses, to deliver and protect it and to provide
          aggregate visitor statistics. Embedded videos are served by YouTube in
          privacy-enhanced mode and are subject to Google&rsquo;s privacy
          policy. The light or dark display preference is stored only in the
          browser.
        </p>

        <h2>Google data</h2>
        <p>
          A private reporting tool, used only by the site owner, has read-only
          access to Google Search Console data for the owner&rsquo;s own website
          and profiles. The data is stored on the owner&rsquo;s computer and is
          not sold, shared or used for advertising. Its use adheres to the{" "}
          <a href="https://developers.google.com/terms/api-services-user-data-policy">
            Google API Services User Data Policy
          </a>
          , including the Limited Use requirements.
        </p>

        <h2>Contact</h2>
        <p>
          <a href={`mailto:${site.email}`}>{site.email}</a>
        </p>

        <p className="foot" style={{ marginTop: "0.8em" }}>
          Last updated {updated}.
        </p>
      </div>
    </>
  );
}
