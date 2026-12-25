import { notFound } from "next/navigation";
import { getPage, getContentHtml } from "@/lib/content";
import { behaviorsFor } from "@/lib/pageBehaviors";
import PageBehaviors from "./PageBehaviors";

/**
 * Renders a migrated page: its cleaned, self-contained Webflow markup injected as
 * static HTML, plus the small set of re-authored client behaviors for that page.
 * Using injected HTML keeps these design-heavy pages pixel-faithful to the
 * original export without hand-porting thousands of inline styles.
 */
// Pages that hold their content hidden until above-the-fold media has loaded,
// then fade in smoothly (see `contentReveal` in PageBehaviors + `.page-reveal` in
// main.css). The wrapper ships already at opacity 0, so the <noscript> override
// keeps the page visible when JS is unavailable.
const REVEAL_ON_LOAD = new Set(["home", "play"]);

export default function PageShell({ contentKey }: { contentKey: string }) {
  const info = getPage(contentKey);
  if (!info) notFound();
  const html = getContentHtml(info.file);
  const behaviors = behaviorsFor(info.key);
  const reveal = REVEAL_ON_LOAD.has(info.key);
  const className = [info.bodyClass, reveal ? "page-reveal" : ""].filter(Boolean).join(" ") || undefined;
  return (
    <>
      {reveal && (
        <noscript>
          <style>{`.page-reveal{opacity:1}`}</style>
        </noscript>
      )}
      <div className={className} dangerouslySetInnerHTML={{ __html: html }} />
      <PageBehaviors behaviors={behaviors} />
    </>
  );
}
