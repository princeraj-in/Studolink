import React from 'react';

export const ShimmerOverlay: React.FC = () => (
  <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-black/[0.035] dark:via-white/[0.06] to-transparent pointer-events-none" />
);

export const ListingCardSkeleton: React.FC = () => (
  <div className="flex flex-col h-full">
    <div className="aspect-[4/3] w-full relative rounded-2xl bg-[#ECEBE6] dark:bg-[#1C222D] overflow-hidden">
      <ShimmerOverlay />
    </div>
    <div className="pt-3.5 px-0.5 space-y-2">
      <div className="flex items-center justify-between gap-4">
        <div className="h-4 w-3/4 rounded-md bg-[#ECEBE6] dark:bg-[#1C222D]" />
        <div className="h-4 w-10 rounded-md bg-[#F3F2EE] dark:bg-[#181D26]" />
      </div>
      <div className="h-3.5 w-1/2 rounded-md bg-[#F3F2EE] dark:bg-[#181D26]" />
      <div className="h-4 w-28 rounded-md bg-[#ECEBE6] dark:bg-[#1C222D] mt-1" />
    </div>
  </div>
);

export const MarketplaceCardSkeleton: React.FC = () => (
  <div className="flex flex-col h-full">
    <div className="aspect-square w-full rounded-2xl bg-[#ECEBE6] dark:bg-[#1C222D] relative overflow-hidden">
      <ShimmerOverlay />
    </div>
    <div className="pt-3.5 px-0.5 space-y-2">
      <div className="h-3 w-1/2 rounded-md bg-[#F3F2EE] dark:bg-[#181D26]" />
      <div className="h-4 w-4/5 rounded-md bg-[#ECEBE6] dark:bg-[#1C222D]" />
      <div className="h-4 w-1/3 rounded-md bg-[#ECEBE6] dark:bg-[#1C222D]" />
    </div>
  </div>
);

export const RoommateCardSkeleton: React.FC = () => (
  <div className="py-5 border-b border-[#E5E7EB] dark:border-[#232933] relative overflow-hidden space-y-3.5">
    <ShimmerOverlay />
    <div className="flex items-center gap-3">
      <div className="w-12 h-12 rounded-full bg-[#ECEBE6] dark:bg-[#1C222D] shrink-0" />
      <div className="space-y-2 flex-1">
        <div className="h-4 w-1/2 rounded-md bg-[#ECEBE6] dark:bg-[#1C222D]" />
        <div className="h-3 w-2/3 rounded-md bg-[#F3F2EE] dark:bg-[#181D26]" />
      </div>
    </div>
    <div className="h-10 w-full rounded-lg bg-[#F3F2EE] dark:bg-[#181D26]" />
    <div className="h-9 w-full rounded-full bg-[#ECEBE6] dark:bg-[#1C222D]" />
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

/** Dedicated Auth / Login Form Skeleton */
export const AuthFormSkeleton: React.FC = () => (
  <div className="min-h-[calc(100vh-80px)] flex items-center justify-center px-4 py-12">
    <div className="w-full max-w-[900px] h-[540px] rounded-[20px] bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] overflow-hidden grid grid-cols-1 md:grid-cols-12 relative">
      <ShimmerOverlay />
      <div className="md:col-span-8 p-10 flex flex-col items-center justify-center gap-5">
        <div className="h-7 w-48 rounded-lg bg-[#ECEBE6] dark:bg-[#1C222D]" />
        <div className="h-4 w-64 rounded-md bg-[#F3F2EE] dark:bg-[#181D26]" />
        <div className="h-10 w-72 rounded-md bg-[#F3F2EE] dark:bg-[#181D26] mt-2" />
        <div className="h-10 w-72 rounded-md bg-[#F3F2EE] dark:bg-[#181D26]" />
        <div className="h-10 w-64 rounded-full bg-[#ECEBE6] dark:bg-[#1C222D] mt-2" />
        <div className="h-9 w-64 rounded-full bg-[#F3F2EE] dark:bg-[#181D26]" />
      </div>
      <div className="hidden md:flex md:col-span-4 bg-[#0F766E]/15 dark:bg-[#112022] flex-col items-center justify-center gap-4 p-8">
        <div className="h-6 w-32 rounded-md bg-white/40 dark:bg-white/10" />
        <div className="h-12 w-44 rounded-md bg-white/30 dark:bg-white/5" />
        <div className="h-9 w-28 rounded-full border border-white/50 dark:border-white/20" />
      </div>
    </div>
  </div>
);

/** Dedicated City Hubs Grid Skeleton */
export const HubsGridSkeleton: React.FC = () => (
  <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
      <div className="space-y-2.5">
        <div className="h-8 w-64 rounded-lg bg-[#ECEBE6] dark:bg-[#1C222D]" />
        <div className="h-4 w-80 max-w-full rounded-md bg-[#F3F2EE] dark:bg-[#181D26]" />
      </div>
      <div className="h-10 w-full md:w-72 rounded-full bg-[#ECEBE6] dark:bg-[#1C222D]" />
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 border-t border-[#E5E7EB] dark:border-[#232933]">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="py-7 border-b border-[#E5E7EB] dark:border-[#232933] space-y-3 relative overflow-hidden">
          <ShimmerOverlay />
          <div className="flex justify-between gap-4">
            <div className="h-6 w-32 rounded-md bg-[#ECEBE6] dark:bg-[#1C222D]" />
            <div className="h-5 w-28 rounded-md bg-[#F3F2EE] dark:bg-[#181D26]" />
          </div>
          <div className="h-4 w-3/4 rounded-md bg-[#F3F2EE] dark:bg-[#181D26]" />
          <div className="h-8 w-36 rounded-full bg-[#ECEBE6] dark:bg-[#1C222D]" />
        </div>
      ))}
    </div>
  </div>
);

/** Dedicated Budget Planner Skeleton */
export const BudgetPageSkeleton: React.FC = () => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
    <div className="h-36 w-full rounded-3xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] relative overflow-hidden">
      <ShimmerOverlay />
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7 h-96 rounded-3xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] relative overflow-hidden">
        <ShimmerOverlay />
      </div>
      <div className="lg:col-span-5 h-96 rounded-3xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] relative overflow-hidden">
        <ShimmerOverlay />
      </div>
    </div>
  </div>
);

/** Minimal Generic Editorial Page Skeleton (Help, Legal, About, Profile, etc.) */
export const SimplePageSkeleton: React.FC = () => (
  <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6 relative overflow-hidden">
    <ShimmerOverlay />
    <div className="h-8 w-64 rounded-lg bg-[#ECEBE6] dark:bg-[#1C222D]" />
    <div className="h-4 w-96 max-w-full rounded-md bg-[#F3F2EE] dark:bg-[#181D26]" />
    <div className="space-y-3 pt-4">
      <div className="h-24 w-full rounded-2xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933]" />
      <div className="h-24 w-full rounded-2xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933]" />
      <div className="h-24 w-full rounded-2xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933]" />
    </div>
  </div>
);

/** Minimal Listing Detail Skeleton */
export const DetailPageSkeleton: React.FC = () => (
  <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
    <div className="aspect-[16/9] max-h-[420px] w-full rounded-3xl bg-[#ECEBE6] dark:bg-[#1C222D] relative overflow-hidden">
      <ShimmerOverlay />
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-3">
        <div className="h-7 w-2/3 rounded-lg bg-[#ECEBE6] dark:bg-[#1C222D]" />
        <div className="h-4 w-1/2 rounded-md bg-[#F3F2EE] dark:bg-[#181D26]" />
        <div className="h-32 w-full rounded-2xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] mt-4" />
      </div>
      <div className="h-56 rounded-2xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933]" />
    </div>
  </div>
);

export const PageTransitionSkeleton: React.FC = () => <SimplePageSkeleton />;

export const RouteLoadingSkeleton: React.FC<{ pathname: string }> = ({ pathname }) => {
  if (pathname === '/login' || pathname === '/signup') return <AuthFormSkeleton />;
  if (pathname.startsWith('/hubs') || pathname.startsWith('/student-hubs')) return <HubsGridSkeleton />;
  if (pathname.startsWith('/budget')) return <BudgetPageSkeleton />;
  if (pathname.startsWith('/marketplace')) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="h-8 w-56 rounded-lg bg-[#ECEBE6] dark:bg-[#1C222D]" />
        <MarketplaceGridSkeleton count={8} />
      </div>
    );
  }
  if (pathname.startsWith('/roommates') || pathname.startsWith('/flatmates')) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="h-8 w-56 rounded-lg bg-[#ECEBE6] dark:bg-[#1C222D]" />
        <RoommatesGridSkeleton count={6} />
      </div>
    );
  }
  if (pathname.startsWith('/search')) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="h-8 w-64 rounded-lg bg-[#ECEBE6] dark:bg-[#1C222D]" />
        <ListingsGridSkeleton count={6} />
      </div>
    );
  }
  if (pathname.startsWith('/listing/')) return <DetailPageSkeleton />;
  return <SimplePageSkeleton />;
};
