import { useEffect, useState } from "react";

import { api, Team } from "../lib/api";
import { useMyTeam } from "../lib/myTeam";
import { clubIconName, currentAppIcon, setAppIcon } from "../lib/nativeExtras";
import { tapHaptic } from "../lib/platform";

// iPhone app only: which icon sits on the Home Screen. The icons and their
// names come from scripts/app-icon-choices.mjs.
export default function AppIconPicker() {
  const [current, setCurrent] = useState<{ supported: boolean; name: string | null } | null>(null);
  const [teams, setTeams] = useState<Team[]>([]);
  const mine = useMyTeam();
  useEffect(() => {
    currentAppIcon().then((c) => {
      setCurrent(c);
      if (c.supported) api.listTeams().then(setTeams).catch(() => {});
    });
  }, []);
  if (!current?.supported) return null;

  const clubs = [...teams].sort((a, b) => Number(b.slug === mine?.slug) - Number(a.slug === mine?.slug));
  const icons = [
    { name: null, image: "standard", label: "Full Set" },
    { name: "IconBlack", image: "black", label: "Black" },
    ...clubs.map((t) => ({ name: clubIconName(t.slug), image: t.slug, label: t.shortName })),
  ];
  const pick = async (name: string | null) => {
    tapHaptic();
    try {
      await setAppIcon(name);
      setCurrent({ supported: true, name });
    } catch {
      // Left as it was.
    }
  };
  return (
    <div className="w-full min-w-0">
      <div className="text-center text-[13px] font-semibold text-slate-400">App icon</div>
      <div role="radiogroup" aria-label="App icon" className="scrollbar-hide mt-2.5 flex gap-3.5 overflow-x-auto px-1 py-1">
        {icons.map((i) => {
          const on = current.name === i.name;
          return (
            <button key={i.image} type="button" role="radio" aria-checked={on} onClick={() => pick(i.name)} className="w-[66px] shrink-0 text-center">
              <img src={`/app-icons/${i.image}.webp`} alt="" width={66} height={66} className={`rounded-[15px] ${on ? "ring-2 ring-brand-violet ring-offset-2 ring-offset-[rgb(var(--c-surface))]" : ""}`} />
              <span className={`mt-1.5 block truncate text-[12px] font-semibold ${on ? "text-white" : "text-slate-400"}`}>{i.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
