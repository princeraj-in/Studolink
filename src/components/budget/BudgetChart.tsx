import React from 'react';

export interface BudgetCategoryItem {
  id: string;
  name: string;
  amount: number;
  color: string;
  percentage: number;
  iconName?: string;
}

interface BudgetChartProps {
  items: BudgetCategoryItem[];
  total: number;
  targetBudget?: number;
  cityName: string;
}

export const BudgetChart: React.FC<BudgetChartProps> = ({
  items,
  total,
  targetBudget,
  cityName,
}) => {
  const size = 216;
  const strokeWidth = 22;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let accumulatedPercentage = 0;
  const activeItems = items.filter((item) => item.amount > 0);

  return (
    <div className="flex flex-col sm:flex-row lg:flex-col items-center justify-between gap-7 py-4">
      {/* Clean SVG Donut — Light & Matte Dark aware */}
      <div className="relative shrink-0 flex items-center justify-center mx-auto">
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="w-44 h-44 sm:w-48 sm:h-48 -rotate-90"
        >
          {/* Track circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            className="stroke-[#EAECEF] dark:stroke-[#1C222D]"
            strokeWidth={strokeWidth}
            fill="transparent"
          />

          {/* Slices */}
          {activeItems.map((item) => {
            if (total === 0) return null;
            const strokeDasharray = `${(item.percentage / 100) * circumference} ${circumference}`;
            const strokeDashoffset = -((accumulatedPercentage / 100) * circumference);
            accumulatedPercentage += item.percentage;

            return (
              <circle
                key={item.id}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                stroke={item.color}
                strokeWidth={strokeWidth}
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="butt"
                fill="transparent"
                className="transition-all duration-700 ease-out hover:opacity-85"
              />
            );
          })}
        </svg>

        {/* Center total */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-5">
          <span className="text-[10px] uppercase font-semibold text-[#64748B] dark:text-[#9CA3AF] tracking-[0.12em]">
            Monthly
          </span>
          <div className="font-display text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F3F4F6] tabular-nums mt-0.5">
            ₹{total.toLocaleString('en-IN')}
          </div>
          <span className="text-[11px] font-medium text-[#0F766E] dark:text-[#2DD4BF] mt-0.5 truncate max-w-[120px]">
            {cityName}
          </span>
        </div>
      </div>

      {/* Hairline breakdown list */}
      <div className="flex-1 w-full space-y-3.5">
        {activeItems.length === 0 ? (
          <div className="text-center py-8 px-4 text-xs text-[#64748B] dark:text-[#9CA3AF] rounded-2xl bg-[#F1F5F9]/70 dark:bg-[#1C222D]/60">
            Enter your monthly expenses to see the allocation breakdown.
          </div>
        ) : (
          activeItems.map((item) => (
            <div key={item.id} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="font-medium text-[#334155] dark:text-[#E5E7EB] truncate">
                    {item.name}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0 tabular-nums">
                  <span className="font-semibold text-[#0F172A] dark:text-[#F3F4F6]">
                    ₹{item.amount.toLocaleString('en-IN')}
                  </span>
                  <span className="text-[11px] text-[#64748B] dark:text-[#9CA3AF] w-9 text-right">
                    {item.percentage}%
                  </span>
                </div>
              </div>

              <div className="w-full h-1.5 rounded-full bg-[#EAECEF] dark:bg-[#1C222D] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700 ease-out"
                  style={{
                    width: `${Math.min(100, Math.max(0, item.percentage))}%`,
                    backgroundColor: item.color,
                  }}
                />
              </div>
            </div>
          ))
        )}

        {targetBudget && targetBudget > 0 && (
          <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#232933] flex items-center justify-between text-xs">
            <span className="text-[#64748B] dark:text-[#9CA3AF]">Target budget</span>
            <span
              className={`font-semibold tabular-nums ${
                total <= targetBudget
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              ₹{targetBudget.toLocaleString('en-IN')} ·{' '}
              {total <= targetBudget
                ? `₹${(targetBudget - total).toLocaleString('en-IN')} saved`
                : `₹${(total - targetBudget).toLocaleString('en-IN')} over`}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
