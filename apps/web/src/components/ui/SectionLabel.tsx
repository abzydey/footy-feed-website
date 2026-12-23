import { ReactNode } from "react";

/** Section header — "Recent news", "Squad", "Social", etc. */
export default function SectionLabel({ children }: { children: ReactNode }) {
  return <h2 className="section-title mb-2.5">{children}</h2>;
}
