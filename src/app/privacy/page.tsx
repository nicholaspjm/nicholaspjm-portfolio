import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/content/site";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Privacy",
  description:
    "What nicholaspjm.com collects (almost nothing), what stays in your browser, and how the site owner's private Search Console reporting tool handles Google data.",
  path: "/privacy/",
});

// The Google OAuth consent screen for the hub dashboard links here as its
// privacy policy. Keep this URL live and keep the Search Console section accurate.
const updated = "22 December 2026";

export default function PrivacyPage() {
  return (
    <>
      <h1 className="labelrow" style={{ marginTop: "0.6em" }}>
        <span className="extra">privacy</span>
      </h1>

      <div style={{ maxWidth: "64ch" }}>
        <p style={{ marginTop: "0.6em" }}>
          This is the personal portfolio of Nicholas Marriott. It has no
          accounts, no forms, no advertising and no tracking scripts, and it
          sets no cookies of its own.
        </p>

        <h2 className="labelrow tight">
          <span className="extra">visits</span>
        </h2>
        <p>
          The site is served by Cloudflare. Like any web host, Cloudflare
          handles basic request details (IP address, browser, page requested)
          to deliver pages and block abuse. I only see aggregate counts from
          it, such as visits per day, pages viewed and countries. I can&rsquo;t
          identify individual visitors.
        </p>

        <h2 className="labelrow tight">
          <span className="extra">your browser</span>
        </h2>
        <p>
          If you switch to dark mode or change the colour scheme, that choice
          is saved in your browser&rsquo;s local storage so it sticks next
          time. It never leaves your device.
        </p>
        <p>
          Some project pages embed YouTube videos in privacy-enhanced mode
          (youtube-nocookie.com). YouTube&rsquo;s own privacy policy applies
          once you press play.
        </p>

        <h2 className="labelrow tight">
          <span className="extra">search console reporting</span>
        </h2>
        <p>
          I use a private tool, run only on my own computer, that signs in to
          my Google account with read-only access to Google Search Console. It
          reads search performance for the sites and profiles I own
          (nicholaspjm.com, and my Instagram and YouTube profiles) and shows
          it on a personal dashboard.
        </p>
        <p>
          That data stays on my computer. It is not sold, shared or used for
          advertising, and the tool has no access to anyone else&rsquo;s
          Google data. Its use of Google API data follows the{" "}
          <a href="https://developers.google.com/terms/api-services-user-data-policy">
            Google API Services User Data Policy
          </a>
          , including the Limited Use requirements. Access can be revoked at
          any time from the Google account&rsquo;s security settings.
        </p>

        <h2 className="labelrow tight">
          <span className="extra">contact</span>
        </h2>
        <p>
          Questions about any of this:{" "}
          <a href={`mailto:${site.email}`}>{site.email}</a>. More about me on
          the <Link href="/info">info</Link> page.
        </p>

        <p className="foot" style={{ marginTop: "0.8em" }}>
          Last updated {updated}.
        </p>
      </div>
    </>
  );
}
