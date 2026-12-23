// An iOS-style on/off switch: violet when on.
export default function Switch({ on, busy = false, disabled = false, onChange, label }: { on: boolean; busy?: boolean; disabled?: boolean; onChange: () => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={busy || disabled}
      onClick={onChange}
      className={`relative h-[31px] w-[51px] shrink-0 rounded-full transition-colors duration-200 ${on ? "bg-brand-violet" : "bg-white/20"} ${busy ? "opacity-60" : disabled ? "opacity-40" : ""}`}
    >
      <span
        className={`absolute left-[2px] top-[2px] h-[27px] w-[27px] rounded-full bg-[#fff] shadow-[0_2px_6px_rgb(0_0_0/.3)] transition-transform duration-200 ${on ? "translate-x-5" : ""}`}
      />
    </button>
  );
}
