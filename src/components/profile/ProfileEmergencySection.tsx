import React, { useState, useEffect } from 'react';
import { useLocationContext } from '../../contexts/LocationContext';
import { getCityEmergencyInfo } from '../../lib/emergencyData';
import { UserSosContact, CityEmergencyInfo } from '../../types';
import {
  Phone, ShieldAlert, HeartPulse,
  MapPin, Shield, Users, MessageCircle, Edit2,
  LifeBuoy, PhoneCall
} from 'lucide-react';
import { toast } from 'sonner';
import { formatWhatsAppUrl } from '../../lib/utils';

export function ProfileEmergencySection() {
  const { userLocation, openLocationModal } = useLocationContext();
  const currentCity = userLocation?.city || 'Kota';

  const [cityData, setCityData] = useState<CityEmergencyInfo>(() => getCityEmergencyInfo(currentCity));

  const [sosContact, setSosContact] = useState<UserSosContact | null>(() => {
    try {
      const saved = localStorage.getItem('user_sos_guardian_contact');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [isEditingSos, setIsEditingSos] = useState(false);
  const [sosName, setSosName] = useState(sosContact?.name || '');
  const [sosRelation, setSosRelation] = useState(sosContact?.relation || 'Parent / Guardian');
  const [sosPhone, setSosPhone] = useState(sosContact?.phone || '');

  useEffect(() => {
    setCityData(getCityEmergencyInfo(currentCity));
  }, [currentCity]);

  const handleSaveSos = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sosName.trim() || !sosPhone.trim()) {
      toast.error('Please enter name and phone number');
      return;
    }
    const newContact: UserSosContact = {
      name: sosName.trim(),
      relation: sosRelation.trim(),
      phone: sosPhone.trim()
    };
    setSosContact(newContact);
    localStorage.setItem('user_sos_guardian_contact', JSON.stringify(newContact));
    setIsEditingSos(false);
    toast.success('Emergency Guardian contact saved!');
  };

  const handleTriggerParentSos = () => {
    if (!sosContact) return;
    const locationStr = userLocation
      ? `${userLocation.area ? userLocation.area + ', ' : ''}${userLocation.city}${userLocation.state ? ', ' + userLocation.state : ''}`
      : currentCity;
    const message = `EMERGENCY SOS ALERT! I need immediate help. My current location is: ${locationStr}. Please call me back right now!`;
    window.open(formatWhatsAppUrl(sosContact.phone, message), '_blank');
  };

  const handleCall = (number: string) => {
    window.location.href = `tel:${number}`;
  };

  const inputClasses =
    'w-full px-3 py-2 rounded-lg bg-white dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#323B49] text-[#0F172A] dark:text-[#F3F4F6] text-xs placeholder-[#64748B] focus:outline-none focus:border-red-500';

  return (
    <div className="space-y-4 mb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 flex items-center justify-center text-red-600 dark:text-red-400">
            <ShieldAlert className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#0F172A] dark:text-[#F3F4F6]">
              24/7 Student Safety & Emergency SOS
            </h2>
            <p className="text-xs text-[#64748B] dark:text-[#9CA3AF]">
              Verified local distress cells, police patrols, and trauma care.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] text-xs shrink-0">
          <MapPin className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF]" />
          <span className="text-[#0F172A] dark:text-[#F3F4F6] font-medium">
            {cityData.city} ({cityData.state})
          </span>
          <button
            type="button"
            onClick={openLocationModal}
            className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF] hover:underline ml-1 cursor-pointer"
          >
            Change
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Card 1: Personal Guardian SOS */}
        <div className="p-5 rounded-2xl border border-red-200 dark:border-red-900/50 bg-white dark:bg-[#151921] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 flex items-center justify-center text-red-600 dark:text-red-400">
                  <LifeBuoy className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6]">Personal Guardian SOS</h3>
                  <span className="text-[11px] text-[#64748B] dark:text-[#9CA3AF]">1-Tap Parent Alert</span>
                </div>
              </div>

              {sosContact && !isEditingSos && (
                <button
                  type="button"
                  onClick={() => setIsEditingSos(true)}
                  className="p-1.5 rounded-lg bg-[#F1F5F9] dark:bg-[#1C222D] hover:bg-[#E5E7EB] dark:hover:bg-[#232933] text-[#475569] dark:text-[#9CA3AF] transition-colors cursor-pointer"
                  title="Edit Contact"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {isEditingSos || !sosContact ? (
              <form onSubmit={handleSaveSos} className="space-y-2.5 my-2">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Guardian Name"
                    value={sosName}
                    onChange={e => setSosName(e.target.value)}
                    className={inputClasses}
                  />
                  <input
                    type="text"
                    placeholder="Relation"
                    value={sosRelation}
                    onChange={e => setSosRelation(e.target.value)}
                    className={inputClasses}
                  />
                </div>
                <input
                  type="tel"
                  required
                  placeholder="Guardian Phone Number"
                  value={sosPhone}
                  onChange={e => setSosPhone(e.target.value)}
                  className={`${inputClasses} tabular-nums`}
                />
                <div className="flex items-center justify-end gap-2 pt-1">
                  {sosContact && (
                    <button
                      type="button"
                      onClick={() => setIsEditingSos(false)}
                      className="px-3 py-1.5 rounded-lg bg-[#F1F5F9] dark:bg-[#1C222D] text-[#475569] dark:text-[#9CA3AF] text-xs font-medium cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold text-xs transition-colors cursor-pointer"
                  >
                    Save Guardian SOS
                  </button>
                </div>
              </form>
            ) : (
              <div className="my-2 p-3 rounded-xl bg-[#F8F9FB] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#232933] flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-semibold text-[#0F172A] dark:text-[#F3F4F6]">
                    {sosContact.name} ({sosContact.relation})
                  </h4>
                  <p className="text-xs text-red-600 dark:text-red-400 font-mono font-semibold mt-0.5 tabular-nums">
                    {sosContact.phone}
                  </p>
                </div>
                <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                  Ready
                </span>
              </div>
            )}
          </div>

          {sosContact && !isEditingSos && (
            <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-[#E5E7EB] dark:border-[#232933]">
              <button
                type="button"
                onClick={() => handleCall(sosContact.phone)}
                className="py-2.5 px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Call Guardian</span>
              </button>

              <button
                type="button"
                onClick={handleTriggerParentSos}
                className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp SOS</span>
              </button>
            </div>
          )}
        </div>

        {/* Card 2: Student Distress Helpline */}
        {cityData.studentDistressHelpline && (
          <div className="p-5 rounded-2xl border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2.5 mb-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#0F766E]/10 dark:bg-[#2DD4BF]/10 flex items-center justify-center text-[#0F766E] dark:text-[#2DD4BF]">
                  <HeartPulse className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6]">
                    {cityData.studentDistressHelpline.title}
                  </h3>
                  <span className="text-[11px] text-[#0F766E] dark:text-[#2DD4BF] font-medium">
                    24x7 Confidential · Free Counseling
                  </span>
                </div>
              </div>

              <p className="text-xs text-[#475569] dark:text-[#9CA3AF] leading-relaxed mb-3">
                {cityData.studentDistressHelpline.description} Exam stress, anxiety, or emotional burden? Talk to professional counselors anytime.
              </p>
            </div>

            <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#232933] flex items-center justify-between gap-3">
              <div>
                <span className="text-[10px] text-[#64748B] dark:text-[#9CA3AF] block uppercase tracking-wider font-semibold">
                  Direct Helpline
                </span>
                <span className="text-sm font-bold text-[#0F172A] dark:text-[#F3F4F6] font-mono tabular-nums">
                  {cityData.studentDistressHelpline.number}
                </span>
              </div>

              <button
                type="button"
                onClick={() => handleCall(cityData.studentDistressHelpline!.number)}
                className="py-2.5 px-4 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>Call Counselor</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* City-Specific Emergency Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 rounded-2xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Shield className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" />
              <h4 className="text-xs font-semibold text-[#0F172A] dark:text-[#F3F4F6] truncate">
                {cityData.policeControl.title}
              </h4>
            </div>
            <p className="text-[11px] text-[#64748B] dark:text-[#9CA3AF] line-clamp-2">
              {cityData.policeControl.description}
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleCall(cityData.policeControl.number)}
            className="w-full py-2 px-3 rounded-xl bg-[#F1F5F9] dark:bg-[#1C222D] hover:bg-[#E5E7EB] dark:hover:bg-[#232933] text-[#0F172A] dark:text-[#F3F4F6] border border-[#E5E7EB] dark:border-[#323B49] font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer tabular-nums"
          >
            <Phone className="w-3 h-3 text-[#0F766E] dark:text-[#2DD4BF]" />
            <span>Police ({cityData.policeControl.number})</span>
          </button>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <HeartPulse className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" />
              <h4 className="text-xs font-semibold text-[#0F172A] dark:text-[#F3F4F6] truncate">
                {cityData.primaryHospital.title}
              </h4>
            </div>
            <p className="text-[11px] text-[#64748B] dark:text-[#9CA3AF] line-clamp-2">
              {cityData.primaryHospital.description}
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleCall(cityData.primaryHospital.number)}
            className="w-full py-2 px-3 rounded-xl bg-[#F1F5F9] dark:bg-[#1C222D] hover:bg-[#E5E7EB] dark:hover:bg-[#232933] text-[#0F172A] dark:text-[#F3F4F6] border border-[#E5E7EB] dark:border-[#323B49] font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer tabular-nums"
          >
            <Phone className="w-3 h-3 text-[#0F766E] dark:text-[#2DD4BF]" />
            <span>Hospital ({cityData.primaryHospital.number})</span>
          </button>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Users className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" />
              <h4 className="text-xs font-semibold text-[#0F172A] dark:text-[#F3F4F6] truncate">
                {cityData.womenHelpline.title}
              </h4>
            </div>
            <p className="text-[11px] text-[#64748B] dark:text-[#9CA3AF] line-clamp-2">
              {cityData.womenHelpline.description}
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleCall(cityData.womenHelpline.number)}
            className="w-full py-2 px-3 rounded-xl bg-[#F1F5F9] dark:bg-[#1C222D] hover:bg-[#E5E7EB] dark:hover:bg-[#232933] text-[#0F172A] dark:text-[#F3F4F6] border border-[#E5E7EB] dark:border-[#323B49] font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer tabular-nums"
          >
            <Phone className="w-3 h-3 text-[#0F766E] dark:text-[#2DD4BF]" />
            <span>Women Helpline ({cityData.womenHelpline.number})</span>
          </button>
        </div>
      </div>
    </div>
  );
}
