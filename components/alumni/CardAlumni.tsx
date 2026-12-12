import React from 'react';
import Link from 'next/link';
import { Building2, GraduationCap, MapPin, Sparkles, ArrowUpRight } from 'lucide-react';
import type { PublicAlumniProfile } from '@/lib/types';
import { AvatarFallback } from './AvatarFallback';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

interface CardAlumniProps {
  alumni: PublicAlumniProfile;
}

export function CardAlumni({ alumni }: CardAlumniProps) {
  return (
    <Card className="group flex flex-col justify-between p-5 hover:-translate-y-1.5 hover:border-secondary/40 hover:shadow-lg">
      <div>
        <div className="flex items-start gap-3.5">
          <AvatarFallback
            name={alumni.full_name}
            avatarUrl={alumni.avatar_url}
            size="md"
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant="primary">Angkatan {alumni.graduation_year}</Badge>
              <Badge variant="neutral">{alumni.major}</Badge>
            </div>
            <h3 className="mt-2 truncate font-display text-lg font-bold text-text-main">
              {alumni.full_name}
            </h3>
            {alumni.nickname && (
              <p className="text-xs text-text-muted">
                Panggilan: {alumni.nickname}
              </p>
            )}
          </div>
        </div>

        <div className="mt-4 space-y-2 border-t border-gray-100 pt-3.5 text-sm text-text-muted">
          <div className="flex items-start gap-2">
            <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />
            <div className="min-w-0">
              <p className="truncate font-medium text-text-main">
                {alumni.institution_or_company}
              </p>
              <p className="truncate text-xs">{alumni.field_or_study_program}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <GraduationCap className="h-4 w-4 shrink-0 text-secondary" />
            <span className="truncate text-xs">{alumni.current_status}</span>
          </div>

          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-secondary" />
            <span className="truncate text-xs">{alumni.city}</span>
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-2 border-t border-gray-100 pt-3.5">
        {alumni.willing_to_mentor ? (
          <Badge variant="accent">
            <Sparkles className="h-3 w-3" />
            Siap Mentoring
          </Badge>
        ) : (
          <span className="text-xs text-text-muted">Alumni Terverifikasi</span>
        )}

        <Link
          href={`/direktori/${alumni.id}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary transition-colors hover:text-secondary"
        >
          Lihat Profil
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>
    </Card>
  );
}
