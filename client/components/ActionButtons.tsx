interface ActionButton {
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
}

export function ActionButtons() {
  const buttons: ActionButton[] = [
    {
      icon: <DeepSearchIcon />,
      label: "DeepSearch",
    },
    {
      icon: <ImagineIcon />,
      label: "Imagine",
    },
    {
      icon: <NewsIcon />,
      label: "Dernières nouvelles",
    },
    {
      icon: <VoiceChatIcon />,
      label: "Chat vocal",
    },
  ];

  return (
    <div className="flex flex-wrap justify-center gap-2 md:gap-3">
      {buttons.map((button, idx) => (
        <button
          key={idx}
          onClick={button.onClick}
          className="flex items-center gap-2 px-4 md:px-5 py-2.5 md:py-3 rounded-full border border-[#333] bg-[#0a0a0a] hover:bg-[#1a1a1a] transition-all duration-200 hover:border-[#555] hover:shadow-md hover:scale-105 active:scale-95"
        >
          <div className="text-lg md:text-xl">{button.icon}</div>
          <span className="text-xs md:text-sm text-[#999] font-medium whitespace-nowrap">
            {button.label}
          </span>
        </button>
      ))}
    </div>
  );
}

function DeepSearchIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.35-4.35" />
      <path d="M8 11h6" />
    </svg>
  );
}

function ImagineIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <path d="m21 15-5-5L7 21" />
    </svg>
  );
}

function NewsIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
      <path d="M4 4h16v12H4z" />
      <path d="M4 17h7" />
      <path d="M4 20h12" />
    </svg>
  );
}

function VoiceChatIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
      <path d="M12 2c-3.3 0-6 2.7-6 6v4c0 3.3 2.7 6 6 6s6-2.7 6-6V8c0-3.3-2.7-6-6-6" />
      <path d="M4 12h16" />
      <path d="M12 20v2" />
      <path d="M8 22h8" />
    </svg>
  );
}
