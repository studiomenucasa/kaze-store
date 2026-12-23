import React from 'react';
import { X } from 'lucide-react';
import { Drawer } from 'vaul';
import { useLanguage } from '../context/LanguageContext';
import { useIsMobile } from '../hooks/useMediaQuery';

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Shown before the title, e.g. a back button. */
  leading?: React.ReactNode;
  footer?: React.ReactNode;
  width?: string;
  /** Changing it scrolls the content back to the top. */
  contentKey?: string;
  children: React.ReactNode;
}

/** Side panel on desktop, swipeable bottom sheet on phones. Escape closes it. */
export const Sheet: React.FC<SheetProps> = ({
  open,
  onClose,
  title,
  leading,
  footer,
  width = 'md:max-w-[460px]',
  contentKey,
  children,
}) => {
  const { t, isRTL } = useLanguage();
  const isMobile = useIsMobile();

  return (
    <Drawer.Root
      open={open}
      onOpenChange={(next) => !next && onClose()}
      direction={isMobile ? 'bottom' : isRTL ? 'left' : 'right'}
      handleOnly={!isMobile}
      autoFocus
    >
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-ink/50" />
        <Drawer.Content
          aria-describedby={undefined}
          className={`fixed z-50 flex flex-col bg-surface outline-none inset-x-0 bottom-0 h-[92dvh] rounded-t-[20px] md:inset-y-0 md:start-auto md:end-0 md:h-full md:w-full md:rounded-none ${width}`}
        >
          {isMobile && (
            <div aria-hidden className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-ice/70" />
          )}
          <header className="flex h-14 shrink-0 items-center gap-2 border-b border-line ps-4 pe-2.5 md:h-16 md:ps-6 md:pe-4">
            {leading}
            <Drawer.Title className="min-w-0 flex-1 truncate text-[17px] font-bold">{title}</Drawer.Title>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.nav.close}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-mist hover:text-ink"
            >
              <X className="h-5 w-5" />
            </button>
          </header>
          <div key={contentKey} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
          {footer && (
            <footer className="shrink-0 border-t border-line bg-surface px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] md:px-6 md:pb-5">
              {footer}
            </footer>
          )}
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
};
