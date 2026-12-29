import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  collection, query, where, orderBy, onSnapshot
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { Conversation, ChatMessage } from '../types';
import { sendChatMessage, markConversationAsRead } from '../lib/chatService';
import {
  MessageSquare, Send, ArrowLeft, Building2,
  ExternalLink, Check, CheckCheck, Search, ShieldCheck
} from 'lucide-react';
import { UserAvatar } from '../components/common/UserAvatar';
import { toast } from 'sonner';

export default function MessagesPage() {
  const { conversationId: routeConvId } = useParams<{ conversationId?: string }>();
  const navigate = useNavigate();
  const { currentUser, userProfile, loading: authLoading } = useAuth();

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [selectedConvId, setSelectedConvId] = useState<string | null>(routeConvId || null);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [inputText, setInputText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (routeConvId) {
      setSelectedConvId(routeConvId);
    }
  }, [routeConvId]);

  useEffect(() => {
    if (!authLoading && !currentUser) {
      navigate('/login');
    }
  }, [authLoading, currentUser, navigate]);

  useEffect(() => {
    if (!currentUser?.uid) return;

    try {
      const q = query(
        collection(db, 'conversations'),
        where('participants', 'array-contains', currentUser.uid)
      );

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const convList = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data()
        })) as Conversation[];

        convList.sort((a, b) => {
          const getMs = (val: any) => {
            if (!val) return 0;
            if (typeof val === 'number') return val;
            if (typeof val.toMillis === 'function') return val.toMillis();
            if (val.seconds) return val.seconds * 1000;
            return 0;
          };
          const tA = getMs(a.updatedAt) || getMs(a.lastMessageTimestamp) || 0;
          const tB = getMs(b.updatedAt) || getMs(b.lastMessageTimestamp) || 0;
          return tB - tA;
        });

        setConversations(convList);
        setLoadingConversations(false);

        if (!selectedConvId && convList.length > 0 && window.innerWidth >= 1024 && convList[0]) {
          setSelectedConvId(convList[0].id);
        }
      }, (err) => {
        console.warn("Conversations listener error:", err);
        setLoadingConversations(false);
      });

      return () => unsubscribe();
    } catch (e) {
      console.warn("Error subscribing to conversations:", e);
      setLoadingConversations(false);
    }
  }, [currentUser?.uid]);

  useEffect(() => {
    if (!selectedConvId || !currentUser?.uid) {
      setMessages([]);
      return;
    }

    setLoadingMessages(true);
    markConversationAsRead(selectedConvId, currentUser.uid);

    try {
      const messagesCol = collection(db, 'conversations', selectedConvId, 'messages');
      const q = query(messagesCol, orderBy('createdAt', 'asc'));

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const msgs = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data()
        })) as ChatMessage[];

        setMessages(msgs);
        setLoadingMessages(false);

        setTimeout(() => {
          messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }, (err) => {
        console.warn("Messages listener error:", err);
        setLoadingMessages(false);
      });

      return () => unsubscribe();
    } catch (e) {
      console.warn("Error subscribing to messages:", e);
      setLoadingMessages(false);
    }
  }, [selectedConvId, currentUser?.uid]);

  const activeConversation = conversations.find((c) => c.id === selectedConvId);

  const recipientUid = activeConversation?.participants.find((p) => p !== currentUser?.uid);
  const recipientData = recipientUid && activeConversation?.participantData
    ? activeConversation.participantData[recipientUid]
    : null;

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || !selectedConvId || !currentUser || !recipientUid) return;

    const messageText = inputText.trim();
    setInputText('');

    try {
      await sendChatMessage(
        selectedConvId,
        messageText,
        {
          uid: currentUser.uid,
          name: userProfile?.name || currentUser.displayName || 'User',
        },
        recipientUid
      );
    } catch (err: any) {
      console.error("Failed to send message:", err);
      toast.error("Message could not be sent. Please check connection.");
      setInputText(messageText);
    }
  };

  const handleQuickReply = (text: string) => {
    setInputText(text);
  };

  const formatMessageTime = (ts: any) => {
    if (!ts) return '';
    try {
      let date: Date;
      if (typeof ts === 'number') date = new Date(ts);
      else if (typeof ts.toDate === 'function') date = ts.toDate();
      else if (ts.seconds) date = new Date(ts.seconds * 1000);
      else date = new Date(ts);

      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  const getMessageDate = (ts: any): string => {
    if (!ts) return '';
    try {
      let date: Date;
      if (typeof ts === 'number') date = new Date(ts);
      else if (typeof ts.toDate === 'function') date = ts.toDate();
      else if (ts.seconds) date = new Date(ts.seconds * 1000);
      else date = new Date(ts);

      const today = new Date();
      const isToday = date.toDateString() === today.toDateString();
      const yesterday = new Date(Date.now() - 86400000);
      const isYesterday = date.toDateString() === yesterday.toDateString();

      if (isToday) return 'Today';
      if (isYesterday) return 'Yesterday';
      return date.toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' });
    } catch {
      return '';
    }
  };

  const getTimestampMs = (ts: any): number => {
    if (!ts) return 0;
    if (typeof ts === 'number') return ts;
    if (typeof ts.toDate === 'function') return ts.toDate().getTime();
    if (ts.seconds) return ts.seconds * 1000;
    return new Date(ts).getTime() || 0;
  };

  const filteredConversations = conversations.filter((c) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const otherUid = c.participants.find((p) => p !== currentUser?.uid);
    const otherUser = otherUid && c.participantData ? c.participantData[otherUid] : null;
    const nameMatch = otherUser?.name?.toLowerCase().includes(q) || false;
    const listingMatch = c.listingContext?.title?.toLowerCase().includes(q) || false;
    const lastMsgMatch = c.lastMessage?.toLowerCase().includes(q) || false;
    return nameMatch || listingMatch || lastMsgMatch;
  });

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F8F9FB] dark:bg-[#0E1116]">
      <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8 py-3 sm:py-6">
        <div className="h-[calc(100vh-6rem)] sm:h-[calc(100vh-8rem)] rounded-2xl border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] overflow-hidden shadow-sm flex">

          {/* LEFT PANE: Conversation List */}
          <div className={`w-full lg:w-96 flex flex-col border-r border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] shrink-0 ${
            selectedConvId ? 'hidden lg:flex' : 'flex'
          }`}>
            <div className="p-4 border-b border-[#E5E7EB] dark:border-[#232933]">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-[#0F766E]/10 dark:bg-[#2DD4BF]/10 text-[#0F766E] dark:text-[#2DD4BF]">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <div>
                    <h1 className="text-base font-bold text-[#0F172A] dark:text-[#F3F4F6]">Messages</h1>
                    <p className="text-[11px] text-[#64748B] dark:text-[#9CA3AF]">Student & Provider Inquiries</p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-[#64748B] dark:text-[#9CA3AF] tabular-nums">
                  {conversations.length}
                </span>
              </div>

              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B] dark:text-[#6B7280]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search chats or listings..."
                  className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#F8F9FB] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#232933] text-xs text-[#0F172A] dark:text-[#F3F4F6] placeholder-[#64748B] dark:placeholder-[#6B7280] focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF]"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar divide-y divide-[#E5E7EB] dark:divide-[#232933]">
              {loadingConversations ? (
                <div className="p-8 text-center text-[#64748B] dark:text-[#9CA3AF] text-xs">
                  <div className="w-6 h-6 border-2 border-[#E5E7EB] dark:border-[#232933] border-t-[#0F766E] dark:border-t-[#2DD4BF] rounded-full animate-spin mx-auto mb-2" />
                  Syncing conversations...
                </div>
              ) : filteredConversations.length === 0 ? (
                <div className="p-8 text-center">
                  <div className="w-12 h-12 rounded-xl bg-[#F1F5F9] dark:bg-[#1C222D] flex items-center justify-center mx-auto mb-3 text-[#64748B] dark:text-[#9CA3AF]">
                    <MessageSquare className="w-6 h-6" />
                  </div>
                  <h3 className="text-sm font-bold text-[#0F172A] dark:text-[#F3F4F6] mb-1">No chats yet</h3>
                  <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] leading-relaxed mb-4">
                    Browse PG, hostel, or marketplace listings to start a conversation with the owner.
                  </p>
                  <Link
                    to="/search"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] text-xs font-semibold transition-colors"
                  >
                    <Building2 className="w-3.5 h-3.5" />
                    Browse Services
                  </Link>
                </div>
              ) : (
                filteredConversations.map((conv) => {
                  const otherUid = conv.participants.find((p) => p !== currentUser?.uid);
                  const otherUser = otherUid && conv.participantData ? conv.participantData[otherUid] : null;
                  const isSelected = conv.id === selectedConvId;
                  const unread = conv.unreadCount?.[currentUser?.uid || ''] || 0;

                  return (
                    <button
                      key={conv.id}
                      onClick={() => {
                        setSelectedConvId(conv.id);
                        navigate(`/messages/${conv.id}`);
                      }}
                      className={`w-full p-3.5 text-left flex items-start gap-3 transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#0F766E]/8 dark:bg-[#2DD4BF]/10'
                          : 'hover:bg-[#F8F9FB] dark:hover:bg-[#1C222D]'
                      }`}
                    >
                      <div className="relative shrink-0">
                        <UserAvatar
                          photoURL={otherUser?.photoURL}
                          name={otherUser?.name || 'User'}
                          email={otherUser?.email}
                          size="md"
                        />
                        {unread > 0 && (
                          <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-[#0F766E] dark:bg-[#2DD4BF] rounded-full border-2 border-white dark:border-[#151921]" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1 mb-0.5">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className={`text-xs truncate ${isSelected || unread > 0 ? 'font-bold text-[#0F172A] dark:text-[#F3F4F6]' : 'font-semibold text-[#0F172A] dark:text-[#F3F4F6]'}`}>
                              {otherUser?.name || 'User'}
                            </span>
                            {otherUser?.role === 'admin' && (
                              <ShieldCheck className="w-3 h-3 text-[#0F766E] dark:text-[#2DD4BF] shrink-0" />
                            )}
                          </div>
                          {unread > 0 && (
                            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#0F766E] dark:bg-[#2DD4BF] text-white dark:text-[#0E1116] shrink-0 tabular-nums">
                              {unread}
                            </span>
                          )}
                        </div>

                        {conv.listingContext && (
                          <div className="flex items-center gap-1 text-[11px] text-[#0F766E] dark:text-[#2DD4BF] font-medium truncate mb-0.5">
                            <Building2 className="w-3 h-3 shrink-0" />
                            <span className="truncate">{conv.listingContext.title}</span>
                          </div>
                        )}

                        <p className={`text-[11px] truncate ${
                          unread > 0 ? 'font-semibold text-[#0F172A] dark:text-[#F3F4F6]' : 'text-[#64748B] dark:text-[#9CA3AF]'
                        }`}>
                          {conv.lastMessage || 'Conversation started'}
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* RIGHT PANE: Active Chat Conversation (Linear/iMessage Bubble Layout) */}
          <div className={`flex-1 flex flex-col bg-[#F8F9FB] dark:bg-[#0E1116] ${
            !selectedConvId ? 'hidden lg:flex items-center justify-center' : 'flex'
          }`}>
            {activeConversation && recipientData ? (
              <>
                <div className="p-3.5 sm:p-4 border-b border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] flex items-center justify-between gap-3 shrink-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      onClick={() => {
                        setSelectedConvId(null);
                        navigate('/messages');
                      }}
                      className="lg:hidden p-2 rounded-xl text-[#475569] dark:text-[#9CA3AF] hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>

                    <UserAvatar
                      photoURL={recipientData.photoURL}
                      name={recipientData.name}
                      email={recipientData.email}
                      size="sm"
                    />

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[#0F172A] dark:text-[#F3F4F6] truncate">
                          {recipientData.name}
                        </span>
                        <span className="text-[11px] font-medium text-[#64748B] dark:text-[#9CA3AF]">
                          · {recipientData.role === 'admin' ? 'Support' : recipientData.role === 'contributor' ? 'Owner' : 'Student'}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#0F766E] dark:text-[#2DD4BF] font-medium">
                        Active inquiry
                      </div>
                    </div>
                  </div>

                  {activeConversation.listingContext && (
                    <Link
                      to={`/listing/${activeConversation.listingContext.id}`}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F8F9FB] hover:bg-[#F1F5F9] dark:bg-[#1C222D] dark:hover:bg-[#232933] border border-[#E5E7EB] dark:border-[#232933] text-xs text-[#0F766E] dark:text-[#2DD4BF] font-semibold transition-colors shrink-0"
                    >
                      <span className="hidden sm:inline">View Listing</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>

                {activeConversation.listingContext && (
                  <div className="px-4 py-2 bg-[#F1F5F9] dark:bg-[#1C222D] border-b border-[#E5E7EB] dark:border-[#232933] flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <Building2 className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF] shrink-0" />
                      <span className="text-[#475569] dark:text-[#9CA3AF] truncate">
                        Inquiry regarding: <strong className="text-[#0F172A] dark:text-[#F3F4F6]">{activeConversation.listingContext.title}</strong>
                      </span>
                    </div>
                    <span className="text-xs font-bold text-[#0F172A] dark:text-[#F3F4F6] shrink-0 tabular-nums">
                      ₹{activeConversation.listingContext.price.toLocaleString('en-IN')}/mo
                    </span>
                  </div>
                )}

                {/* Messages Stream */}
                <div className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-6 space-y-1">
                  {loadingMessages ? (
                    <div className="text-center py-12 text-[#64748B] dark:text-[#9CA3AF] text-xs">
                      <div className="w-6 h-6 border-2 border-[#E5E7EB] dark:border-[#232933] border-t-[#0F766E] dark:border-t-[#2DD4BF] rounded-full animate-spin mx-auto mb-2" />
                      Loading messages...
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="text-center py-12">
                      <div className="w-12 h-12 rounded-xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] flex items-center justify-center mx-auto mb-3 text-[#0F766E] dark:text-[#2DD4BF]">
                        <MessageSquare className="w-6 h-6" />
                      </div>
                      <p className="text-sm font-bold text-[#0F172A] dark:text-[#F3F4F6] mb-1">Start the conversation</p>
                      <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] max-w-xs mx-auto">
                        Ask about room availability, advance deposit, food quality, or schedule a physical visit.
                      </p>
                    </div>
                  ) : (
                    messages.map((msg, index) => {
                      const isMe = msg.senderId === currentUser?.uid;
                      const prevMsg = index > 0 ? messages[index - 1] : null;

                      const currentDate = getMessageDate(msg.createdAt);
                      const prevDate = prevMsg ? getMessageDate(prevMsg.createdAt) : '';
                      const showDateDivider = currentDate && currentDate !== prevDate;

                      const prevMs = prevMsg ? getTimestampMs(prevMsg.createdAt) : 0;
                      const currentMs = getTimestampMs(msg.createdAt);
                      const isSameSenderAsPrev = prevMsg && prevMsg.senderId === msg.senderId;
                      const isWithinCluster = isSameSenderAsPrev && !showDateDivider && Math.abs(currentMs - prevMs) < 120000;

                      const nextMsg = index < messages.length - 1 ? messages[index + 1] : null;
                      const nextMs = nextMsg ? getTimestampMs(nextMsg.createdAt) : 0;
                      const nextDate = nextMsg ? getMessageDate(nextMsg.createdAt) : '';
                      const isLastOfMyCluster = !nextMsg || nextMsg.senderId !== msg.senderId || nextDate !== currentDate || Math.abs(nextMs - currentMs) >= 120000;

                      return (
                        <React.Fragment key={msg.id}>
                          {showDateDivider && (
                            <div className="flex items-center justify-center my-5 select-none">
                              <span className="px-3 py-1 rounded-full text-[11px] font-medium text-[#64748B] dark:text-[#9CA3AF] bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933]">
                                {currentDate}
                              </span>
                            </div>
                          )}

                          <div
                            className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} ${isWithinCluster ? 'mt-1.5' : 'mt-4'}`}
                          >
                            {!isMe && !isWithinCluster && (
                              <div className="flex items-center gap-1.5 text-[12px] font-medium text-[#64748B] dark:text-[#9CA3AF] mb-1.5 pl-1 select-none">
                                <span className="text-[#0F172A] dark:text-[#F3F4F6] font-semibold">{recipientData?.name || 'User'}</span>
                                <span>·</span>
                                <span>{formatMessageTime(msg.createdAt)}</span>
                              </div>
                            )}

                            {/* Linear / iMessage Bubble */}
                            <div
                              className={`max-w-[85%] sm:max-w-[70%] px-4 py-3 text-[14px] sm:text-[15px] leading-relaxed break-words ${
                                isMe
                                  ? 'bg-[#0F172A] text-white dark:bg-[#F1F3F5] dark:text-[#0A0F1A] rounded-2xl rounded-tr-sm'
                                  : 'bg-white text-[#0F172A] border border-[#E5E7EB] dark:bg-[#1E232E] dark:text-[#F3F4F6] dark:border-[#2A313D] rounded-2xl rounded-tl-sm'
                              }`}
                            >
                              <p className="whitespace-pre-wrap">{msg.text}</p>
                            </div>

                            {isMe && isLastOfMyCluster && (
                              <div className="flex items-center justify-end gap-1.5 text-[11px] text-[#64748B] dark:text-[#9CA3AF] font-medium mt-1 pr-1 select-none tabular-nums">
                                <span>{msg.read ? 'Read' : 'Sent'} {formatMessageTime(msg.createdAt)}</span>
                                {msg.read ? (
                                  <CheckCheck className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF]" />
                                ) : (
                                  <Check className="w-3.5 h-3.5 text-[#94A3B8] dark:text-[#6B7280]" />
                                )}
                              </div>
                            )}
                          </div>
                        </React.Fragment>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Quick Reply Chips */}
                <div className="px-4 py-2 border-t border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] flex items-center gap-2 overflow-x-auto custom-scrollbar">
                  <span className="text-[10px] text-[#64748B] dark:text-[#6B7280] font-semibold uppercase tracking-wider shrink-0">Quick:</span>
                  {[
                    "Is this still available?",
                    "What is the security deposit?",
                    "Can I visit and inspect today?",
                    "Is food/mess included in rent?"
                  ].map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => handleQuickReply(chip)}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-[#F8F9FB] hover:bg-[#0F766E]/10 dark:bg-[#1C222D] dark:hover:bg-[#2DD4BF]/10 border border-[#E5E7EB] dark:border-[#232933] text-[#475569] hover:text-[#0F766E] dark:text-[#9CA3AF] dark:hover:text-[#2DD4BF] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {chip}
                    </button>
                  ))}
                </div>

                {/* Chat Input Bar */}
                <form
                  onSubmit={handleSendMessage}
                  className="p-3 sm:p-4 border-t border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] flex items-center gap-2.5 shrink-0"
                >
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder={`Message ${recipientData.name}...`}
                    className="flex-1 px-4 py-2.5 rounded-full bg-[#F8F9FB] dark:bg-[#1C222D] border border-[#CBD5E1] dark:border-[#323B49] text-sm text-[#0F172A] dark:text-[#F3F4F6] placeholder-[#64748B] dark:placeholder-[#6B7280] focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF] transition-colors"
                  />
                  <button
                    type="submit"
                    disabled={!inputText.trim()}
                    className="h-10 px-5 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-xs flex items-center justify-center gap-2 transition-colors disabled:opacity-40 disabled:cursor-not-allowed shrink-0 cursor-pointer"
                  >
                    <span>Send</span>
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </>
            ) : (
              <div className="text-center p-8">
                <div className="w-14 h-14 rounded-2xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] flex items-center justify-center mx-auto mb-4 text-[#0F766E] dark:text-[#2DD4BF]">
                  <MessageSquare className="w-7 h-7" />
                </div>
                <h2 className="text-lg font-bold text-[#0F172A] dark:text-[#F3F4F6] mb-1">Select a Conversation</h2>
                <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] max-w-sm mx-auto leading-relaxed">
                  Choose a chat from the left panel to message room providers or marketplace sellers in real-time.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
