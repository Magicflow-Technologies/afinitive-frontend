'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { CheckCircle2, Layers } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';

export default function OverviewMetrics() {
  const {
    data,
    totalInvestedUSD,
    totalInvestedPEN,
    totalMonthlyYieldGrossUSD,
    totalMonthlyYieldGrossPEN,
    monthsCompleted,
    loading,
  } = usePortal();

  const stockSummary = useMemo(() => {
    const items = data?.tenenciasBolsa || [];
    if (items.length === 0) return null;
    let usd = 0;
    let pen = 0;
    const cuentas = new Set<string>();
    for (const it of items) {
      if (it.cuenta) cuentas.add(it.cuenta);
      if ((it.moneda || '').toUpperCase() === 'PEN') pen += Number(it.montoTotal) || 0;
      else usd += Number(it.montoTotal) || 0;
    }
    return {
      count: items.length,
      cuentas: Array.from(cuentas),
      usd,
      pen,
    };
  }, [data?.tenenciasBolsa]);

  const formattedCapitalUSD = Math.round(totalInvestedUSD).toLocaleString('en-US');
  const formattedCapitalPEN = Math.round(totalInvestedPEN).toLocaleString('en-US');

  const formattedMonthlyUSD = Math.round(totalMonthlyYieldGrossUSD).toLocaleString('en-US');
  const formattedMonthlyPEN = Math.round(totalMonthlyYieldGrossPEN).toLocaleString('en-US');

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-12">
        <div className="h-24 bg-gray-100 rounded-xl animate-pulse" />
        <div className="h-24 bg-gray-100 rounded-xl animate-pulse" />
        <div className="h-24 bg-gray-100 rounded-xl animate-pulse" />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
      {/* 1. Capital Invertido Fideicomisos (Multi-moneda / Bimoneda) */}
      <div>
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 sm:mb-3">
          Capital Invertido Fideicomisos
        </p>
        {totalInvestedUSD > 0 ? (
          <div>
            <div className="flex items-baseline space-x-2">
              <span className="text-xl sm:text-2xl font-light text-gray-400">USD</span>
              <h3 className="text-3xl sm:text-4xl lg:text-5xl font-light tracking-tighter text-black">
                {formattedCapitalUSD}
              </h3>
            </div>
            {totalInvestedPEN > 0 && (
              <div className="flex items-baseline space-x-2 mt-2 pt-2 border-t border-gray-100/80">
                <span className="text-xs font-semibold text-[#C9A84C] uppercase tracking-wider">PEN</span>
                <span className="text-lg sm:text-xl font-light tracking-tight text-gray-800">
                  {formattedCapitalPEN}
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-baseline space-x-2">
            <span className="text-xl sm:text-2xl font-light text-[#C9A84C]">PEN</span>
            <h3 className="text-3xl sm:text-4xl lg:text-5xl font-light tracking-tighter text-black">
              {formattedCapitalPEN}
            </h3>
          </div>
        )}
      </div>

      {/* 2. Rendimiento Bruto Mensual (Promedio) */}
      <div>
        <p className="text-[10px] font-bold text-[#C9A84C] uppercase tracking-widest mb-2 sm:mb-3">
          Rendimiento Bruto Mensual (Promedio)
        </p>
        {totalMonthlyYieldGrossUSD > 0 ? (
          <div>
            <div className="flex items-baseline space-x-2">
              <span className="text-lg sm:text-xl font-light text-gray-400">USD</span>
              <h3 className="text-3xl sm:text-4xl font-light tracking-tight text-black">
                {formattedMonthlyUSD}
              </h3>
            </div>
            {totalMonthlyYieldGrossPEN > 0 && (
              <div className="flex items-baseline space-x-2 mt-2 pt-2 border-t border-gray-100/80">
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">PEN</span>
                <span className="text-base sm:text-lg font-light tracking-tight text-gray-800">
                  {formattedMonthlyPEN}
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-baseline space-x-2">
            <span className="text-lg sm:text-xl font-light text-gray-400">PEN</span>
            <h3 className="text-3xl sm:text-4xl font-light tracking-tight text-black">
              {formattedMonthlyPEN}
            </h3>
          </div>
        )}
      </div>

      {/* 3. Estado del Portafolio */}
      <div>
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center">
          Estado del Portafolio
        </p>
        <h3 className="text-2xl font-medium tracking-tight text-black mt-2">
          Activo / Pagando
        </h3>
        <p className="text-sm text-emerald-600 font-medium flex items-center mt-2">
          <CheckCircle2 size={16} className="mr-1.5 shrink-0" />
          <span>{monthsCompleted} meses de pagos cumplidos</span>
        </p>
      </div>

      {/* 4. Resumen Bursátil (Acciones / Bonos / MMF) si el cliente tiene tenencias */}
      {stockSummary && (
        <div className="md:col-span-3 pt-6 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold text-[#C9A84C] uppercase tracking-widest flex items-center gap-1.5 mb-1.5">
              <Layers size={13} />
              <span>Portafolio Bursátil (Acciones e Instrumentos)</span>
            </p>
            <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
              {stockSummary.usd > 0 && (
                <div className="flex items-baseline space-x-1.5">
                  <span className="text-sm font-light text-gray-400">USD</span>
                  <span className="text-2xl sm:text-3xl font-light tracking-tight text-black">
                    {stockSummary.usd.toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </div>
              )}
              {stockSummary.pen > 0 && (
                <div className="flex items-baseline space-x-1.5">
                  <span className="text-xs font-semibold text-[#C9A84C]">PEN</span>
                  <span className="text-xl font-light tracking-tight text-gray-800">
                    {stockSummary.pen.toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </div>
              )}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {stockSummary.count} {stockSummary.count === 1 ? 'posición registrada' : 'posiciones registradas'}
              {stockSummary.cuentas.length > 0 ? ` · Cuenta ${stockSummary.cuentas.join(', ')}` : ''}
            </p>
          </div>

          <Link
            href="/portal/portafolio"
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg border border-black text-[11px] font-bold uppercase tracking-widest text-black hover:bg-black hover:text-white transition-colors shrink-0"
          >
            Ver detalle de acciones →
          </Link>
        </div>
      )}
    </div>
  );
}
