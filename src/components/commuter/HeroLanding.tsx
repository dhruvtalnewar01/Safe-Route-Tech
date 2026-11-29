import React, { useState } from 'react';
import { ArrowRight, Shield, Navigation, ExternalLink, Menu, X } from 'lucide-react';
import { getAuthorityUrl } from '../../config';

interface HeroLandingProps {
  onEnterMap: (initialQuery?: string) => void;
  onOpenStealth?: () => void;
  onSwitchToAuthority?: () => void;
}

export const HeroLanding: React.FC<HeroLandingProps> = ({ onEnterMap, onOpenStealth, onSwitchToAuthority }) => {
  const [promptText, setPromptText] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onEnterMap(promptText.trim());
  };

  const handleChipClick = (query: string) => {
    setPromptText(query);
    onEnterMap(query);
  };

  return (
    <div className="relative min-h-screen min-h-[100svh] w-full overflow-x-hidden font-['Poppins',sans-serif] text-[#111111] bg-[#eef2ee]">
      <style>{`
        :root {
          --ink: #111111;
          --muted: #5c5c5c;
          --card: rgba(248, 248, 246, 0.97);
          --shell: 1120px;
          --ease: cubic-bezier(0.16, 1, 0.3, 1);
        }
        @keyframes heroRise {
          from {
            opacity: 0;
            transform: translateY(28px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .hero-animate-rise {
          animation: heroRise 1.1s var(--ease) forwards;
          opacity: 0;
        }
        .hero-delay-1 { animation-delay: 0.08s; }
        .hero-delay-2 { animation-delay: 0.16s; }
        .hero-delay-3 { animation-delay: 0.24s; }
        .hero-delay-4 { animation-delay: 0.34s; }
        .hero-delay-5 { animation-delay: 0.44s; }
      `}</style>

      {/* 3. BACKGROUND VIDEO — NO OVERLAY (Strict object-fit: fill, no gradient or scrim) */}
      <section className="relative min-h-screen min-h-[100svh] w-full flex flex-col justify-between overflow-hidden">
        <div className="absolute inset-0 z-0 pointer-events-none">
          <video
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            poster="https://images.higgs.ai/?default=1&amp;output=webp&amp;url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260831_223518_f11bfa03-4e65-47e1-a4a7-30e42a7a8c2f.png&amp;w=1920&amp;q=85"
            className="absolute inset-0 w-full h-full object-fill"
          >
            <source
              src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260831_232706_43757be4-2250-4f09-8cd7-23aebbf147ad.mp4"
              type="video/mp4"
            />
          </video>
        </div>

        {/* 4. HERO INNER SHELL */}
        <div className="relative z-10 flex flex-col flex-1 min-h-0 w-full">
          {/* 5. NAV BAR */}
          <header className="w-full max-w-[1120px] mx-auto px-6 pt-6 pb-2">
            <div className="flex items-center justify-between gap-4">
              {/* Brand Logo & Wordmark */}
              <a
                href="#top"
                className="inline-flex items-center gap-3 text-[22px] font-semibold tracking-tight text-[#111111] no-underline transition-opacity hover:opacity-85"
              >
                <svg
                  width="30"
                  height="30"
                  viewBox="0 0 32 32"
                  fill="none"
                  aria-hidden="true"
                  className="shrink-0"
                >
                  <path
                    d="M16 2.5 29.5 16 16 29.5 2.5 16 16 2.5Z"
                    stroke="#141414"
                    strokeWidth="1.7"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M16 9.5 22.5 16 16 22.5 9.5 16 16 9.5Z"
                    fill="#141414"
                  />
                </svg>
                <span>SafeRoute Pune</span>
              </a>

              {/* Desktop Nav Links (Clean, No AI Cap Badges) */}
              <nav className="hidden md:flex items-center gap-8 text-[14px] font-medium text-[#2d3748]">
                <button
                  type="button"
                  onClick={() => onEnterMap()}
                  className="hover:text-[#0f172a] transition-colors cursor-pointer"
                >
                  Explore Corridors
                </button>
                <button
                  type="button"
                  onClick={() => onEnterMap()}
                  className="hover:text-[#0f172a] transition-colors cursor-pointer"
                >
                  Live Heatmap
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (onSwitchToAuthority) onSwitchToAuthority();
                    else window.location.href = '/authority';
                  }}
                  className="inline-flex items-center gap-1.5 hover:text-[#0f172a] transition-colors cursor-pointer"
                >
                  <span>Authority Rail</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-60" />
                </button>
              </nav>

              {/* Nav CTA & Stealth Button */}
              <div className="hidden md:flex items-center gap-3">
                {onOpenStealth && (
                  <button
                    type="button"
                    onClick={onOpenStealth}
                    title="Activate Stealth Black-Screen Mode (Shift+B)"
                    className="px-4 py-2.5 rounded-full bg-red-50 hover:bg-red-100 text-[#991b1b] border border-red-200/90 text-[13.5px] font-semibold flex items-center gap-1.5 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer shadow-sm"
                  >
                    <Shield className="w-4 h-4 text-[#dc2626]" strokeWidth={2.2} />
                    <span>Stealth</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onEnterMap()}
                  className="px-5 py-2.5 rounded-full bg-[#111111] text-white text-[14px] font-medium shadow-md hover:bg-black transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer inline-flex items-center gap-2"
                >
                  <span>Launch Live Map</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Mobile Menu Button */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 rounded-xl bg-white/80 backdrop-blur-md border border-black/10 text-gray-900"
                aria-label="Toggle Navigation Menu"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>

            {/* Mobile Dropdown Panel */}
            {mobileMenuOpen && (
              <div className="md:hidden mt-3 p-4 rounded-2xl bg-white/95 backdrop-blur-xl border border-black/10 shadow-2xl flex flex-col gap-3 text-[15px] font-medium animate-fadeIn">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onEnterMap();
                  }}
                  className="text-left py-2 px-3 rounded-lg hover:bg-black/5"
                >
                  Explore Corridors
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    if (onSwitchToAuthority) onSwitchToAuthority();
                    else window.location.href = '/authority';
                  }}
                  className="w-full flex items-center justify-between py-2 px-3 rounded-lg hover:bg-black/5 text-left cursor-pointer"
                >
                  <span>Authority Command</span>
                  <ExternalLink className="w-4 h-4 opacity-60" />
                </button>
                {onOpenStealth && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenStealth();
                    }}
                    className="w-full py-2.5 rounded-xl bg-red-50 text-[#991b1b] border border-red-200 font-semibold text-center flex items-center justify-center gap-2"
                  >
                    <Shield className="w-4 h-4 text-[#dc2626]" />
                    <span>Stealth Black Screen</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onEnterMap();
                  }}
                  className="w-full py-3 rounded-xl bg-[#111111] text-white font-medium text-center shadow-md flex items-center justify-center gap-2"
                >
                  <span>Launch Live Safe Map</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </header>

          {/* 6. HERO CENTER CONTENT (Centered) */}
          <main className="flex-1 max-w-[1120px] w-full mx-auto px-6 flex flex-col justify-center items-center py-8">
            <div className="max-w-[880px] w-full flex flex-col items-center text-center mx-auto">
              {/* Badge Pill */}
              <div className="hero-animate-rise hero-delay-1 inline-flex items-center justify-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/80 backdrop-blur-md border border-black/10 shadow-sm text-[13px] font-medium text-[#111111] mb-6 mx-auto">
                <span className="px-2 py-0.5 rounded-full bg-[#111111] text-white text-[11px] font-semibold uppercase tracking-wider">
                  Now
                </span>
                <span className="text-[#333333]">SafeRoute Pune is live across PMRDA</span>
              </div>

              {/* Exact User Headline */}
              <h1 className="hero-animate-rise hero-delay-2 text-4xl sm:text-5xl md:text-[54px] lg:text-[62px] font-semibold tracking-tight text-[#111111] leading-[1.12] mb-6 text-center max-w-[820px] mx-auto">
                The city is yours, walk without fear.
              </h1>

              {/* Exact User Subcopy with Refined Typography */}
              <p className="hero-animate-rise hero-delay-3 text-base sm:text-lg md:text-[18.5px] text-[#2c332c] leading-relaxed max-w-[760px] mb-8 font-normal text-center mx-auto">
                Getting home shouldn’t depend on guesswork, constant detours, or quiet fear. SafeRoute combines live lighting, open storefronts, and community awareness with discreet black-screen protection helping you move with real clarity while holding local institutions accountable for safer streets.
              </p>

              {/* Prompt Card */}
              <div className="hero-animate-rise hero-delay-4 w-full max-w-[660px] mx-auto p-2.5 sm:p-3 rounded-[24px] bg-[rgba(248,248,246,0.96)] backdrop-blur-[20px] saturate-[1.2] border border-black/10 shadow-[0_20px_45px_rgba(0,0,0,0.08)] mb-4">
                <form onSubmit={handleSubmit} className="flex items-center gap-2">
                  <div className="pl-3 text-gray-500">
                    <Navigation className="w-5 h-5 text-emerald-800" />
                  </div>
                  <input
                    type="text"
                    value={promptText}
                    onChange={(e) => setPromptText(e.target.value)}
                    placeholder="Where are you heading in Pune? e.g. FC Road to Kothrud"
                    className="flex-1 bg-transparent border-0 outline-none px-2 py-2.5 text-[15px] sm:text-[16px] text-[#111111] placeholder:text-[#6b7280] font-normal text-left"
                  />
                  <button
                    type="submit"
                    className="shrink-0 p-3 rounded-[18px] bg-[#111111] text-white hover:bg-black transition-all hover:scale-105 active:scale-95 shadow-md cursor-pointer flex items-center justify-center"
                    aria-label="Find Safe Route"
                  >
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </form>
              </div>

              {/* Popular Route Chips */}
              <div className="hero-animate-rise hero-delay-5 flex flex-wrap items-center justify-center gap-2 text-xs mx-auto text-center">
                <span className="text-[#3a443a] font-medium pr-1">Popular routes:</span>
                {[
                  'FC Road to Kothrud Depot',
                  'Hinjawadi Phase 1 to Wakad',
                  'SPPU Main Gate to Baner',
                  'Viman Nagar to Koregaon Park'
                ].map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => handleChipClick(item)}
                    className="px-3 py-1.5 rounded-full bg-white/75 hover:bg-white backdrop-blur-md border border-black/10 text-[#1a202c] font-medium transition-all hover:scale-[1.03] cursor-pointer shadow-sm"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </main>

          {/* 7. BOTTOM METRIC BAR / FOOTER CHIP */}
          <footer className="w-full max-w-[1120px] mx-auto px-6 pb-6 pt-2">
            <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-medium text-[#2d3748]">
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                  <span>16 Street-Snapped High Visibility Corridors</span>
                </div>
                <div className="hidden sm:flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                  <span>45 Verified 24x7 Help Chowkies</span>
                </div>
                <div className="hidden md:flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-600"></span>
                  <span>Real-Time Damini Patrol Telemetry</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onEnterMap()}
                className="text-xs font-semibold text-[#111111] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>Open Full-Screen Vector Map</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </footer>
        </div>
      </section>
    </div>
  );
};
