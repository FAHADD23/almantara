import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export function Card({ children, className = '' }: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-primary/10 bg-white shadow-sm transition-all duration-300 ${className}`}
    >
      {children}
    </div>
  );
}
