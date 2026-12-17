'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  api,
  DashboardResumen,
  TramoVencimiento,
} from '@/services/api';
import { ModalInversionistasFideicomiso } from '@/components/ModalInversionistasFideicomiso';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock,
  Coins,
  FileText,
  RefreshCw,
  Trophy,
  Users,
  Wallet,
} from 'lucide-react';

type VencimientoFiltro =
  | 'URGENTES'
  | 'VENCIDA'
  | 'PROX_30'
  | 'PROX_60'
  | 'PROX_90'
  | 'SIN_FECHA';

function formatMoney(amount: number, currency: 'USD' | 'PEN' = 'USD') {
  const symbol = currency === 'PEN' ? 'S/' : '$';
  return `${symbol} ${Number(amount || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function AdminDashboard() {
  const [resumen, setResumen] = useState<DashboardResumen | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [filtroVenc, setFiltroVenc] = useState<VencimientoFiltro>('URGENTES');
  const [isAdmin, setIsAdmin] = useState(false);
  const [selectedFidModal, setSelectedFidModal] = useState<{ id: string; nombre: string } | null>(null);

  useEffect(() => {
    try {
      const session = localStorage.getItem('userSession');
      if (session) {
        const parsed = JSON.parse(session);
        setIsAdmin(String(parsed?.rol || '').toLowerCase() === 'admin');
      }
    } catch {
      setIsAdmin(false);
    }
  }, []);

  const loadDashboard = async (isManual = false) => {
    try {
      if (isManual) setRefreshing(true);
      else setLoading(true);
      setError('');
      const data = await api.obtenerDashboardResumen();
      setResumen(data);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || 'Error al cargar métricas del panel principal.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const filteredVencimientos = useMemo(() => {
    if (!resumen) return [];
    const items = resumen.vencimientos.items;
    if (filtroVenc === 'URGENTES') {
      return items.filter((i) => i.tramo === 'VENCIDA' || i.tramo === 'PROX_30');
    }
    return items.filter((i) => i.tramo === filtroVenc);
  }, [resumen, filtroVenc]);

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center py-28">
        <div className="flex items-center gap-3 px-5 py-3 bg-white border border-[#e7ebf1] rounded-2xl shadow-xs">
          <RefreshCw className="w-5 h-5 animate-spin text-[#caa344]" />
          <span className="text-sm font-medium text-[#8d9aae]">Cargando métricas del panel...</span>
        </div>
      </div>
    );
  }

  if (error || !resumen) {
    return (
      <div className="bg-white border border-red-200 rounded-2xl p-8 text-center space-y-3 max-w-lg mx-auto mt-12">
        <p className="text-sm font-semibold text-red-700">{error || 'No se pudo cargar el resumen.'}</p>
        <button
          type="button"
          onClick={() => loadDashboard(true)}
          className="px-4 py-2 rounded-xl bg-[#caa344] hover:bg-[#b8923a] text-white text-xs font-bold cursor-pointer"
        >
          Reintentar
        </button>
      </div>
    );
  }

  const { expedientes, cartera, ampliaciones, vencimientos } = resumen;
  const vr = vencimientos.resumen;
  const urgentesCount = vr.vencidas.count + vr.proximos30.count;

  const usdPct = cartera.monedas?.usd?.porcentaje ?? 0;
  const penPct = cartera.monedas?.pen?.porcentaje ?? 0;
  const hasMonedaData =
    (cartera.monedas?.usd?.inversiones ?? 0) + (cartera.monedas?.pen?.inversiones ?? 0) > 0;

  // Parámetros para Donut SVG nítido
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const usdStroke = hasMonedaData ? (usdPct / 100) * circumference : 0;
  const penStroke = hasMonedaData ? (penPct / 100) * circumference : 0;

  const maxInversoresFid = Math.max(
    1,
    ...cartera.distribucionFideicomisos.map((f) => f.inversionistasCount),
  );
  const maxTopEq = Math.max(
    1,
    ...(cartera.topInversionistas?.map((t) => t.montoEquivalenteUSD) ?? [1]),
  );

  const getTramoBadge = (tramo: TramoVencimiento, dias: number | null) => {
    switch (tramo) {
      case 'VENCIDA':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-red-50 border border-red-200 text-red-700">
            <AlertTriangle className="w-3 h-3" />
            Vencido ({Math.abs(dias ?? 0)}d)
          </span>
        );
      case 'PROX_30':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 border border-amber-200 text-amber-700">
            <Clock className="w-3 h-3" />
            {dias === 0 ? 'Vence hoy' : `En ${dias}d`}
          </span>
        );
      case 'PROX_60':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-50 border border-blue-200 text-blue-700">
            En {dias}d
          </span>
        );
      case 'PROX_90':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 border border-emerald-200 text-emerald-700">
            En {dias}d
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#f7f8fb] border border-[#e7ebf1] text-[#8d9aae]">
            Sin fecha
          </span>
        );
    }
  };

  const filtroTabs: Array<{ key: VencimientoFiltro; label: string; count: number }> = [
    { key: 'URGENTES', label: 'Urgentes', count: urgentesCount },
    { key: 'VENCIDA', label: 'Vencidas', count: vr.vencidas.count },
    { key: 'PROX_30', label: '30 días', count: vr.proximos30.count },
    { key: 'PROX_60', label: '60 días', count: vr.proximos60.count },
    { key: 'PROX_90', label: '90 días', count: vr.proximos90.count },
    { key: 'SIN_FECHA', label: 'Sin fecha', count: vr.sinFecha.count },
  ];

  return (
    <div className="max-w-[1440px] mx-auto space-y-6 pb-12">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#10233f] tracking-tight">
            Resumen General
          </h1>
          <p className="text-sm text-[#8d9aae] mt-1">
            Panorama ejecutivo de fideicomisos, monedas de inversión, principales clientes y vencimientos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => loadDashboard(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 bg-white hover:bg-[#f7f8fb] border border-[#e7ebf1] hover:border-[#caa344] rounded-xl text-xs font-semibold text-[#17233a] transition-all cursor-pointer shadow-xs disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-[#caa344]' : 'text-[#8d9aae]'}`} />
            <span>Actualizar</span>
          </button>

          <Link
            href="/admin/expedientes"
            className="inline-flex items-center gap-2 py-2.5 px-4 rounded-xl bg-[#caa344] hover:bg-[#b8923a] text-white font-bold text-xs transition-all shadow-xs cursor-pointer"
          >
            <span>Ver Expedientes</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* FILA 1: 4 KPIs PRINCIPALES (LIMPIOS Y BALANCEADOS) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* KPI 1: Capital en Dólares */}
        <div className="bg-white border border-[#e7ebf1] rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#8d9aae]">
              Capital en Dólares
            </span>
            <span className="w-8 h-8 rounded-xl bg-[#10233f]/5 text-[#10233f] flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-[#10233f] tabular-nums tracking-tight">
              {formatMoney(cartera.totalInvertidoUSD, 'USD')}
            </span>
          </div>
          <div className="mt-3 pt-3 border-t border-[#e7ebf1] flex items-center justify-between text-xs text-[#8d9aae]">
            <span>{cartera.monedas?.usd?.inversionistas ?? 0} inversionistas</span>
            <span className="font-bold text-[#10233f]">{usdPct}% cartera</span>
          </div>
        </div>

        {/* KPI 2: Capital en Soles */}
        <div className="bg-white border border-[#e7ebf1] rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#8d9aae]">
              Capital en Soles
            </span>
            <span className="w-8 h-8 rounded-xl bg-[#caa344]/15 text-[#caa344] flex items-center justify-center">
              <Coins className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-[#caa344] tabular-nums tracking-tight">
              {formatMoney(cartera.totalInvertidoPEN, 'PEN')}
            </span>
          </div>
          <div className="mt-3 pt-3 border-t border-[#e7ebf1] flex items-center justify-between text-xs text-[#8d9aae]">
            <span>{cartera.monedas?.pen?.inversionistas ?? 0} inversionistas</span>
            <span className="font-bold text-[#caa344]">{penPct}% cartera</span>
          </div>
        </div>

        {/* KPI 3: Inversionistas y Fideicomisos */}
        <div className="bg-white border border-[#e7ebf1] rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#8d9aae]">
              Inversionistas Activos
            </span>
            <span className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-[#10233f] tabular-nums">
              {cartera.inversionistasActivos}
            </span>
            <span className="text-xs font-medium text-[#8d9aae]">
              en {cartera.distribucionFideicomisos.length} fideicomisos
            </span>
          </div>
          <div className="mt-3 pt-3 border-t border-[#e7ebf1] flex items-center justify-between text-xs text-[#8d9aae]">
            <span>{cartera.totalInversiones} colocaciones</span>
            <span className="font-semibold text-[#17233a]">{ampliaciones.total} ampliaciones</span>
          </div>
        </div>

        {/* KPI 4: Expedientes Onboarding */}
        <div className="bg-white border border-[#e7ebf1] rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#8d9aae]">
              Expedientes Onboarding
            </span>
            <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-[#10233f] tabular-nums">
              {expedientes.total}
            </span>
            <span className="text-xs font-medium text-emerald-700">
              {expedientes.aprobadas} aprobados
            </span>
          </div>
          <div className="mt-3 pt-3 border-t border-[#e7ebf1] flex items-center gap-3 text-xs">
            <span className="text-amber-600 font-semibold">{expedientes.pendientes} pend.</span>
            <span className="text-orange-600 font-semibold">{expedientes.enRevision} en rev.</span>
          </div>
        </div>
      </div>

      {/* FILA 2: FIDEICOMISOS (INVERSORES + CAPITAL USD/PEN) + DONUT DE MONEDA */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* IZQUIERDA (7/12): FIDEICOMISOS UNIFICADOS (MIEMBROS + USD + PEN) */}
        <div className="xl:col-span-7 bg-white border border-[#e7ebf1] rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-[#e7ebf1]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#caa344]/10 text-[#caa344] flex items-center justify-center shrink-0">
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-[#10233f]">
                    Fideicomisos: Inversores y Capital
                  </h2>
                  <p className="text-xs text-[#8d9aae]">
                    Cantidad de inversionistas participantes y monto colocado por moneda en cada fideicomiso.
                  </p>
                </div>
              </div>

              <Link
                href="/admin/fideicomisos"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#caa344] hover:underline shrink-0"
              >
                <span>Administrar</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {cartera.distribucionFideicomisos.length === 0 ? (
              <div className="py-14 text-center text-xs text-[#8d9aae]">
                No hay fideicomisos activos registrados todavía.
              </div>
            ) : (
              <>
                {/* Vista Tarjetas Móvil */}
                <div className="mt-4 space-y-3 md:hidden">
                  {cartera.distribucionFideicomisos.map((fid) => {
                    const barPct = Math.round((fid.inversionistasCount / maxInversoresFid) * 100);
                    return (
                      <div
                        key={fid.fideicomisoId}
                        onClick={() => {
                          if (isAdmin) {
                            setSelectedFidModal({ id: fid.fideicomisoId, nombre: fid.nombre });
                          }
                        }}
                        className={`p-3.5 rounded-2xl bg-[#f7f8fb] border border-[#e7ebf1] space-y-2.5 ${
                          isAdmin ? 'hover:border-[#caa344] cursor-pointer transition-all' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="font-bold text-[#10233f] text-sm truncate">{fid.nombre}</div>
                            <span className="text-[11px] text-[#8d9aae]">
                              {fid.inversionesCount} {fid.inversionesCount === 1 ? 'operación' : 'operaciones'}
                            </span>
                          </div>
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-[#e7ebf1] text-[#10233f] text-xs font-extrabold tabular-nums shrink-0">
                            <Users className="w-3 h-3 text-[#caa344]" />
                            {fid.inversionistasCount}
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-white border border-[#e7ebf1] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#10233f]"
                            style={{ width: `${fid.inversionistasCount > 0 ? Math.max(10, barPct) : 0}%` }}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2 pt-1 text-xs font-mono">
                          <div className="bg-white rounded-xl px-2.5 py-1.5 border border-[#e7ebf1]">
                            <span className="block text-[9px] text-[#8d9aae] uppercase font-sans">Dólares (USD)</span>
                            <span className="font-bold text-[#10233f]">
                              {fid.montoUSD > 0 ? formatMoney(fid.montoUSD, 'USD') : '—'}
                            </span>
                          </div>
                          <div className="bg-white rounded-xl px-2.5 py-1.5 border border-[#e7ebf1]">
                            <span className="block text-[9px] text-[#8d9aae] uppercase font-sans">Soles (PEN)</span>
                            <span className="font-bold text-[#caa344]">
                              {fid.montoPEN > 0 ? formatMoney(fid.montoPEN, 'PEN') : '—'}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Vista Tabla Escritorio */}
                <div className="hidden md:block mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="text-[11px] uppercase tracking-wider text-[#8d9aae] border-b border-[#e7ebf1]">
                        <th className="py-3 pr-4 font-semibold">Fideicomiso</th>
                        <th className="py-3 px-3 font-semibold text-center">Inversores</th>
                        <th className="py-3 px-3 font-semibold text-right">Dólares (USD)</th>
                        <th className="py-3 pl-3 font-semibold text-right">Soles (PEN)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e7ebf1]">
                      {cartera.distribucionFideicomisos.map((fid) => {
                        const barPct = Math.round((fid.inversionistasCount / maxInversoresFid) * 100);
                        return (
                          <tr
                            key={fid.fideicomisoId}
                            onClick={() => {
                              if (isAdmin) {
                                setSelectedFidModal({ id: fid.fideicomisoId, nombre: fid.nombre });
                              }
                            }}
                            className={`hover:bg-[#f7f8fb]/60 transition-colors ${isAdmin ? 'cursor-pointer group' : ''}`}
                          >
                            <td className="py-3.5 pr-4 min-w-[180px]">
                              <div className={`font-bold text-[#10233f] text-sm ${isAdmin ? 'group-hover:text-[#caa344] transition-colors' : ''}`}>
                                {fid.nombre}
                              </div>
                              <div className="mt-1.5 flex items-center gap-2">
                                <div className="h-1.5 w-28 rounded-full bg-[#f7f8fb] border border-[#e7ebf1] overflow-hidden">
                                  <div
                                    className="h-full rounded-full bg-[#10233f]"
                                    style={{ width: `${fid.inversionistasCount > 0 ? Math.max(10, barPct) : 0}%` }}
                                  />
                                </div>
                                <span className="text-[10px] text-[#8d9aae]">
                                  {fid.inversionesCount} {fid.inversionesCount === 1 ? 'operación' : 'operaciones'}
                                </span>
                              </div>
                            </td>
                            <td className="py-3.5 px-3 text-center">
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#f7f8fb] border border-[#e7ebf1] text-[#10233f] font-extrabold tabular-nums">
                                <Users className="w-3 h-3 text-[#caa344]" />
                                {fid.inversionistasCount}
                              </span>
                            </td>
                            <td className="py-3.5 px-3 text-right font-mono font-bold text-[#10233f] tabular-nums whitespace-nowrap">
                              {fid.montoUSD > 0 ? (
                                formatMoney(fid.montoUSD, 'USD')
                              ) : (
                                <span className="text-[#8d9aae] font-normal">—</span>
                              )}
                            </td>
                            <td className="py-3.5 pl-3 text-right font-mono font-bold text-[#caa344] tabular-nums whitespace-nowrap">
                              {fid.montoPEN > 0 ? (
                                formatMoney(fid.montoPEN, 'PEN')
                              ) : (
                                <span className="text-[#8d9aae] font-normal">—</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>

          {cartera.distribucionFideicomisos.length > 0 && (
            <div className="mt-4 pt-4 border-t border-[#e7ebf1] flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="text-[#8d9aae]">
                Mostrando <strong className="text-[#10233f]">{cartera.distribucionFideicomisos.length}</strong> fideicomisos activos
              </span>
              <div className="flex flex-wrap items-center gap-4 font-mono">
                <span className="font-bold text-[#10233f]">
                  {formatMoney(cartera.totalInvertidoUSD, 'USD')}
                </span>
                <span className="font-bold text-[#caa344]">
                  {formatMoney(cartera.totalInvertidoPEN, 'PEN')}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* DERECHA (5/12): COMPOSICIÓN POR MONEDA (DÓLARES VS SOLES) */}
        <div className="xl:col-span-5 bg-white border border-[#e7ebf1] rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xs flex flex-col justify-between space-y-5">
          <div className="flex items-center gap-2.5 pb-4 border-b border-[#e7ebf1]">
            <div className="w-9 h-9 rounded-xl bg-[#10233f]/5 text-[#10233f] flex items-center justify-center shrink-0">
              <Coins className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#10233f]">
                Composición por Moneda
              </h2>
              <p className="text-xs text-[#8d9aae]">
                Proporción invertida en Dólares vs Soles (ref. S/ 3.75)
              </p>
            </div>
          </div>

          {/* Donut SVG nítido */}
          <div className="flex items-center justify-center py-2">
            <div className="relative w-44 h-44 flex items-center justify-center">
              <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="#f1f4f9"
                  strokeWidth="18"
                />
                {hasMonedaData && usdStroke > 0 && (
                  <circle
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke="#10233f"
                    strokeWidth="18"
                    strokeDasharray={`${usdStroke} ${circumference}`}
                    strokeLinecap="butt"
                  />
                )}
                {hasMonedaData && penStroke > 0 && (
                  <circle
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke="#caa344"
                    strokeWidth="18"
                    strokeDasharray={`${penStroke} ${circumference}`}
                    strokeDashoffset={-usdStroke}
                    strokeLinecap="butt"
                  />
                )}
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#8d9aae]">
                  Cartera
                </span>
                <span className="text-2xl font-black text-[#10233f] tabular-nums leading-tight mt-0.5">
                  {cartera.totalInversiones}
                </span>
                <span className="text-[11px] text-[#8d9aae]">
                  {cartera.totalInversiones === 1 ? 'inversión' : 'inversiones'}
                </span>
              </div>
            </div>
          </div>

          {/* Desglose USD y PEN */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-3">
            <div className="p-3.5 rounded-2xl bg-[#f7f8fb] border border-[#e7ebf1] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-3.5 h-3.5 rounded-full bg-[#10233f] shrink-0" />
                <div>
                  <span className="block text-xs font-bold text-[#10233f]">Dólares (USD)</span>
                  <span className="text-[11px] text-[#8d9aae]">
                    {cartera.monedas?.usd?.inversionistas ?? 0} invs. • {cartera.monedas?.usd?.inversiones ?? 0} op.
                  </span>
                </div>
              </div>
              <div className="text-right shrink-0">
                <span className="block text-sm font-mono font-extrabold text-[#10233f] tabular-nums">
                  {formatMoney(cartera.monedas?.usd?.monto ?? 0, 'USD')}
                </span>
                <span className="text-[11px] font-bold text-[#10233f]">{usdPct}%</span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#f7f8fb] border border-[#e7ebf1] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-3.5 h-3.5 rounded-full bg-[#caa344] shrink-0" />
                <div>
                  <span className="block text-xs font-bold text-[#10233f]">Soles (PEN)</span>
                  <span className="text-[11px] text-[#8d9aae]">
                    {cartera.monedas?.pen?.inversionistas ?? 0} invs. • {cartera.monedas?.pen?.inversiones ?? 0} op.
                  </span>
                </div>
              </div>
              <div className="text-right shrink-0">
                <span className="block text-sm font-mono font-extrabold text-[#caa344] tabular-nums">
                  {formatMoney(cartera.monedas?.pen?.monto ?? 0, 'PEN')}
                </span>
                <span className="text-[11px] font-bold text-[#caa344]">{penPct}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* FILA 3: TOP 5 INVERSIONISTAS + VENCIMIENTOS DE FIDEICOMISOS */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* IZQUIERDA (5/12): TOP 5 INVERSIONISTAS EN GENERAL */}
        <div className="xl:col-span-5 bg-white border border-[#e7ebf1] rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xs flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-4 border-b border-[#e7ebf1]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#caa344]/15 text-[#caa344] flex items-center justify-center shrink-0">
                  <Trophy className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-[#10233f]">
                    Top 5 Inversionistas
                  </h2>
                  <p className="text-xs text-[#8d9aae]">
                    Clientes con mayor capital acumulado entre todos los fideicomisos
                  </p>
                </div>
              </div>
            </div>

            {!cartera.topInversionistas || cartera.topInversionistas.length === 0 ? (
              <div className="py-12 text-center text-xs text-[#8d9aae]">
                Aún no hay inversiones registradas.
              </div>
            ) : (
              <div className="space-y-3">
                {cartera.topInversionistas.map((inv, idx) => {
                  const weightPct = Math.round((inv.montoEquivalenteUSD / maxTopEq) * 100);
                  return (
                    <Link
                      key={inv.fichaMadreId}
                      href={`/admin/expedientes/${inv.fichaMadreId}`}
                      className="block p-3.5 rounded-2xl bg-[#f7f8fb] hover:bg-white border border-[#e7ebf1] hover:border-[#caa344] transition-all group"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-black shrink-0 ${
                              idx === 0
                                ? 'bg-[#caa344] text-white shadow-xs'
                                : idx === 1
                                  ? 'bg-[#10233f] text-white'
                                  : 'bg-white border border-[#e7ebf1] text-[#17233a]'
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <div className="min-w-0">
                            <span className="block text-sm font-bold text-[#10233f] group-hover:text-[#caa344] truncate">
                              {inv.nombre}
                            </span>
                            <span className="block text-[11px] text-[#8d9aae] truncate">
                              {inv.fideicomisosCount}{' '}
                              {inv.fideicomisosCount === 1 ? 'fideicomiso' : 'fideicomisos'} (
                              {inv.fideicomisos.join(', ')})
                            </span>
                          </div>
                        </div>

                        <div className="text-right shrink-0 font-mono tabular-nums">
                          {inv.montoUSD > 0 && (
                            <span className="block text-xs font-extrabold text-[#10233f]">
                              {formatMoney(inv.montoUSD, 'USD')}
                            </span>
                          )}
                          {inv.montoPEN > 0 && (
                            <span className="block text-xs font-extrabold text-[#caa344]">
                              {formatMoney(inv.montoPEN, 'PEN')}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mt-2.5 h-1.5 w-full rounded-full bg-white border border-[#e7ebf1] overflow-hidden">
                        <div
                          className={`h-full rounded-full ${idx === 0 ? 'bg-[#caa344]' : 'bg-[#10233f]/75'}`}
                          style={{ width: `${Math.max(8, weightPct)}%` }}
                        />
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* DERECHA (7/12): VENCIMIENTOS DE INVERSIONES */}
        <div className="xl:col-span-7 bg-white border border-[#e7ebf1] rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xs flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-[#e7ebf1]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <CalendarClock className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-[#10233f]">
                    Vencimientos en Fideicomisos
                  </h2>
                  <p className="text-xs text-[#8d9aae]">
                    {vencimientos.personasUrgentes}{' '}
                    {vencimientos.personasUrgentes === 1 ? 'inversionista' : 'inversionistas'} con vencimiento ≤30 días o vencido
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-[11px] font-semibold">
                <span className="px-2.5 py-1 rounded-lg bg-[#f7f8fb] border border-[#e7ebf1] text-[#17233a]">
                  Sin cronograma: <strong>{cartera.sinCronograma}</strong>
                </span>
              </div>
            </div>

            {/* Tabs compactos */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {filtroTabs.map((tab) => {
                const active = filtroVenc === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setFiltroVenc(tab.key)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 border ${
                      active
                        ? 'bg-[#10233f] text-white border-[#10233f]'
                        : 'bg-[#f7f8fb] text-[#8d9aae] border-[#e7ebf1] hover:text-[#17233a]'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono ${
                        active ? 'bg-[#caa344] text-white' : 'bg-white text-[#17233a] border border-[#e7ebf1]'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {filteredVencimientos.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#e7ebf1] bg-[#f7f8fb] py-12 px-6 text-center space-y-1">
                <CheckCircle2 className="w-7 h-7 text-emerald-600 mx-auto mb-2" />
                <p className="text-sm font-semibold text-[#10233f]">Sin vencimientos en este tramo</p>
                <p className="text-xs text-[#8d9aae]">
                  No hay inversiones registradas para el filtro seleccionado.
                </p>
              </div>
            ) : (
              <>
                {/* Vista Tarjetas Móvil */}
                <div className="space-y-3 md:hidden">
                  {filteredVencimientos.slice(0, 6).map((item) => (
                    <div key={item.id} className="p-3.5 rounded-2xl bg-[#f7f8fb] border border-[#e7ebf1] space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-bold text-[#10233f] text-sm truncate">{item.inversionistaNombre}</div>
                          <div className="text-[11px] text-[#8d9aae] font-mono">{item.codigoExpediente}</div>
                        </div>
                        {getTramoBadge(item.tramo, item.diasRestantes)}
                      </div>
                      <div className="flex items-center justify-between gap-2 text-xs pt-1 border-t border-[#e7ebf1]/80">
                        <div className="min-w-0">
                          <span className="font-semibold text-[#17233a] block truncate">{item.fideicomisoNombre}</span>
                          <span className="text-[10px] font-mono text-[#8d9aae]">{item.vencimientoRaw || 'Sin fecha'}</span>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="font-mono font-bold text-[#10233f] block">
                            {formatMoney(item.monto, item.moneda === 'PEN' ? 'PEN' : 'USD')}
                          </span>
                          <Link
                            href={`/admin/expedientes/${item.fichaMadreId}`}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#caa344] hover:underline mt-0.5"
                          >
                            <span>Ver</span>
                            <ArrowRight className="w-3 h-3" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Vista Tabla Escritorio */}
                <div className="hidden md:block overflow-x-auto rounded-2xl border border-[#e7ebf1]">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#f7f8fb] text-[#8d9aae] uppercase tracking-wider font-semibold border-b border-[#e7ebf1]">
                      <tr>
                        <th className="py-3 px-4">Inversionista</th>
                        <th className="py-3 px-3">Fideicomiso</th>
                        <th className="py-3 px-3 text-right">Monto</th>
                        <th className="py-3 px-3">Plazo</th>
                        <th className="py-3 px-4 text-right"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e7ebf1] text-[#17233a]">
                      {filteredVencimientos.slice(0, 6).map((item) => (
                        <tr key={item.id} className="hover:bg-[#f7f8fb]/70 transition-colors">
                          <td className="py-3 px-4">
                            <div className="font-bold text-[#10233f]">{item.inversionistaNombre}</div>
                            <div className="text-[11px] text-[#8d9aae] font-mono">
                              {item.codigoExpediente}
                            </div>
                          </td>
                          <td className="py-3 px-3 font-semibold text-[#17233a]">
                            <div>{item.fideicomisoNombre}</div>
                            <div className="text-[10px] font-mono text-[#8d9aae]">
                              {item.vencimientoRaw || 'Sin fecha'}
                            </div>
                          </td>
                          <td className="py-3 px-3 text-right font-mono font-bold text-[#10233f] tabular-nums whitespace-nowrap">
                            {formatMoney(item.monto, item.moneda === 'PEN' ? 'PEN' : 'USD')}
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            {getTramoBadge(item.tramo, item.diasRestantes)}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <Link
                              href={`/admin/expedientes/${item.fichaMadreId}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-[#e7ebf1] hover:border-[#caa344] text-[#17233a] hover:text-[#caa344] font-semibold transition-all"
                            >
                              <span>Ver</span>
                              <ArrowRight className="w-3 h-3" />
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {isAdmin && (
        <ModalInversionistasFideicomiso
          isOpen={Boolean(selectedFidModal)}
          fideicomisoId={selectedFidModal?.id ?? null}
          fideicomisoNombreFallback={selectedFidModal?.nombre}
          onClose={() => setSelectedFidModal(null)}
        />
      )}
    </div>
  );
}
