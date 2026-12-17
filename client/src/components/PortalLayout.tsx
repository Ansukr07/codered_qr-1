import React from 'react';
import { ChristmasNavbar } from './ChristmasNavbar';

interface PortalLayoutProps {
  kicker?: string;
  title?: string;
  subtitle?: string;
  iconSrc?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  maxWidth?: string;
}

export const PortalLayout: React.FC<PortalLayoutProps> = ({
  kicker,
  title,
  subtitle,
  iconSrc = '/assets/christmas/RedPresent.svg',
  actions,
  children,
  maxWidth = 'max-w-6xl',
}) => {
  return (
    <div className="xmas-page-bg min-h-screen flex flex-col">
      <ChristmasNavbar />
      <main className={`mx-auto w-full flex-1 px-4 py-7 md:px-8 md:py-10 ${maxWidth}`}>
        {(title || kicker) && (
          <div className="mb-7 flex flex-col justify-between gap-4 border-b border-[#1b4332] pb-5 sm:flex-row sm:items-end">
            <div className="flex items-start gap-3.5">
              {iconSrc && (
                <img
                  src={iconSrc}
                  alt=""
                  className="mt-0.5 hidden h-11 w-11 shrink-0 drop-shadow-[0_4px_10px_rgba(0,0,0,0.4)] sm:block"
                />
              )}
              <div>
                {kicker && (
                  <p className="font-pixel text-[9px] uppercase tracking-[0.2em] text-[#fde68a]">
                    {kicker}
                  </p>
                )}
                {title && (
                  <h1 className="mt-1.5 font-heading text-3xl font-extrabold tracking-tight text-[#fffdf8] md:text-4xl">
                    {title}
                  </h1>
                )}
                {subtitle && (
                  <p className="mt-1.5 max-w-2xl text-sm text-[#b7e4c7]">{subtitle}</p>
                )}
              </div>
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
          </div>
        )}
        {children}
      </main>
    </div>
  );
};
