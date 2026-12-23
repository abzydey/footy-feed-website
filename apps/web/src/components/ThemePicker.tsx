import { useState } from "react";

import { clubThemeOn, setClubThemeOn } from "../lib/clubTheme";
import { useMyTeam } from "../lib/myTeam";
import { getThemePref, setThemePref, ThemePref } from "../lib/theme";
import AppIconPicker from "./AppIconPicker";
import Switch from "./ui/Switch";

const OPTIONS: { value: ThemePref; label: string }[] = [
  { value: "dark", label: "Dark" },
  { value: "light", label: "Light" },
  { value: "system", label: "Match my phone" },
];

// Appearance switch (Dark / Light / Match my phone) — in the footer and the
// More sheet. The top-bar sun/moon (ThemeToggle) is the quick dark/light flip.
export default function ThemePicker() {
  const [pref, setPref] = useState<ThemePref>(getThemePref);
  const [clubOn, setClubOn] = useState(clubThemeOn);
  const team = useMyTeam();

  return (
    <div className="flex w-full max-w-full min-w-0 flex-col items-center gap-3 sm:w-auto">
    <div className="flex items-center gap-3">
      <span className="text-[12.5px] font-semibold text-slate-400">Appearance</span>
      <div role="radiogroup" aria-label="Appearance" className="flex rounded-full border border-white/[.09] bg-surface p-0.5">
        {OPTIONS.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={pref === o.value}
            onClick={() => {
              setThemePref(o.value);
              setPref(o.value);
            }}
            className={`rounded-full px-3 py-1 text-[12px] font-bold transition-colors duration-150 ${
              pref === o.value ? "bg-brand-violet/15 text-brand-violet" : "text-slate-400 hover:text-white"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
      {team && (
        <div className="flex items-center gap-3">
          <span className="text-[13px] font-semibold text-slate-300">{team.shortName} colours</span>
          <Switch
            on={clubOn}
            label={`${team.shortName} colours`}
            onChange={() => {
              setClubThemeOn(!clubOn);
              setClubOn(!clubOn);
            }}
          />
        </div>
      )}
      <AppIconPicker />
    </div>
  );
}
