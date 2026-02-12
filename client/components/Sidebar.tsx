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
  Plus,
} from "lucide-react";
import { Conversation, subscribeToConversations, formatDate } from "@/lib/utils";
import { auth } from "@/lib/firebase";

interface SidebarProps {
  onLoadConversation: (conversation: Conversation) => void;
  onNewChat: () => void;
  currentConversationId: string | null;
}

const navItems = [
  { icon: Search, label: "Rechercher", shortcut: "Ctrl+K" },
  { icon: MessageSquare, label: "Chat", active: true },
  { icon: Mic, label: "Voix" },
  { icon: Image, label: "Imagine" },
  { icon: FolderOpen, label: "Projets" },
];

export function Sidebar({ onLoadConversation, onNewChat, currentConversationId }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [showHistory, setShowHistory] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [conversations, setConversations] = useState<Conversation[]>([]);

  // Subscribe to conversations from Firestore
  useEffect(() => {
    if (!auth.currentUser) {
      // User not authenticated yet
      return;
    }

    const unsubscribe = subscribeToConversations((convs) => {
      setConversations(convs);
    });

    return () => unsubscribe();
  }, []);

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
        } ${
          collapsed && !isMobile ? "w-20" : "w-64"
        } bg-[#0a0a0a] border-r border-[#1a1a1a] flex flex-col transition-all duration-300`}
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
          {!collapsed && (
            <button
              onClick={() => {
                onNewChat();
                setMobileOpen(false);
              }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-white bg-[#1a1a1a] border border-[#333] hover:bg-[#252525] transition-colors"
            >
              <Plus size={20} />
              <span className="text-sm font-medium">Nouvelle conversation</span>
            </button>
          )}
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

        {/* History Section */}
        {!collapsed && (
          <div className="pt-2 mt-2 border-t border-[#1a1a1a] flex flex-col flex-1 overflow-hidden">
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[#8a8a8a] hover:text-white transition-colors rounded-lg hover:bg-[#141414] flex-shrink-0"
            >
              <Clock size={16} />
              <span className="font-medium">Historique</span>
              <ChevronRight
                size={14}
                className={`ml-auto transition-transform ${
                  showHistory ? "rotate-90" : ""
                }`}
              />
            </button>

            {/* History List - Scrollable */}
            {showHistory && conversations.length > 0 && (
              <div className="flex-1 overflow-y-auto px-3 space-y-3 py-3">
                {/* Group conversations by date */}
                {(() => {
                  const grouped: Record<string, Conversation[]> = {};
                  conversations.forEach((conv) => {
                    const date = formatDate(conv.updatedAt);
                    if (!grouped[date]) grouped[date] = [];
                    grouped[date].push(conv);
                  });

                  const dateOrder = ["Aujourd'hui", "Hier", "Cette semaine", "Ce mois", "Plus tôt"];
                  return dateOrder.map((date) => {
                    if (!grouped[date] || grouped[date].length === 0) return null;
                    return (
                      <div key={date}>
                        <div className="text-xs font-semibold text-[#555] px-2 py-1">
                          {date}
                        </div>
                        {grouped[date].map((conv) => (
                          <button
                            key={conv.id}
                            onClick={() => {
                              onLoadConversation(conv);
                              setMobileOpen(false);
                            }}
                            className={`w-full text-left text-xs p-2 rounded-lg transition-colors truncate ${
                              currentConversationId === conv.id
                                ? "bg-[#1a1a1a] text-white"
                                : "text-[#888] hover:text-white hover:bg-[#141414]"
                            }`}
                          >
                            {conv.title}
                          </button>
                        ))}
                      </div>
                    );
                  });
                })()}
              </div>
            )}

            {/* Empty state */}
            {showHistory && conversations.length === 0 && (
              <div className="flex-1 flex items-center justify-center px-4">
                <p className="text-xs text-[#555] text-center">
                  Aucune conversation. Créez-en une nouvelle!
                </p>
              </div>
            )}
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
