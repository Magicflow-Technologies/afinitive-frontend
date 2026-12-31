'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  PieChart,
  Wallet,
  Landmark,
  Phone,
  Mail,
  LogOut,
  Menu,
  X,
  LucideIcon,
} from 'lucide-react';

interface MenuItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

const menuItems: MenuItem[] = [
  { label: 'Visión General', icon: PieChart, href: '/portal' },
  { label: 'Portafolio Activo', icon: Wallet, href: '/portal/portafolio' },
  { label: 'Bóveda Fiscal y Pagos', icon: Landmark, href: '/portal/boveda-fiscal' },
];

export default function PortalSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const handleLogout = () => {
    localStorage.clear();
    router.push('/login');
  };

  return (
    <>
      {/* Topbar Móvil y Tablet */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3.5 bg-white border-b border-gray-100 shadow-xs">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Abrir menú del portal"
            className="p-2 -ml-1 rounded-lg border border-gray-200 text-black hover:border-[#C9A84C] transition-colors cursor-pointer"
          >
            <Menu size={18} />
          </button>
          <div>
            <span className="block text-base font-bold tracking-widest text-black font-serif leading-none">
              AFINITIVE
            </span>
            <span className="block text-[8px] uppercase tracking-[0.25em] text-[#C9A84C] font-bold mt-1">
              Wealth Management
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          title="Cerrar sesión segura"
          className="p-2 rounded-lg text-gray-400 hover:text-black hover:bg-gray-50 transition-colors cursor-pointer"
        >
          <LogOut size={16} />
        </button>
      </header>

      {/* Backdrop Móvil */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] lg:hidden"
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] lg:static flex flex-col justify-between pb-8 pt-8 lg:pt-12 px-6 lg:px-8 border-r border-gray-100 bg-white shadow-xl lg:shadow-[4px_0_24px_rgba(0,0,0,0.015)] shrink-0 transition-transform duration-300 ease-in-out overflow-y-auto ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          {/* Brand Header */}
          <div className="mb-10 lg:mb-16 flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-widest text-black mb-1 font-serif">
                AFINITIVE
              </h1>
              <p className="text-[9px] uppercase tracking-[0.3em] text-[#C9A84C] font-bold">
                Wealth Management
              </p>
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Cerrar menú"
              className="lg:hidden p-1.5 rounded-lg border border-gray-200 text-gray-400 hover:text-black cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>

          {/* Navegación */}
          <nav className="space-y-1">
            <p className="text-[10px] font-bold text-gray-300 uppercase tracking-widest mb-4 mt-4 lg:mt-8">
              Navegación
            </p>
            {menuItems.map((item) => {
              const active = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`w-full flex items-center px-4 py-3.5 text-left transition-all duration-300 rounded-r-lg ${
                    active
                      ? 'text-[#C9A84C] font-medium border-l-2 border-[#C9A84C] bg-gray-50/50'
                      : 'text-gray-400 hover:text-black border-l-2 border-transparent hover:bg-gray-50/30'
                  }`}
                >
                  <item.icon size={16} className="mr-4 shrink-0" />
                  <span className="text-sm tracking-wide">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Concierge Desk & Sesión */}
        <div className="space-y-6 mt-8">
          <div>
            <p className="text-[10px] font-bold text-gray-300 uppercase tracking-widest mb-4">
              Concierge Desk
            </p>
            <div className="bg-gray-50/50 rounded-xl p-4 border border-gray-100">
              {/* Wealth Advisor */}
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-[11px] text-gray-400 font-medium">Wealth Advisor</p>
                  <p className="text-sm font-semibold text-black">Ricardo Bertalmio</p>
                </div>
                <a
                  href="tel:+51987654321"
                  title="Llamar a Wealth Advisor"
                  className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-[#C9A84C] shadow-sm hover:scale-105 transition-transform border border-gray-100"
                >
                  <Phone size={13} />
                </a>
              </div>

              {/* Operaciones */}
              <div className="flex items-center justify-between pt-3 border-t border-gray-200/60">
                <div>
                  <p className="text-[11px] text-gray-400 font-medium">Operaciones</p>
                  <p className="text-sm font-semibold text-black">Atención al cliente</p>
                </div>
                <a
                  href="mailto:Contacto@afinitive.com"
                  title="Enviar correo a Operaciones"
                  className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-gray-400 shadow-sm hover:text-black hover:scale-105 transition-all border border-gray-100"
                >
                  <Mail size={13} />
                </a>
              </div>
            </div>
          </div>

          {/* Cerrar Sesión */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center px-4 py-2.5 text-xs text-gray-400 hover:text-black hover:bg-gray-50 rounded-lg transition-colors border border-transparent hover:border-gray-200 cursor-pointer"
          >
            <LogOut size={14} className="mr-2" />
            <span>Cerrar sesión segura</span>
          </button>
        </div>
      </aside>
    </>
  );
}
