import { Link } from 'react-router-dom';
import { House, MagnifyingGlass, ChatCircleDots } from '@phosphor-icons/react';

export default function NotFoundPage() {
  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center space-y-6">
        <p className="font-display text-7xl sm:text-8xl font-bold tracking-tighter text-[#0F766E] dark:text-[#2DD4BF] tabular-nums leading-none">
          404
        </p>
        <div className="space-y-2">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-[#F3F4F6]">
            Page not found
          </h1>
          <p className="text-sm sm:text-base text-[#64748B] dark:text-[#9CA3AF] leading-relaxed">
            The page you are looking for doesn&apos;t exist or may have moved to a new address.
          </p>
        </div>
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/"
            className="w-full sm:w-auto px-6 py-2.5 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <House className="w-4 h-4" weight="bold" />
            <span>Back to home</span>
          </Link>
          <Link
            to="/search"
            className="w-full sm:w-auto px-5 py-2.5 rounded-full bg-[#F1F5F9] hover:bg-[#E2E8F0] dark:bg-[#1C222D] dark:hover:bg-[#232933] text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6] inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <MagnifyingGlass className="w-4 h-4" weight="bold" />
            <span>Explore stays</span>
          </Link>
          <Link
            to="/chat"
            className="w-full sm:w-auto px-5 py-2.5 rounded-full bg-[#F1F5F9] hover:bg-[#E2E8F0] dark:bg-[#1C222D] dark:hover:bg-[#232933] text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6] inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <ChatCircleDots className="w-4 h-4" weight="duotone" />
            <span>AI Mitra</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
