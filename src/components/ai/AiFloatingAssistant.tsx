import React, { useState, useRef, useEffect } from 'react';
import {
  ChatCircleDots,
  X,
  PaperPlaneTilt,
  CornersOut,
  ShieldWarning,
  ArrowCounterClockwise,
  Microphone,
  MicrophoneSlash,
} from '@phosphor-icons/react';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import { sendChatMessage, ChatMessage } from '../../services/aiChatService';
import { AiMessageRenderer } from './AiMessageRenderer';

export const AiFloatingAssistant: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);
  const [typingMsgId, setTypingMsgId] = useState<string | null>(null);
  const activeTypingRef = useRef<{ intervalId: any; msgId: string; fullText: string } | null>(null);

  const toggleListening = () => {
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      toast.info('Voice input is supported in Google Chrome, Edge, and Android browsers.');
      return;
    }
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    try {
      const recognition = new SpeechRec();
      recognition.lang = 'hi-IN';
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (event: any) => {
        const transcript = event.results?.[0]?.[0]?.transcript;
        if (transcript) {
          setInputMessage((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);
      recognitionRef.current = recognition;
      recognition.start();
    } catch (e) {
      console.error('Speech recognition error:', e);
      setIsListening(false);
    }
  };

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      role: 'model',
      text: `Namaste! Main **Studolink AI Mitra** hu.\n\nAap mujhse kisi bhi educational hub (Kota, Patna, Delhi, Sikar) ke PGs, student room rent, mess food quality, ya safe booking advisory ke baare me pooch sakte hain. Bataiye, main aapki kya madad kar sakta hu?`,
      timestamp: Date.now(),
      suggestions: [
        'Kota me best PGs under ₹7,000?',
        'Patna Boring Road room rates?',
        'Online advance token dena chahiye?',
        'Student monthly budget kitna hota hai?',
      ],
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const isHomePage = location.pathname === '/';

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      if (window.innerWidth >= 640) {
        setTimeout(() => inputRef.current?.focus(), 150);
      }
    }
  }, [messages, isOpen, loading, typingMsgId]);

  useEffect(() => {
    return () => {
      if (activeTypingRef.current) {
        clearInterval(activeTypingRef.current.intervalId);
      }
    };
  }, []);

  const stopCurrentTyping = () => {
    if (activeTypingRef.current) {
      clearInterval(activeTypingRef.current.intervalId);
      const { msgId, fullText } = activeTypingRef.current;
      setMessages((prev) => prev.map((m) => (m.id === msgId ? { ...m, text: fullText } : m)));
      activeTypingRef.current = null;
      setTypingMsgId(null);
    }
  };

  const handleSend = async (textToSend?: string) => {
    const query = textToSend || inputMessage;
    if (!query.trim() || loading) return;

    stopCurrentTyping();

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      role: 'user',
      text: query.trim(),
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage('');
    setLoading(true);

    try {
      const history = messages.map((m) => ({ role: m.role, text: m.text }));
      const response = await sendChatMessage(query, history);
      const aiMsgId = `ai-${Date.now()}`;
      const fullText = response.text;

      setMessages((prev) => [
        ...prev,
        {
          id: aiMsgId,
          role: 'model',
          text: '',
          timestamp: Date.now(),
          suggestions: response.suggestions,
          actionLink: response.actionLink,
        },
      ]);
      setLoading(false);
      setTypingMsgId(aiMsgId);

      let charIndex = 0;
      const stepChunk = Math.max(3, Math.ceil(fullText.length / 75));
      const intervalId = setInterval(() => {
        charIndex += stepChunk;
        if (charIndex >= fullText.length) {
          charIndex = fullText.length;
          clearInterval(intervalId);
          activeTypingRef.current = null;
          setTypingMsgId(null);
        }
        const currentSlice = fullText.slice(0, charIndex);
        setMessages((prev) => prev.map((m) => (m.id === aiMsgId ? { ...m, text: currentSlice } : m)));
        scrollToBottom();
      }, 18);

      activeTypingRef.current = { intervalId, msgId: aiMsgId, fullText };
    } catch {
      setLoading(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'model',
          text: 'Maaf kijiye, server se connect hone me thodi dikkat hui. Kripya thodi der baad dobara koshish karein ya prompt select karein.',
          timestamp: Date.now(),
        },
      ]);
    }
  };

  const resetChat = () => {
    stopCurrentTyping();
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'model',
        text: `Chat reset ho gaya hai! Bataiye, aaj aap kis educational hub ke baare me janna chahte hain?`,
        timestamp: Date.now(),
        suggestions: [
          'Kota me best PGs under ₹7,000?',
          'Patna Boring Road room rates?',
          'Online advance token fraud check',
          'Calculate monthly budget',
        ],
      },
    ]);
  };

  if (!isHomePage) return null;

  return (
    <>
      {!isOpen && (
        <div className="fixed bottom-24 md:bottom-6 right-4 md:right-6 z-[60]">
          <button
            onClick={() => setIsOpen(true)}
            aria-label="AI Mitra Assistant"
            title="Ask AI Mitra"
            className="flex items-center justify-center w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] shadow-lg transition-transform hover:scale-105 active:scale-95 cursor-pointer focus:outline-none"
          >
            <ChatCircleDots className="w-6 h-6" weight="fill" />
          </button>
        </div>
      )}

      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-xs z-[75] sm:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {isOpen && (
        <div className="fixed inset-x-0 bottom-0 top-0 sm:top-auto sm:inset-x-auto sm:bottom-6 sm:right-6 z-[80] w-full sm:w-[410px] h-full sm:h-[590px] max-h-screen sm:max-h-[calc(100vh-2rem)] flex flex-col sm:rounded-3xl bg-white dark:bg-[#151921] sm:border sm:border-[#E5E7EB] sm:dark:border-[#232933] shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3.5 bg-white dark:bg-[#151921] border-b border-[#E5E7EB] dark:border-[#232933] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15 text-[#0F766E] dark:text-[#2DD4BF] flex items-center justify-center">
                <ChatCircleDots className="w-5 h-5" weight="duotone" />
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                  AI Mitra
                </h3>
                <p className="text-[11px] text-[#64748B] dark:text-[#9CA3AF]">Student Housing Guide</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={resetChat}
                title="Reset Chat"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#64748B] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6] hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] transition-colors cursor-pointer"
              >
                <ArrowCounterClockwise className="w-4 h-4" weight="bold" />
              </button>
              <button
                onClick={() => {
                  setIsOpen(false);
                  navigate('/chat');
                }}
                title="Open Fullscreen Chat"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#64748B] dark:text-[#9CA3AF] hover:text-[#0F766E] dark:hover:text-[#2DD4BF] hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] transition-colors cursor-pointer"
              >
                <CornersOut className="w-4 h-4" weight="bold" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                title="Close"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#64748B] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6] hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" weight="bold" />
              </button>
            </div>
          </div>

          {/* Safety Strip */}
          <div className="bg-amber-50 dark:bg-amber-500/10 px-3.5 py-2 flex items-center gap-2 text-[11px] text-amber-900 dark:text-amber-200 shrink-0">
            <ShieldWarning className="w-3.5 h-3.5 shrink-0 text-amber-600 dark:text-amber-400" weight="fill" />
            <span className="truncate font-medium">
              Bina physical room visit kiye online advance token transfer na karein.
            </span>
          </div>

          {/* Messages Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#F8F9FB] dark:bg-[#0E1116]">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[90%] sm:max-w-[85%] rounded-2xl p-3.5 ${
                    msg.role === 'user'
                      ? 'bg-[#0F172A] text-white dark:bg-[#F1F3F5] dark:text-[#0A0F1A] rounded-br-sm'
                      : 'bg-white text-[#0F172A] dark:bg-[#151921] dark:text-[#F3F4F6] rounded-bl-sm'
                  }`}
                >
                  <AiMessageRenderer
                    content={msg.text}
                    role={msg.role}
                    actionLink={msg.actionLink}
                    onCloseParent={() => setIsOpen(false)}
                    isTyping={typingMsgId === msg.id}
                    onSkipTyping={stopCurrentTyping}
                  />
                </div>

                {msg.suggestions && msg.suggestions.length > 0 && typingMsgId !== msg.id && (
                  <div className="mt-2 flex flex-wrap gap-1.5 max-w-[95%]">
                    {msg.suggestions.map((sug, i) => (
                      <button
                        key={i}
                        onClick={() => handleSend(sug)}
                        className="px-3 py-1 rounded-full bg-white hover:bg-[#0F766E]/10 dark:bg-[#151921] dark:hover:bg-[#2DD4BF]/15 text-[11px] font-medium text-[#475569] hover:text-[#0F766E] dark:text-[#9CA3AF] dark:hover:text-[#2DD4BF] transition-colors text-left cursor-pointer"
                      >
                        {sug}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-white dark:bg-[#151921] w-fit">
                <ChatCircleDots className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF]" weight="duotone" />
                <span className="text-xs text-[#64748B] dark:text-[#9CA3AF]">Thinking…</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Bar */}
          <div className="p-3 bg-white dark:bg-[#151921] border-t border-[#E5E7EB] dark:border-[#232933] shrink-0 pb-safe">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2"
            >
              <div className="relative flex-1 flex items-center">
                <input
                  ref={inputRef}
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  placeholder={isListening ? 'Listening…' : 'Ask about Kota, Patna, PGs, rent…'}
                  disabled={loading}
                  className={`w-full bg-[#F8F9FB] dark:bg-[#1C222D] text-[#0F172A] dark:text-[#F3F4F6] text-xs sm:text-sm pl-4 pr-10 py-2.5 rounded-full border transition-colors placeholder-[#94A3B8] focus:outline-none ${
                    isListening
                      ? 'border-rose-500 ring-2 ring-rose-500/20'
                      : 'border-[#E5E7EB] dark:border-[#2A3240] focus:border-[#0F766E] dark:focus:border-[#2DD4BF]'
                  }`}
                />
                <button
                  type="button"
                  onClick={toggleListening}
                  title={isListening ? 'Stop listening' : 'Speak query'}
                  className={`absolute right-1.5 w-7 h-7 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                    isListening
                      ? 'bg-rose-500 text-white'
                      : 'text-[#64748B] dark:text-[#9CA3AF] hover:text-[#0F766E] dark:hover:text-[#2DD4BF]'
                  }`}
                >
                  {isListening ? (
                    <MicrophoneSlash className="w-3.5 h-3.5" weight="fill" />
                  ) : (
                    <Microphone className="w-3.5 h-3.5" weight="duotone" />
                  )}
                </button>
              </div>
              <button
                type="submit"
                disabled={!inputMessage.trim() || loading}
                aria-label="Send message"
                className="w-10 h-10 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center shrink-0 cursor-pointer"
              >
                <PaperPlaneTilt className="w-4 h-4" weight="fill" />
              </button>
            </form>
            <div className="mt-2 flex items-center justify-between text-[11px] text-[#94A3B8] px-1">
              <span>Hinglish &amp; Hindi friendly</span>
              <button
                onClick={() => {
                  setIsOpen(false);
                  navigate('/chat');
                }}
                className="text-[#0F766E] dark:text-[#2DD4BF] hover:underline font-semibold cursor-pointer"
              >
                Open fullscreen &rarr;
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
