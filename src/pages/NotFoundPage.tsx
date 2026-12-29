import { Link } from 'react-router-dom';
import { Home, Search, MessageSquare } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full text-center space-y-5 rounded-2xl border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] p-8">
        <p className="font-display text-5xl font-bold text-[#0F766E] dark:text-[#2DD4BF] tabular-nums">404</p>
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl font-bold text-[#0F172A] dark:text-[#F3F4F6]">
            Page not found
          </h1>
          <p className="text-sm text-[#64748B] dark:text-[#9CA3AF]">
            The page you are looking for does not exist or may have moved.
          </p>
        </div>
        <div className="pt-2 flex flex-col gap-2.5">
          <Link
            to="/"
            className="w-full py-2.5 px-4 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>Back to home</span>
          </Link>
          <div className="grid grid-cols-2 gap-2">
            <Link
              to="/search"
              className="py-2 px-3 rounded-xl border border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#1C222D] text-xs font-semibold text-[#0F172A] dark:text-[#F3F4F6] inline-flex items-center justify-center gap-1.5"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Explore</span>
            </Link>
            <Link
              to="/chat"
              className="py-2 px-3 rounded-xl border border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#1C222D] text-xs font-semibold text-[#0F172A] dark:text-[#F3F4F6] inline-flex items-center justify-center gap-1.5"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>AI Mitra</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
