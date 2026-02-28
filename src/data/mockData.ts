export interface User {
  id: string;
  name: string;
  avatar: string;
  status: "online" | "offline" | "away";
  lastSeen?: string;
  distance?: number;
  isFriend?: boolean;
}

export interface Message {
  id: string;
  senderId: string;
  text?: string;
  type: "text" | "image" | "audio" | "video";
  mediaUrl?: string;
  timestamp: string;
  status: "sent" | "delivered" | "seen";
  reactions?: { emoji: string; userId: string }[];
  replyTo?: string;
  isEdited?: boolean;
  isDeleted?: boolean;
}

export interface Chat {
  id: string;
  user: User;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  isPinned: boolean;
  isGroup?: boolean;
  members?: User[];
}

export interface Notification {
  id: string;
  type: "message" | "friend_request" | "group_invite" | "reaction";
  title: string;
  description: string;
  time: string;
  read: boolean;
  avatar: string;
}

export const mockUsers: User[] = [
  { id: "1", name: "Sarah Chen", avatar: "https://i.pravatar.cc/150?img=1", status: "online" },
  { id: "2", name: "Marcus Webb", avatar: "https://i.pravatar.cc/150?img=3", status: "offline", lastSeen: "2h ago" },
  { id: "3", name: "Aisha Patel", avatar: "https://i.pravatar.cc/150?img=5", status: "online" },
  { id: "4", name: "Leo Martinez", avatar: "https://i.pravatar.cc/150?img=7", status: "away", lastSeen: "30m ago" },
  { id: "5", name: "Emma Wilson", avatar: "https://i.pravatar.cc/150?img=9", status: "online" },
  { id: "6", name: "James Kim", avatar: "https://i.pravatar.cc/150?img=11", status: "offline", lastSeen: "1d ago" },
  { id: "7", name: "Priya Sharma", avatar: "https://i.pravatar.cc/150?img=16", status: "online" },
  { id: "8", name: "David Brown", avatar: "https://i.pravatar.cc/150?img=12", status: "offline", lastSeen: "5h ago", distance: 2.3 },
  { id: "9", name: "Nina Rodriguez", avatar: "https://i.pravatar.cc/150?img=20", status: "online", distance: 0.8 },
  { id: "10", name: "Tom Anderson", avatar: "https://i.pravatar.cc/150?img=14", status: "away", lastSeen: "1h ago", distance: 5.1 },
];

export const mockChats: Chat[] = [
  { id: "c1", user: mockUsers[0], lastMessage: "See you tomorrow! 🎉", lastMessageTime: "2m", unreadCount: 3, isPinned: true },
  { id: "c2", user: mockUsers[1], lastMessage: "Thanks for the help", lastMessageTime: "15m", unreadCount: 0, isPinned: true },
  { id: "c3", user: mockUsers[2], lastMessage: "That's amazing!", lastMessageTime: "1h", unreadCount: 1, isPinned: false },
  { id: "c4", user: mockUsers[3], lastMessage: "Let me check and get back", lastMessageTime: "3h", unreadCount: 0, isPinned: false },
  { id: "c5", user: mockUsers[4], lastMessage: "Can you send the file?", lastMessageTime: "5h", unreadCount: 0, isPinned: false },
  { id: "c6", user: mockUsers[5], lastMessage: "Good morning!", lastMessageTime: "1d", unreadCount: 0, isPinned: false },
  { id: "c7", user: mockUsers[6], lastMessage: "I'll be there at 5", lastMessageTime: "1d", unreadCount: 2, isPinned: false },
];

export const mockMessages: Message[] = [
  { id: "m1", senderId: "1", text: "Hey! How are you doing?", type: "text", timestamp: "10:30 AM", status: "seen" },
  { id: "m2", senderId: "me", text: "I'm great! Just finished the project 🚀", type: "text", timestamp: "10:32 AM", status: "seen" },
  { id: "m3", senderId: "1", text: "That's awesome! Can you show me?", type: "text", timestamp: "10:33 AM", status: "seen" },
  { id: "m4", senderId: "me", type: "image", mediaUrl: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=400", text: "Here's a screenshot", timestamp: "10:35 AM", status: "seen" },
  { id: "m5", senderId: "1", text: "Wow, looks incredible! 😍", type: "text", timestamp: "10:36 AM", status: "seen", reactions: [{ emoji: "❤️", userId: "me" }] },
  { id: "m6", senderId: "me", text: "Thanks! Spent the whole weekend on it", type: "text", timestamp: "10:38 AM", status: "delivered" },
  { id: "m7", senderId: "1", text: "Let's celebrate tomorrow! 🎉", type: "text", timestamp: "10:40 AM", status: "delivered" },
  { id: "m8", senderId: "me", text: "Sounds like a plan!", type: "text", timestamp: "10:41 AM", status: "sent" },
  { id: "m9", senderId: "1", text: "See you tomorrow! 🎉", type: "text", timestamp: "10:42 AM", status: "sent" },
];

export const mockNotifications: Notification[] = [
  { id: "n1", type: "message", title: "Sarah Chen", description: "Sent you a message", time: "2m ago", read: false, avatar: "https://i.pravatar.cc/150?img=1" },
  { id: "n2", type: "friend_request", title: "Tom Anderson", description: "Sent you a friend request", time: "1h ago", read: false, avatar: "https://i.pravatar.cc/150?img=14" },
  { id: "n3", type: "reaction", title: "Aisha Patel", description: "Reacted ❤️ to your message", time: "2h ago", read: false, avatar: "https://i.pravatar.cc/150?img=5" },
  { id: "n4", type: "group_invite", title: "Design Team", description: "Leo invited you to join", time: "3h ago", read: true, avatar: "https://i.pravatar.cc/150?img=7" },
  { id: "n5", type: "message", title: "Emma Wilson", description: "Sent you a photo", time: "5h ago", read: true, avatar: "https://i.pravatar.cc/150?img=9" },
  { id: "n6", type: "friend_request", title: "David Brown", description: "Accepted your friend request", time: "1d ago", read: true, avatar: "https://i.pravatar.cc/150?img=12" },
];
