import React, { useState } from 'react';
import { ShieldWarning, PhoneCall, Copy, Check, ArrowSquareOut } from '@phosphor-icons/react';
import { useNavigate } from 'react-router-dom';

interface AiMessageRendererProps {
  content: string;
  role: 'user' | 'model';
  actionLink?: {
    text: string;
    url: string;
  };
  onCloseParent?: () => void;
  isTyping?: boolean;
  onSkipTyping?: () => void;
}

export const AiMessageRenderer: React.FC<AiMessageRendererProps> = ({
  content,
  role,
  actionLink,
  onCloseParent,
  isTyping = false,
  onSkipTyping,
}) => {
  const [copied, setCopied] = useState(false);
  const navigate = useNavigate();

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (role === 'user') {
    return <div className="text-sm font-medium leading-relaxed">{content}</div>;
  }

  const renderInlineFormatted = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        const inner = part.slice(2, -2);
        if (/₹\s*[\d,]+/.test(inner)) {
          return (
            <span
              key={idx}
              className="font-semibold text-[#0F766E] dark:text-[#2DD4BF] tabular-nums"
            >
              {inner}
            </span>
          );
        }
        return (
          <strong key={idx} className="font-bold text-[#0F172A] dark:text-[#F3F4F6]">
            {inner}
          </strong>
        );
      }

      const subParts = part.split(
        /(₹\s*[\d,]+(?:\s*[-–]\s*₹\s*[\d,]+)?(?:\s*\/\s*(?:month|mo|unit|student))?)/gi
      );
      if (subParts.length > 1) {
        return (
          <span key={idx}>
            {subParts.map((sub, sIdx) => {
              if (/₹\s*[\d,]+/.test(sub)) {
                return (
                  <span
                    key={sIdx}
                    className="font-semibold text-[#0F766E] dark:text-[#2DD4BF] tabular-nums"
                  >
                    {sub}
                  </span>
                );
              }
              return sub;
            })}
          </span>
        );
      }

      return part;
    });
  };

  const lines = content.split('\n');
  const renderedElements: React.ReactNode[] = [];
  let currentList: string[] = [];

  const flushList = (keyPrefix: number) => {
    if (currentList.length > 0) {
      renderedElements.push(
        <ul key={`list-${keyPrefix}`} className="space-y-1.5 my-2 pl-1">
          {currentList.map((item, lIdx) => (
            <li
              key={lIdx}
              className="flex items-start gap-2 text-[#475569] dark:text-[#9CA3AF] text-xs sm:text-sm"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#0F766E] dark:bg-[#2DD4BF] mt-2 shrink-0" />
              <div className="flex-1 leading-relaxed">{renderInlineFormatted(item)}</div>
            </li>
          ))}
        </ul>
      );
      currentList = [];
    }
  };

  lines.forEach((line, index) => {
    const trimmed = line.trim();
    if (!trimmed) {
      flushList(index);
      return;
    }

    if (trimmed === '---' || trimmed === '***') {
      flushList(index);
      renderedElements.push(
        <div key={`hr-${index}`} className="my-2.5 border-t border-[#E5E7EB] dark:border-[#232933]" />
      );
      return;
    }

    if (
      trimmed.startsWith('⚠️') ||
      trimmed.toLowerCase().includes('dhoke se bacho') ||
      trimmed.toLowerCase().includes('anti-scam')
    ) {
      flushList(index);
      renderedElements.push(
        <div
          key={`alert-${index}`}
          className="my-2.5 p-3 rounded-2xl bg-amber-50 dark:bg-amber-500/10 text-amber-900 dark:text-amber-200 text-xs sm:text-sm"
        >
          <div className="flex items-center gap-2 font-semibold">
            <ShieldWarning className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" weight="fill" />
            <span>{renderInlineFormatted(trimmed.replace(/^⚠️\s*/, ''))}</span>
          </div>
        </div>
      );
      return;
    }

    if (trimmed.includes('14416') || trimmed.includes('Tele-MANAS')) {
      flushList(index);
      renderedElements.push(
        <div
          key={`helpline-${index}`}
          className="my-2.5 p-3 rounded-2xl bg-[#F8F9FB] dark:bg-[#1C222D] text-xs sm:text-sm"
        >
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 font-semibold text-[#0F172A] dark:text-[#F3F4F6]">
              <PhoneCall className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF] shrink-0" weight="duotone" />
              <span>{renderInlineFormatted(trimmed)}</span>
            </div>
            <a
              href="tel:14416"
              className="px-3 py-1 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-xs shrink-0"
            >
              Call 14416
            </a>
          </div>
        </div>
      );
      return;
    }

    if (trimmed.startsWith('### ') || trimmed.startsWith('## ')) {
      flushList(index);
      const cleanTitle = trimmed.replace(/^#+\s*/, '');
      renderedElements.push(
        <div
          key={`h-${index}`}
          className="mt-3 mb-1 font-display font-bold text-[#0F172A] dark:text-[#F3F4F6] text-xs sm:text-sm border-b border-[#E5E7EB] dark:border-[#232933] pb-1"
        >
          {renderInlineFormatted(cleanTitle)}
        </div>
      );
      return;
    }

    if (trimmed.startsWith('📍') || trimmed.startsWith('🏢') || trimmed.startsWith('🍱')) {
      flushList(index);
      renderedElements.push(
        <div
          key={`hub-${index}`}
          className="mt-2.5 mb-1 p-2.5 rounded-xl bg-[#F8F9FB] dark:bg-[#1C222D] font-semibold text-xs sm:text-sm text-[#0F172A] dark:text-[#F3F4F6] flex items-center gap-2"
        >
          <span>{trimmed.slice(0, 2)}</span>
          <span className="text-[#0F766E] dark:text-[#2DD4BF]">
            {renderInlineFormatted(trimmed.slice(2).trim())}
          </span>
        </div>
      );
      return;
    }

    if (/^[\*\-]\s+/.test(trimmed)) {
      currentList.push(trimmed.replace(/^[\*\-]\s+/, ''));
      return;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      flushList(index);
      const numMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
      if (numMatch && numMatch[1]) {
        renderedElements.push(
          <div
            key={`num-${index}`}
            className="flex items-start gap-2 my-1.5 text-xs sm:text-sm text-[#475569] dark:text-[#9CA3AF]"
          >
            <span className="w-5 h-5 rounded-full bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15 text-[#0F766E] dark:text-[#2DD4BF] font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
              {numMatch[1]}
            </span>
            <div className="flex-1 leading-relaxed">{renderInlineFormatted(numMatch[2] || '')}</div>
          </div>
        );
        return;
      }
    }

    flushList(index);
    renderedElements.push(
      <p
        key={`p-${index}`}
        className="my-1.5 text-xs sm:text-sm text-[#475569] dark:text-[#9CA3AF] leading-relaxed"
      >
        {renderInlineFormatted(trimmed)}
      </p>
    );
  });

  flushList(lines.length);

  return (
    <div className="relative group">
      <div className="space-y-1">
        {renderedElements}
        {isTyping && (
          <span className="inline-block w-1.5 h-3.5 ml-1 bg-[#0F766E] dark:bg-[#2DD4BF] rounded-[1px] align-middle" />
        )}
      </div>

      {!isTyping && actionLink && (
        <div className="mt-3 pt-2.5 border-t border-[#E5E7EB] dark:border-[#232933]">
          <button
            onClick={() => {
              if (onCloseParent) onCloseParent();
              navigate(actionLink.url);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-xs transition-colors cursor-pointer"
          >
            <span>{actionLink.text}</span>
            <ArrowSquareOut className="w-3.5 h-3.5" weight="bold" />
          </button>
        </div>
      )}

      <div className="mt-2 flex items-center justify-between min-h-[20px]">
        {isTyping ? (
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-[#0F766E] dark:text-[#2DD4BF] font-medium">Typing…</span>
            {onSkipTyping && (
              <button
                onClick={onSkipTyping}
                className="text-[10px] text-[#475569] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6] bg-[#F1F5F9] dark:bg-[#1C222D] px-2.5 py-0.5 rounded-full font-medium cursor-pointer"
              >
                Skip
              </button>
            )}
          </div>
        ) : (
          <div className="w-full flex items-center justify-between">
            <a
              href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                `*Studolink Student Guide - AI Mitra:*\n\n${content}\n\nhttps://studolink.imprince.me/chat`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[10px] text-emerald-700 dark:text-emerald-400 hover:underline font-medium"
            >
              Share on WhatsApp
            </a>
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1 text-[10px] text-[#64748B] dark:text-[#9CA3AF] hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" weight="bold" />
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" weight="bold" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
