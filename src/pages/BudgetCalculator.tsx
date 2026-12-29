import React, { useState, useEffect, useMemo } from 'react';
import { useLocationContext } from '../../src/contexts/LocationContext';
import { STATE_CITIES } from '../lib/constants';
import { getCityBenchmark } from '../lib/budgetBenchmarks';
import { BudgetChart, BudgetCategoryItem } from '../components/budget/BudgetChart';
import { RecommendedServices } from '../components/budget/RecommendedServices';
import { BudgetShareModal } from '../components/budget/BudgetShareModal';
import { SearchableSelect } from '../components/ui/SearchableSelect';
import { PersonalPageHeader } from '../components/layout/PersonalPageHeader';
import { SEOHead } from '../components/common/SEOHead';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Calculator,
  MapPin,
  Sparkle,
  Buildings,
  ForkKnife,
  BookOpenText,
  Bicycle,
  TShirt,
  SlidersHorizontal,
  ShareNetwork,
  ArrowRight,
  Lightbulb,
  CheckCircle,
  Storefront,
  Lightning,
  ArrowCounterClockwise,
  Plus,
  Trash,
  PencilSimple,
  Coins,
} from '@phosphor-icons/react';

interface CustomExpenseItem {
  id: string;
  name: string;
  amount: number;
}

export default function BudgetCalculator() {
  const { userLocation } = useLocationContext();

  const [selectedCity, setSelectedCity] = useState<string>(userLocation?.city || 'Kota');
  const [mode, setMode] = useState<'manual' | 'custom' | 'autofit'>('manual');
  const [targetBudget, setTargetBudget] = useState<number>(10000);

  const [roomType, setRoomType] = useState<'singleAC' | 'singleNonAC' | 'doubleAC' | 'doubleNonAC' | 'tripleSharing'>('doubleNonAC');
  const [foodPlan, setFoodPlan] = useState<'fullMess3Meals' | 'twoMealsTiffin' | 'selfCooking' | 'budgetThali'>('fullMess3Meals');
  const [libraryShift, setLibraryShift] = useState<'twentyFourSevenAC' | 'twelveHourShift' | 'sixHourShift' | 'none'>('twelveHourShift');
  const [commuteMode, setCommuteMode] = useState<'walking' | 'bicycle' | 'autoRickshaw' | 'twoWheelerPetrol'>('walking');
  const [laundryMode, setLaundryMode] = useState<'selfWash' | 'maidOrHostelService' | 'commercialLaundry'>('maidOrHostelService');
  const [guidedMiscAmount, setGuidedMiscAmount] = useState<number>(750);

  const [manualRent, setManualRent] = useState<number>(5000);
  const [manualElectricity, setManualElectricity] = useState<number>(500);
  const [manualMess, setManualMess] = useState<number>(2800);
  const [manualLibrary, setManualLibrary] = useState<number>(800);
  const [manualCommute, setManualCommute] = useState<number>(400);
  const [manualLaundry, setManualLaundry] = useState<number>(400);
  const [manualCoaching, setManualCoaching] = useState<number>(0);
  const [manualPersonal, setManualPersonal] = useState<number>(600);

  const [customExpenses, setCustomExpenses] = useState<CustomExpenseItem[]>([
    { id: 'custom-1', name: 'Mobile & Wi-Fi Recharge', amount: 350 }
  ]);
  const [newCustomName, setNewCustomName] = useState<string>('');
  const [newCustomAmount, setNewCustomAmount] = useState<string>('');
  const [showAddCustomRow, setShowAddCustomRow] = useState<boolean>(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  useEffect(() => {
    if (userLocation?.city && !selectedCity) {
      setSelectedCity(userLocation.city);
    }
  }, [userLocation?.city]);

  const benchmark = useMemo(() => getCityBenchmark(selectedCity), [selectedCity]);

  const prefillWithCityAverage = () => {
    setManualRent(benchmark.rentRanges.doubleNonAC);
    setManualElectricity(500);
    setManualMess(benchmark.messRanges.fullMess3Meals);
    setManualLibrary(benchmark.libraryRanges.twelveHourShift);
    setManualCommute(benchmark.commuteRanges.walking || 250);
    setManualLaundry(benchmark.laundryRanges.selfWash || 250);
    setManualCoaching(0);
    setManualPersonal(benchmark.miscAllowance);
  };

  const resetAllManual = () => {
    setManualRent(0);
    setManualElectricity(0);
    setManualMess(0);
    setManualLibrary(0);
    setManualCommute(0);
    setManualLaundry(0);
    setManualCoaching(0);
    setManualPersonal(0);
    setCustomExpenses([]);
  };

  const handleAddCustomExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustomName.trim()) return;
    const amt = parseFloat(newCustomAmount) || 0;
    setCustomExpenses(prev => [...prev, { id: `custom-${Date.now()}`, name: newCustomName.trim(), amount: amt }]);
    setNewCustomName('');
    setNewCustomAmount('');
    setShowAddCustomRow(false);
  };

  const handleDeleteCustomExpense = (id: string) => {
    setCustomExpenses(prev => prev.filter(item => item.id !== id));
  };

  const cityOptions = Object.entries(STATE_CITIES).flatMap(([state, cities]) =>
    cities.map(c => ({ value: c, label: c, group: state }))
  );

  const topHubs = ['Kota', 'Patna', 'New Delhi', 'Sikar', 'Lucknow', 'Prayagraj', 'Pune', 'Indore', 'Jaipur'];
  const customColors = ['#0F766E', '#0EA5E9', '#6366F1', '#14B8A6', '#F59E0B', '#EC4899'];

  const { rentAmount, messAmount, libAmount, totalCalculated, chartItems } = useMemo(() => {
    if (mode === 'manual') {
      const customSum = customExpenses.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
      const total =
        (Number(manualRent) || 0) +
        (Number(manualElectricity) || 0) +
        (Number(manualMess) || 0) +
        (Number(manualLibrary) || 0) +
        (Number(manualCommute) || 0) +
        (Number(manualLaundry) || 0) +
        (Number(manualCoaching) || 0) +
        (Number(manualPersonal) || 0) +
        customSum;
      const safeTotal = total > 0 ? total : 1;

      const items: BudgetCategoryItem[] = [
        { id: 'rent', name: 'Room / PG Rent', amount: Number(manualRent) || 0, color: '#0F766E', percentage: Math.round(((Number(manualRent) || 0) / safeTotal) * 100) },
        { id: 'electricity', name: 'Electricity & AC Bill', amount: Number(manualElectricity) || 0, color: '#0EA5E9', percentage: Math.round(((Number(manualElectricity) || 0) / safeTotal) * 100) },
        { id: 'mess', name: 'Mess & Food', amount: Number(manualMess) || 0, color: '#F59E0B', percentage: Math.round(((Number(manualMess) || 0) / safeTotal) * 100) },
        { id: 'library', name: 'Study Library', amount: Number(manualLibrary) || 0, color: '#6366F1', percentage: Math.round(((Number(manualLibrary) || 0) / safeTotal) * 100) },
        { id: 'commute', name: 'Commute & Travel', amount: Number(manualCommute) || 0, color: '#10B981', percentage: Math.round(((Number(manualCommute) || 0) / safeTotal) * 100) },
        { id: 'laundry', name: 'Laundry & Personal', amount: Number(manualLaundry) || 0, color: '#F43F5E', percentage: Math.round(((Number(manualLaundry) || 0) / safeTotal) * 100) }
      ];

      if (Number(manualCoaching) > 0) {
        items.push({ id: 'coaching', name: 'Coaching / Books / Test Series', amount: Number(manualCoaching) || 0, color: '#8B5CF6', percentage: Math.round(((Number(manualCoaching) || 0) / safeTotal) * 100) });
      }
      if (Number(manualPersonal) > 0) {
        items.push({ id: 'personal', name: 'Snacks & Pocket Money', amount: Number(manualPersonal) || 0, color: '#FB923C', percentage: Math.round(((Number(manualPersonal) || 0) / safeTotal) * 100) });
      }
      customExpenses.forEach((c, idx) => {
        if (Number(c.amount) > 0) {
          items.push({ id: c.id, name: c.name, amount: Number(c.amount) || 0, color: customColors[idx % customColors.length] || '#0F766E', percentage: Math.round(((Number(c.amount) || 0) / safeTotal) * 100) });
        }
      });

      return {
        rentAmount: (Number(manualRent) || 0) + (Number(manualElectricity) || 0),
        messAmount: Number(manualMess) || 0,
        libAmount: Number(manualLibrary) || 0,
        totalCalculated: total,
        chartItems: items
      };
    } else if (mode === 'autofit') {
      const r = Math.round(targetBudget * 0.48);
      const m = Math.round(targetBudget * 0.28);
      const l = Math.round(targetBudget * 0.08);
      const c = Math.round(targetBudget * 0.05);
      const lnd = Math.round(targetBudget * 0.11);
      return {
        rentAmount: r,
        messAmount: m,
        libAmount: l,
        totalCalculated: targetBudget,
        chartItems: [
          { id: 'rent', name: 'Room / PG Rent', amount: r, color: '#0F766E', percentage: Math.round((r / targetBudget) * 100) },
          { id: 'mess', name: 'Mess & Food', amount: m, color: '#F59E0B', percentage: Math.round((m / targetBudget) * 100) },
          { id: 'library', name: 'Study Library', amount: l, color: '#6366F1', percentage: Math.round((l / targetBudget) * 100) },
          { id: 'commute', name: 'Commute & Travel', amount: c, color: '#10B981', percentage: Math.round((c / targetBudget) * 100) },
          { id: 'misc', name: 'Laundry & Misc', amount: lnd, color: '#F43F5E', percentage: Math.round((lnd / targetBudget) * 100) }
        ]
      };
    } else {
      const r = benchmark.rentRanges[roomType];
      const m = benchmark.messRanges[foodPlan];
      const l = benchmark.libraryRanges[libraryShift];
      const c = benchmark.commuteRanges[commuteMode];
      const lnd = benchmark.laundryRanges[laundryMode];
      const total = r + m + l + c + lnd + guidedMiscAmount;
      return {
        rentAmount: r,
        messAmount: m,
        libAmount: l,
        totalCalculated: total,
        chartItems: [
          { id: 'rent', name: 'Room / PG Rent', amount: r, color: '#0F766E', percentage: Math.round((r / total) * 100) },
          { id: 'mess', name: 'Mess & Food', amount: m, color: '#F59E0B', percentage: Math.round((m / total) * 100) },
          { id: 'library', name: 'Study Library', amount: l, color: '#6366F1', percentage: Math.round((l / total) * 100) },
          { id: 'commute', name: 'Commute & Travel', amount: c, color: '#10B981', percentage: Math.round((c / total) * 100) },
          { id: 'misc', name: 'Laundry & Misc', amount: lnd + guidedMiscAmount, color: '#F43F5E', percentage: Math.round(((lnd + guidedMiscAmount) / total) * 100) }
        ]
      };
    }
  }, [
    mode, targetBudget, benchmark, roomType, foodPlan, libraryShift, commuteMode, laundryMode, guidedMiscAmount,
    manualRent, manualElectricity, manualMess, manualLibrary, manualCommute, manualLaundry, manualCoaching, manualPersonal, customExpenses
  ]);

  const feasibility = useMemo(() => {
    if (totalCalculated < 6500) {
      return { title: 'Ultra-Budget', color: 'text-amber-700 dark:text-amber-400', desc: 'Great for high savings! Best suited with shared double/triple rooms and walking commute.' };
    } else if (totalCalculated <= 12000) {
      return { title: 'Balanced · Recommended', color: 'text-emerald-700 dark:text-emerald-400', desc: 'Most popular student bracket in Kota & Patna. Covers comfortable room, healthy 3 meals, and AC library.' };
    } else if (totalCalculated <= 18000) {
      return { title: 'Comfortable Living', color: 'text-[#0F766E] dark:text-[#2DD4BF]', desc: 'Includes single room with AC, full mess subscription, and 24/7 library reservation.' };
    } else {
      return { title: 'Premium Comfort', color: 'text-indigo-700 dark:text-indigo-400', desc: 'Single AC PG / studio with commercial laundry and personal transport.' };
    }
  }, [totalCalculated]);

  const readableRoomType = mode === 'manual' ? `Custom Rent ₹${manualRent}` : { singleAC: 'Single AC Room', singleNonAC: 'Single Non-AC Room', doubleAC: 'Double Sharing AC', doubleNonAC: 'Double Sharing Non-AC', tripleSharing: 'Triple Sharing Room' }[roomType];
  const readableFoodPlan = mode === 'manual' ? `Custom Food ₹${manualMess}` : { fullMess3Meals: '3 Meals Full Mess', twoMealsTiffin: '2 Meals Tiffin', selfCooking: 'Self Cooking', budgetThali: 'Basic Thali' }[foodPlan];
  const readableLibShift = mode === 'manual' ? `Custom Library ₹${manualLibrary}` : { twentyFourSevenAC: '24/7 AC Seat', twelveHourShift: '12-Hour Shift', sixHourShift: '6-Hour Shift', none: 'Hostel Study' }[libraryShift];

  const cardCls = 'bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] rounded-3xl';
  const fieldBoxCls = 'p-3.5 rounded-2xl bg-[#F8F9FB] dark:bg-[#1C222D] border border-transparent focus-within:border-[#0F766E] dark:focus-within:border-[#2DD4BF] transition-colors';
  const numInputCls = 'w-full pl-7 pr-3 py-2 rounded-xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#2A3240] text-[#0F172A] dark:text-[#F3F4F6] font-semibold text-sm focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF] tabular-nums';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="min-h-screen bg-[#F8F9FB] dark:bg-[#0E1116]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 pb-24 md:pb-14">
        <SEOHead />
        <PersonalPageHeader
          title="Student Living Budget"
          subtitle="Estimate & plan monthly PG rent, mess food, library seat and living costs"
          badge="Budget Tool"
          icon={Calculator}
          exitUrl="/profile"
          backLabel="Profile"
        />

        {/* Hero Section */}
        <div className={`${cardCls} p-6 sm:p-8 mt-6 mb-8`}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 mb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF] uppercase tracking-[0.12em] mb-2">
                <Calculator className="w-3.5 h-3.5" weight="duotone" />
                <span>मासिक खर्च कैलकुलेटर</span>
              </div>
              <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#0F172A] dark:text-[#F3F4F6] tracking-tight">
                Plan your monthly expenses
              </h1>
              <p className="text-[#64748B] dark:text-[#9CA3AF] text-xs sm:text-sm mt-2 max-w-2xl leading-relaxed">
                Enter your exact numbers manually or use guided estimates for room, mess, library pass, electricity, and custom expenses across Indian study hubs.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsShareModalOpen(true)}
              className="w-full sm:w-auto px-5 py-2.5 rounded-full bg-[#F1F5F9] hover:bg-[#E2E8F0] dark:bg-[#1C222D] dark:hover:bg-[#232933] text-[#0F172A] dark:text-[#F3F4F6] font-semibold text-xs inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
            >
              <ShareNetwork className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" weight="duotone" />
              <span>Share with parents</span>
            </button>
          </div>

          <div className="pt-4 border-t border-[#E5E7EB] dark:border-[#232933]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
              <label className="text-xs font-semibold text-[#0F172A] dark:text-[#F3F4F6] flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" />
                <span>Select Target Student City</span>
              </label>
              <div className="w-full sm:w-64">
                <SearchableSelect
                  options={cityOptions}
                  value={selectedCity}
                  onChange={setSelectedCity}
                  placeholder="Choose city..."
                  className="w-full text-xs"
                />
              </div>
            </div>
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              {topHubs.map(hub => (
                <button
                  key={hub}
                  onClick={() => setSelectedCity(hub)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    selectedCity.toLowerCase() === hub.toLowerCase()
                      ? 'bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#0E1116]'
                      : 'bg-[#F1F5F9] text-[#475569] hover:text-[#0F172A] dark:bg-[#1C222D] dark:text-[#9CA3AF] dark:hover:text-[#F3F4F6]'
                  }`}
                >
                  {hub}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-10">
          {/* Controls */}
          <div className="lg:col-span-7">
            <div className={`${cardCls} p-4 sm:p-6`}>
              {/* Mobile Total Strip */}
              <div className="lg:hidden flex items-center justify-between p-3.5 rounded-xl bg-[#F8F9FB] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#232933] mb-5">
                <div>
                  <span className="text-[10px] font-semibold text-[#64748B] dark:text-[#9CA3AF] uppercase tracking-wider block">Estimated Total</span>
                  <span className="text-xl font-bold text-[#0F172A] dark:text-[#F3F4F6] tabular-nums">
                    ₹{totalCalculated.toLocaleString('en-IN')}
                    <span className="text-xs text-[#64748B] dark:text-[#9CA3AF] font-normal"> /mo</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsShareModalOpen(true)}
                  className="px-4 py-2 rounded-full bg-[#0F766E] dark:bg-[#2DD4BF] text-white dark:text-[#0E1116] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <ShareNetwork className="w-3.5 h-3.5" weight="duotone" />
                  <span>Share</span>
                </button>
              </div>

              {/* Animated Mode Switcher */}
              <div className="flex items-center p-1 rounded-full bg-[#F1F5F9] dark:bg-[#0E1116] mb-6 gap-1">
                {[
                  { id: 'manual', label: 'Manual', extra: 'Entry', icon: PencilSimple },
                  { id: 'custom', label: 'Guided', extra: 'Mode', icon: SlidersHorizontal },
                  { id: 'autofit', label: 'Auto-Fit', extra: '', icon: Sparkle },
                ].map(({ id, label, extra, icon: Icon }) => {
                  const active = mode === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setMode(id as any)}
                      className={`relative flex-1 py-2 px-2 rounded-full text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                        active
                          ? 'text-[#0F766E] dark:text-[#2DD4BF]'
                          : 'text-[#64748B] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="budget-mode-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                          className="absolute inset-0 rounded-full bg-white dark:bg-[#1C222D] shadow-xs"
                        />
                      )}
                      <span className="relative z-10 inline-flex items-center gap-1.5">
                        <Icon className="w-3.5 h-3.5 shrink-0" weight={active ? 'fill' : 'regular'} />
                        <span>{label}</span>
                        {extra && <span className="hidden sm:inline">{extra}</span>}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* MODE 1: MANUAL */}
              {mode === 'manual' && (
                <div className="space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E5E7EB] dark:border-[#232933]">
                    <div>
                      <h2 className="text-base font-bold text-[#0F172A] dark:text-[#F3F4F6]">Custom Expense Breakdown</h2>
                      <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] mt-0.5">Type your exact monthly numbers. The chart updates instantly.</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={prefillWithCityAverage}
                        className="px-3.5 py-1.5 rounded-full bg-[#0F766E]/10 hover:bg-[#0F766E]/15 dark:bg-[#2DD4BF]/12 dark:hover:bg-[#2DD4BF]/20 text-[#0F766E] dark:text-[#2DD4BF] text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
                      >
                        <Lightning className="w-3.5 h-3.5" weight="fill" />
                        <span>Prefill {selectedCity} Avg</span>
                      </button>
                      <button
                        type="button"
                        onClick={resetAllManual}
                        className="w-8 h-8 rounded-full bg-[#F1F5F9] hover:bg-[#E2E8F0] dark:bg-[#1C222D] dark:hover:bg-[#232933] text-[#475569] dark:text-[#9CA3AF] flex items-center justify-center cursor-pointer"
                        title="Reset all fields to 0"
                      >
                        <ArrowCounterClockwise className="w-4 h-4" weight="bold" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {[
                      { label: 'Room / PG Rent', icon: Buildings, val: manualRent, set: setManualRent, step: 100 },
                      { label: 'Electricity & AC', icon: Lightning, val: manualElectricity, set: setManualElectricity, step: 50 },
                      { label: 'Mess / Tiffin / Food', icon: ForkKnife, val: manualMess, set: setManualMess, step: 100 },
                      { label: 'Study Library', icon: BookOpenText, val: manualLibrary, set: setManualLibrary, step: 50 },
                      { label: 'Commute / Auto', icon: Bicycle, val: manualCommute, set: setManualCommute, step: 50 },
                      { label: 'Laundry', icon: TShirt, val: manualLaundry, set: setManualLaundry, step: 50 },
                      { label: 'Books / Test Series', icon: Coins, val: manualCoaching, set: setManualCoaching, step: 100 },
                      { label: 'Snacks & Pocket Buffer', icon: Sparkle, val: manualPersonal, set: setManualPersonal, step: 50 },
                    ].map(({ label, icon: Icon, val, set, step }) => (
                      <div key={label} className={fieldBoxCls}>
                        <label className="text-xs font-semibold text-[#0F172A] dark:text-[#F3F4F6] flex items-center gap-1.5 mb-2">
                          <Icon className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF]" weight="duotone" />
                          <span>{label}</span>
                        </label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B] dark:text-[#9CA3AF] font-semibold text-sm">₹</span>
                          <input
                            type="number"
                            min="0"
                            step={step}
                            value={val === 0 ? '' : val}
                            onChange={e => set(Number(e.target.value) || 0)}
                            placeholder="0"
                            className={numInputCls}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Custom Expenses */}
                  <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#232933]">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#9CA3AF]">
                        Extra Custom Items ({customExpenses.length})
                      </span>
                      {!showAddCustomRow && (
                        <button
                          type="button"
                          onClick={() => setShowAddCustomRow(true)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0F766E]/10 hover:bg-[#0F766E]/15 dark:bg-[#2DD4BF]/10 text-[#0F766E] dark:text-[#2DD4BF] text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Expense</span>
                        </button>
                      )}
                    </div>

                    {showAddCustomRow && (
                      <form onSubmit={handleAddCustomExpense} className="p-3.5 rounded-xl bg-[#F8F9FB] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#232933] mb-3 flex flex-col sm:flex-row gap-2.5 items-end">
                        <div className="flex-1 w-full">
                          <label className="text-[11px] font-semibold text-[#475569] dark:text-[#9CA3AF] block mb-1">Item Name</label>
                          <input
                            type="text"
                            value={newCustomName}
                            onChange={e => setNewCustomName(e.target.value)}
                            placeholder="e.g. Gym Membership"
                            required
                            className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#151921] border border-[#CBD5E1] dark:border-[#323B49] text-xs text-[#0F172A] dark:text-[#F3F4F6] focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF]"
                          />
                        </div>
                        <div className="w-full sm:w-32">
                          <label className="text-[11px] font-semibold text-[#475569] dark:text-[#9CA3AF] block mb-1">Amount (₹)</label>
                          <input
                            type="number"
                            value={newCustomAmount}
                            onChange={e => setNewCustomAmount(e.target.value)}
                            placeholder="500"
                            min="0"
                            required
                            className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#151921] border border-[#CBD5E1] dark:border-[#323B49] text-xs text-[#0F172A] dark:text-[#F3F4F6] font-semibold tabular-nums focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF]"
                          />
                        </div>
                        <div className="flex items-center gap-2 w-full sm:w-auto">
                          <button type="submit" className="px-4 py-2 rounded-lg bg-[#0F766E] dark:bg-[#2DD4BF] text-white dark:text-[#0E1116] font-semibold text-xs cursor-pointer">Add</button>
                          <button type="button" onClick={() => setShowAddCustomRow(false)} className="px-3 py-2 rounded-lg bg-[#E5E7EB] dark:bg-[#232933] text-[#0F172A] dark:text-[#F3F4F6] text-xs cursor-pointer">Cancel</button>
                        </div>
                      </form>
                    )}

                    {customExpenses.length > 0 && (
                      <div className="space-y-2">
                        {customExpenses.map((c, idx) => (
                          <div key={c.id} className="p-3 rounded-xl bg-[#F8F9FB] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#232933] flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: customColors[idx % customColors.length] }} />
                              <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F3F4F6] truncate">{c.name}</span>
                            </div>
                            <div className="flex items-center gap-2.5 shrink-0">
                              <span className="text-xs font-bold text-[#0F172A] dark:text-[#F3F4F6] tabular-nums">₹{c.amount.toLocaleString('en-IN')}/mo</span>
                              <button
                                type="button"
                                onClick={() => handleDeleteCustomExpense(c.id)}
                                className="p-1 text-[#64748B] hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                                title="Delete custom item"
                              >
                                <Trash className="w-3.5 h-3.5" weight="bold" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* MODE 2: GUIDED */}
              {mode === 'custom' && (
                <div className="space-y-6">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-xs font-semibold uppercase tracking-wider text-[#475569] dark:text-[#9CA3AF] flex items-center gap-1.5">
                        <Buildings className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" weight="duotone" />
                        <span>1. Room Type</span>
                      </label>
                      <span className="text-xs font-bold text-[#0F766E] dark:text-[#2DD4BF] tabular-nums">₹{benchmark.rentRanges[roomType].toLocaleString('en-IN')}/mo</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {[
                        { key: 'doubleNonAC', label: 'Double Non-AC' },
                        { key: 'doubleAC', label: 'Double AC' },
                        { key: 'singleNonAC', label: 'Single Non-AC' },
                        { key: 'singleAC', label: 'Single AC' },
                        { key: 'tripleSharing', label: 'Triple / Dorm' },
                      ].map(r => (
                        <button
                          key={r.key}
                          type="button"
                          onClick={() => setRoomType(r.key as any)}
                          className={`p-3 rounded-xl text-left border transition-colors cursor-pointer ${
                            roomType === r.key
                              ? 'bg-[#0F766E]/10 border-[#0F766E] text-[#0F172A] dark:bg-[#2DD4BF]/10 dark:border-[#2DD4BF] dark:text-[#F3F4F6]'
                              : 'bg-[#F8F9FB] border-[#E5E7EB] text-[#475569] dark:bg-[#1C222D] dark:border-[#232933] dark:text-[#9CA3AF]'
                          }`}
                        >
                          <span className="block text-xs font-semibold">{r.label}</span>
                          <span className="block text-[11px] text-[#64748B] dark:text-[#9CA3AF] mt-0.5 tabular-nums">
                            ₹{benchmark.rentRanges[r.key as keyof typeof benchmark.rentRanges].toLocaleString('en-IN')}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-xs font-semibold uppercase tracking-wider text-[#475569] dark:text-[#9CA3AF] flex items-center gap-1.5">
                        <ForkKnife className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" weight="duotone" />
                        <span>2. Mess & Daily Meals</span>
                      </label>
                      <span className="text-xs font-bold text-[#0F766E] dark:text-[#2DD4BF] tabular-nums">₹{benchmark.messRanges[foodPlan].toLocaleString('en-IN')}/mo</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { key: 'fullMess3Meals', label: 'Full Mess (3 Meals)' },
                        { key: 'twoMealsTiffin', label: '2 Meals Tiffin' },
                        { key: 'budgetThali', label: 'Basic Student Thali' },
                        { key: 'selfCooking', label: 'Self Cooking / Maid' },
                      ].map(m => (
                        <button
                          key={m.key}
                          type="button"
                          onClick={() => setFoodPlan(m.key as any)}
                          className={`p-3 rounded-xl text-left border transition-colors cursor-pointer ${
                            foodPlan === m.key
                              ? 'bg-[#0F766E]/10 border-[#0F766E] text-[#0F172A] dark:bg-[#2DD4BF]/10 dark:border-[#2DD4BF] dark:text-[#F3F4F6]'
                              : 'bg-[#F8F9FB] border-[#E5E7EB] text-[#475569] dark:bg-[#1C222D] dark:border-[#232933] dark:text-[#9CA3AF]'
                          }`}
                        >
                          <span className="block text-xs font-semibold">{m.label}</span>
                          <span className="block text-[11px] text-[#64748B] dark:text-[#9CA3AF] mt-0.5 tabular-nums">
                            ₹{benchmark.messRanges[m.key as keyof typeof benchmark.messRanges].toLocaleString('en-IN')}/mo
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-xs font-semibold uppercase tracking-wider text-[#475569] dark:text-[#9CA3AF] flex items-center gap-1.5">
                        <BookOpenText className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" weight="duotone" />
                        <span>3. Self-Study Library Pass</span>
                      </label>
                      <span className="text-xs font-bold text-[#0F766E] dark:text-[#2DD4BF] tabular-nums">₹{benchmark.libraryRanges[libraryShift].toLocaleString('en-IN')}/mo</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {[
                        { key: 'twentyFourSevenAC', label: '24/7 AC Seat' },
                        { key: 'twelveHourShift', label: '12-Hr Shift' },
                        { key: 'sixHourShift', label: '6-Hr Shift' },
                        { key: 'none', label: 'Study in Room' },
                      ].map(l => (
                        <button
                          key={l.key}
                          type="button"
                          onClick={() => setLibraryShift(l.key as any)}
                          className={`p-2.5 rounded-xl text-left border transition-colors cursor-pointer ${
                            libraryShift === l.key
                              ? 'bg-[#0F766E]/10 border-[#0F766E] text-[#0F172A] dark:bg-[#2DD4BF]/10 dark:border-[#2DD4BF] dark:text-[#F3F4F6]'
                              : 'bg-[#F8F9FB] border-[#E5E7EB] text-[#475569] dark:bg-[#1C222D] dark:border-[#232933] dark:text-[#9CA3AF]'
                          }`}
                        >
                          <span className="block text-xs font-semibold leading-tight">{l.label}</span>
                          <span className="block text-[11px] text-[#64748B] dark:text-[#9CA3AF] mt-1 tabular-nums">
                            ₹{benchmark.libraryRanges[l.key as keyof typeof benchmark.libraryRanges].toLocaleString('en-IN')}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-xs font-semibold uppercase tracking-wider text-[#475569] dark:text-[#9CA3AF] flex items-center gap-1.5">
                        <Bicycle className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" weight="duotone" />
                        <span>4. Daily Commute</span>
                      </label>
                      <span className="text-xs font-bold text-[#0F766E] dark:text-[#2DD4BF] tabular-nums">₹{benchmark.commuteRanges[commuteMode].toLocaleString('en-IN')}/mo</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {[
                        { key: 'walking', label: 'Walking' },
                        { key: 'bicycle', label: 'Bicycle' },
                        { key: 'autoRickshaw', label: 'E-Rickshaw' },
                        { key: 'twoWheelerPetrol', label: 'Scooty / Bike' },
                      ].map(c => (
                        <button
                          key={c.key}
                          type="button"
                          onClick={() => setCommuteMode(c.key as any)}
                          className={`p-2.5 rounded-xl text-left border transition-colors cursor-pointer ${
                            commuteMode === c.key
                              ? 'bg-[#0F766E]/10 border-[#0F766E] text-[#0F172A] dark:bg-[#2DD4BF]/10 dark:border-[#2DD4BF] dark:text-[#F3F4F6]'
                              : 'bg-[#F8F9FB] border-[#E5E7EB] text-[#475569] dark:bg-[#1C222D] dark:border-[#232933] dark:text-[#9CA3AF]'
                          }`}
                        >
                          <span className="block text-xs font-semibold leading-tight">{c.label}</span>
                          <span className="block text-[11px] text-[#64748B] dark:text-[#9CA3AF] mt-1 tabular-nums">
                            ₹{benchmark.commuteRanges[c.key as keyof typeof benchmark.commuteRanges].toLocaleString('en-IN')}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold uppercase tracking-wider text-[#475569] dark:text-[#9CA3AF] flex items-center gap-1.5 mb-2">
                        <TShirt className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" weight="duotone" />
                        <span>5. Laundry Plan</span>
                      </label>
                      <select
                        value={laundryMode}
                        onChange={e => setLaundryMode(e.target.value as any)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FB] dark:bg-[#1C222D] border border-[#CBD5E1] dark:border-[#323B49] text-[#0F172A] dark:text-[#F3F4F6] text-xs cursor-pointer focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF]"
                      >
                        <option value="selfWash">Self Wash (₹{benchmark.laundryRanges.selfWash})</option>
                        <option value="maidOrHostelService">Hostel Laundry / Maid (₹{benchmark.laundryRanges.maidOrHostelService})</option>
                        <option value="commercialLaundry">Dry Cleaner (₹{benchmark.laundryRanges.commercialLaundry})</option>
                      </select>
                    </div>
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-[#475569] dark:text-[#9CA3AF]">Stationery & Buffer</label>
                        <span className="text-xs font-bold text-[#0F172A] dark:text-[#F3F4F6] tabular-nums">₹{guidedMiscAmount.toLocaleString('en-IN')}</span>
                      </div>
                      <input
                        type="range"
                        min="300"
                        max="3000"
                        step="100"
                        value={guidedMiscAmount}
                        onChange={e => setGuidedMiscAmount(Number(e.target.value))}
                        className="w-full h-2 bg-[#E5E7EB] dark:bg-[#232933] rounded-lg appearance-none cursor-pointer accent-[#0F766E] dark:accent-[#2DD4BF] mt-2"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* MODE 3: AUTO-FIT */}
              {mode === 'autofit' && (
                <div className="space-y-6 py-4">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6]">Target Monthly Budget</label>
                      <span className="text-2xl font-bold text-[#0F766E] dark:text-[#2DD4BF] tabular-nums">₹{targetBudget.toLocaleString('en-IN')}/mo</span>
                    </div>
                    <input
                      type="range"
                      min="5000"
                      max="25000"
                      step="500"
                      value={targetBudget}
                      onChange={e => setTargetBudget(Number(e.target.value))}
                      className="w-full h-2 bg-[#E5E7EB] dark:bg-[#232933] rounded-lg appearance-none cursor-pointer accent-[#0F766E] dark:accent-[#2DD4BF]"
                    />
                    <div className="flex justify-between text-[11px] text-[#64748B] dark:text-[#9CA3AF] mt-1 tabular-nums">
                      <span>₹5,000</span>
                      <span>₹12,000 avg</span>
                      <span>₹25,000+</span>
                    </div>
                  </div>

                  <div>
                    <span className="text-xs text-[#64748B] dark:text-[#9CA3AF] block mb-2 font-medium">Quick Presets:</span>
                    <div className="flex flex-wrap gap-2">
                      {[7000, 9000, 11000, 14000, 18000].map(amt => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => setTargetBudget(amt)}
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer border tabular-nums ${
                            targetBudget === amt
                              ? 'bg-[#0F766E] border-[#0F766E] text-white dark:bg-[#2DD4BF] dark:border-[#2DD4BF] dark:text-[#0E1116]'
                              : 'bg-[#F8F9FB] border-[#E5E7EB] text-[#475569] dark:bg-[#1C222D] dark:border-[#232933] dark:text-[#9CA3AF]'
                          }`}
                        >
                          ₹{amt.toLocaleString('en-IN')}/mo
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#0F766E]/5 dark:bg-[#2DD4BF]/5 border border-[#0F766E]/20 dark:border-[#2DD4BF]/25 text-xs text-[#0F172A] dark:text-[#F3F4F6] flex items-start gap-2.5">
                    <Lightbulb className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF] shrink-0 mt-0.5" />
                    <span>
                      In <strong>{selectedCity}</strong>, an average student spends about <strong className="tabular-nums">₹{benchmark.avgTotalMonthly.toLocaleString('en-IN')}/month</strong>. Allocations are balanced automatically to fit your budget.
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Analytics Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className={`${cardCls} p-6`}>
              <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB] dark:border-[#232933] mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#9CA3AF]">Monthly Breakdown</span>
                <span className={`text-xs font-semibold ${feasibility.color}`}>{feasibility.title}</span>
              </div>

              <BudgetChart
                items={chartItems}
                total={totalCalculated}
                targetBudget={mode === 'autofit' ? targetBudget : undefined}
                cityName={selectedCity}
              />

              <p className="text-xs text-[#475569] dark:text-[#9CA3AF] mt-2 p-3 rounded-xl bg-[#F8F9FB] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#232933]">
                {feasibility.desc}
              </p>

              <div className="mt-4 pt-4 border-t border-[#E5E7EB] dark:border-[#232933] flex items-center justify-between text-xs">
                <span className="text-[#64748B] dark:text-[#9CA3AF]">City Average ({selectedCity}):</span>
                <div className="text-right tabular-nums">
                  <span className="font-bold text-[#0F172A] dark:text-[#F3F4F6]">₹{benchmark.avgTotalMonthly.toLocaleString('en-IN')}</span>
                  <span className="block text-[11px]">
                    {totalCalculated < benchmark.avgTotalMonthly ? (
                      <strong className="text-emerald-700 dark:text-emerald-400">
                        ₹{(benchmark.avgTotalMonthly - totalCalculated).toLocaleString('en-IN')} less than avg
                      </strong>
                    ) : (
                      <strong className="text-amber-700 dark:text-amber-400">
                        ₹{(totalCalculated - benchmark.avgTotalMonthly).toLocaleString('en-IN')} more than avg
                      </strong>
                    )}
                  </span>
                </div>
              </div>

              <Link
                to={`/search?city=${encodeURIComponent(selectedCity)}`}
                className="mt-5 w-full py-3 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] text-xs font-semibold flex items-center justify-center gap-2 transition-colors tabular-nums"
              >
                <span>Find PGs &amp; Mess under ₹{totalCalculated.toLocaleString('en-IN')}</span>
                <ArrowRight className="w-4 h-4" weight="bold" />
              </Link>
            </div>

            <div className={`${cardCls} p-6`}>
              <div className="flex items-center gap-2 mb-3">
                <Lightbulb className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" weight="duotone" />
                <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F3F4F6]">Saving tips in {selectedCity}</h3>
              </div>
              <p className="text-xs text-[#475569] dark:text-[#9CA3AF] mb-4 leading-relaxed">{benchmark.description}</p>
              <ul className="space-y-2.5 text-xs text-[#475569] dark:text-[#9CA3AF]">
                {benchmark.savingTips.map((tip, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF] shrink-0 mt-0.5" weight="fill" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 pt-4 border-t border-[#E5E7EB] dark:border-[#232933] flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 text-[#64748B] dark:text-[#9CA3AF]">
                  <Storefront className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" weight="duotone" />
                  Save on books &amp; coolers
                </span>
                <Link to="/marketplace" className="font-semibold text-[#0F766E] dark:text-[#2DD4BF] hover:underline">
                  Marketplace &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>

        <section className="mb-12">
          <RecommendedServices
            city={selectedCity}
            rentBudget={rentAmount}
            messBudget={messAmount}
            libraryBudget={libAmount}
          />
        </section>

        <BudgetShareModal
          isOpen={isShareModalOpen}
          onClose={() => setIsShareModalOpen(false)}
          city={selectedCity}
          totalMonthly={totalCalculated}
          targetBudget={mode === 'autofit' ? targetBudget : undefined}
          items={chartItems}
          roomType={readableRoomType}
          foodPlan={readableFoodPlan}
          libraryShift={readableLibShift}
        />
      </div>
    </motion.div>
  );
}
