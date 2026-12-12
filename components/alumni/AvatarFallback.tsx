import React from 'react';
import { getDeterministicAvatarColor, getInitials } from '@/lib/utils';

interface AvatarFallbackProps {
  name: string;
  avatarUrl?: string | null;
  size?: 'sm' | 'md' | 'lg';
}

const sizeMap = {
  sm: 'h-10 w-10 text-xs',
  md: 'h-14 w-14 text-base',
  lg: 'h-20 w-20 text-xl',
};

export function AvatarFallback({
  name,
  avatarUrl,
  size = 'md',
}: AvatarFallbackProps) {
  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={`Foto profil ${name}`}
        className={`${sizeMap[size]} shrink-0 rounded-full border-2 border-accent/40 object-cover`}
      />
    );
  }

  const initials = getInitials(name);
  const bgColor = getDeterministicAvatarColor(name);
  const textColor = bgColor === '#C6A454' ? '#111827' : '#FFFFFF';

  return (
    <svg
      viewBox="0 0 64 64"
      className={`${sizeMap[size]} shrink-0 rounded-full shadow-inner`}
      role="img"
      aria-label={`Avatar inisial ${name}`}
    >
      <circle cx="32" cy="32" r="32" fill={bgColor} />
      <circle
        cx="32"
        cy="32"
        r="29"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.22"
        strokeWidth="1.5"
      />
      <text
        x="50%"
        y="52%"
        dominantBaseline="middle"
        textAnchor="middle"
        fill={textColor}
        fontSize="22"
        fontWeight="700"
        fontFamily="var(--font-plus-jakarta), sans-serif"
      >
        {initials}
      </text>
    </svg>
  );
}
