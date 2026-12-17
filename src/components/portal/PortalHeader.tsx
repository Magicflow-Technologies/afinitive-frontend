'use client';

import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { usePortal } from '@/app/features/portal/context/PortalContext';

export default function PortalHeader() {
  const { clientFullName, corteFecha, loading } = usePortal();

  return (
    <header className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4 mb-8 sm:mb-12 lg:mb-16 pb-6 sm:pb-8 border-b border-gray-100">
      <div className="min-w-0">
        {/* Badge de Seguridad */}
        <div className="flex items-center space-x-2 mb-2 sm:mb-3">
          <ShieldCheck size={16} className="text-[#C9A84C] shrink-0" strokeWidth={2.5} />
          <span className="text-[10px] font-bold text-[#C9A84C] uppercase tracking-widest">
            Entorno Cifrado y Seguro
          </span>
        </div>

        {/* Nombre del Inversionista */}
        {loading ? (
          <div className="h-9 sm:h-10 w-full max-w-xs bg-gray-200 animate-pulse rounded" />
        ) : (
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-light text-black tracking-tight font-serif break-words">
            {clientFullName}
          </h2>
        )}
      </div>

      {/* Corte a fecha */}
      <div className="text-left sm:text-right shrink-0">
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">
          Corte a fecha
        </p>
        <p className="text-sm sm:text-base font-medium text-black">
          {corteFecha}
        </p>
      </div>
    </header>
  );
}
