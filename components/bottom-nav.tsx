function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
      <path
        fill="currentColor"
        d="M3.2 10.4 12 3.2l8.8 7.2V20a1.2 1.2 0 0 1-1.2 1.2h-5.1v-6.1H9.5v6.1H4.4A1.2 1.2 0 0 1 3.2 20v-9.6Z"
      />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
      <path d="M3.5 10h17M8 3.5v3M16 3.5v3" strokeLinecap="round" />
    </svg>
  );
}

function FocusIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <path
        d="M9 4.5H5.2A1.2 1.2 0 0 0 4 5.7V9.5M15 4.5h3.8A1.2 1.2 0 0 1 20 5.7V9.5M20 14.5v3.8a1.2 1.2 0 0 1-1.2 1.2H15M4 14.5v3.8A1.2 1.2 0 0 0 5.2 19.5H9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ProfileIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="8.2" />
      <circle cx="12" cy="10" r="2.3" />
      <path d="M7.7 17.1c.7-1.9 2.2-2.9 4.3-2.9s3.6 1 4.3 2.9" strokeLinecap="round" />
    </svg>
  );
}

const items = [
  { label: "Home", icon: HomeIcon, current: true },
  { label: "Calendar", icon: CalendarIcon, current: false },
  { label: "Focus", icon: FocusIcon, current: false },
  { label: "Profile", icon: ProfileIcon, current: false },
];

export function BottomNav() {
  return (
    <nav
      aria-label="Primary"
      className="grid grid-cols-4 border-t border-black/5 bg-white px-2 pt-[22px] pb-[max(22px,env(safe-area-inset-bottom))]"
    >
      {items.map((item) => {
        const Icon = item.icon;

        return (
          <button
            key={item.label}
            type="button"
            aria-current={item.current ? "page" : undefined}
            aria-label={item.label}
            className={`flex items-center justify-center ${
              item.current ? "text-ink" : "text-[#9a9a9c]"
            }`}
          >
            <Icon />
          </button>
        );
      })}
    </nav>
  );
}
