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
    <div className="flex flex-wrap justify-center gap-3 px-4 py-6 md:px-8 md:py-8">
      {buttons.map((button, idx) => (
        <button
          key={idx}
          onClick={button.onClick}
          className="flex flex-col items-center gap-2 p-3 md:p-4 rounded-2xl border border-[#333] bg-[#0a0a0a] hover:bg-[#1a1a1a] transition-all duration-200 text-center hover:border-[#555]"
        >
          <div className="text-2xl md:text-3xl">{button.icon}</div>
          <span className="text-xs md:text-sm text-[#999] font-medium">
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
