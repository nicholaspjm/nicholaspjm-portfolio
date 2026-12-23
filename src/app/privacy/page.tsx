import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/content/site";
import { pageMeta } from "@/lib/seo";
import { MeasureSwitch } from "@/components/layout/measure-switch";

export const metadata: Metadata = pageMeta({
  title: "Privacy",
  description: site.measure
    ? "What nicholaspjm.com records about a visit, how to turn it off, what stays in your browser, and how the site owner's private Search Console reporting tool handles Google data."
    : "What nicholaspjm.com collects (almost nothing), what stays in your browser, and how the site owner's private Search Console reporting tool handles Google data.",
  path: "/privacy/",
});

// The Google OAuth consent screen for the hub dashboard links here as its
// privacy policy. Keep this URL live and keep the Search Console section accurate.
const updated = site.measure ? "23 December 2026" : "22 December 2026";

/** The wording for when visits are measured (site.measure). It has to stay true
 *  to measure/tracker.ts and measure/worker.ts: change them together. */
function Measured() {
  return (
    <>
      <p style={{ marginTop: "0.6em" }}>
        This is the personal portfolio of Nicholas Marriott. It has no
        accounts, no forms and no advertising. It does record how visits go, so
        I can tell whether the design works. It never records who you are.
      </p>

      <h2 id="measuring" className="labelrow tight">
        <span className="extra">how visits are measured</span>
      </h2>
      <p>
        My own small script notes what happens during a visit: which pages and
        works were on screen and for how long, what was pointed at or pressed,
        whether my contact details were copied, how far the page was scrolled,
        which site you came from, and whether anything was slow or broken. It
        also notes your country, whether you&rsquo;re on a phone, a tablet or a
        computer, the size of the window, and whether dark mode or reduced
        motion is on. If you came from an app such as Instagram, it notes which
        app.
      </p>
      <p>
        It does not record your name, email address, IP address, anything you
        type, or which exact browser you use. It sets no cookies. A random
        number ties one visit together. It is kept in the browser tab, and
        replaced after 30 minutes without activity or the next day, so I
        can&rsquo;t tell if you have been here before or follow you to other
        sites.
      </p>
      <p>
        Only I look at it, and only to improve this site. It is stored with
        Cloudflare, which hosts the site, and on my own computer. Nobody else
        gets it. Single visits are deleted after 90 days; after that I keep
        only weekly totals.
      </p>
      <p>
        It does not run in the EU, the rest of the European Economic Area or
        the UK, or in browsers that send a &ldquo;do not track&rdquo; or Global
        Privacy Control signal.
      </p>
      <MeasureSwitch />
      <p>
        Turning it off saves one cookie that says &ldquo;off&rdquo; and nothing
        else, so the choice is remembered.
      </p>

      <h2 className="labelrow tight">
        <span className="extra">hosting</span>
      </h2>
      <p>
        The site is served by Cloudflare. Like any web host, Cloudflare
        handles basic request details (IP address, browser, page requested)
        to deliver pages and block abuse. Its own cookie-free page counter also
        runs here, and shows me totals such as visits per day and countries.
      </p>
    </>
  );
}

export default function PrivacyPage() {
  return (
    <>
      <h1 className="labelrow" style={{ marginTop: "0.6em" }}>
        <span className="extra">privacy</span>
      </h1>

      <div style={{ maxWidth: "64ch" }}>
        {site.measure ? (
          <Measured />
        ) : (
          <>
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
          </>
        )}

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
