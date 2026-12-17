'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  api,
  DetalleInversionistasFideicomiso,
} from '@/services/api';
import {
  ArrowRight,
  Building2,
  Coins,
  RefreshCw,
  Search,
  Users,
  Wallet,
  X,
} from 'lucide-react';

interface ModalInversionistasFideicomisoProps {
  isOpen: boolean;
  fideicomisoId: string | null;
  fideicomisoNombreFallback?: string;
  onClose: () => void;
}

function formatMoney(amount: number, currency: 'USD' | 'PEN' = 'USD') {
  const symbol = currency === 'PEN' ? 'S/' : '$';
  return `${symbol} ${Number(amount || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function ModalInversionistasFideicomiso({
  isOpen,
  fideicomisoId,
  fideicomisoNombreFallback,
  onClose,
}: ModalInversionistasFideicomisoProps) {
  const [detalle, setDetalle] = useState<DetalleInversionistasFideicomiso | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!isOpen || !fideicomisoId) return;

    let cancelled = false;
    setSearchTerm('');
    setError('');
    setLoading(true);

    api
      .obtenerInversionistasFideicomiso(fideicomisoId)
      .then((res) => {
        if (!cancelled) setDetalle(res);
      })
      .catch((err: any) => {
        console.error(err);
        if (!cancelled) {
          setError(err?.message || 'No se pudo cargar la lista de inversionistas.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, fideicomisoId]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const filtrados = useMemo(() => {
    const lista = detalle?.inversionistas ?? [];
    const q = searchTerm.trim().toLowerCase();
    if (!q) return lista;

    return lista.filter((item) => {
      return (
        item.nombreCompleto.toLowerCase().includes(q) ||
        item.numeroDocumento.toLowerCase().includes(q) ||
        item.codigoExpediente.toLowerCase().includes(q)
      );
    });
  }, [detalle, searchTerm]);

  if (!isOpen || !fideicomisoId) return null;

  const nombreFid = detalle?.fideicomiso?.nombre || fideicomisoNombreFallback || 'Fideicomiso';
  const patrimonioLargo =
    detalle?.fideicomiso?.patrimonioNombreLargo ||
    detalle?.fideicomiso?.emisorFiduciario ||
    'Listado de clientes participantes';

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[85] bg-[#10233f]/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-4xl max-h-[92vh] sm:max-h-[90vh] bg-white rounded-t-3xl sm:rounded-3xl border border-[#e7ebf1] shadow-2xl flex flex-col overflow-hidden font-sans"
      >
        {/* Cabecera */}
        <div className="px-4 sm:px-6 py-4 border-b border-[#e7ebf1] bg-[#f7f8fb] flex items-start sm:items-center justify-between gap-3 shrink-0">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-[#caa344]/15 border border-[#caa344]/30 flex items-center justify-center text-[#caa344] shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base sm:text-lg font-extrabold text-[#10233f] truncate">
                  {nombreFid}
                </h3>
                {detalle && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#caa344]/15 border border-[#caa344]/30 text-[#caa344] shrink-0">
                    {detalle.resumen.totalInversionistas}{' '}
                    {detalle.resumen.totalInversionistas === 1 ? 'inversionista' : 'inversionistas'}
                  </span>
                )}
              </div>
              <p className="text-xs text-[#8d9aae] truncate mt-0.5">{patrimonioLargo}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="w-8 h-8 rounded-xl bg-white border border-[#e7ebf1] hover:border-[#caa344] text-[#8d9aae] hover:text-[#10233f] flex items-center justify-center transition-all cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Contenido */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {loading ? (
            <div className="py-16 flex flex-col items-center justify-center gap-3 text-[#8d9aae]">
              <RefreshCw className="w-6 h-6 animate-spin text-[#caa344]" />
              <span className="text-xs font-medium">Cargando inversionistas del fideicomiso...</span>
            </div>
          ) : error ? (
            <div className="p-5 rounded-2xl bg-red-50 border border-red-200 text-center space-y-2">
              <p className="text-xs font-semibold text-red-700">{error}</p>
            </div>
          ) : detalle ? (
            <>
              {/* Resumen numérico */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
                <div className="p-3 sm:p-3.5 rounded-2xl bg-[#f7f8fb] border border-[#e7ebf1]">
                  <span className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase text-[#8d9aae]">
                    <Users className="w-3.5 h-3.5 text-[#caa344]" />
                    Inversionistas
                  </span>
                  <span className="block text-lg sm:text-xl font-extrabold text-[#10233f] mt-1 tabular-nums">
                    {detalle.resumen.totalInversionistas}
                  </span>
                  <span className="text-[10px] text-[#8d9aae]">
                    {detalle.resumen.totalInversiones}{' '}
                    {detalle.resumen.totalInversiones === 1 ? 'operación' : 'operaciones'}
                  </span>
                </div>

                <div className="p-3 sm:p-3.5 rounded-2xl bg-[#f7f8fb] border border-[#e7ebf1]">
                  <span className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase text-[#8d9aae]">
                    <Wallet className="w-3.5 h-3.5 text-[#10233f]" />
                    Total USD
                  </span>
                  <span className="block text-base sm:text-xl font-extrabold text-[#10233f] mt-1 font-mono tabular-nums truncate">
                    {formatMoney(detalle.resumen.totalUSD, 'USD')}
                  </span>
                </div>

                <div className="col-span-2 sm:col-span-1 p-3 sm:p-3.5 rounded-2xl bg-[#f7f8fb] border border-[#e7ebf1]">
                  <span className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase text-[#8d9aae]">
                    <Coins className="w-3.5 h-3.5 text-[#caa344]" />
                    Total Soles (PEN)
                  </span>
                  <span className="block text-base sm:text-xl font-extrabold text-[#caa344] mt-1 font-mono tabular-nums truncate">
                    {formatMoney(detalle.resumen.totalPEN, 'PEN')}
                  </span>
                </div>
              </div>

              {/* Buscador */}
              {detalle.inversionistas.length > 0 && (
                <div className="relative">
                  <Search className="w-4 h-4 text-[#8d9aae] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Buscar cliente por nombre, apellido, documento o código..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-[#f7f8fb] border border-[#e7ebf1] rounded-xl text-xs font-medium text-[#10233f] placeholder-[#8d9aae] focus:outline-none focus:border-[#caa344]"
                  />
                </div>
              )}

              {/* Listado */}
              {filtrados.length === 0 ? (
                <div className="py-12 px-4 text-center rounded-2xl border border-dashed border-[#e7ebf1] bg-[#f7f8fb] space-y-1">
                  <p className="text-sm font-bold text-[#10233f]">
                    {detalle.inversionistas.length === 0
                      ? 'Sin inversionistas registrados'
                      : 'Sin coincidencias'}
                  </p>
                  <p className="text-xs text-[#8d9aae]">
                    {detalle.inversionistas.length === 0
                      ? 'Este fideicomiso aún no tiene inversiones activas vinculadas.'
                      : 'Prueba con otro nombre o número de documento.'}
                  </p>
                </div>
              ) : (
                <>
                  {/* Vista Móvil (Tarjetas táctiles clicables) */}
                  <div className="space-y-2.5 sm:hidden">
                    {filtrados.map((item) => (
                      <Link
                        key={item.inversionId}
                        href={`/admin/expedientes/${item.fichaMadreId}`}
                        onClick={onClose}
                        className="block p-3.5 rounded-2xl bg-[#f7f8fb] hover:bg-white border border-[#e7ebf1] hover:border-[#caa344] active:scale-[0.99] transition-all space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <span className="text-[10px] font-mono font-bold text-[#caa344] block">
                              {item.codigoExpediente}
                            </span>
                            <h4 className="text-sm font-bold text-[#10233f] truncate">
                              {item.nombreCompleto}
                            </h4>
                            <span className="text-[11px] text-[#8d9aae] font-mono">
                              {item.tipoDocumento}: {item.numeroDocumento}
                            </span>
                          </div>
                          <div className="text-right shrink-0">
                            <span
                              className={`block text-sm font-mono font-extrabold tabular-nums ${
                                item.moneda === 'PEN' ? 'text-[#caa344]' : 'text-[#10233f]'
                              }`}
                            >
                              {formatMoney(item.monto, item.moneda)}
                            </span>
                            <span className="text-[10px] text-[#8d9aae] block">
                              {item.tasaInteres}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-[#e7ebf1] text-[11px]">
                          <span className="text-[#8d9aae]">
                            {item.vencimiento ? `Vence: ${item.vencimiento}` : item.estadoInversion}
                          </span>
                          <span className="inline-flex items-center gap-1 font-bold text-[#caa344]">
                            <span>Ir al expediente</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>

                  {/* Vista Tablet / Escritorio (Tabla con filas clicables) */}
                  <div className="hidden sm:block overflow-x-auto rounded-2xl border border-[#e7ebf1]">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#f7f8fb] text-[#8d9aae] uppercase tracking-wider font-semibold border-b border-[#e7ebf1]">
                        <tr>
                          <th className="py-3 px-4">Cliente / Expediente</th>
                          <th className="py-3 px-3">Documento</th>
                          <th className="py-3 px-3 text-center">Tasa / Venc.</th>
                          <th className="py-3 px-4 text-right">Monto Invertido</th>
                          <th className="py-3 px-4 text-right"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#e7ebf1] text-[#17233a]">
                        {filtrados.map((item) => (
                          <tr
                            key={item.inversionId}
                            className="hover:bg-[#f7f8fb]/80 transition-colors group"
                          >
                            <td className="py-3 px-4">
                              <Link
                                href={`/admin/expedientes/${item.fichaMadreId}`}
                                onClick={onClose}
                                className="block"
                              >
                                <div className="font-bold text-[#10233f] group-hover:text-[#caa344] transition-colors text-sm">
                                  {item.nombreCompleto}
                                </div>
                                <div className="text-[11px] text-[#8d9aae] font-mono">
                                  {item.codigoExpediente}
                                </div>
                              </Link>
                            </td>
                            <td className="py-3 px-3 font-mono text-[11px] text-[#8d9aae] whitespace-nowrap">
                              {item.tipoDocumento}: {item.numeroDocumento}
                            </td>
                            <td className="py-3 px-3 text-center whitespace-nowrap">
                              <span className="font-semibold text-[#17233a] block">{item.tasaInteres}</span>
                              <span className="text-[10px] font-mono text-[#8d9aae]">
                                {item.vencimiento || '—'}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right font-mono font-extrabold text-sm tabular-nums whitespace-nowrap">
                              <span className={item.moneda === 'PEN' ? 'text-[#caa344]' : 'text-[#10233f]'}>
                                {formatMoney(item.monto, item.moneda)}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              <Link
                                href={`/admin/expedientes/${item.fichaMadreId}`}
                                onClick={onClose}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-[#e7ebf1] hover:border-[#caa344] text-[#17233a] hover:text-[#caa344] font-semibold transition-all shadow-xs"
                              >
                                <span>Expediente</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </Link>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </>
          ) : null}
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-6 py-3.5 border-t border-[#e7ebf1] bg-[#f7f8fb] flex items-center justify-between gap-3 shrink-0">
          <span className="text-[11px] text-[#8d9aae]">
            Toca un inversionista para abrir su expediente
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-[#e7ebf1] bg-white hover:bg-[#f7f8fb] text-[#17233a] font-semibold text-xs transition-all cursor-pointer shadow-xs"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
