import React, { useState, useRef, useEffect } from 'react';
import {
  ChatCircleDots,
  PaperPlaneTilt,
  Sparkle,
  ShieldWarning,
  ArrowRight,
  ArrowCounterClockwise,
  Buildings,
  ForkKnife,
  BookOpenText,
  Calculator,
  Handshake,
  Storefront,
  MapPin,
  PhoneCall,
  Microphone,
  MicrophoneSlash,
} from '@phosphor-icons/react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { sendChatMessage, ChatMessage } from '../services/aiChatService';
import { AiMessageRenderer } from '../components/ai/AiMessageRenderer';
import { SEOHead } from '../components/common/SEOHead';

const TOPIC_SHORTCUTS = [
  { icon: Buildings, title: 'Kota PGs & Hostels', prompt: 'Kota me Allen aur PW ke paas budget single/double room PG batao with food options.' },
  { icon: Buildings, title: 'Patna Student Rooms', prompt: 'Patna Boring Road aur Kankarbagh me PGs ka average rent aur library facility kaisa hai?' },
  { icon: ShieldWarning, title: 'Anti-Scam & Token Rules', prompt: 'Owner bol raha hai ₹2000 advance token do tab room dekhne milega, dedu kya?' },
  { icon: Calculator, title: 'Monthly Student Budget', prompt: 'Tier-2 coaching hubs me ek student ka mahine ka total kharcha kitna hota hai?' },
  { icon: ForkKnife, title: 'Mess & Food Hygiene', prompt: 'Hostel mess choose karte waqt food hygiene aur RO water me kya check karein?' },
  { icon: BookOpenText, title: 'Quiet AC Libraries', prompt: 'Self-study ke liye shift-wise AC library membership ke average charges kya hote hain?' },
  { icon: Storefront, title: '2nd-Hand Books & Cooler', prompt: 'Studolink marketplace par second-hand cooler aur coaching modules kaise milenge?' },
  { icon: Handshake, title: 'Exam Stress & Tele-MANAS', prompt: 'Exam tension aur pressure me concentrate nahi ho raha, kya karu?' },
];

export default function AiChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'init-msg',
      role: 'model',
      text: `Namaste! Main **Studolink AI Mitra** hu.\n\nMain desh bhar ke coaching hubs (Kota, Patna, Delhi NCR, Sikar, Prayagraj, Indore) me students ki accommodation, monthly budget, safe room booking, aur coaching guide me help karta hu.\n\nAap mujhse kisi bhi sawal ka jawab le sakte hain. Niche diye gaye topics par click karein ya apna sawal type karein!`,
      timestamp: Date.now(),
      suggestions: [
        'Kota me Allen ke paas best PGs?',
        'Patna Boring Road room rent rates?',
        'Online advance token dena chahiye ya nahi?',
        'Ek student ka mahine ka average budget kitna hota hai?',
      ],
    },
  ]);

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

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading, typingMsgId]);

  useEffect(() => {
    document.title = 'AI Mitra - 24/7 Student Advisor | Studolink';
  }, []);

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
          text: 'Maaf kijiye, server se connect karne me dikkat hui. Kripya dobara poochhein.',
          timestamp: Date.now(),
        },
      ]);
    }
  };

  const handleReset = () => {
    stopCurrentTyping();
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'model',
        text: `Chat reset ho gaya hai! Bataiye, aaj aap kis educational hub ya topic ke baare me janna chahte hain?`,
        timestamp: Date.now(),
        suggestions: [
          'Kota me best PGs under ₹7,000?',
          'Patna Boring Road room rent rates?',
          'Online advance token dena chahiye ya nahi?',
          'Student monthly budget kitna hota hai?',
        ],
      },
    ]);
  };

  return (
    <div className="min-h-screen bg-[#F8F9FB] dark:bg-[#0E1116] text-[#0F172A] dark:text-[#F3F4F6] pt-6 pb-20 md:pb-14 px-4 sm:px-6 lg:px-8">
      <SEOHead />
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Clean Editorial Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#E5E7EB] dark:border-[#232933]">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15 text-[#0F766E] dark:text-[#2DD4BF] flex items-center justify-center shrink-0">
              <ChatCircleDots className="w-6 h-6" weight="duotone" />
            </div>
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-[#F3F4F6]">
                Studolink AI Mitra
              </h1>
              <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#9CA3AF] mt-0.5">
                24/7 advisor for PGs, hostels, monthly budget, anti-fraud tips &amp; city guides
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto">
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F1F5F9] hover:bg-[#E2E8F0] dark:bg-[#1C222D] dark:hover:bg-[#232933] text-[#475569] dark:text-[#9CA3AF] text-xs font-semibold transition-colors cursor-pointer"
            >
              <ArrowCounterClockwise className="w-3.5 h-3.5" weight="bold" />
              <span>Reset chat</span>
            </button>
            <button
              onClick={() => navigate('/search')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-xs transition-colors cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5" weight="bold" />
              <span>Browse PGs</span>
            </button>
          </div>
        </div>

        {/* Calm Anti-Scam Strip */}
        <div className="rounded-2xl bg-amber-50 dark:bg-amber-500/10 px-4 py-3 flex items-center justify-between gap-3 text-xs text-amber-900 dark:text-amber-200">
          <div className="flex items-center gap-2.5">
            <ShieldWarning className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" weight="fill" />
            <span>
              <strong>Safety rule:</strong> Room bina physically dekhe kisi ko online advance token money transfer na karein.
            </span>
          </div>
          <button
            onClick={() => navigate('/safety')}
            className="hidden sm:inline-flex items-center gap-1 text-[#0F766E] dark:text-[#2DD4BF] hover:underline font-semibold shrink-0 cursor-pointer"
          >
            <span>Safety guide</span>
            <ArrowRight className="w-3 h-3" weight="bold" />
          </button>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            <div>
              <h2 className="font-display text-sm font-bold text-[#0F172A] dark:text-[#F3F4F6] flex items-center gap-2 mb-3">
                <Sparkle className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" weight="duotone" />
                <span>Popular queries</span>
              </h2>
              <div className="divide-y divide-[#E5E7EB] dark:divide-[#232933] border-t border-[#E5E7EB] dark:border-[#232933]">
                {TOPIC_SHORTCUTS.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={idx}
                      onClick={() => handleSend(item.prompt)}
                      className="w-full text-left py-3 hover:pl-1.5 transition-all flex items-start gap-3 cursor-pointer group"
                    >
                      <Icon className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF] shrink-0 mt-0.5" weight="duotone" />
                      <div className="flex-1 min-w-0">
                        <h3 className="text-xs font-semibold text-[#0F172A] dark:text-[#F3F4F6] group-hover:text-[#0F766E] dark:group-hover:text-[#2DD4BF] truncate transition-colors">
                          {item.title}
                        </h3>
                        <p className="text-[11px] text-[#64748B] dark:text-[#9CA3AF] line-clamp-1 mt-0.5">
                          {item.prompt}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-[#F1F5F9]/80 dark:bg-[#151921] space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                <PhoneCall className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" weight="duotone" />
                <span>24/7 Student Helplines</span>
              </div>
              <ul className="text-xs text-[#475569] dark:text-[#9CA3AF] space-y-1.5">
                <li className="flex items-center justify-between">
                  <span>Tele-MANAS</span>
                  <strong className="text-[#0F172A] dark:text-[#F3F4F6] tabular-nums">14416</strong>
                </li>
                <li className="flex items-center justify-between">
                  <span>National Emergency</span>
                  <strong className="text-[#0F172A] dark:text-[#F3F4F6] tabular-nums">112</strong>
                </li>
                <li className="flex items-center justify-between">
                  <span>Support</span>
                  <a href="mailto:support@imprince.me" className="text-[#0F766E] dark:text-[#2DD4BF] hover:underline">
                    support@imprince.me
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Chat Thread */}
          <div className="lg:col-span-8 flex flex-col h-[640px] rounded-3xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] overflow-hidden">
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`max-w-[90%] sm:max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-[#0F172A] text-white dark:bg-[#F1F3F5] dark:text-[#0A0F1A] rounded-br-sm'
                        : 'bg-[#F8F9FB] text-[#0F172A] dark:bg-[#1C222D] dark:text-[#F3F4F6] rounded-bl-sm'
                    }`}
                  >
                    <AiMessageRenderer
                      content={msg.text}
                      role={msg.role}
                      actionLink={msg.actionLink}
                      isTyping={typingMsgId === msg.id}
                      onSkipTyping={stopCurrentTyping}
                    />
                  </div>

                  {msg.suggestions && msg.suggestions.length > 0 && typingMsgId !== msg.id && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5 max-w-[90%]">
                      {msg.suggestions.map((sug, i) => (
                        <button
                          key={i}
                          onClick={() => handleSend(sug)}
                          className="px-3.5 py-1.5 rounded-full bg-[#F1F5F9] hover:bg-[#0F766E]/10 dark:bg-[#1C222D] dark:hover:bg-[#2DD4BF]/15 text-xs text-[#475569] hover:text-[#0F766E] dark:text-[#9CA3AF] dark:hover:text-[#2DD4BF] transition-colors text-left cursor-pointer"
                        >
                          {sug}
                        </button>
                      ))}
                    </div>
                  )}

                  <span className="text-[10px] text-[#94A3B8] mt-1 px-1 tabular-nums">
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))}

              {loading && (
                <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-[#F8F9FB] dark:bg-[#1C222D] w-fit">
                  <ChatCircleDots className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" weight="duotone" />
                  <span className="text-xs text-[#64748B] dark:text-[#9CA3AF]">AI Mitra is writing…</span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="p-4 border-t border-[#E5E7EB] dark:border-[#232933]">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="flex items-center gap-2.5"
              >
                <div className="relative flex-1 flex items-center">
                  <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    placeholder={
                      isListening
                        ? 'Listening… Speak in Hindi or English'
                        : 'Ask about Kota PGs, Patna rent, mess tips, or budget…'
                    }
                    disabled={loading}
                    className={`w-full bg-[#F8F9FB] dark:bg-[#1C222D] text-[#0F172A] dark:text-[#F3F4F6] text-sm pl-5 pr-12 py-3 rounded-full border transition-colors placeholder-[#94A3B8] focus:outline-none ${
                      isListening
                        ? 'border-rose-500 ring-2 ring-rose-500/20'
                        : 'border-[#E5E7EB] dark:border-[#2A3240] focus:border-[#0F766E] dark:focus:border-[#2DD4BF]'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={toggleListening}
                    title={isListening ? 'Stop listening' : 'Speak your query (Hindi/English)'}
                    className={`absolute right-2 w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                      isListening
                        ? 'bg-rose-500 text-white'
                        : 'text-[#64748B] dark:text-[#9CA3AF] hover:text-[#0F766E] dark:hover:text-[#2DD4BF]'
                    }`}
                  >
                    {isListening ? (
                      <MicrophoneSlash className="w-4 h-4" weight="fill" />
                    ) : (
                      <Microphone className="w-4 h-4" weight="duotone" />
                    )}
                  </button>
                </div>
                <button
                  type="submit"
                  disabled={!inputMessage.trim() || loading}
                  className="px-5 py-3 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-sm disabled:opacity-40 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <span className="hidden sm:inline">Send</span>
                  <PaperPlaneTilt className="w-4 h-4" weight="fill" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
