'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  api,
  LiquidacionMensualFideicomiso,
  ComprobantePagoMensual,
} from '@/services/api';

export const MESES_NOMBRES = [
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

interface QueuedComprobante {
  id: string;
  file: File;
  tipo: 'CAPTURA' | 'VOUCHER' | 'LIQUIDACION';
  previewUrl?: string;
}

interface ModalLiquidacionFiscalProps {
  isOpen: boolean;
  inversionId: string;
  clienteNombre: string;
  fideicomisoNombre: string;
  moneda?: string;
  initialAnio?: number;
  initialMes?: number;
  liquidacionExistente?: LiquidacionMensualFideicomiso | null;
  liquidacionesExistentes?: LiquidacionMensualFideicomiso[];
  onClose: () => void;
  onSuccess: () => void;
}

export function ModalLiquidacionFiscal({
  isOpen,
  inversionId,
  clienteNombre,
  fideicomisoNombre,
  moneda = 'USD',
  initialAnio,
  initialMes,
  liquidacionExistente,
  liquidacionesExistentes = [],
  onClose,
  onSuccess,
}: ModalLiquidacionFiscalProps) {
  const now = new Date();
  const defaultAnio = initialAnio ?? now.getFullYear();
  const defaultMes = initialMes ?? now.getMonth() + 1;

  const [anio, setAnio] = useState<number>(defaultAnio);
  const [mes, setMes] = useState<number>(defaultMes);
  const [rendimientoNeto, setRendimientoNeto] = useState<string>('');
  const [montoIr, setMontoIr] = useState<string>('');
  const [porcentajeRetencion, setPorcentajeRetencion] = useState<string>('5');
  const [observaciones, setObservaciones] = useState<string>('');

  const [existingComprobantes, setExistingComprobantes] = useState<ComprobantePagoMensual[]>([]);
  const [queuedComprobantes, setQueuedComprobantes] = useState<QueuedComprobante[]>([]);
  const [irFile, setIrFile] = useState<File | null>(null);
  const [existingIrUrl, setExistingIrUrl] = useState<string>('');
  const [existingIrNombre, setExistingIrNombre] = useState<string>('');

  const [saving, setSaving] = useState(false);
  const [deletingCompId, setDeletingCompId] = useState<string | null>(null);
  const [deletingLiq, setDeletingLiq] = useState(false);
  const [error, setError] = useState('');

  const simboloMoneda = moneda.toUpperCase() === 'PEN' ? 'S/' : '$';

  // Encuentra si hay un registro previo para el mes/año seleccionado
  const activeLiquidacion = useMemo(() => {
    if (
      liquidacionExistente &&
      liquidacionExistente.anio === anio &&
      liquidacionExistente.mes === mes
    ) {
      return liquidacionExistente;
    }
    return liquidacionesExistentes.find((l) => l.anio === anio && l.mes === mes) || null;
  }, [liquidacionExistente, liquidacionesExistentes, anio, mes]);

  // Inicializa periodo al abrir
  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setAnio(initialAnio ?? liquidacionExistente?.anio ?? now.getFullYear());
    setMes(initialMes ?? liquidacionExistente?.mes ?? now.getMonth() + 1);
    setQueuedComprobantes([]);
    setIrFile(null);
  }, [isOpen, initialAnio, initialMes, liquidacionExistente]);

  // Sincroniza los campos del formulario cuando cambia la liquidación activa del mes
  useEffect(() => {
    if (!isOpen) return;
    if (activeLiquidacion) {
      setRendimientoNeto(
        activeLiquidacion.rendimientoNeto !== undefined && activeLiquidacion.rendimientoNeto !== null
          ? String(activeLiquidacion.rendimientoNeto)
          : '',
      );
      setMontoIr(
        activeLiquidacion.montoIr !== undefined && activeLiquidacion.montoIr !== null
          ? String(activeLiquidacion.montoIr)
          : '',
      );
      setPorcentajeRetencion(
        activeLiquidacion.porcentajeRetencion !== undefined &&
          activeLiquidacion.porcentajeRetencion !== null
          ? String(activeLiquidacion.porcentajeRetencion)
          : '5',
      );
      setObservaciones(activeLiquidacion.observaciones || '');
      setExistingComprobantes(activeLiquidacion.comprobantes || []);
      setExistingIrUrl(activeLiquidacion.archivoIrUrl || '');
      setExistingIrNombre(activeLiquidacion.archivoIrNombre || 'Impuesto_Renta.pdf');
    } else {
      setRendimientoNeto('');
      setMontoIr('');
      setPorcentajeRetencion('5');
      setObservaciones('');
      setExistingComprobantes([]);
      setExistingIrUrl('');
      setExistingIrNombre('');
    }
  }, [isOpen, activeLiquidacion]);

  // Limpiar ObjectURLs al desmontar
  useEffect(() => {
    return () => {
      queuedComprobantes.forEach((q) => {
        if (q.previewUrl) URL.revokeObjectURL(q.previewUrl);
      });
    };
  }, [queuedComprobantes]);

  const parsedRendimiento = parseFloat(rendimientoNeto.replace(/,/g, '.'));
  const hasValidRendimiento = !isNaN(parsedRendimiento) && parsedRendimiento > 0;
  const totalComprobantesCount = existingComprobantes.length + queuedComprobantes.length;
  const hasComprobantes = totalComprobantesCount > 0;
  const canSubmit = hasValidRendimiento && hasComprobantes && !saving;

  const handleAddComprobantes = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const allowedExt = ['.pdf', '.jpg', '.jpeg', '.png', '.webp'];
    const added: QueuedComprobante[] = [];
    for (let i = 0; i < files.length; i += 1) {
      const f = files[i];
      const lower = f.name.toLowerCase();
      if (!allowedExt.some((ext) => lower.endsWith(ext))) {
        setError('Solo se permiten capturas/vouchers en JPG, PNG, WEBP o PDF.');
        continue;
      }
      const isImg = /\.(jpg|jpeg|png|webp)$/i.test(lower);
      added.push({
        id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}`,
        file: f,
        tipo: 'CAPTURA',
        previewUrl: isImg ? URL.createObjectURL(f) : undefined,
      });
    }
    if (added.length > 0) {
      setError('');
      setQueuedComprobantes((prev) => [...prev, ...added]);
    }
  };

  const handleChangeQueuedTipo = (id: string, tipo: 'CAPTURA' | 'VOUCHER' | 'LIQUIDACION') => {
    setQueuedComprobantes((prev) => prev.map((q) => (q.id === id ? { ...q, tipo } : q)));
  };

  const handleRemoveQueued = (id: string) => {
    setQueuedComprobantes((prev) => {
      const item = prev.find((p) => p.id === id);
      if (item?.previewUrl) URL.revokeObjectURL(item.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
  };

  const handleDeleteExistingComprobante = async (compId: string) => {
    if (existingComprobantes.length + queuedComprobantes.length <= 1) {
      setError('Debe quedar al menos una captura, voucher o liquidación registrada para el mes.');
      return;
    }
    try {
      setDeletingCompId(compId);
      setError('');
      await api.eliminarComprobantePagoMensual(compId);
      setExistingComprobantes((prev) => prev.filter((c) => c.id !== compId));
      onSuccess();
    } catch (err: any) {
      setError(err.message || 'No se pudo eliminar el comprobante.');
    } finally {
      setDeletingCompId(null);
    }
  };

  const handleCalcularIr5 = () => {
    if (!hasValidRendimiento) return;
    const pct = parseFloat(porcentajeRetencion) || 5;
    if (pct <= 0 || pct >= 100) return;
    // Si rendimiento neto = Bruto * (1 - pct/100) -> IR = Neto * (pct / (100 - pct))
    const estimado = (parsedRendimiento * pct) / (100 - pct);
    setMontoIr(estimado.toFixed(2));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasValidRendimiento) {
      setError('Es obligatorio ingresar el monto de rendimiento neto abonado ese mes (mayor a 0).');
      return;
    }
    if (!hasComprobantes) {
      setError('Es obligatorio adjuntar al menos una captura, voucher o liquidación de pago.');
      return;
    }

    let subidoPorId: string | undefined;
    if (typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem('userSession');
        if (raw) subidoPorId = JSON.parse(raw)?.id;
      } catch {
        // ignorar
      }
    }

    setSaving(true);
    setError('');
    try {
      const parsedIr = montoIr.trim() !== '' ? parseFloat(montoIr.replace(/,/g, '.')) : undefined;
      const parsedPct =
        porcentajeRetencion.trim() !== '' ? parseFloat(porcentajeRetencion.replace(/,/g, '.')) : 5;

      await api.guardarLiquidacionMensual(inversionId, {
        anio,
        mes,
        rendimientoNeto: parsedRendimiento,
        moneda,
        montoIr: parsedIr !== undefined && !isNaN(parsedIr) ? parsedIr : undefined,
        porcentajeRetencion: !isNaN(parsedPct) ? parsedPct : 5,
        observaciones: observaciones.trim() || undefined,
        subidoPorId,
        comprobantesFiles: queuedComprobantes.map((q) => ({ file: q.file, tipo: q.tipo })),
        irFile,
      });

      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'No se pudo guardar la liquidación mensual.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteLiquidacion = async () => {
    if (!activeLiquidacion) return;
    if (
      !window.confirm(
        `¿Eliminar por completo el registro de ${MESES_NOMBRES[mes - 1]} ${anio} para ${fideicomisoNombre}?`,
      )
    ) {
      return;
    }
    try {
      setDeletingLiq(true);
      await api.eliminarLiquidacionMensual(activeLiquidacion.id);
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'No se pudo eliminar el registro del mes.');
    } finally {
      setDeletingLiq(false);
    }
  };

  if (!isOpen) return null;

  const yearOptions = [
    now.getFullYear() - 2,
    now.getFullYear() - 1,
    now.getFullYear(),
    now.getFullYear() + 1,
  ];

  return (
    <div className="fixed inset-0 z-[80] bg-neutral-900/65 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-2xl max-h-[94vh] rounded-t-3xl sm:rounded-3xl border border-[#e7ebf1] bg-white shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#e7ebf1] flex items-start justify-between gap-3 bg-[#f7f8fb]">
          <div className="min-w-0">
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#10233f] text-white text-[10px] font-bold uppercase tracking-wider mb-1">
              Liquidación Mensual e IR por Fideicomiso
            </span>
            <h3 className="text-base sm:text-lg font-extrabold text-[#10233f] truncate">
              {fideicomisoNombre}
            </h3>
            <p className="text-xs text-[#8d9aae] truncate">
              Inversionista: <span className="font-semibold text-[#17233a]">{clienteNombre}</span> · Moneda:{' '}
              <span className="font-mono font-bold text-[#10233f]">{moneda}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white border border-[#e7ebf1] text-[#8d9aae] hover:text-[#10233f] shrink-0 cursor-pointer"
            aria-label="Cerrar modal"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-5">
          {error && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-start gap-2">
              <span className="shrink-0">⚠️</span>
              <span>{error}</span>
            </div>
          )}

          {/* Periodo */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-[#8d9aae] uppercase tracking-wider mb-1">
                Mes Correspondiente *
              </label>
              <select
                value={mes}
                onChange={(e) => setMes(Number(e.target.value))}
                disabled={Boolean(liquidacionExistente)}
                className="w-full px-3 py-2.5 bg-[#f7f8fb] border border-[#e7ebf1] rounded-xl text-xs font-bold text-[#10233f] focus:outline-none focus:border-[#caa344] disabled:opacity-70"
              >
                {MESES_NOMBRES.map((label, idx) => (
                  <option key={label} value={idx + 1}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#8d9aae] uppercase tracking-wider mb-1">
                Año *
              </label>
              <select
                value={anio}
                onChange={(e) => setAnio(Number(e.target.value))}
                disabled={Boolean(liquidacionExistente)}
                className="w-full px-3 py-2.5 bg-[#f7f8fb] border border-[#e7ebf1] rounded-xl text-xs font-bold text-[#10233f] focus:outline-none focus:border-[#caa344] disabled:opacity-70"
              >
                {yearOptions.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {activeLiquidacion && (
            <div className="px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-[11px] font-semibold text-amber-900 flex items-center justify-between gap-2">
              <span>
                Editando registro existente de {MESES_NOMBRES[mes - 1]} {anio}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-white border border-amber-300 text-[10px] font-bold">
                {activeLiquidacion.archivoIrUrl ? 'Completo con IR' : 'Falta PDF de IR'}
              </span>
            </div>
          )}

          {/* Bloque 1: Rendimiento Neto (OBLIGATORIO) */}
          <div className="p-4 rounded-2xl bg-[#f7f8fb] border border-[#e7ebf1] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-extrabold text-[#10233f]">
                1. Rendimiento Neto Abonado ({moneda}) *
              </label>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  hasValidRendimiento
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-rose-100 text-rose-700'
                }`}
              >
                {hasValidRendimiento ? '✓ Válido' : 'Obligatorio'}
              </span>
            </div>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-extrabold text-[#8d9aae]">
                {simboloMoneda}
              </span>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={rendimientoNeto}
                onChange={(e) => setRendimientoNeto(e.target.value)}
                placeholder="Ej. 850.50"
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#e7ebf1] rounded-xl text-sm font-mono font-bold text-[#10233f] focus:outline-none focus:border-[#caa344] focus:ring-1 focus:ring-[#caa344]"
              />
            </div>
            <p className="text-[11px] text-[#8d9aae]">
              Monto real depositado/liquidado en la cuenta del cliente por este fideicomiso durante este mes.
            </p>
          </div>

          {/* Bloque 2: Capturas / Vouchers / Liquidación de Pago (OBLIGATORIO) */}
          <div className="p-4 rounded-2xl bg-[#f7f8fb] border border-[#e7ebf1] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-xs font-extrabold text-[#10233f]">
                  2. Capturas, Vouchers o Liquidación de Pago *
                </h4>
                <p className="text-[11px] text-[#8d9aae]">
                  Obligatorio adjuntar al menos 1 evidencia (JPG, PNG, WEBP o PDF).
                </p>
              </div>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  hasComprobantes
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-rose-100 text-rose-700'
                }`}
              >
                {hasComprobantes
                  ? `${totalComprobantesCount} archivo(s)`
                  : 'Obligatorio mín. 1'}
              </span>
            </div>

            {/* Existentes */}
            {existingComprobantes.length > 0 && (
              <div className="space-y-2">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#8d9aae]">
                  Archivos ya guardados este mes
                </p>
                <div className="space-y-2">
                  {existingComprobantes.map((comp) => (
                    <div
                      key={comp.id}
                      className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-white border border-[#e7ebf1]"
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <span className="px-2 py-0.5 rounded-md bg-[#10233f]/10 text-[#10233f] text-[10px] font-bold shrink-0">
                          {comp.tipo}
                        </span>
                        <span className="text-xs font-semibold text-[#17233a] truncate">
                          {comp.nombreArchivo}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <a
                          href={comp.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 rounded-lg bg-[#f7f8fb] border border-[#e7ebf1] hover:border-[#caa344] text-[11px] font-bold text-[#10233f]"
                        >
                          Ver ↗
                        </a>
                        <button
                          type="button"
                          disabled={
                            deletingCompId === comp.id || totalComprobantesCount <= 1
                          }
                          onClick={() => handleDeleteExistingComprobante(comp.id)}
                          title={
                            totalComprobantesCount <= 1
                              ? 'Agrega otro comprobante antes de quitar el último'
                              : 'Eliminar archivo'
                          }
                          className="px-2 py-1 rounded-lg bg-rose-50 text-rose-600 border border-rose-200 text-[11px] font-bold disabled:opacity-40 cursor-pointer"
                        >
                          {deletingCompId === comp.id ? '...' : 'Quitar'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Nuevos en cola */}
            {queuedComprobantes.length > 0 && (
              <div className="space-y-2">
                <p className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
                  Nuevos archivos por subir
                </p>
                <div className="space-y-2">
                  {queuedComprobantes.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-xl bg-amber-50/60 border border-amber-200"
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        {item.previewUrl ? (
                          <img
                            src={item.previewUrl}
                            alt={item.file.name}
                            className="w-9 h-9 rounded-lg object-cover border border-amber-300 shrink-0"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-lg bg-white border border-amber-300 flex items-center justify-center text-[10px] font-bold text-amber-800 shrink-0">
                            PDF
                          </div>
                        )}
                        <span className="text-xs font-semibold text-[#10233f] truncate">
                          {item.file.name}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <select
                          value={item.tipo}
                          onChange={(e) =>
                            handleChangeQueuedTipo(
                              item.id,
                              e.target.value as 'CAPTURA' | 'VOUCHER' | 'LIQUIDACION',
                            )
                          }
                          className="px-2 py-1 rounded-lg bg-white border border-amber-300 text-[11px] font-bold text-[#10233f]"
                        >
                          <option value="CAPTURA">Captura</option>
                          <option value="VOUCHER">Voucher</option>
                          <option value="LIQUIDACION">Liquidación</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => handleRemoveQueued(item.id)}
                          className="px-2 py-1 rounded-lg bg-white border border-rose-200 text-rose-600 text-[11px] font-bold hover:bg-rose-50 cursor-pointer"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <label className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl bg-white border-2 border-dashed border-[#cfd6e2] hover:border-[#caa344] text-xs font-bold text-[#10233f] cursor-pointer transition-colors">
              <svg className="w-4 h-4 text-[#caa344]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span>Adjuntar Captura(s), Voucher(s) o Liquidación (JPG/PNG/PDF)</span>
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,application/pdf,.jpg,.jpeg,.png,.webp,.pdf"
                className="hidden"
                onChange={(e) => {
                  handleAddComprobantes(e.target.files);
                  e.target.value = '';
                }}
              />
            </label>
          </div>

          {/* Bloque 3: Impuesto a la Renta (Opcional en este paso o posterior) */}
          <div className="p-4 rounded-2xl bg-white border border-[#e7ebf1] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-xs font-extrabold text-[#10233f]">
                  3. Impuesto a la Renta (IR) del Mes — Opcional ahora / Subir después
                </h4>
                <p className="text-[11px] text-[#8d9aae]">
                  Constancia o certificado de retención tributaria de SUNAT correspondiente a este fideicomiso.
                </p>
              </div>
              {existingIrUrl || irFile ? (
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">
                  IR Adjunto
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold">
                  Pendiente IR
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-semibold text-[#8d9aae]">
                    Monto Retenido IR ({moneda})
                  </label>
                  <button
                    type="button"
                    onClick={handleCalcularIr5}
                    disabled={!hasValidRendimiento}
                    className="text-[10px] font-bold text-[#caa344] hover:underline disabled:opacity-40 cursor-pointer"
                  >
                    Calcular 5% sobre bruto
                  </button>
                </div>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={montoIr}
                  onChange={(e) => setMontoIr(e.target.value)}
                  placeholder="Ej. 44.76"
                  className="w-full px-3 py-2 bg-[#f7f8fb] border border-[#e7ebf1] rounded-xl text-xs font-mono font-bold text-[#10233f] focus:outline-none focus:border-[#caa344]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#8d9aae] mb-1">
                  % Retención IR
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="50"
                  value={porcentajeRetencion}
                  onChange={(e) => setPorcentajeRetencion(e.target.value)}
                  className="w-full px-3 py-2 bg-[#f7f8fb] border border-[#e7ebf1] rounded-xl text-xs font-mono font-bold text-[#10233f] focus:outline-none focus:border-[#caa344]"
                />
              </div>
            </div>

            {existingIrUrl && !irFile && (
              <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200">
                <span className="text-xs font-semibold text-emerald-900 truncate">
                  📄 {existingIrNombre}
                </span>
                <a
                  href={existingIrUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 rounded-lg bg-emerald-700 text-white text-[11px] font-bold hover:bg-emerald-800 shrink-0"
                >
                  Ver IR PDF ↗
                </a>
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <label className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-[#f7f8fb] border border-[#e7ebf1] hover:border-[#caa344] text-xs font-bold text-[#10233f] cursor-pointer">
                <span>{existingIrUrl || irFile ? 'Reemplazar PDF de IR' : 'Subir PDF de Impuesto a la Renta'}</span>
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0] || null;
                    if (file && file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
                      setError('El documento de Impuesto a la Renta debe ser un PDF.');
                      return;
                    }
                    setError('');
                    setIrFile(file);
                  }}
                />
              </label>
              {irFile && (
                <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex-1 min-w-0">
                  <span className="truncate font-semibold">{irFile.name}</span>
                  <button
                    type="button"
                    onClick={() => setIrFile(null)}
                    className="font-bold text-amber-700 hover:text-amber-950 shrink-0"
                  >
                    ✕
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Observaciones */}
          <div>
            <label className="block text-[11px] font-bold text-[#8d9aae] uppercase tracking-wider mb-1">
              Observaciones Operativas (Opcional)
            </label>
            <textarea
              rows={2}
              value={observaciones}
              onChange={(e) => setObservaciones(e.target.value)}
              placeholder="Ej. Abonado en cuenta BCP el día 15, liquidación confirmada por Corfid..."
              className="w-full px-3 py-2 bg-[#f7f8fb] border border-[#e7ebf1] rounded-xl text-xs font-medium text-[#10233f] focus:outline-none focus:border-[#caa344]"
            />
          </div>
        </form>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-[#e7ebf1] bg-[#f7f8fb] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {activeLiquidacion && (
              <button
                type="button"
                disabled={deletingLiq || saving}
                onClick={handleDeleteLiquidacion}
                className="px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold hover:bg-rose-100 disabled:opacity-50 cursor-pointer"
              >
                {deletingLiq ? 'Eliminando...' : 'Eliminar mes'}
              </button>
            )}
          </div>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-white border border-[#e7ebf1] text-xs font-bold text-[#8d9aae] hover:text-[#10233f] cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={!canSubmit}
              onClick={handleSubmit}
              className="px-5 py-2 rounded-xl bg-[#caa344] hover:bg-[#b8923a] text-white text-xs font-extrabold shadow-md shadow-[#caa344]/25 disabled:opacity-45 disabled:cursor-not-allowed transition-all cursor-pointer"
            >
              {saving
                ? 'Guardando y subiendo...'
                : activeLiquidacion
                  ? 'Actualizar Liquidación / IR'
                  : 'Guardar Liquidación del Mes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
