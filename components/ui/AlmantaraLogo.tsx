import React from 'react';

interface AlmantaraLogoProps {
  className?: string;
}

export function AlmantaraLogo({ className = 'h-9 w-9' }: AlmantaraLogoProps) {
  return (
    <img
      src="/images/logo/logo-almantara.svg"
      alt="Logo Resmi ALMANTARA"
      className={`shrink-0 object-contain transition-transform duration-300 group-hover:scale-105 ${className}`}
    />
  );
}
