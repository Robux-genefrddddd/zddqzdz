import { useState, useEffect } from "react";
import { GrokIcon } from "./GrokLogo";
import {
  Search,
  MessageSquare,
  Mic,
  Image,
  FolderOpen,
  Clock,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
} from "lucide-react";

interface HistoryItem {
  id: string;
  title: string;
  date: string;
}

const historyItems: HistoryItem[] = [
  { id: "1", title: "Achat comptes Roblox veri...", date: "Hier" },
  { id: "2", title: "L'affaire Epstein : ton avis ?", date: "Cette semaine" },
  { id: "3", title: "L'affaire Epstein : faits et pr...", date: "Cette semaine" },
  { id: "4", title: "Meilleur Cheat Lethal Comp...", date: "Cette semaine" },
  { id: "5", title: "Nitro 1 an pas cher volé ou...", date: "Cette semaine" },
  { id: "6", title: "Threaded Obfuscator Leaks...", date: "Cette semaine" },
  { id: "7", title: "Vente accès ChatGPT Plus...", date: "Cette semaine" },
  { id: "8", title: "Sea of Thieves 2025 : Clé...", date: "Cette semaine" },
  { id: "9", title: "Fake Codite Premium Sideb...", date: "February" },
  { id: "10", title: "Popular MySellAuth Cheat...", date: "February" },
];

const navItems = [
  { icon: Search, label: "Rechercher", shortcut: "Ctrl+K" },
  { icon: MessageSquare, label: "Chat", active: true },
  { icon: Mic, label: "Voix" },
  { icon: Image, label: "Imagine" },
  { icon: FolderOpen, label: "Projets" },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [showHistory, setShowHistory] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth < 768) {
        setCollapsed(true);
      }
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Mobile menu button (rendered outside sidebar for mobile)
  if (isMobile && !mobileOpen) {
    return (
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed top-4 left-4 z-50 p-2 bg-[#1a1a1a] rounded-xl border border-[#333] text-white hover:bg-[#252525] transition-colors"
      >
        <Menu size={20} />
      </button>
    );
  }

  return (
    <>
      {/* Search Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="bg-[#1a1a1a] border border-[#333] rounded-3xl w-full max-w-2xl mx-4 p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher..."
              className="w-full bg-[#0a0a0a] border border-[#333] rounded-full px-6 py-4 text-white placeholder-[#666] outline-none focus:border-[#555] transition-colors text-lg"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === "Escape") setSearchOpen(false);
                if (e.key === "Enter") {
                  // Handle search
                  console.log("Searching for:", searchQuery);
                  setSearchOpen(false);
                  setSearchQuery("");
                }
              }}
            />
            <div className="mt-4 text-[#666] text-sm">
              <p>Appuyez sur <span className="text-[#999]">Entrée</span> pour rechercher ou <span className="text-[#999]">Échap</span> pour fermer</p>
            </div>
          </div>
        </div>
      )}

      {/* Mobile overlay */}
      {isMobile && mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <div
        className={`${
          isMobile
            ? "fixed left-0 top-0 h-screen z-50 transition-all"
            : "relative"
        } w-64 bg-[#0a0a0a] border-r border-[#1a1a1a] flex flex-col ${
          collapsed && !isMobile ? "w-20" : ""
        } transition-all duration-300`}
      >
        {/* Header with Logo and Close button for mobile */}
        <div className="p-4 border-b border-[#1a1a1a] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <GrokIcon className="w-6 h-6 text-white" />
          </div>
          {isMobile && (
            <button
              onClick={() => setMobileOpen(false)}
              className="p-1 text-[#666] hover:text-white transition-colors rounded-lg"
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* Navigation - Static */}
        <nav className="p-3 space-y-2">
          {navItems.map((item) => (
          <button
            key={item.label}
            onClick={() => item.label === "Rechercher" && setSearchOpen(true)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
              item.active
                ? "bg-[#1a1a1a] text-white"
                : "text-[#8a8a8a] hover:text-white hover:bg-[#141414]"
            }`}
          >
              <item.icon size={20} />
              {!collapsed && (
                <>
                  <span className="text-sm font-medium flex-1 text-left">
                    {item.label}
                  </span>
                  {item.shortcut && (
                    <span className="text-xs text-[#555] ml-auto">
                      {item.shortcut}
                    </span>
                  )}
                </>
              )}
            </button>
          ))}
        </nav>

        {/* History Section - Scrollable */}
        {!collapsed && (
          <div className="flex-1 overflow-y-auto border-t border-[#1a1a1a]">
            <div className="p-3">
              <button
                onClick={() => setShowHistory(!showHistory)}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-[#8a8a8a] hover:text-white transition-colors rounded-xl hover:bg-[#141414]"
              >
                <Clock size={18} />
                <span className="font-medium">Historique</span>
                <ChevronRight
                  size={16}
                  className={`ml-auto transition-transform ${
                    showHistory ? "rotate-90" : ""
                  }`}
                />
              </button>

              {showHistory && (
                <div className="mt-2 space-y-3 px-2">
                  {/* Hier */}
                  <div>
                    <div className="text-xs font-semibold text-[#555] px-2 py-1">
                      Hier
                    </div>
                    {historyItems.slice(0, 1).map((item) => (
                      <button
                        key={item.id}
                        className="w-full text-left text-xs text-[#888] hover:text-white p-2 rounded-lg hover:bg-[#141414] transition-colors truncate"
                      >
                        {item.title}
                      </button>
                    ))}
                  </div>

                  {/* Cette semaine */}
                  <div>
                    <div className="text-xs font-semibold text-[#555] px-2 py-1">
                      Cette semaine
                    </div>
                    {historyItems.slice(1, 8).map((item) => (
                      <button
                        key={item.id}
                        className="w-full text-left text-xs text-[#888] hover:text-white p-2 rounded-lg hover:bg-[#141414] transition-colors truncate"
                      >
                        {item.title}
                      </button>
                    ))}
                  </div>

                  {/* February */}
                  <div>
                    <div className="text-xs font-semibold text-[#555] px-2 py-1">
                      February
                    </div>
                    {historyItems.slice(8).map((item) => (
                      <button
                        key={item.id}
                        className="w-full text-left text-xs text-[#888] hover:text-white p-2 rounded-lg hover:bg-[#141414] transition-colors truncate"
                      >
                        {item.title}
                      </button>
                    ))}
                  </div>

                  <button className="w-full text-left text-xs text-[#555] hover:text-white p-2 rounded-lg hover:bg-[#141414] transition-colors">
                    Tout voir
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Collapse Button */}
        {!isMobile && (
          <div className="p-3 border-t border-[#1a1a1a]">
            <button
              onClick={() => setCollapsed(!collapsed)}
            className="w-full flex items-center justify-center p-2 text-[#555] hover:text-white hover:bg-[#141414] rounded-xl transition-colors"
          >
              {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
            </button>
          </div>
        )}
      </div>
    </>
  );
}
