import React from 'react';

export const ShimmerOverlay: React.FC = () => (
  <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-black/[0.04] dark:via-white/[0.06] to-transparent pointer-events-none" />
);

export const ListingCardSkeleton: React.FC = () => (
  <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] overflow-hidden flex flex-col h-full">
    <div className="aspect-[4/3] w-full relative bg-[#F1F5F9] dark:bg-[#1C222D] overflow-hidden">
      <ShimmerOverlay />
    </div>
    <div className="p-5 flex-1 flex flex-col space-y-3 relative overflow-hidden">
      <ShimmerOverlay />
      <div className="h-3.5 w-2/5 rounded bg-[#E5E7EB] dark:bg-[#232933]" />
      <div className="h-5 w-4/5 rounded bg-[#E5E7EB] dark:bg-[#232933]" />
      <div className="h-4 w-3/5 rounded bg-[#F1F5F9] dark:bg-[#1C222D]" />
      <div className="mt-auto pt-4 border-t border-[#F1F5F9] dark:border-[#232933] flex items-center justify-between">
        <div className="h-5 w-24 rounded bg-[#E5E7EB] dark:bg-[#232933]" />
        <div className="h-4 w-20 rounded bg-[#F1F5F9] dark:bg-[#1C222D]" />
      </div>
    </div>
  </div>
);

export const MarketplaceCardSkeleton: React.FC = () => (
  <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] overflow-hidden flex flex-col h-full">
    <div className="h-48 w-full bg-[#F1F5F9] dark:bg-[#1C222D] relative overflow-hidden">
      <ShimmerOverlay />
    </div>
    <div className="p-4 flex-1 flex flex-col space-y-2.5 relative overflow-hidden">
      <ShimmerOverlay />
      <div className="h-4 w-3/4 rounded bg-[#E5E7EB] dark:bg-[#232933]" />
      <div className="h-5 w-1/3 rounded bg-[#E5E7EB] dark:bg-[#232933]" />
      <div className="h-3 w-1/2 rounded bg-[#F1F5F9] dark:bg-[#1C222D]" />
    </div>
  </div>
);

export const RoommateCardSkeleton: React.FC = () => (
  <div className="p-5 rounded-2xl border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] relative overflow-hidden space-y-4">
    <ShimmerOverlay />
    <div className="flex items-center gap-3">
      <div className="w-12 h-12 rounded-full bg-[#E5E7EB] dark:bg-[#232933] shrink-0" />
      <div className="space-y-2 flex-1">
        <div className="h-4 w-1/2 rounded bg-[#E5E7EB] dark:bg-[#232933]" />
        <div className="h-3 w-2/3 rounded bg-[#F1F5F9] dark:bg-[#1C222D]" />
      </div>
    </div>
    <div className="h-12 w-full rounded-xl bg-[#F1F5F9] dark:bg-[#1C222D]" />
    <div className="h-10 w-full rounded-xl bg-[#E5E7EB] dark:bg-[#232933]" />
  </div>
);

export const ListingsGridSkeleton: React.FC<{ count?: number }> = ({ count = 6 }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    {Array.from({ length: count }).map((_, idx) => (
      <ListingCardSkeleton key={idx} />
    ))}
  </div>
);

export const MarketplaceGridSkeleton: React.FC<{ count?: number }> = ({ count = 8 }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
    {Array.from({ length: count }).map((_, idx) => (
      <MarketplaceCardSkeleton key={idx} />
    ))}
  </div>
);

export const RoommatesGridSkeleton: React.FC<{ count?: number }> = ({ count = 6 }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
    {Array.from({ length: count }).map((_, idx) => (
      <RoommateCardSkeleton key={idx} />
    ))}
  </div>
);

export const PageTransitionSkeleton: React.FC = () => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
    <div className="space-y-3">
      <div className="h-8 w-64 rounded-lg bg-[#E5E7EB] dark:bg-[#232933]" />
      <div className="h-4 w-96 max-w-full rounded bg-[#F1F5F9] dark:bg-[#1C222D]" />
    </div>
    <ListingsGridSkeleton count={6} />
  </div>
);
