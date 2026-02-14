import { Check } from "lucide-react";
import { useEffect, useState } from "react";

interface CopyNotificationProps {
  isVisible: boolean;
  onHide: () => void;
}

export function CopyNotification({ isVisible, onHide }: CopyNotificationProps) {
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    if (isVisible) {
      setIsClosing(false);
      const timer = setTimeout(() => {
        setIsClosing(true);
        const closeTimer = setTimeout(onHide, 300);
        return () => clearTimeout(closeTimer);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isVisible, onHide]);

  if (!isVisible && !isClosing) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center pointer-events-none z-50">
      <div className={`bg-black border border-[#333] rounded-2xl px-8 py-6 flex items-center gap-4 shadow-2xl ${
        isClosing ? 'animate-notification-slide-out' : 'animate-notification-in'
      }`}>
        <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center animate-pulse">
          <Check size={24} className="text-green-500" />
        </div>
        <div className="text-white font-medium">Code copied to clipboard</div>
      </div>
    </div>
  );
}
