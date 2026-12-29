import React, { useState } from 'react';

interface UserAvatarProps {
  photoURL?: string | null;
  name?: string | null;
  email?: string | null;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  showGlow?: boolean;
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  photoURL,
  name,
  email,
  size = 'sm',
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);

  const displayName = name || email || 'User';
  const initial = displayName.trim().charAt(0).toUpperCase() || 'U';

  const sizeClasses = {
    xs: 'w-6 h-6 text-[10px]',
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-14 h-14 text-xl',
    xl: 'w-20 h-20 text-3xl',
  };

  const selectedSizeClass = sizeClasses[size] || sizeClasses.sm;
  const hasPhoto = photoURL && !imgError;

  return (
    <div
      className={`${selectedSizeClass} rounded-full bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15 ring-1 ring-[#E5E7EB]/80 dark:ring-[#323B49]/80 flex items-center justify-center overflow-hidden relative select-none shrink-0 ${className}`}
    >
      {hasPhoto ? (
        <img
          src={photoURL}
          alt={displayName}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover object-top rounded-full"
        />
      ) : (
        <span className="font-display font-bold text-[#0F766E] dark:text-[#2DD4BF]">
          {initial}
        </span>
      )}
    </div>
  );
};
