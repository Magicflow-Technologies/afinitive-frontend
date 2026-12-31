'use client';

import React, { useMemo, useState } from 'react';
import { CalendarCheck, ExternalLink, FileText, Image as ImageIcon, Landmark, X } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import MonthlySettlementCard from './MonthlySettlementCard';
import { MonthlySettlement } from '../../types/portal.types';
import type { LiquidacionMensualFideicomiso } from '@/services/api';

const MESES_LARGO = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

const MESES_ABREV = [
  'ENE',
  'FEB',
  'MAR',
  'ABR',
  'MAY',
  'JUN',
  'JUL',
  'AGO',
  'SEP',
  'OCT',
  'NOV',
  'DIC',
];

export default function SettlementHistoryList() {
  const { data } = usePortal();
  const [selectedFideicomiso, setSelectedFideicomiso] = useState<string>('TODOS');
  const [modalComprobantes, setModalComprobantes] = useState<LiquidacionMensualFideicomiso | null>(null);
  const [modalIrPdf, setModalIrPdf] = useState<{ title: string; url: string } | null>(null);

  const liquidacionesReales = data?.liquidacionesFiscales || [];

  const fideicomisosFiltro = useMemo(() => {
    const map = new Map<string, string>();
    (data?.inversiones || []).forEach((inv) => {
      if (inv.fideicomisoId) map.set(inv.fideicomisoId, inv.fideicomisoNombre);
    });
    liquidacionesReales.forEach((l) => {
      if (l.fideicomisoId && l.fideicomisoNombre) {
        map.set(l.fideicomisoId, l.fideicomisoNombre);
      }
    });
    return Array.from(map.entries()).map(([id, nombre]) => ({ id, nombre }));
  }, [data?.inversiones, liquidacionesReales]);

  const liquidacionesFiltradas = useMemo(() => {
    const list =
      selectedFideicomiso === 'TODOS'
        ? liquidacionesReales
        : liquidacionesReales.filter((l) => l.fideicomisoId === selectedFideicomiso);

    return [...list].sort((a, b) => {
      if (b.anio !== a.anio) return b.anio - a.anio;
      return b.mes - a.mes;
    });
  }, [liquidacionesReales, selectedFideicomiso]);

  const settlements: MonthlySettlement[] = useMemo(() => {
    return liquidacionesFiltradas.map((liq, index) => {
      const mesIdx = Math.max(0, Math.min(11, (liq.mes || 1) - 1));
      const mesNombre = MESES_LARGO[mesIdx];
      const mesAbrev = MESES_ABREV[mesIdx];
      const trustName = liq.fideicomisoNombre || 'Fideicomiso';
      return {
        id: liq.id,
        mesNumero: liq.mes,
        mesAbrev,
        mesNombre,
        anio: liq.anio,
        titulo: `${mesNombre} ${liq.anio} — Fideicomiso ${trustName}`,
        subtitulo: liq.archivoIrUrl
          ? 'Pago verificado · Certificado IR disponible'
          : 'Pago verificado · Certificado IR en proceso',
        rendimientoNeto: Number(liq.rendimientoNeto) || 0,
        moneda: liq.moneda || 'USD',
        fideicomisoId: liq.fideicomisoId,
        fideicomisoNombre: trustName,
        montoIr: liq.montoIr,
        archivoIrUrl: liq.archivoIrUrl,
        archivoIrNombre: liq.archivoIrNombre,
        comprobantesCount: liq.comprobantes?.length || 0,
        observaciones: liq.observaciones,
        esDestacado: index === 0 && Boolean(liq.archivoIrUrl),
        etiquetaDestacada: index === 0 && liq.archivoIrUrl ? 'Último Período Completo' : undefined,
        tieneLiqPago: (liq.comprobantes?.length || 0) > 0,
        tieneRetencionIR: Boolean(liq.archivoIrUrl),
        retencionPorcentaje: liq.porcentajeRetencion || 5,
      };
    });
  }, [liquidacionesFiltradas]);

  const handleOpenLiq = (id: string) => {
    const found = liquidacionesReales.find((l) => l.id === id);
    if (found) setModalComprobantes(found);
  };

  const handleOpenIR = (id: string) => {
    const found = liquidacionesReales.find((l) => l.id === id);
    if (found?.archivoIrUrl) {
      const mesNombre = MESES_LARGO[Math.max(0, Math.min(11, (found.mes || 1) - 1))];
      setModalIrPdf({
        title: `Impuesto a la Renta — ${mesNombre} ${found.anio} (${found.fideicomisoNombre || 'Fideicomiso'})`,
        url: found.archivoIrUrl,
      });
    }
  };

  return (
    <div className="mt-8">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-5 border-b border-black pb-4">
        <h3 className="text-xs font-bold text-black uppercase tracking-widest flex items-center">
          <CalendarCheck size={16} className="text-[#C9A84C] mr-2 shrink-0" />
          <span>Historial de Liquidaciones e IR por Fideicomiso</span>
        </h3>
        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
          {settlements.length} {settlements.length === 1 ? 'Registro mensual' : 'Registros mensuales'}
        </span>
      </div>

      {/* Filtro por Fideicomiso cuando el cliente tiene múltiples inversiones */}
      {fideicomisosFiltro.length > 1 && (
        <div className="flex flex-wrap items-center gap-2 mb-5">
          <button
            type="button"
            onClick={() => setSelectedFideicomiso('TODOS')}
            className={`px-3 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
              selectedFideicomiso === 'TODOS'
                ? 'bg-black text-white'
                : 'bg-white border border-gray-200 text-gray-500 hover:text-black'
            }`}
          >
            Todos ({liquidacionesReales.length})
          </button>
          {fideicomisosFiltro.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setSelectedFideicomiso(f.id)}
              className={`px-3 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                selectedFideicomiso === f.id
                  ? 'bg-[#C9A84C] text-white'
                  : 'bg-white border border-gray-200 text-gray-500 hover:text-black'
              }`}
            >
              Fideicomiso {f.nombre}
            </button>
          ))}
        </div>
      )}

      {settlements.length > 0 ? (
        <div className="space-y-4">
          {settlements.map((s) => (
            <MonthlySettlementCard
              key={s.id}
              settlement={s}
              onDownloadLiq={handleOpenLiq}
              onDownloadIR={handleOpenIR}
            />
          ))}
        </div>
      ) : (
        <div className="p-8 rounded-xl bg-white border border-dashed border-gray-200 text-center space-y-2">
          <Landmark size={24} className="mx-auto text-[#C9A84C] opacity-70" />
          <p className="text-sm font-semibold text-black">
            Aún no hay liquidaciones mensuales publicadas
          </p>
          <p className="text-xs text-gray-500 max-w-md mx-auto">
            Conforme nuestro equipo de Operaciones registre cada abono mensual con su captura de transferencia y su certificado de Impuesto a la Renta por fideicomiso, aparecerán aquí para tu consulta y descarga directa.
          </p>
        </div>
      )}

      {/* Modal Galería de Capturas / Vouchers / Liquidación de Pago */}
      {modalComprobantes && (
        <div className="fixed inset-0 z-[90] bg-black/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-2xl max-h-[92vh] bg-white rounded-t-3xl sm:rounded-2xl border border-gray-200 shadow-2xl flex flex-col overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 flex items-start justify-between gap-3 bg-[#FAFAFA]">
              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#C9A84C] block">
                  Evidencia de Abono y Liquidación
                </span>
                <h4 className="text-base font-serif text-black truncate">
                  {MESES_LARGO[Math.max(0, Math.min(11, (modalComprobantes.mes || 1) - 1))]} {modalComprobantes.anio} — Fideicomiso {modalComprobantes.fideicomisoNombre || ''}
                </h4>
                <p className="text-xs text-gray-500 mt-0.5">
                  Rendimiento Neto Abonado:{' '}
                  <span className="font-bold text-black">
                    {(modalComprobantes.moneda || 'USD').toUpperCase() === 'PEN' ? 'S/' : '$'}{' '}
                    {Number(modalComprobantes.rendimientoNeto).toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalComprobantes(null)}
                className="p-2 rounded-lg border border-gray-200 text-gray-500 hover:text-black shrink-0 cursor-pointer"
                aria-label="Cerrar"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {modalComprobantes.observaciones && (
                <div className="p-3 rounded-xl bg-amber-50/60 border border-[#C9A84C]/30 text-xs text-gray-700">
                  <span className="font-bold text-black block mb-0.5">Nota Operativa:</span>
                  {modalComprobantes.observaciones}
                </div>
              )}

              <div className="space-y-4">
                {(modalComprobantes.comprobantes || []).map((comp, idx) => {
                  const isImage =
                    comp.mimeType?.startsWith('image/') ||
                    /\.(jpg|jpeg|png|webp)$/i.test(comp.nombreArchivo || comp.url);
                  return (
                    <div
                      key={comp.id}
                      className="rounded-xl border border-gray-200 overflow-hidden bg-gray-50/40"
                    >
                      <div className="px-4 py-2.5 bg-white border-b border-gray-100 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          {isImage ? (
                            <ImageIcon size={14} className="text-[#C9A84C] shrink-0" />
                          ) : (
                            <FileText size={14} className="text-[#C9A84C] shrink-0" />
                          )}
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-gray-100 text-black shrink-0">
                            {comp.tipo} #{idx + 1}
                          </span>
                          <span className="text-xs text-gray-600 truncate">
                            {comp.nombreArchivo}
                          </span>
                        </div>
                        <a
                          href={comp.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-black text-white text-[10px] font-bold uppercase tracking-wider hover:bg-gray-800 shrink-0"
                        >
                          <span>Abrir</span>
                          <ExternalLink size={11} />
                        </a>
                      </div>

                      {isImage ? (
                        <div className="p-3 flex justify-center bg-gray-100/60">
                          <img
                            src={comp.url}
                            alt={comp.nombreArchivo}
                            className="max-h-96 w-auto rounded-lg object-contain shadow-xs"
                          />
                        </div>
                      ) : (
                        <iframe
                          src={comp.url}
                          title={comp.nombreArchivo}
                          className="w-full h-80 bg-white"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Visor de Certificado PDF de Impuesto a la Renta */}
      {modalIrPdf && (
        <div className="fixed inset-0 z-[90] bg-black/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-6">
          <div className="w-full max-w-4xl h-[86vh] bg-white rounded-2xl border border-gray-200 shadow-2xl flex flex-col overflow-hidden">
            <div className="px-4 sm:px-6 py-3.5 border-b border-gray-100 flex items-center justify-between gap-3 bg-[#FAFAFA]">
              <h4 className="text-sm font-serif text-black truncate">
                {modalIrPdf.title}
              </h4>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={modalIrPdf.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded bg-[#C9A84C] text-white text-[10px] font-bold uppercase tracking-wider hover:bg-[#b0923f] transition-colors"
                >
                  Descargar / Abrir PDF ↗
                </a>
                <button
                  type="button"
                  onClick={() => setModalIrPdf(null)}
                  className="p-1.5 rounded border border-gray-200 text-gray-500 hover:text-black cursor-pointer"
                  aria-label="Cerrar"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
            <iframe
              src={modalIrPdf.url}
              title={modalIrPdf.title}
              className="w-full flex-1 bg-gray-50"
            />
          </div>
        </div>
      )}
    </div>
  );
}
