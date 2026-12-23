import { ReactNode } from "react";

interface PageHeroProps {
  eyebrow?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  children?: ReactNode; // e.g. a FollowButton, rendered alongside the title
}

/** Shared page header — small quiet kicker, title, one-line subtitle and an
 * optional action. Same type scale as Home's cards: compact, app-style,
 * rather than a big banner that pushes the content down. */
export default function PageHero({ eyebrow, title, subtitle, children }: PageHeroProps) {
  return (
    <div className="pt-1 lg:pt-3">
      {eyebrow && (
        <div className="text-[13px] font-semibold text-slate-400 mb-0.5">{eyebrow}</div>
      )}
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display italic font-black text-[32px] lg:text-[40px] leading-tight tracking-tight text-white">{title}</h1>
        {children}
      </div>
      {subtitle && <p className="text-slate-400 text-[14.5px] mt-1.5">{subtitle}</p>}
    </div>
  );
}
