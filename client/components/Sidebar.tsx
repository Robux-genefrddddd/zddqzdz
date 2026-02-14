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
  Edit2,
  Trash2,
} from "lucide-react";
import { Conversation, subscribeToConversations, formatDate, deleteConversation, saveConversation } from "@/lib/utils";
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
  const [renameModal, setRenameModal] = useState<{ id: string; title: string } | null>(null);
  const [deleteModal, setDeleteModal] = useState<{ id: string; title: string } | null>(null);
  const [newTitle, setNewTitle] = useState("");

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

  const handleRename = async () => {
    if (!renameModal || !newTitle.trim()) return;

    const conv = conversations.find((c) => c.id === renameModal.id);
    if (!conv) return;

    // Update the conversation with new title
    await saveConversation({
      ...conv,
      title: newTitle.trim(),
    });

    setRenameModal(null);
    setNewTitle("");
  };

  const handleDelete = async () => {
    if (!deleteModal) return;
    await deleteConversation(deleteModal.id);
    setDeleteModal(null);
  };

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
          className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-center justify-center animate-backdrop-fade-in"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="bg-[#1a1a1a] border border-[#333] rounded-3xl w-full max-w-2xl mx-4 max-h-96 animate-modal-slide-up shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Search Bar */}
            <div className="flex items-center gap-3 px-6 py-4 border-b border-[#333]">
              <Search size={20} className="text-[#666] flex-shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher dans l'historique..."
                className="flex-1 bg-transparent border-none outline-none text-white placeholder-[#666] text-base"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === "Escape") setSearchOpen(false);
                }}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="p-1 text-[#666] hover:text-white transition-colors rounded-lg hover:bg-[#252525]"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {/* Search Results */}
            {searchQuery.trim() ? (
              <div className="max-h-96 overflow-y-auto">
                {(() => {
                  const filtered = conversations.filter((conv) =>
                    conv.title.toLowerCase().includes(searchQuery.toLowerCase())
                  );

                  if (filtered.length === 0) {
                    return (
                      <div className="flex items-center justify-center py-12 px-6">
                        <p className="text-[#666] text-sm">Aucun résultat trouvé</p>
                      </div>
                    );
                  }

                  return (
                    <div className="py-3">
                      {filtered.map((conv) => (
                        <button
                          key={conv.id}
                          onClick={() => {
                            onLoadConversation(conv);
                            setSearchOpen(false);
                            setSearchQuery("");
                          }}
                          className="w-full px-6 py-3 text-left hover:bg-[#252525] transition-colors border-b border-[#1a1a1a] last:border-b-0 flex flex-col gap-1"
                        >
                          <p className="text-white text-sm font-medium truncate">
                            {conv.title}
                          </p>
                          <p className="text-[#666] text-xs">
                            {formatDate(conv.updatedAt)}
                          </p>
                        </button>
                      ))}
                    </div>
                  );
                })()}
              </div>
            ) : (
              <div className="py-8 px-6 text-center">
                <p className="text-[#666] text-sm">Tapez pour rechercher dans vos conversations</p>
              </div>
            )}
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
                          <div
                            key={conv.id}
                            className={`group flex items-center gap-2 p-2 rounded-lg transition-colors ${
                              currentConversationId === conv.id
                                ? "bg-[#1a1a1a] text-white"
                                : "text-[#888] hover:text-white hover:bg-[#141414]"
                            }`}
                          >
                            <button
                              onClick={() => {
                                onLoadConversation(conv);
                                setMobileOpen(false);
                              }}
                              className="flex-1 text-left text-xs truncate hover:opacity-80"
                            >
                              {conv.title}
                            </button>
                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setRenameModal({ id: conv.id, title: conv.title });
                                  setNewTitle(conv.title);
                                }}
                                className="p-1 hover:bg-[#1a1a1a] rounded text-[#666] hover:text-white transition-colors"
                                title="Rename"
                              >
                                <Edit2 size={14} />
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setDeleteModal({ id: conv.id, title: conv.title });
                                }}
                                className="p-1 hover:bg-red-500/20 rounded text-[#666] hover:text-red-400 transition-colors"
                                title="Delete"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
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

      {/* Rename Modal */}
      {renameModal && (
        <div
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-backdrop-fade-in"
          onClick={() => setRenameModal(null)}
        >
          <div
            className="bg-[#1a1a1a] border border-[#333] rounded-2xl p-6 w-full max-w-sm animate-modal-slide-up shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-white font-semibold mb-4">Rename conversation</h3>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="New name..."
              className="w-full bg-[#0a0a0a] border border-[#333] rounded-lg px-4 py-2 text-white placeholder-[#666] outline-none focus:border-[#555] transition-colors mb-4"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === "Enter") handleRename();
                if (e.key === "Escape") setRenameModal(null);
              }}
            />
            <div className="flex gap-3">
              <button
                onClick={() => setRenameModal(null)}
                className="flex-1 bg-[#333] hover:bg-[#444] text-white py-2 rounded-lg transition-all duration-200 hover:shadow-lg text-sm font-medium active:scale-95"
              >
                Cancel
              </button>
              <button
                onClick={handleRename}
                className="flex-1 bg-white hover:bg-[#e0e0e0] text-black py-2 rounded-lg transition-all duration-200 hover:shadow-lg text-sm font-medium active:scale-95"
              >
                Rename
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteModal && (
        <div
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-backdrop-fade-in"
          onClick={() => setDeleteModal(null)}
        >
          <div
            className="bg-[#1a1a1a] border border-[#333] rounded-2xl p-6 w-full max-w-sm animate-modal-slide-up shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-white font-semibold mb-2">Delete conversation?</h3>
            <p className="text-[#888] text-sm mb-6">
              Are you sure you want to delete "{deleteModal.title}"? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteModal(null)}
                className="flex-1 bg-[#333] hover:bg-[#444] text-white py-2 rounded-lg transition-all duration-200 hover:shadow-lg text-sm font-medium active:scale-95"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg transition-all duration-200 hover:shadow-lg text-sm font-medium active:scale-95"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
