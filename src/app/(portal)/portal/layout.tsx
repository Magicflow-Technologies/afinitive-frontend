import React from 'react';
import PortalSidebar from '@/components/portal/PortalSidebar';
import PortalHeader from '@/components/portal/PortalHeader';
import { PortalProvider } from '@/app/features/portal/context/PortalContext';

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <PortalProvider>
      <div className="flex flex-col lg:flex-row min-h-screen lg:h-screen lg:overflow-hidden bg-[#FAFAFA] text-black selection:bg-[#C9A84C] selection:text-white">
        {/* Sidebar Minimalista (Drawer en móvil, fijo en escritorio) */}
        <PortalSidebar />

        {/* Contenido Principal con Scroll suave */}
        <main className="flex-1 min-w-0 lg:overflow-y-auto">
          <div className="max-w-5xl mx-auto p-4 sm:p-8 lg:p-12 xl:p-16">
            {/* Header Común */}
            <PortalHeader />

            {/* Vista seleccionada por ruta */}
            <div className="fade-in">
              {children}
            </div>
          </div>
        </main>
      </div>
    </PortalProvider>
  );
}
