'use client';

import React, { useState } from 'react';
import { ExternalLink, FileText, X } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';

export default function PortfolioTable() {
  const { data, loading, totalInvestedUSD, totalInvestedPEN } = usePortal();
  const [previewCronoPdf, setPreviewCronoPdf] = useState<{ title: string; url: string } | null>(null);

  const inversiones = data?.inversiones || [];

  const formattedTotalUSD = totalInvestedUSD.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const formattedTotalPEN = totalInvestedPEN.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-10 bg-gray-100 rounded animate-pulse" />
        <div className="h-16 bg-gray-100 rounded animate-pulse" />
        <div className="h-16 bg-gray-100 rounded animate-pulse" />
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="flex flex-wrap justify-between items-end gap-2 mb-6 sm:mb-10">
        <h3 className="text-xs font-bold text-black uppercase tracking-widest">
          Estructuras Fiduciarias
        </h3>
        <span className="text-xs text-gray-400 font-medium">
          {inversiones.length} {inversiones.length === 1 ? 'Vehículo activo' : 'Vehículos activos'}
        </span>
      </div>

      {/* Vista Tarjetas Móvil */}
      <div className="space-y-4 md:hidden">
        {inversiones.length > 0 ? (
          inversiones.map((inv) => {
            const montoNum = Number(inv.monto) || 0;
            const formattedMonto = montoNum.toLocaleString('en-US', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            });
            const monedaStr = (inv.moneda || 'USD').toUpperCase();
            const isPen = monedaStr === 'PEN';

            return (
              <div key={inv.id} className="p-4 rounded-xl bg-white border border-gray-100 shadow-xs space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-black text-sm truncate">
                        Fideicomiso {inv.fideicomisoNombre}
                      </p>
                      {inv.cronogramaPdfUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewCronoPdf({
                              title: `Cronograma - Fideicomiso ${inv.fideicomisoNombre}`,
                              url: inv.cronogramaPdfUrl!,
                            })
                          }
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#C9A84C]/15 text-[#9a7920] border border-[#C9A84C]/40 text-[10px] font-bold uppercase tracking-wider shrink-0 cursor-pointer"
                        >
                          <FileText size={11} />
                          <span>Cronograma PDF</span>
                        </button>
                      )}
                      {inv.enlaceCronograma && (
                        <a
                          href={inv.enlaceCronograma}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Abrir Cronograma Oficial"
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-gray-500 hover:text-[#C9A84C] transition-colors shrink-0"
                        >
                          <ExternalLink size={13} />
                        </a>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5 line-clamp-2">
                      {inv.patrimonioNombreLargo || 'Bono Titulizado Inmobiliario'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-gray-100 text-xs">
                  <div>
                    <span className="text-[10px] text-gray-400 uppercase tracking-wider block">Gestor</span>
                    <span className="text-gray-600 font-medium">{inv.emisorFiduciario || 'Coril / Corfid'}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 uppercase tracking-wider block">Tasa Anual</span>
                    <span className="text-black font-semibold">{inv.tasaInteres || '10.00%'}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 uppercase tracking-wider block">Vencimiento</span>
                    <span className="text-gray-600">{inv.vencimiento || '28/01/2027'}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-gray-400 uppercase tracking-wider block">Capital</span>
                    <span className="font-semibold text-black text-sm">
                      <span className={`text-[10px] mr-1 ${isPen ? 'text-[#C9A84C]' : 'text-gray-400'}`}>{monedaStr}</span>
                      {formattedMonto}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="p-4 rounded-xl bg-white border border-gray-100 text-xs text-gray-400 text-center">
            Sin vehículos activos asignados.
          </div>
        )}

        {/* Total Móvil */}
        <div className="pt-4 border-t-2 border-black flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-black uppercase tracking-widest">
            Exposición Total
          </span>
          <div className="text-right">
            {inversiones.length > 0 ? (
              <>
                {totalInvestedUSD > 0 && (
                  <div className="text-lg font-light text-black">
                    <span className="text-xs text-gray-400 mr-1">USD</span>
                    {formattedTotalUSD}
                  </div>
                )}
                {totalInvestedPEN > 0 && (
                  <div className="text-base font-light text-gray-800">
                    <span className="text-[11px] text-[#C9A84C] font-semibold mr-1">PEN</span>
                    {formattedTotalPEN}
                  </div>
                )}
              </>
            ) : (
              <span className="text-lg font-light text-black">$ 220,000.00</span>
            )}
          </div>
        </div>
      </div>

      {/* Vista Tabla Escritorio */}
      <div className="hidden md:block w-full overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b-2 border-black">
              <th className="pb-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                Proyecto / Vehículo
              </th>
              <th className="pb-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                Gestor Fiduciario
              </th>
              <th className="pb-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center">
                Tasa Anual
              </th>
              <th className="pb-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center">
                Vencimiento
              </th>
              <th className="pb-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-right">
                Capital / Moneda
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {inversiones.length > 0 ? (
              inversiones.map((inv) => {
                const montoNum = Number(inv.monto) || 0;
                const formattedMonto = montoNum.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                });
                const monedaStr = (inv.moneda || 'USD').toUpperCase();
                const isPen = monedaStr === 'PEN';

                return (
                  <tr key={inv.id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="py-6">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-black">
                          Fideicomiso {inv.fideicomisoNombre}
                        </p>
                        {inv.cronogramaPdfUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewCronoPdf({
                                title: `Cronograma - Fideicomiso ${inv.fideicomisoNombre}`,
                                url: inv.cronogramaPdfUrl!,
                              })
                            }
                            title="Ver Cronograma en PDF"
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#C9A84C]/15 text-[#9a7920] border border-[#C9A84C]/40 hover:bg-[#C9A84C] hover:text-white text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                          >
                            <FileText size={11} />
                            <span>Ver PDF</span>
                          </button>
                        )}
                        {inv.enlaceCronograma && (
                          <a
                            href={inv.enlaceCronograma}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Abrir Cronograma Oficial (Enlace)"
                            className="text-gray-400 hover:text-[#C9A84C] transition-colors"
                          >
                            <ExternalLink size={13} />
                          </a>
                        )}
                      </div>
                      <p className="text-xs text-gray-400 mt-1">
                        {inv.patrimonioNombreLargo || 'Bono Titulizado Inmobiliario'}
                      </p>
                    </td>

                    <td className="py-6 text-sm text-gray-500">
                      {inv.emisorFiduciario || 'Coril / Corfid'}
                    </td>

                    <td className="py-6 text-sm font-medium text-black text-center bg-gray-50/30 group-hover:bg-white">
                      {inv.tasaInteres || '10.00%'}
                    </td>

                    <td className="py-6 text-sm text-gray-500 text-center">
                      {inv.vencimiento || '28/01/2027'}
                    </td>

                    <td className="py-6 text-right">
                      <div className="flex items-baseline justify-end space-x-1.5">
                        <span className={`text-[11px] font-bold uppercase tracking-wider ${isPen ? 'text-[#C9A84C]' : 'text-gray-400'}`}>
                          {monedaStr}
                        </span>
                        <span className="text-lg font-medium text-black">
                          {formattedMonto}
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              /* Demostración si aún no tiene inversiones */
              <>
                <tr className="hover:bg-gray-50/50 transition-colors group">
                  <td className="py-6">
                    <p className="font-semibold text-black">Fideicomiso URBANIZA</p>
                    <p className="text-xs text-gray-400 mt-1">Bono Titulizado Inmobiliario</p>
                  </td>
                  <td className="py-6 text-sm text-gray-500">Coril / Corfid</td>
                  <td className="py-6 text-sm font-medium text-black text-center bg-gray-50/30 group-hover:bg-white">10.00%</td>
                  <td className="py-6 text-sm text-gray-500 text-center">28/01/2027</td>
                  <td className="py-6 text-lg font-medium text-black text-right">
                    <span className="text-xs text-gray-400 mr-1.5">USD</span>150,000.00
                  </td>
                </tr>
                <tr className="hover:bg-gray-50/50 transition-colors group">
                  <td className="py-6">
                    <p className="font-semibold text-black">Fideicomiso GRAZZIA</p>
                    <p className="text-xs text-gray-400 mt-1">Bono Titulizado Inmobiliario</p>
                  </td>
                  <td className="py-6 text-sm text-gray-500">Coril / Corfid</td>
                  <td className="py-6 text-sm font-medium text-black text-center bg-gray-50/30 group-hover:bg-white">9.00%</td>
                  <td className="py-6 text-sm text-gray-500 text-center">27/02/2027</td>
                  <td className="py-6 text-lg font-medium text-black text-right">
                    <span className="text-xs text-gray-400 mr-1.5">USD</span>70,000.00
                  </td>
                </tr>
              </>
            )}
          </tbody>

          <tfoot>
            <tr className="border-t-2 border-black">
              <td colSpan={3} className="py-6 text-[11px] font-bold text-black uppercase tracking-widest">
                Exposición Total Fiduciaria
              </td>
              <td colSpan={2} className="py-6 text-right">
                {inversiones.length > 0 ? (
                  <div className="flex flex-col items-end">
                    {totalInvestedUSD > 0 && (
                      <div className="text-2xl font-light text-black">
                        <span className="text-base text-gray-400 font-normal mr-1.5">USD</span>
                        {formattedTotalUSD}
                      </div>
                    )}
                    {totalInvestedPEN > 0 && (
                      <div className="text-xl font-light text-gray-800 mt-0.5">
                        <span className="text-xs text-[#C9A84C] font-semibold mr-1.5">PEN</span>
                        {formattedTotalPEN}
                      </div>
                    )}
                  </div>
                ) : (
                  <span className="text-2xl font-light text-black">$ 220,000.00</span>
                )}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Modal Visor de Cronograma PDF */}
      {previewCronoPdf && (
        <div className="fixed inset-0 z-[90] bg-black/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-6">
          <div className="w-full max-w-4xl h-[86vh] bg-white rounded-2xl border border-gray-200 shadow-2xl flex flex-col overflow-hidden">
            <div className="px-4 sm:px-6 py-3.5 border-b border-gray-100 flex items-center justify-between gap-3 bg-[#FAFAFA]">
              <h4 className="text-sm font-serif text-black truncate">
                {previewCronoPdf.title}
              </h4>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={previewCronoPdf.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded bg-[#C9A84C] text-white text-[10px] font-bold uppercase tracking-wider hover:bg-[#b0923f] transition-colors"
                >
                  Abrir PDF ↗
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewCronoPdf(null)}
                  className="p-1.5 rounded border border-gray-200 text-gray-500 hover:text-black cursor-pointer"
                  aria-label="Cerrar"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
            <iframe
              src={previewCronoPdf.url}
              title={previewCronoPdf.title}
              className="w-full flex-1 bg-gray-50"
            />
          </div>
        </div>
      )}
    </div>
  );
}
