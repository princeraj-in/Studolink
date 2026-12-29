import React from 'react';

export const ShimmerOverlay: React.FC = () => (
  <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-black/[0.04] dark:via-white/[0.06] to-transparent pointer-events-none" />
);

export const ListingCardSkeleton: React.FC = () => (
  <div className="flex flex-col h-full">
    <div className="aspect-[4/3] w-full relative rounded-2xl bg-[#EAECEF] dark:bg-[#1C222D] overflow-hidden">
      <ShimmerOverlay />
    </div>
    <div className="pt-3.5 px-0.5 space-y-2">
      <div className="flex items-center justify-between gap-4">
        <div className="h-4 w-3/4 rounded-md bg-[#EAECEF] dark:bg-[#1C222D]" />
        <div className="h-4 w-10 rounded-md bg-[#F1F5F9] dark:bg-[#181D26]" />
      </div>
      <div className="h-3.5 w-1/2 rounded-md bg-[#F1F5F9] dark:bg-[#181D26]" />
      <div className="h-4 w-28 rounded-md bg-[#EAECEF] dark:bg-[#1C222D] mt-1" />
    </div>
  </div>
);

export const MarketplaceCardSkeleton: React.FC = () => (
  <div className="flex flex-col h-full">
    <div className="aspect-[4/3] w-full rounded-2xl bg-[#EAECEF] dark:bg-[#1C222D] relative overflow-hidden">
      <ShimmerOverlay />
    </div>
    <div className="pt-3.5 px-0.5 space-y-2">
      <div className="h-3 w-1/2 rounded-md bg-[#F1F5F9] dark:bg-[#181D26]" />
      <div className="h-4 w-4/5 rounded-md bg-[#EAECEF] dark:bg-[#1C222D]" />
      <div className="h-4 w-1/3 rounded-md bg-[#EAECEF] dark:bg-[#1C222D]" />
    </div>
  </div>
);

export const RoommateCardSkeleton: React.FC = () => (
  <div className="py-5 border-b border-[#E5E7EB] dark:border-[#232933] relative overflow-hidden space-y-3.5">
    <ShimmerOverlay />
    <div className="flex items-center gap-3">
      <div className="w-12 h-12 rounded-full bg-[#EAECEF] dark:bg-[#1C222D] shrink-0" />
      <div className="space-y-2 flex-1">
        <div className="h-4 w-1/2 rounded-md bg-[#EAECEF] dark:bg-[#1C222D]" />
        <div className="h-3 w-2/3 rounded-md bg-[#F1F5F9] dark:bg-[#181D26]" />
      </div>
    </div>
    <div className="h-10 w-full rounded-lg bg-[#F1F5F9] dark:bg-[#181D26]" />
    <div className="h-9 w-full rounded-full bg-[#EAECEF] dark:bg-[#1C222D]" />
  </div>
);

export const ListingsGridSkeleton: React.FC<{ count?: number }> = ({ count = 6 }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
    {Array.from({ length: count }).map((_, idx) => (
      <ListingCardSkeleton key={idx} />
    ))}
  </div>
);

export const MarketplaceGridSkeleton: React.FC<{ count?: number }> = ({ count = 8 }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-9">
    {Array.from({ length: count }).map((_, idx) => (
      <MarketplaceCardSkeleton key={idx} />
    ))}
  </div>
);

export const RoommatesGridSkeleton: React.FC<{ count?: number }> = ({ count = 6 }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6">
    {Array.from({ length: count }).map((_, idx) => (
      <RoommateCardSkeleton key={idx} />
    ))}
  </div>
);

export const PageTransitionSkeleton: React.FC = () => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
    <div className="space-y-3">
      <div className="h-8 w-64 rounded-lg bg-[#EAECEF] dark:bg-[#1C222D]" />
      <div className="h-4 w-96 max-w-full rounded-md bg-[#F1F5F9] dark:bg-[#181D26]" />
    </div>
    <ListingsGridSkeleton count={6} />
  </div>
);
