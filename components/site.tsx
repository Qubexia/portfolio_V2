"use client";

import { useEffect } from "react";
import { shellHtml } from "@/lib/site/shell";
import type { SiteData, View } from "@/lib/site/types";

/** Every page. The markup is plain HTML that the ink engine owns after it starts; React only puts it on the page. */
export default function Site({ data, view }: { data: SiteData; view: View }) {
  useEffect(() => {
    import("@/lib/site/engine").then(({ start }) => start(data));
    // The engine starts once and lives as long as the document.
  }, []);

  return <div dangerouslySetInnerHTML={{ __html: shellHtml(data, view) }} suppressHydrationWarning />;
}
