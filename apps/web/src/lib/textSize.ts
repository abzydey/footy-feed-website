// Follows the iPhone's Text Size setting (Settings > Display & Brightness, or
// Accessibility > Larger Text). Sizes in tailwind.config.js multiply by
// --text-scale. Never below our normal size, and capped so nothing breaks.
// Android's web view already does this by itself.
const NORMAL = 17; // Apple's body size at the default setting
const MAX = 1.25;

export function followTextSize(): void {
  if (!/iPhone|iPad|iPod/.test(navigator.userAgent) || !CSS.supports("font", "-apple-system-body")) return;
  const probe = document.createElement("span");
  probe.style.cssText = "font:-apple-system-body;position:absolute;visibility:hidden";
  probe.setAttribute("aria-hidden", "true");
  const update = () => {
    document.body.appendChild(probe);
    const size = parseFloat(getComputedStyle(probe).fontSize);
    probe.remove();
    const scale = Math.min(MAX, Math.max(1, size / NORMAL || 1));
    document.documentElement.style.setProperty("--text-scale", scale.toFixed(3));
  };
  update();
  // The setting can change while Full Set is in the background.
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) update();
  });
}
