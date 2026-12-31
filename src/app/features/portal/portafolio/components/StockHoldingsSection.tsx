'use client';

import React, { useMemo, useState } from 'react';
import { TrendingUp, TrendingDown, Layers } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';

export default function StockHoldingsSection() {
  const { data, loading } = usePortal();
  const [selectedTipo, setSelectedTipo] = useState<string>('TODOS');
  const [selectedCuenta, setSelectedCuenta] = useState<string>('TODAS');

  const tenencias = data?.tenenciasBolsa || [];

  const cuentas = useMemo(() => {
    return Array.from(new Set(tenencias.map((t) => t.cuenta).filter(Boolean)));
  }, [tenencias]);

  const tipos = useMemo(() => {
    return Array.from(new Set(tenencias.map((t) => t.tipo).filter(Boolean)));
  }, [tenencias]);

  const filtered = useMemo(() => {
    return tenencias.filter((t) => {
      if (selectedCuenta !== 'TODAS' && t.cuenta !== selectedCuenta) return false;
      if (selectedTipo !== 'TODOS' && t.tipo !== selectedTipo) return false;
      return true;
    });
  }, [tenencias, selectedCuenta, selectedTipo]);

  const { totalUSD, totalPEN } = useMemo(() => {
    let usd = 0;
    let pen = 0;
    for (const item of filtered) {
      const m = Number(item.montoTotal) || 0;
      if ((item.moneda || '').toUpperCase() === 'PEN') pen += m;
      else usd += m;
    }
    return { totalUSD: usd, totalPEN: pen };
  }, [filtered]);

  const latestUpdateLabel = useMemo(() => {
    if (tenencias.length === 0) return '';
    const latest = tenencias.reduce((max, t) => {
      const d = new Date(t.ultimaCargaEn || t.updatedAt || 0).getTime();
      return d > max ? d : max;
    }, 0);
    if (!latest) return '';
    return new Date(latest).toLocaleDateString('es-PE', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }, [tenencias]);

  if (loading || tenencias.length === 0) {
    return null;
  }

  const formatMoney = (val: number) =>
    val.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const formatQty = (val: number) =>
    val.toLocaleString('en-US', {
      minimumFractionDigits: Number.isInteger(val) ? 0 : 2,
      maximumFractionDigits: 4,
    });

  const renderRendimiento = (rendimiento?: number | null) => {
    if (rendimiento === null || rendimiento === undefined) {
      return <span className="text-xs text-gray-400">—</span>;
    }
    const isPos = rendimiento >= 0;
    return (
      <span
        className={`inline-flex items-center gap-1 text-xs font-semibold ${
          isPos ? 'text-emerald-700' : 'text-rose-600'
        }`}
      >
        {isPos ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
        <span>
          {isPos ? '+' : ''}
          {rendimiento.toFixed(2)}%
        </span>
      </span>
    );
  };

  return (
    <div className="w-full pt-10 border-t border-gray-200">
      {/* Cabecera Editorial */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
        <div>
          <h3 className="text-xs font-bold text-black uppercase tracking-widest flex items-center gap-2">
            <Layers size={14} className="text-[#C9A84C]" />
            <span>Portafolio Bursátil · Acciones e Instrumentos</span>
          </h3>
          <p className="text-xs text-gray-400 mt-1">
            {cuentas.length > 0 && (
              <span>
                Cuenta{cuentas.length > 1 ? 's' : ''}:{' '}
                <strong className="text-gray-700">{cuentas.join(', ')}</strong>
              </span>
            )}
            {tenencias[0]?.asesor && (
              <span className="ml-2">
                · Asesor: <strong className="text-gray-700">{tenencias[0].asesor}</strong>
              </span>
            )}
            {latestUpdateLabel && (
              <span className="ml-2">· Corte al {latestUpdateLabel}</span>
            )}
          </p>
        </div>

        <span className="text-xs text-gray-400 font-medium">
          {filtered.length} {filtered.length === 1 ? 'Posición' : 'Posiciones'}
        </span>
      </div>

      {/* Filtros por Tipo / Cuenta */}
      {(tipos.length > 1 || cuentas.length > 1) && (
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          {tipos.length > 1 && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedTipo('TODOS')}
                className={`px-3 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                  selectedTipo === 'TODOS'
                    ? 'bg-black text-white'
                    : 'bg-white border border-gray-200 text-gray-500 hover:text-black'
                }`}
              >
                Todos ({tenencias.length})
              </button>
              {tipos.map((tipo) => (
                <button
                  key={tipo}
                  type="button"
                  onClick={() => setSelectedTipo(tipo)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                    selectedTipo === tipo
                      ? 'bg-[#C9A84C] text-white'
                      : 'bg-white border border-gray-200 text-gray-500 hover:text-black'
                  }`}
                >
                  {tipo}
                </button>
              ))}
            </div>
          )}

          {cuentas.length > 1 && (
            <select
              value={selectedCuenta}
              onChange={(e) => setSelectedCuenta(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-white border border-gray-200 text-xs font-semibold text-black focus:outline-none focus:border-[#C9A84C]"
            >
              <option value="TODAS">Todas las cuentas</option>
              {cuentas.map((c) => (
                <option key={c} value={c}>
                  Cuenta {c}
                </option>
              ))}
            </select>
          )}
        </div>
      )}

      {/* Vista Móvil (Tarjetas) */}
      <div className="space-y-4 md:hidden">
        {filtered.map((item) => {
          const pct = Math.max(0, Math.min(100, Number(item.porcentajePortfolio) || 0));
          const monedaStr = (item.moneda || 'USD').toUpperCase();
          return (
            <div
              key={item.id}
              className="p-4 rounded-xl bg-white border border-gray-100 shadow-xs space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-black text-white text-[10px] font-bold tracking-wider">
                      {item.instrumento}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-50 text-[#9a7920] border border-[#C9A84C]/30 text-[10px] font-bold">
                      {item.tipo}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-gray-700 mt-1.5 leading-snug">
                    {item.nombre}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-gray-100 text-xs">
                <div>
                  <span className="text-[10px] text-gray-400 uppercase tracking-wider block">
                    Cantidad
                  </span>
                  <span className="font-semibold text-black">
                    {formatQty(Number(item.cantidad))}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-gray-400 uppercase tracking-wider block">
                    Rendimiento
                  </span>
                  {renderRendimiento(item.rendimiento)}
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 uppercase tracking-wider block">
                    % Portfolio ({pct.toFixed(2)}%)
                  </span>
                  <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden mt-1.5">
                    <div
                      className="h-full bg-[#C9A84C] rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-gray-400 uppercase tracking-wider block">
                    Monto Total
                  </span>
                  <span className="font-semibold text-black text-sm">
                    <span className="text-[10px] text-gray-400 mr-1">{monedaStr}</span>
                    {formatMoney(Number(item.montoTotal))}
                  </span>
                </div>
              </div>
            </div>
          );
        })}

        {/* Total Móvil */}
        <div className="pt-4 border-t-2 border-black flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-black uppercase tracking-widest">
            Total Portafolio Bursátil
          </span>
          <div className="text-right">
            {totalUSD > 0 && (
              <div className="text-lg font-light text-black">
                <span className="text-xs text-gray-400 mr-1">USD</span>
                {formatMoney(totalUSD)}
              </div>
            )}
            {totalPEN > 0 && (
              <div className="text-base font-light text-gray-800">
                <span className="text-[11px] text-[#C9A84C] font-semibold mr-1">PEN</span>
                {formatMoney(totalPEN)}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Vista Escritorio (Tabla) */}
      <div className="hidden md:block w-full overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b-2 border-black">
              <th className="pb-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                Instrumento / Activo
              </th>
              <th className="pb-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                Tipo
              </th>
              <th className="pb-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-right">
                Cantidad
              </th>
              <th className="pb-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center">
                % Portfolio
              </th>
              <th className="pb-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-right">
                Rendimiento
              </th>
              <th className="pb-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-right">
                Monto Total
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {filtered.map((item) => {
              const pct = Math.max(0, Math.min(100, Number(item.porcentajePortfolio) || 0));
              const monedaStr = (item.moneda || 'USD').toUpperCase();
              return (
                <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="py-5 pr-4 max-w-md">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-black text-white text-[10px] font-bold tracking-wider shrink-0">
                        {item.instrumento}
                      </span>
                      <span className="text-[11px] font-mono text-gray-400">
                        {item.cuenta}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-gray-700 mt-1.5 leading-snug">
                      {item.nombre}
                    </p>
                  </td>

                  <td className="py-5 pr-4">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-50/80 text-[#9a7920] border border-[#C9A84C]/30 text-[10px] font-bold whitespace-nowrap">
                      {item.tipo}
                    </span>
                  </td>

                  <td className="py-5 text-sm font-medium text-black text-right whitespace-nowrap">
                    {formatQty(Number(item.cantidad))}
                  </td>

                  <td className="py-5 px-4">
                    <div className="w-28 mx-auto">
                      <div className="flex justify-between text-[11px] font-semibold text-gray-700 mb-1">
                        <span>{pct.toFixed(2)}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#C9A84C] rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </td>

                  <td className="py-5 text-right whitespace-nowrap">
                    {renderRendimiento(item.rendimiento)}
                  </td>

                  <td className="py-5 text-right whitespace-nowrap">
                    <div className="flex items-baseline justify-end space-x-1.5">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                        {monedaStr}
                      </span>
                      <span className="text-base font-medium text-black">
                        {formatMoney(Number(item.montoTotal))}
                      </span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>

          <tfoot>
            <tr className="border-t-2 border-black">
              <td
                colSpan={4}
                className="py-6 text-[11px] font-bold text-black uppercase tracking-widest"
              >
                Valor Total Portafolio Bursátil
              </td>
              <td colSpan={2} className="py-6 text-right">
                <div className="flex flex-col items-end">
                  {totalUSD > 0 && (
                    <div className="text-2xl font-light text-black">
                      <span className="text-base text-gray-400 font-normal mr-1.5">USD</span>
                      {formatMoney(totalUSD)}
                    </div>
                  )}
                  {totalPEN > 0 && (
                    <div className="text-xl font-light text-gray-800 mt-0.5">
                      <span className="text-xs text-[#C9A84C] font-semibold mr-1.5">PEN</span>
                      {formatMoney(totalPEN)}
                    </div>
                  )}
                </div>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
