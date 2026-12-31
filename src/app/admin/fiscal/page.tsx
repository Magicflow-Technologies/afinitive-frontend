'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  api,
  ResumenFiscalMensualItem,
  ResumenFiscalMensualResponse,
} from '@/services/api';
import { MESES_NOMBRES, ModalLiquidacionFiscal } from '@/components/ModalLiquidacionFiscal';

type FiltroEstado = 'TODOS' | 'PENDIENTES' | 'SIN_IR' | 'COMPLETOS';

export default function AdminFiscalPage() {
  const now = new Date();
  const [anio, setAnio] = useState<number>(now.getFullYear());
  const [mes, setMes] = useState<number>(now.getMonth() + 1);

  const [data, setData] = useState<ResumenFiscalMensualResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [filtroFideicomiso, setFiltroFideicomiso] = useState<string>('TODOS');
  const [filtroEstado, setFiltroEstado] = useState<FiltroEstado>('TODOS');

  const [selectedItem, setSelectedItem] = useState<ResumenFiscalMensualItem | null>(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.obtenerResumenFiscalMensual(anio, mes);
      setData(res);
    } catch (err: any) {
      setError(err.message || 'No se pudo cargar el control mensual de liquidaciones e IR.');
    } finally {
      setLoading(false);
    }
  }, [anio, mes]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const fideicomisosDisponibles = useMemo(() => {
    if (!data?.items) return [];
    const map = new Map<string, string>();
    data.items.forEach((it) => {
      if (it.fideicomisoId && it.fideicomisoNombre) {
        map.set(it.fideicomisoId, it.fideicomisoNombre);
      }
    });
    return Array.from(map.entries()).map(([id, nombre]) => ({ id, nombre }));
  }, [data]);

  const filteredItems = useMemo(() => {
    if (!data?.items) return [];
    const q = search.trim().toLowerCase();
    return data.items.filter((item) => {
      if (filtroFideicomiso !== 'TODOS' && item.fideicomisoId !== filtroFideicomiso) {
        return false;
      }
      if (filtroEstado === 'PENDIENTES' && item.liquidacion) return false;
      if (filtroEstado === 'SIN_IR' && (!item.liquidacion || item.liquidacion.archivoIrUrl)) {
        return false;
      }
      if (filtroEstado === 'COMPLETOS' && (!item.liquidacion || !item.liquidacion.archivoIrUrl)) {
        return false;
      }
      if (!q) return true;
      return (
        item.clienteNombre.toLowerCase().includes(q) ||
        item.numeroDocumento.toLowerCase().includes(q) ||
        item.codigoExpediente.toLowerCase().includes(q) ||
        item.fideicomisoNombre.toLowerCase().includes(q)
      );
    });
  }, [data, search, filtroFideicomiso, filtroEstado]);

  const yearOptions = [
    now.getFullYear() - 2,
    now.getFullYear() - 1,
    now.getFullYear(),
    now.getFullYear() + 1,
  ];

  const renderEstadoBadge = (item: ResumenFiscalMensualItem) => {
    if (!item.liquidacion) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-bold">
          ● Sin liquidación
        </span>
      );
    }
    if (!item.liquidacion.archivoIrUrl) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold">
          ◐ Pago listo · Falta IR
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
        ✓ Completo (Pago + IR)
      </span>
    );
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#caa344]/15 text-[#9c7926] text-[10px] font-extrabold uppercase tracking-wider mb-1.5">
            Operaciones y Control Tributario Mensual
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#10233f] tracking-tight">
            Liquidaciones, Vouchers e Impuesto a la Renta
          </h1>
          <p className="text-xs sm:text-sm text-[#8d9aae] mt-1">
            Registro mensual por cada inversión puntual en fideicomiso. Es obligatorio ingresar el rendimiento neto abonado y al menos una captura/voucher.
          </p>
        </div>

        {/* Selector de Periodo */}
        <div className="flex flex-wrap items-center gap-2 bg-white p-2 rounded-2xl border border-[#e7ebf1] shadow-xs">
          <select
            value={mes}
            onChange={(e) => setMes(Number(e.target.value))}
            className="px-3 py-2 rounded-xl bg-[#f7f8fb] border border-[#e7ebf1] text-xs font-bold text-[#10233f] focus:outline-none focus:border-[#caa344]"
          >
            {MESES_NOMBRES.map((m, idx) => (
              <option key={m} value={idx + 1}>
                {m}
              </option>
            ))}
          </select>
          <select
            value={anio}
            onChange={(e) => setAnio(Number(e.target.value))}
            className="px-3 py-2 rounded-xl bg-[#f7f8fb] border border-[#e7ebf1] text-xs font-bold text-[#10233f] focus:outline-none focus:border-[#caa344]"
          >
            {yearOptions.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="px-3.5 py-2 rounded-xl bg-[#10233f] hover:bg-[#19345c] text-white text-xs font-bold transition-colors disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Cargando...' : 'Actualizar'}
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl bg-white border border-[#e7ebf1] shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#8d9aae]">
            Inversiones Activas
          </span>
          <p className="text-2xl font-extrabold text-[#10233f] mt-1">
            {data?.resumen.totalInversiones ?? '—'}
          </p>
          <p className="text-[11px] text-[#8d9aae] mt-0.5">Fideicomisos puntuales</p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#e7ebf1] shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#8d9aae]">
            Con Liquidación y Captura
          </span>
          <p className="text-2xl font-extrabold text-emerald-700 mt-1">
            {data?.resumen.conLiquidacion ?? '—'}
          </p>
          <p className="text-[11px] text-[#8d9aae] mt-0.5">
            {MESES_NOMBRES[mes - 1]} {anio}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#e7ebf1] shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#8d9aae]">
            Con IR Adjunto
          </span>
          <p className="text-2xl font-extrabold text-[#caa344] mt-1">
            {data?.resumen.conIr ?? '—'}
          </p>
          <p className="text-[11px] text-[#8d9aae] mt-0.5">PDF tributario listo</p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#e7ebf1] shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#8d9aae]">
            Pendientes de Pago/Captura
          </span>
          <p className="text-2xl font-extrabold text-rose-600 mt-1">
            {data?.resumen.pendientes ?? '—'}
          </p>
          <p className="text-[11px] text-[#8d9aae] mt-0.5">Requieren carga</p>
        </div>
      </div>

      {/* Filtros */}
      <div className="p-4 rounded-2xl bg-white border border-[#e7ebf1] shadow-xs space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="md:col-span-2 relative">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por inversionista, DNI/CE, expediente o fideicomiso..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-[#f7f8fb] border border-[#e7ebf1] text-xs font-medium text-[#10233f] placeholder-[#8d9aae] focus:outline-none focus:border-[#caa344]"
            />
            <svg
              className="w-4 h-4 text-[#8d9aae] absolute left-3 top-1/2 -translate-y-1/2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>

          <select
            value={filtroFideicomiso}
            onChange={(e) => setFiltroFideicomiso(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-[#f7f8fb] border border-[#e7ebf1] text-xs font-bold text-[#10233f] focus:outline-none focus:border-[#caa344]"
          >
            <option value="TODOS">Todos los Fideicomisos</option>
            {fideicomisosDisponibles.map((f) => (
              <option key={f.id} value={f.id}>
                {f.nombre}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'TODOS', label: 'Todos' },
              { id: 'PENDIENTES', label: 'Sin Liquidación' },
              { id: 'SIN_IR', label: 'Con Pago · Falta IR' },
              { id: 'COMPLETOS', label: 'Completos (Pago + IR)' },
            ] as const
          ).map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => setFiltroEstado(pill.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                filtroEstado === pill.id
                  ? 'bg-[#10233f] text-white shadow-xs'
                  : 'bg-[#f7f8fb] text-[#8d9aae] hover:text-[#10233f] border border-[#e7ebf1]'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
          {error}
        </div>
      )}

      {/* Contenido */}
      {loading ? (
        <div className="space-y-3">
          <div className="h-20 rounded-2xl bg-white border border-[#e7ebf1] animate-pulse" />
          <div className="h-20 rounded-2xl bg-white border border-[#e7ebf1] animate-pulse" />
          <div className="h-20 rounded-2xl bg-white border border-[#e7ebf1] animate-pulse" />
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="p-10 rounded-2xl bg-white border border-[#e7ebf1] text-center text-sm text-[#8d9aae]">
          No hay inversiones que coincidan con los filtros seleccionados para {MESES_NOMBRES[mes - 1]} {anio}.
        </div>
      ) : (
        <>
          {/* Vista Móvil (Tarjetas) */}
          <div className="space-y-3 md:hidden">
            {filteredItems.map((item) => {
              const simb = item.moneda === 'PEN' ? 'S/' : '$';
              const liq = item.liquidacion;
              return (
                <div
                  key={item.inversionId}
                  className="p-4 rounded-2xl bg-white border border-[#e7ebf1] shadow-xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link
                        href={`/admin/expedientes/${item.fichaMadreId}`}
                        className="text-sm font-extrabold text-[#10233f] hover:text-[#caa344] block truncate"
                      >
                        {item.clienteNombre}
                      </Link>
                      <span className="text-[11px] text-[#8d9aae]">
                        {item.tipoDocumento} {item.numeroDocumento} · {item.codigoExpediente}
                      </span>
                    </div>
                    {renderEstadoBadge(item)}
                  </div>

                  <div className="p-3 rounded-xl bg-[#f7f8fb] border border-[#e7ebf1] flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase text-[#8d9aae] block">
                        Fideicomiso
                      </span>
                      <span className="text-xs font-extrabold text-[#10233f] truncate block">
                        {item.fideicomisoNombre}
                      </span>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-[10px] font-bold uppercase text-[#8d9aae] block">
                        Capital
                      </span>
                      <span className="text-xs font-mono font-bold text-[#10233f]">
                        {simb} {item.montoInvertido.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-[10px] text-[#8d9aae] uppercase block">
                        Rendimiento Neto
                      </span>
                      <span className="font-mono font-extrabold text-[#10233f]">
                        {liq
                          ? `${simb} ${Number(liq.rendimientoNeto).toLocaleString('en-US', { minimumFractionDigits: 2 })}`
                          : 'Pendiente'}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-[#8d9aae] uppercase block">
                        Capturas / IR
                      </span>
                      <span className="font-bold text-[#17233a]">
                        {liq ? `${liq.comprobantes?.length || 0} evidencia(s)` : '0 archivos'}
                        {liq?.archivoIrUrl ? ' · IR ✓' : ''}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedItem(item)}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#caa344] hover:bg-[#b8923a] text-white text-xs font-extrabold shadow-xs transition-colors cursor-pointer"
                  >
                    {liq ? 'Gestionar Pago / Subir IR' : '+ Registrar Pago + Captura'}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Vista Escritorio (Tabla) */}
          <div className="hidden md:block bg-white rounded-2xl border border-[#e7ebf1] shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#f7f8fb] border-b border-[#e7ebf1] text-[10px] font-extrabold uppercase tracking-wider text-[#8d9aae]">
                    <th className="py-3.5 px-4">Inversionista</th>
                    <th className="py-3.5 px-4">Fideicomiso / Capital</th>
                    <th className="py-3.5 px-4">Estado del Mes</th>
                    <th className="py-3.5 px-4 text-right">Rendimiento Neto</th>
                    <th className="py-3.5 px-4 text-center">Capturas / Vouchers</th>
                    <th className="py-3.5 px-4 text-center">Impuesto a la Renta</th>
                    <th className="py-3.5 px-4 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e7ebf1] text-xs">
                  {filteredItems.map((item) => {
                    const simb = item.moneda === 'PEN' ? 'S/' : '$';
                    const liq = item.liquidacion;
                    return (
                      <tr key={item.inversionId} className="hover:bg-[#f7f8fb]/60 transition-colors">
                        <td className="py-3.5 px-4">
                          <Link
                            href={`/admin/expedientes/${item.fichaMadreId}`}
                            className="font-extrabold text-[#10233f] hover:text-[#caa344] block"
                          >
                            {item.clienteNombre}
                          </Link>
                          <span className="text-[11px] text-[#8d9aae]">
                            {item.tipoDocumento} {item.numeroDocumento} · {item.codigoExpediente}
                          </span>
                        </td>

                        <td className="py-3.5 px-4">
                          <span className="font-bold text-[#10233f] block">
                            {item.fideicomisoNombre}
                          </span>
                          <span className="text-[11px] font-mono text-[#8d9aae]">
                            {simb} {item.montoInvertido.toLocaleString('en-US', { minimumFractionDigits: 2 })} ({item.tasaInteres})
                          </span>
                        </td>

                        <td className="py-3.5 px-4">{renderEstadoBadge(item)}</td>

                        <td className="py-3.5 px-4 text-right font-mono font-extrabold text-[#10233f]">
                          {liq
                            ? `${simb} ${Number(liq.rendimientoNeto).toLocaleString('en-US', { minimumFractionDigits: 2 })}`
                            : '—'}
                        </td>

                        <td className="py-3.5 px-4 text-center">
                          {liq && liq.comprobantes?.length > 0 ? (
                            <div className="inline-flex items-center gap-1.5">
                              <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-[11px]">
                                {liq.comprobantes.length} archivo(s)
                              </span>
                              <a
                                href={liq.comprobantes[0].url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#10233f] hover:text-[#caa344] font-bold underline text-[11px]"
                              >
                                Ver
                              </a>
                            </div>
                          ) : (
                            <span className="text-[#8d9aae]">Pendiente</span>
                          )}
                        </td>

                        <td className="py-3.5 px-4 text-center">
                          {liq?.archivoIrUrl ? (
                            <a
                              href={liq.archivoIrUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-[11px] hover:bg-emerald-100"
                            >
                              <span>IR PDF ↗</span>
                              {liq.montoIr ? (
                                <span className="font-mono">
                                  ({simb} {Number(liq.montoIr).toFixed(2)})
                                </span>
                              ) : null}
                            </a>
                          ) : (
                            <span className="text-[#8d9aae] text-[11px]">
                              {liq ? 'Falta PDF IR' : '—'}
                            </span>
                          )}
                        </td>

                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedItem(item)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-colors cursor-pointer ${
                              liq
                                ? 'bg-[#10233f] hover:bg-[#1a365f] text-white'
                                : 'bg-[#caa344] hover:bg-[#b8923a] text-white shadow-xs'
                            }`}
                          >
                            {liq ? 'Gestionar / IR' : '+ Registrar Pago'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Modal de Registro / Edición */}
      {selectedItem && (
        <ModalLiquidacionFiscal
          isOpen={Boolean(selectedItem)}
          inversionId={selectedItem.inversionId}
          clienteNombre={selectedItem.clienteNombre}
          fideicomisoNombre={selectedItem.fideicomisoNombre}
          moneda={selectedItem.moneda}
          initialAnio={anio}
          initialMes={mes}
          liquidacionExistente={selectedItem.liquidacion}
          onClose={() => setSelectedItem(null)}
          onSuccess={loadData}
        />
      )}
    </div>
  );
}
