import { ArrowRight, CheckCircle2, Clock, ShieldCheck } from "lucide-react";
import { HERO_IMAGE_PATH } from "../config";
import type { UrlLeadContext } from "../types";
import { ItiersLogo } from "./ItiersLogo";

interface WelcomeViewProps {
  leadContext: UrlLeadContext;
  onStart: () => void;
}

export function WelcomeView({ leadContext, onStart }: WelcomeViewProps) {
  const customGreeting = leadContext.empresa
    ? `Diagnóstico preparado para ${leadContext.empresa}`
    : leadContext.nombre
      ? `Hola ${leadContext.nombre} · Itiers Flota`
      : "Itiers Flota · Telemetría & Operaciones";

  return (
    <div className="min-h-[100svh] flex flex-col bg-[#0B1117] text-white">
      <header className="w-full bg-white text-[#4D4D4D] border-b border-[#4D4D4D]/10">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-4 flex items-center justify-between gap-4">
          <ItiersLogo size="md" />
          <span className="text-xs sm:text-sm font-medium text-[#4D4D4D]/75 whitespace-nowrap shrink-0">
            Itiers Flota · Datos claros
          </span>
        </div>
      </header>

      <main className="flex-1 w-full flex items-center">
        <div className="w-full max-w-6xl mx-auto px-5 sm:px-8 py-8 sm:py-12 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <section className="lg:col-span-7 flex flex-col items-start animate-step-in">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#38BDF8]/12 border border-[#38BDF8]/30 text-[#38BDF8] text-xs font-semibold tracking-wide uppercase mb-5">
                {customGreeting}
              </span>

              <h1 className="text-[clamp(1.75rem,3.6vw,2.85rem)] leading-[1.12] font-bold tracking-[-0.025em] text-white text-balance mb-5">
                Descubrí en 2 minutos tu nivel de madurez de datos y qué{" "}
                <span className="text-[#FF4F00]">3 frenos</span> están
                impactando en tu empresa para ser más competitiva hoy.
              </h1>

              <p className="text-base sm:text-lg leading-relaxed text-slate-300 max-w-[56ch] mb-7">
                Calcular el costo exacto de cada servicio exige cruzar
                telemetría, mantenimiento y costos. Respondé 10 preguntas rápidas
                y llevate un diagnóstico claro de tu operación.
              </p>

              <div className="w-full sm:w-auto flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
                <button
                  type="button"
                  onClick={onStart}
                  className="w-full sm:w-auto min-h-[56px] px-8 py-4 rounded-xl bg-[#FF4F00] hover:bg-[#E04600] active:scale-[0.99] text-white text-base sm:text-lg font-semibold inline-flex items-center justify-center gap-2.5 shadow-lg shadow-[#FF4F00]/25 transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Comenzar diagnóstico</span>
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-slate-300/90 mb-7">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#38BDF8]" aria-hidden="true" />
                  10 preguntas · 2 minutos
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck
                    className="w-4 h-4 text-[#38BDF8]"
                    aria-hidden="true"
                  />
                  Sin registro previo para empezar
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2
                    className="w-4 h-4 text-[#38BDF8]"
                    aria-hidden="true"
                  />
                  Resultado inmediato + informe por mail
                </span>
              </div>

              <p className="text-xs sm:text-sm text-slate-400 border-t border-white/10 pt-4 w-full max-w-[56ch]">
                Desarrollado por{" "}
                <strong className="text-white font-semibold">
                  Itiers Flota · Itiers Data Sense
                </strong>{" "}
                · +20 años convirtiendo los datos de tu operación en ventaja
                competitiva.
              </p>
            </section>

            <aside className="lg:col-span-5 animate-fade-in">
              <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-[#0B1117] shadow-2xl">
                <img
                  src={HERO_IMAGE_PATH}
                  alt="Camión de flota industrial con líneas de telemetría y flujo de datos"
                  className="w-full h-[220px] sm:h-[290px] lg:h-auto lg:aspect-[4/3] object-cover object-center block"
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1117]/80 via-transparent to-[#0B1117]/20"
                  aria-hidden="true"
                />
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-slate-200/90">
                  <span className="font-semibold">Sonia Osay</span>
                  <span className="text-slate-300/85">
                    Estrategia de IA · Operaciones y Flotas
                  </span>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>
    </div>
  );
}