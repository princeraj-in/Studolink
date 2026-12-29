import React, { useState, useEffect } from 'react';
import { useLocationContext } from '../../contexts/LocationContext';
import { getCityEmergencyInfo } from '../../lib/emergencyData';
import { UserSosContact, CityEmergencyInfo } from '../../types';
import {
  Phone,
  Heartbeat,
  MapPin,
  Shield,
  Users,
  WhatsappLogo,
  PencilSimple,
  Lifebuoy,
  PhoneCall,
} from '@phosphor-icons/react';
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
      phone: sosPhone.trim(),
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
    'w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FB] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#323B49] text-[#0F172A] dark:text-[#F3F4F6] text-sm placeholder-[#94A3B8] focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF]';

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[#0F172A] dark:text-[#F3F4F6]">
            Safety &amp; emergency SOS
          </h2>
          <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] mt-0.5">
            1-tap guardian alerts and verified helplines for your city.
          </p>
        </div>

        <button
          type="button"
          onClick={openLocationModal}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] text-xs font-medium text-[#0F172A] dark:text-[#F3F4F6] cursor-pointer shrink-0 self-start sm:self-auto"
        >
          <MapPin size={14} weight="duotone" className="text-[#0F766E] dark:text-[#2DD4BF]" />
          <span>{cityData.city}</span>
          <span className="text-[#0F766E] dark:text-[#2DD4BF] font-semibold">Change</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Personal Guardian SOS */}
        <div className="rounded-2xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <Lifebuoy size={22} weight="duotone" className="text-rose-600 dark:text-rose-400" />
                <div>
                  <h3 className="font-display text-sm font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                    Personal guardian SOS
                  </h3>
                  <p className="text-xs text-[#64748B] dark:text-[#9CA3AF]">Saved only on this device</p>
                </div>
              </div>
              {sosContact && !isEditingSos && (
                <button
                  type="button"
                  onClick={() => setIsEditingSos(true)}
                  className="h-8 w-8 rounded-full inline-flex items-center justify-center hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] text-[#64748B] dark:text-[#9CA3AF] cursor-pointer"
                  title="Edit contact"
                >
                  <PencilSimple size={15} weight="duotone" />
                </button>
              )}
            </div>

            {isEditingSos || !sosContact ? (
              <form onSubmit={handleSaveSos} className="space-y-2.5">
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    required
                    placeholder="Guardian name"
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
                  placeholder="Phone number"
                  value={sosPhone}
                  onChange={e => setSosPhone(e.target.value)}
                  className={`${inputClasses} tabular-nums`}
                />
                <div className="flex items-center justify-end gap-2 pt-1">
                  {sosContact && (
                    <button
                      type="button"
                      onClick={() => setIsEditingSos(false)}
                      className="px-4 py-2 rounded-full bg-[#F1F5F9] dark:bg-[#1C222D] text-[#475569] dark:text-[#9CA3AF] text-xs font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs transition-colors cursor-pointer"
                  >
                    Save contact
                  </button>
                </div>
              </form>
            ) : (
              <div className="pt-2 flex items-baseline justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6]">
                    {sosContact.name} · <span className="font-normal text-[#64748B] dark:text-[#9CA3AF]">{sosContact.relation}</span>
                  </p>
                  <p className="text-base font-bold text-rose-600 dark:text-rose-400 tabular-nums mt-0.5">
                    {sosContact.phone}
                  </p>
                </div>
              </div>
            )}
          </div>

          {sosContact && !isEditingSos && (
            <div className="grid grid-cols-2 gap-2.5 pt-4 border-t border-[#F1F5F9] dark:border-[#232933]">
              <button
                type="button"
                onClick={() => handleCall(sosContact.phone)}
                className="py-2.5 px-4 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Phone size={14} weight="fill" />
                <span>Call</span>
              </button>
              <button
                type="button"
                onClick={handleTriggerParentSos}
                className="py-2.5 px-4 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <WhatsappLogo size={15} weight="fill" />
                <span>WhatsApp SOS</span>
              </button>
            </div>
          )}
        </div>

        {/* Distress Helpline */}
        {cityData.studentDistressHelpline && (
          <div className="rounded-2xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] p-6 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Heartbeat size={22} weight="duotone" className="text-[#0F766E] dark:text-[#2DD4BF]" />
                <div>
                  <h3 className="font-display text-sm font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                    {cityData.studentDistressHelpline.title}
                  </h3>
                  <p className="text-xs text-[#0F766E] dark:text-[#2DD4BF]">24x7 confidential counseling</p>
                </div>
              </div>
              <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] leading-relaxed">
                {cityData.studentDistressHelpline.description} Talk to a trained counselor anytime free of cost.
              </p>
            </div>

            <div className="pt-4 border-t border-[#F1F5F9] dark:border-[#232933] flex items-center justify-between gap-3">
              <span className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F3F4F6] tabular-nums">
                {cityData.studentDistressHelpline.number}
              </span>
              <button
                type="button"
                onClick={() => handleCall(cityData.studentDistressHelpline!.number)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-xs transition-colors cursor-pointer"
              >
                <PhoneCall size={14} weight="fill" />
                <span>Call counselor</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* City Directory Rows (Zero Box Clutter) */}
      <div className="divide-y divide-[#E5E7EB] dark:divide-[#232933] border-y border-[#E5E7EB] dark:border-[#232933]">
        {[
          { icon: Shield, title: cityData.policeControl.title, desc: cityData.policeControl.description, number: cityData.policeControl.number },
          { icon: Heartbeat, title: cityData.primaryHospital.title, desc: cityData.primaryHospital.description, number: cityData.primaryHospital.number },
          { icon: Users, title: cityData.womenHelpline.title, desc: cityData.womenHelpline.description, number: cityData.womenHelpline.number },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="py-4 flex items-center justify-between gap-4">
              <div className="flex items-start gap-3.5 min-w-0">
                <Icon size={20} weight="duotone" className="text-[#0F766E] dark:text-[#2DD4BF] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <h4 className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6] truncate">
                    {item.title}
                  </h4>
                  <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] truncate mt-0.5">
                    {item.desc}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleCall(item.number)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#E5E7EB] dark:border-[#323B49] bg-white dark:bg-[#151921] hover:border-[#0F766E] dark:hover:border-[#2DD4BF] text-xs font-semibold text-[#0F172A] dark:text-[#F3F4F6] transition-colors shrink-0 cursor-pointer tabular-nums"
              >
                <Phone size={13} weight="fill" className="text-[#0F766E] dark:text-[#2DD4BF]" />
                <span>{item.number}</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
