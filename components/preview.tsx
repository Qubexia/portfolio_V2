"use client";

import { useEffect, useRef } from "react";

/** The page inside the dashboard: empty until the dashboard sends the draft. */
export default function Preview({ dashboard }: { dashboard: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    import("@/lib/site/engine/preview").then(({ preview }) => preview(box.current!, dashboard));
  }, []);
  return <div ref={box} />;
}
