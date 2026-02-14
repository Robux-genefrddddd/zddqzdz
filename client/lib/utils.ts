import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { db, auth } from "./firebase";
import {
  collection,
  query,
  where,
  orderBy,
  getDocs,
  setDoc,
  deleteDoc,
  doc,
  onSnapshot,
} from "firebase/firestore";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
}

export interface Folder {
  id: string;
  name: string;
  conversationIds: string[];
  createdAt: number;
}

export async function getConversations(): Promise<Conversation[]> {
  try {
    const user = auth.currentUser;
    if (!user) return [];

    const q = query(
      collection(db, "conversations"),
      where("userId", "==", user.uid)
    );

    const snapshot = await getDocs(q);
    const conversations = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    } as Conversation));

    // Sort by updatedAt descending on client side
    return conversations.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  } catch (error) {
    console.error("Failed to get conversations:", error);
    return [];
  }
}

export async function saveConversation(conversation: Conversation): Promise<void> {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error("User not authenticated");

    const conversationRef = doc(db, "conversations", conversation.id);
    await setDoc(conversationRef, {
      ...conversation,
      userId: user.uid,
      updatedAt: Date.now(),
    });
  } catch (error) {
    console.error("Failed to save conversation:", error);
  }
}

export async function deleteConversation(id: string): Promise<void> {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error("User not authenticated");

    await deleteDoc(doc(db, "conversations", id));
  } catch (error) {
    console.error("Failed to delete conversation:", error);
  }
}

export function subscribeToConversations(
  callback: (conversations: Conversation[]) => void
): () => void {
  try {
    const user = auth.currentUser;
    if (!user) return () => {};

    const q = query(
      collection(db, "conversations"),
      where("userId", "==", user.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const conversations = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      } as Conversation));

      // Sort by updatedAt descending on client side
      conversations.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));

      callback(conversations);
    });

    return unsubscribe;
  } catch (error) {
    console.error("Failed to subscribe to conversations:", error);
    return () => {};
  }
}

export function getConversationTitle(messages: Message[]): string {
  // Use first user message as title, limited to 50 chars
  const firstUserMsg = messages.find((m) => m.role === "user");
  if (firstUserMsg) {
    return firstUserMsg.content.substring(0, 50).trim() + (firstUserMsg.content.length > 50 ? "..." : "");
  }
  return "New Conversation";
}

export async function saveFolders(folders: Folder[]): Promise<void> {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error("User not authenticated");

    const foldersRef = doc(db, "userFolders", user.uid);
    await setDoc(foldersRef, {
      folders,
      userId: user.uid,
      updatedAt: Date.now(),
    });
  } catch (error) {
    console.error("Failed to save folders:", error);
  }
}

export function subscribeToFolders(
  callback: (folders: Folder[]) => void
): () => void {
  try {
    const user = auth.currentUser;
    if (!user) return () => {};

    const folderRef = doc(db, "userFolders", user.uid);
    const unsubscribe = onSnapshot(folderRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        callback(data.folders || []);
      } else {
        callback([]);
      }
    });

    return unsubscribe;
  } catch (error) {
    console.error("Failed to subscribe to folders:", error);
    return () => {};
  }
}

export function formatDate(timestamp: number): string {
  const now = new Date();
  const then = new Date(timestamp);
  const diffTime = now.getTime() - then.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Aujourd'hui";
  if (diffDays === 1) return "Hier";
  if (diffDays < 7) return "Cette semaine";
  if (diffDays < 30) return "Ce mois";
  return "Plus tôt";
}
