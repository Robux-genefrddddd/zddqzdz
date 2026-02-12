import { Check } from "lucide-react";
import { useEffect } from "react";

interface CopyNotificationProps {
  isVisible: boolean;
  onHide: () => void;
}

export function CopyNotification({ isVisible, onHide }: CopyNotificationProps) {
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(onHide, 2000);
      return () => clearTimeout(timer);
    }
  }, [isVisible, onHide]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center pointer-events-none z-50">
      <div className="bg-black border border-[#333] rounded-2xl px-8 py-6 flex items-center gap-4 animate-fade-in">
        <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center">
          <Check size={24} className="text-green-500" />
        </div>
        <div className="text-white font-medium">Code copied to clipboard</div>
      </div>
    </div>
  );
}
