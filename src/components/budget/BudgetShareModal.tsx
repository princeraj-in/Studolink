import React, { useState } from 'react';
import {
  X, MessageCircle, Copy, Check, Share2, Download
} from 'lucide-react';
import { BudgetCategoryItem } from './BudgetChart';
import { APP_CONFIG } from '../../lib/appConfig';

interface BudgetShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  city: string;
  totalMonthly: number;
  targetBudget?: number;
  items: BudgetCategoryItem[];
  roomType: string;
  foodPlan: string;
  libraryShift: string;
}

export const BudgetShareModal: React.FC<BudgetShareModalProps> = ({
  isOpen,
  onClose,
  city,
  totalMonthly,
  items,
}) => {
  const [copied, setCopied] = useState(false);
  const [isDownloaded, setIsDownloaded] = useState(false);

  if (!isOpen) return null;

  const activeItems = items.filter(i => i.amount > 0);
  const lines = activeItems
    .map(i => `• ${i.name}: ₹${i.amount.toLocaleString('en-IN')} (${i.percentage}%)`)
    .join('\n');

  const shareText = `🎓 *Student Monthly Budget Plan for ${city}*
━━━━━━━━━━━━━━━━━━━━
💰 *Total Monthly Expense:* ₹${totalMonthly.toLocaleString('en-IN')}/month
📍 *Hub:* ${city}

📋 *Itemized Expense Breakdown:*
${lines}

💡 Estimated via Studolink Student Budget Calculator
🔗 Find verified PGs, Mess & Libraries at: ${APP_CONFIG.getSearchUrl(city)}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleWhatsAppShare = () => {
    const encoded = encodeURIComponent(shareText);
    window.open(`https://api.whatsapp.com/send?text=${encoded}`, '_blank');
  };

  const generatePrintableHtml = () => {
    const dateStr = new Date().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Student Monthly Budget - ${city} - Studolink</title>
  <style>
    @page { size: A4; margin: 15mm; }
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;
      color: #0f172a;
      background: #ffffff;
      margin: 0;
      padding: 24px;
      line-height: 1.5;
    }
    .container {
      max-width: 680px;
      margin: 0 auto;
      border: 1px solid #e5e7eb;
      border-radius: 16px;
      padding: 32px;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 2px solid #0f766e;
      padding-bottom: 18px;
      margin-bottom: 24px;
    }
    .brand-title { font-size: 24px; font-weight: 800; color: #0f766e; letter-spacing: -0.5px; }
    .brand-sub { font-size: 13px; color: #64748b; margin-top: 2px; }
    .header-meta { text-align: right; font-size: 12px; color: #64748b; }
    .summary-card {
      background: #f0fdfa;
      border: 1px solid #99f6e4;
      border-radius: 12px;
      padding: 20px;
      margin-bottom: 24px;
    }
    .hub-name { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: #0f766e; }
    .total-price { font-size: 34px; font-weight: 800; color: #0f172a; margin: 6px 0; }
    .total-period { font-size: 14px; font-weight: 500; color: #64748b; }
    .summary-desc { font-size: 12px; color: #334155; margin: 0; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
    th {
      background: #f8fafc;
      color: #475569;
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      padding: 12px 14px;
      border-bottom: 2px solid #cbd5e1;
      text-align: left;
    }
    td { padding: 12px 14px; font-size: 13px; border-bottom: 1px solid #f1f5f9; color: #1e293b; }
    .amount-col { text-align: right; font-weight: 700; font-size: 14px; color: #0f172a; }
    .percent-col { text-align: right; color: #64748b; font-size: 12px; }
    .total-row td {
      font-size: 16px;
      font-weight: 800;
      background: #f8fafc;
      border-top: 2px solid #cbd5e1;
      border-bottom: 2px solid #cbd5e1;
      color: #0f766e;
    }
    .notice-box {
      background: #f8fafc;
      border: 1px solid #e5e7eb;
      border-radius: 10px;
      padding: 14px;
      font-size: 12px;
      color: #475569;
      margin-bottom: 20px;
    }
    .footer { text-align: center; font-size: 11px; color: #94a3b8; border-top: 1px solid #e5e7eb; padding-top: 16px; }
    @media print { body { padding: 0; } .container { border: none; padding: 0; } }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div>
        <div class="brand-title">Studolink</div>
        <div class="brand-sub">Student Ecosystem & Living Expense Plan</div>
      </div>
      <div class="header-meta">
        <div><strong>Date:</strong> ${dateStr}</div>
        <div><strong>City Hub:</strong> ${city}</div>
        <div><strong>Status:</strong> Verified Student Estimate</div>
      </div>
    </div>
    <div class="summary-card">
      <div class="hub-name">Target Hub: ${city}</div>
      <div class="total-price">₹${totalMonthly.toLocaleString('en-IN')} <span class="total-period">/ month</span></div>
      <p class="summary-desc">Monthly budget estimate for accommodation, meals, study library, and student necessities in <strong>${city}</strong>.</p>
    </div>
    <table>
      <thead>
        <tr>
          <th>Expense Category</th>
          <th style="text-align: right;">Monthly Amount (₹)</th>
          <th style="text-align: right;">Share</th>
        </tr>
      </thead>
      <tbody>
        ${activeItems.map(item => `
          <tr>
            <td><strong>${item.name}</strong></td>
            <td class="amount-col">₹${item.amount.toLocaleString('en-IN')}</td>
            <td class="percent-col">${item.percentage}%</td>
          </tr>
        `).join('')}
        <tr class="total-row">
          <td>TOTAL MONTHLY ESTIMATE</td>
          <td class="amount-col">₹${totalMonthly.toLocaleString('en-IN')}</td>
          <td class="percent-col">100%</td>
        </tr>
      </tbody>
    </table>
    <div class="notice-box">
      <strong>Direct & Verified Properties:</strong> Find verified PGs, hostels, tiffin services, and libraries in ${city} with 0% brokerage at <strong>${APP_CONFIG.baseUrl}</strong>.
    </div>
    <div class="footer">
      Generated via Studolink (${APP_CONFIG.baseUrl}) • Student Budget Calculator
    </div>
  </div>
</body>
</html>`;
  };

  const handleDownload = () => {
    try {
      const html = generatePrintableHtml();
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Studolink-Student-Budget-${city.replace(/\s+/g, '_')}.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setIsDownloaded(true);
      setTimeout(() => setIsDownloaded(false), 2500);
    } catch (err) {
      console.error('Download failed', err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/60 dark:bg-black/75 backdrop-blur-sm">
      <div className="relative w-full max-w-lg bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] rounded-2xl p-6 sm:p-7 shadow-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-[#E5E7EB] dark:border-[#232933] mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0F766E]/10 dark:bg-[#2DD4BF]/10 text-[#0F766E] dark:text-[#2DD4BF] flex items-center justify-center">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                Share & Save Budget
              </h3>
              <p className="text-xs text-[#64748B] dark:text-[#9CA3AF]">
                Send to parents or download statement
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-lg text-[#64748B] dark:text-[#9CA3AF] hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 rounded-xl bg-[#F8F9FB] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#232933] mb-5 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold uppercase text-[#0F766E] dark:text-[#2DD4BF] tracking-wider">
              Monthly Estimate · {city}
            </span>
            <span className="text-[#64748B] dark:text-[#9CA3AF]">Studolink</span>
          </div>

          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-bold text-[#0F172A] dark:text-[#F3F4F6] tabular-nums">
              ₹{totalMonthly.toLocaleString('en-IN')}
            </span>
            <span className="text-xs text-[#64748B] dark:text-[#9CA3AF]">/ month</span>
          </div>

          <div className="space-y-1.5 pt-2.5 border-t border-[#E5E7EB] dark:border-[#232933] text-xs max-h-48 overflow-y-auto pr-1">
            {activeItems.map(item => (
              <div key={item.id} className="flex justify-between text-[#475569] dark:text-[#9CA3AF]">
                <span className="flex items-center gap-2 truncate pr-2">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                  <span className="truncate">{item.name}</span>
                </span>
                <span className="font-semibold text-[#0F172A] dark:text-[#F3F4F6] shrink-0 tabular-nums">
                  ₹{item.amount.toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={handleDownload}
            className="w-full py-3 px-4 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {isDownloaded ? (
              <>
                <Check className="w-4 h-4" />
                <span>Downloaded</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>Download Statement</span>
              </>
            )}
          </button>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleWhatsAppShare}
              className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Share on WhatsApp</span>
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="w-full py-2.5 px-4 rounded-xl bg-[#F1F5F9] dark:bg-[#1C222D] hover:bg-[#E5E7EB] dark:hover:bg-[#232933] border border-[#E5E7EB] dark:border-[#323B49] text-[#0F172A] dark:text-[#F3F4F6] font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy Summary</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
