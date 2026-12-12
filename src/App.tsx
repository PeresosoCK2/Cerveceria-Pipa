/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { EventsSection } from './components/EventsSection';
import { HeroSection } from './components/HeroSection';
import { MenuSection } from './components/MenuSection';
import { Navbar, type SectionId } from './components/Navbar';
import { PricesSection } from './components/PricesSection';
import { ReservationModal } from './components/ReservationModal';

const SECTION_IDS: SectionId[] = ['inicio', 'menu', 'precios', 'eventos'];

export default function App() {
  const [activeSection, setActiveSection] = useState<SectionId>('inicio');
  const [reserveOpen, setReserveOpen] = useState(false);
  const [reserveTopic, setReserveTopic] = useState('Mesa en Patio');

  useEffect(() => {
    const observers: IntersectionObserver[] = [];

    SECTION_IDS.forEach((id) => {
      const element = document.getElementById(id);
      if (!element) return;

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveSection(id);
            }
          });
        },
        {
          rootMargin: '-35% 0px -50% 0px',
          threshold: 0,
        },
      );

      observer.observe(element);
      observers.push(observer);
    });

    return () => {
      observers.forEach((obs) => obs.disconnect());
    };
  }, []);

  const handleNavigate = (id: SectionId) => {
    setActiveSection(id);
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleOpenReserve = (topic = 'Mesa en Patio') => {
    setReserveTopic(topic);
    setReserveOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#0C0B0A] text-[#F5EFE6]">
      <Navbar
        activeSection={activeSection}
        onNavigate={handleNavigate}
        onOpenReserve={() => handleOpenReserve('Mesa en Patio')}
      />

      <main>
        <HeroSection onNavigate={handleNavigate} />
        <MenuSection />
        <PricesSection />
        <EventsSection onSelectEventInquiry={(title) => handleOpenReserve(title)} />
      </main>

      <footer className="bg-[#090807] py-10">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6">
          <div>
            <div className="font-display text-lg font-bold text-[#F5EFE6]">Pipa Cervecería</div>
            <p className="mt-1 text-xs text-[#A8A095]">
              Rojas, Provincia de Buenos Aires · Jueves a Domingos de 19:00 a 02:00 hs
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-[#B8AFA3]">
            {SECTION_IDS.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => handleNavigate(id)}
                className="capitalize transition-colors hover:text-[#E59826] cursor-pointer"
              >
                {id === 'menu' ? 'Menú' : id}
              </button>
            ))}
            <span aria-hidden="true" className="text-[#F5EFE6]/20">
              ·
            </span>
            <span className="text-[#A8A095]">@pipacerveceria.rojas</span>
          </div>
        </div>
      </footer>

      <ReservationModal
        isOpen={reserveOpen}
        initialTopic={reserveTopic}
        onClose={() => setReserveOpen(false)}
      />
    </div>
  );
}
