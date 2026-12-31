'use client';

import React from 'react';
import { Receipt, Landmark } from 'lucide-react';
import { MonthlySettlement } from '../../types/portal.types';

interface MonthlySettlementCardProps {
  settlement: MonthlySettlement;
  onDownloadLiq: (id: string, mes: string) => void;
  onDownloadIR: (id: string, mes: string) => void;
}

export default function MonthlySettlementCard({
  settlement,
  onDownloadLiq,
  onDownloadIR,
}: MonthlySettlementCardProps) {
  const isHighlighted = settlement.esDestacado;
  const formattedNeto = settlement.rendimientoNeto.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const simbolo = (settlement.moneda || 'USD').toUpperCase() === 'PEN' ? 'S/' : '$';
  const compCount = settlement.comprobantesCount ?? 0;

  return (
    <div
      className={`p-4 sm:p-5 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all duration-300 ${
        isHighlighted
          ? 'bg-[#FFFbeb] border-2 border-[#C9A84C]/30 shadow-md relative overflow-hidden transform hover:-translate-y-0.5'
          : 'bg-white border border-gray-100 shadow-sm hover:shadow-md'
      }`}
    >
      {/* Badge de Consulta Frecuente si es el Mes 3 */}
      {isHighlighted && (
        <div className="absolute top-0 right-0 bg-[#C9A84C] text-white text-[8px] font-bold px-3 py-1 uppercase tracking-widest rounded-bl-lg shadow-sm">
          {settlement.etiquetaDestacada || 'Consulta Frecuente'}
        </div>
      )}

      {/* Mes y Descripción */}
      <div className="flex items-center w-full md:w-1/3 min-w-0">
        <div
          className={`w-12 h-12 rounded-lg flex flex-col items-center justify-center mr-4 sm:mr-5 border shrink-0 ${
            isHighlighted
              ? 'bg-white border-[#C9A84C]/50 text-[#C9A84C]'
              : 'bg-gray-50 border-gray-100 text-black'
          }`}
        >
          <span className="text-[9px] font-bold text-gray-400 uppercase">
            Mes {settlement.mesNumero}
          </span>
          <span className="text-sm font-bold">
            {settlement.mesAbrev}
          </span>
        </div>

        <div className="min-w-0">
          <p className="text-sm font-semibold text-black truncate">
            {settlement.titulo}
          </p>
          {settlement.subtitulo && (
            <p className={`text-[10px] mt-0.5 uppercase truncate ${isHighlighted ? 'text-gray-500' : 'text-gray-400'}`}>
              {settlement.subtitulo}
            </p>
          )}
        </div>
      </div>

      {/* Rendimiento Neto */}
      <div className="w-full md:w-1/4 flex md:block items-center justify-between md:text-center pt-2 md:pt-0 border-t md:border-t-0 border-gray-100">
        <p className="text-[10px] text-gray-400 uppercase tracking-widest md:mb-1">
          Rendimiento Neto
        </p>
        <p className="text-base font-medium text-black">
          {simbolo} {formattedNeto}
        </p>
      </div>

      {/* Acciones de Descarga */}
      <div className="w-full md:w-1/3 grid grid-cols-2 md:flex md:justify-end gap-2.5 sm:gap-3">
        {/* Botón Liq. Pago / Capturas */}
        <button
          type="button"
          onClick={() => onDownloadLiq(settlement.id, settlement.mesAbrev)}
          className={`flex items-center justify-center px-3 sm:px-4 py-2 rounded text-[10px] font-bold uppercase tracking-widest transition-colors cursor-pointer ${
            isHighlighted
              ? 'bg-white border border-gray-200 text-black hover:bg-gray-50 shadow-sm'
              : 'border border-gray-200 text-gray-700 hover:text-black hover:bg-gray-50'
          }`}
        >
          <Receipt size={12} className="mr-1.5 sm:mr-2 text-[#C9A84C] shrink-0" />
          <span className="truncate">
            {compCount > 0 ? `Pagos (${compCount})` : 'Liq. Pago'}
          </span>
        </button>

        {/* Botón Retención IR */}
        {settlement.tieneRetencionIR ? (
          <button
            type="button"
            onClick={() => onDownloadIR(settlement.id, settlement.mesAbrev)}
            className={`flex items-center justify-center px-3 sm:px-4 py-2 rounded text-[10px] font-bold uppercase tracking-widest transition-colors cursor-pointer ${
              isHighlighted
                ? 'bg-[#C9A84C] border border-[#C9A84C] text-white hover:bg-[#b0923f] shadow-md'
                : 'border border-[#C9A84C]/50 bg-amber-50/40 text-[#9a7920] hover:bg-[#C9A84C] hover:text-white'
            }`}
          >
            <Landmark size={12} className="mr-1.5 sm:mr-2 shrink-0" />
            <span className="truncate">
              {settlement.retencionPorcentaje
                ? `IR (${settlement.retencionPorcentaje}%)`
                : 'Ver IR PDF'}
            </span>
          </button>
        ) : (
          <div className="flex items-center justify-center px-3 sm:px-4 py-2 rounded border border-dashed border-gray-200 text-[10px] font-semibold text-gray-400 uppercase tracking-widest">
            <Landmark size={12} className="mr-1.5 sm:mr-2 shrink-0 opacity-50" />
            <span className="truncate">IR Pendiente</span>
          </div>
        )}
      </div>
    </div>
  );
}
