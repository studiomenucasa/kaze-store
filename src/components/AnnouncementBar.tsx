import React from 'react';
import { Snowflake } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const AnnouncementBar: React.FC = () => {
  const { t } = useLanguage();
  const [edition, shipping, payment] = t.announcement;
  return (
    <p className="flex h-9 items-center justify-center gap-2 bg-ink px-4 text-center text-xs font-medium text-mist">
      <Snowflake className="h-3.5 w-3.5 shrink-0 text-ice" aria-hidden />
      <span className="truncate">
        <span className="hidden sm:inline">
          {edition}
          <span aria-hidden className="mx-2 text-ice/60">•</span>
        </span>
        {shipping}
        <span aria-hidden className="mx-2 text-ice/60">•</span>
        {payment}
      </span>
    </p>
  );
};
