import { useState, type FormEvent } from "react";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Mail,
  MessageCircle,
} from "lucide-react";
import { WHATSAPP_NUMBER } from "../config";
import { MAX_SCORE } from "../data/assessment";
import type {
  ContactSubmission,
  DiagnosticRecord,
  UrlLeadContext,
} from "../types";
import { getMaturityLevel, validateContactForm } from "../utils/scoring";
import { ItiersLogo } from "./ItiersLogo";

interface ResultViewProps {
  record: DiagnosticRecord;
  leadContext: UrlLeadContext;
  onSubmitContact: (contact: ContactSubmission) => Promise<void>;
  onClickMeetingCta: () => void;
  onRestart: () => void;
}

export function ResultView({
  record,
  leadContext,
  onSubmitContact,
  onClickMeetingCta,
  onRestart,
}: ResultViewProps) {
  const levelDef = getMaturityLevel(record.score);

  const [name, setName] = useState(
    record.contactName ?? leadContext.nombre ?? "",
  );
  const [company, setCompany] = useState(
    record.company ?? leadContext.empresa ?? "",
  );
  const [email, setEmail] = useState(record.email ?? "");
  const [fleetUnitsRaw, setFleetUnitsRaw] = useState(
    record.fleetUnits !== null && record.fleetUnits !== undefined
      ? String(record.fleetUnits)
      : "",
  );
  const [errors, setErrors] = useState<{
    name?: string;
    company?: string;
    email?: string;
    fleetUnits?: string;
  }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hola Sonia, soy ${name || "de"} ${company ? `de ${company}` : ""}. Completé el Autodiagnóstico de Madurez de Datos de Flota (Nivel ${levelDef.level}: ${levelDef.name}, ${record.score}/${MAX_SCORE}). ¿Podemos coordinar la charla de 20 minutos para revisar los 3 frenos?`,
  )}`;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);

    const validation = validateContactForm({
      name,
      company,
      email,
      fleetUnitsRaw,
    });

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setIsSending(true);
    try {
      const trimmedUnits = fleetUnitsRaw.trim();
      await onSubmitContact({
        name: name.trim(),
        company: company.trim(),
        email: email.trim(),
        fleetUnits: trimmedUnits === "" ? null : Number(trimmedUnits),
      });
    } catch {
      setSubmitError(
        "No pudimos enviar el informe por mail en este momento. Podés intentarlo de nuevo o coordinar directo por WhatsApp abajo.",
      );
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="min-h-[100svh] flex flex-col bg-white text-[#4D4D4D]">
      <header className="w-full max-w-4xl mx-auto px-5 sm:px-8 py-5 flex items-center justify-between border-b border-[#4D4D4D]/10">
        <ItiersLogo size="sm" />
        <button
          type="button"
          onClick={onRestart}
          className="text-sm font-medium text-[#4D4D4D]/70 hover:text-[#2B2B2B] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          Volver a realizar
        </button>
      </header>

      <main className="flex-1 w-full max-w-3xl mx-auto px-5 sm:px-8 py-10 sm:py-12">
        <section className="animate-step-in">
          <p className="text-sm sm:text-base font-semibold text-[#FF4F00] tabular-nums mb-2">
            Tu puntaje: {record.score} / {MAX_SCORE}
          </p>

          <h1 className="text-[clamp(1.65rem,3.8vw,2.5rem)] leading-[1.15] font-bold tracking-[-0.025em] text-[#2B2B2B] text-balance mb-8">
            Nivel {levelDef.level}: {levelDef.name}
          </h1>

          <div className="rounded-2xl bg-[#0B1117] text-white p-6 sm:p-7 mb-8">
            <div className="flex items-center gap-2.5 mb-4">
              <AlertTriangle
                className="w-5 h-5 text-[#FF4F00] shrink-0"
                aria-hidden="true"
              />
              <h2 className="text-lg font-bold text-white">
                Los 3 frenos detectados en tu operación
              </h2>
            </div>

            <div className="space-y-3.5">
              {record.bottlenecks.map((item, idx) => (
                <div
                  key={item.questionId}
                  className="rounded-xl bg-white/5 border border-white/10 p-4"
                >
                  <p className="text-xs font-bold uppercase tracking-wider text-[#38BDF8] mb-1">
                    Freno #{idx + 1}
                  </p>
                  <h3 className="text-base font-semibold text-white mb-1">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {item.impact}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <section
            className="rounded-2xl bg-white border-2 border-[#FF4F00]/25 p-6 sm:p-8 shadow-sm"
            aria-labelledby="email-card-title"
          >
            {record.contactSubmitted ? (
              <div
                className="flex flex-col items-start gap-4 animate-fade-in"
                role="status"
                aria-live="polite"
              >
                <div className="w-11 h-11 rounded-xl bg-[#FF4F00]/10 text-[#FF4F00] inline-flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                </div>
                <div>
                  <h2
                    id="email-card-title"
                    className="text-xl font-bold text-[#2B2B2B] mb-1.5"
                  >
                    ¡Listo, {record.contactName?.split(" ")[0]}! Ya recibimos tu
                    solicitud.
                  </h2>
                  <p className="text-sm sm:text-base text-[#4D4D4D]/85 leading-relaxed">
                    En breve Sonia te envía el informe detallado con las
                    acciones recomendadas a{" "}
                    <span className="font-semibold text-[#2B2B2B]">
                      {record.email}
                    </span>{" "}
                    para compartir con{" "}
                    <span className="font-semibold text-[#2B2B2B]">
                      {record.company}
                    </span>
                    .
                  </p>
                </div>

                <div className="w-full rounded-xl bg-[#FFF7F3] border border-[#FF4F00]/25 p-5 mt-1">
                  <div className="flex items-start gap-3 mb-3">
                    <CalendarClock
                      className="w-5 h-5 text-[#FF4F00] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <h3 className="text-base font-bold text-[#2B2B2B]">
                        ¿Revisamos estos 3 frenos en una charla de 20 minutos?
                      </h3>
                      <p className="text-sm text-[#4D4D4D] mt-1 leading-relaxed">
                        Cuando te llegue el mail, podés{" "}
                        <strong className="text-[#2B2B2B]">
                          responder con dos horarios que te queden cómodos
                        </strong>{" "}
                        y lo coordinamos. O escribime directo por acá:
                      </p>
                    </div>
                  </div>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={onClickMeetingCta}
                    className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-xl bg-[#FF4F00] hover:bg-[#E04600] text-white text-sm sm:text-base font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Coordinar charla de 20 min por WhatsApp</span>
                  </a>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-start gap-3 mb-5">
                  <Mail
                    className="w-5 h-5 text-[#FF4F00] shrink-0 mt-1"
                    aria-hidden="true"
                  />
                  <div>
                    <h2
                      id="email-card-title"
                      className="text-lg sm:text-xl font-bold leading-snug text-[#2B2B2B] text-balance"
                    >
                      Recibí el diagnóstico completo con las acciones
                      recomendadas por mail
                    </h2>
                    <p className="text-sm text-[#4D4D4D]/75 mt-1">
                      Te enviamos el detalle de tus 3 frenos y la hoja de ruta
                      para compartir con tu equipo.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="field-name"
                        className="block text-sm font-semibold text-[#2B2B2B] mb-1.5"
                      >
                        Tu nombre *
                      </label>
                      <input
                        id="field-name"
                        type="text"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (errors.name) {
                            setErrors((prev) => ({ ...prev, name: undefined }));
                          }
                        }}
                        placeholder="Nombre y apellido"
                        autoComplete="name"
                        aria-invalid={Boolean(errors.name)}
                        className={`w-full min-h-[48px] px-4 rounded-xl border bg-[#F8F9FA] text-[#2B2B2B] placeholder:text-[#4D4D4D]/45 text-base transition-colors focus:bg-white ${
                          errors.name
                            ? "border-[#C62828]"
                            : "border-[#4D4D4D]/20 focus:border-[#FF4F00]"
                        }`}
                      />
                      {errors.name && (
                        <p className="mt-1.5 text-sm text-[#C62828]">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="field-company"
                        className="block text-sm font-semibold text-[#2B2B2B] mb-1.5"
                      >
                        Empresa *
                      </label>
                      <input
                        id="field-company"
                        type="text"
                        value={company}
                        onChange={(e) => {
                          setCompany(e.target.value);
                          if (errors.company) {
                            setErrors((prev) => ({
                              ...prev,
                              company: undefined,
                            }));
                          }
                        }}
                        placeholder="Nombre de tu empresa"
                        autoComplete="organization"
                        aria-invalid={Boolean(errors.company)}
                        className={`w-full min-h-[48px] px-4 rounded-xl border bg-[#F8F9FA] text-[#2B2B2B] placeholder:text-[#4D4D4D]/45 text-base transition-colors focus:bg-white ${
                          errors.company
                            ? "border-[#C62828]"
                            : "border-[#4D4D4D]/20 focus:border-[#FF4F00]"
                        }`}
                      />
                      {errors.company && (
                        <p className="mt-1.5 text-sm text-[#C62828]">
                          {errors.company}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="field-email"
                        className="block text-sm font-semibold text-[#2B2B2B] mb-1.5"
                      >
                        Email laboral *
                      </label>
                      <input
                        id="field-email"
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errors.email) {
                            setErrors((prev) => ({ ...prev, email: undefined }));
                          }
                        }}
                        placeholder="nombre@empresa.com"
                        autoComplete="email"
                        aria-invalid={Boolean(errors.email)}
                        className={`w-full min-h-[48px] px-4 rounded-xl border bg-[#F8F9FA] text-[#2B2B2B] placeholder:text-[#4D4D4D]/45 text-base transition-colors focus:bg-white ${
                          errors.email
                            ? "border-[#C62828]"
                            : "border-[#4D4D4D]/20 focus:border-[#FF4F00]"
                        }`}
                      />
                      {errors.email && (
                        <p className="mt-1.5 text-sm text-[#C62828]">
                          {errors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="field-units"
                        className="block text-sm font-semibold text-[#2B2B2B] mb-1.5"
                      >
                        Unidades de la flota{" "}
                        <span className="font-normal text-[#4D4D4D]/65">
                          (opcional)
                        </span>
                      </label>
                      <input
                        id="field-units"
                        type="number"
                        min={1}
                        step={1}
                        inputMode="numeric"
                        value={fleetUnitsRaw}
                        onChange={(e) => {
                          setFleetUnitsRaw(e.target.value);
                          if (errors.fleetUnits) {
                            setErrors((prev) => ({
                              ...prev,
                              fleetUnits: undefined,
                            }));
                          }
                        }}
                        placeholder="Ej. 45"
                        aria-invalid={Boolean(errors.fleetUnits)}
                        className={`w-full min-h-[48px] px-4 rounded-xl border bg-[#F8F9FA] text-[#2B2B2B] placeholder:text-[#4D4D4D]/45 text-base tabular-nums transition-colors focus:bg-white ${
                          errors.fleetUnits
                            ? "border-[#C62828]"
                            : "border-[#4D4D4D]/20 focus:border-[#FF4F00]"
                        }`}
                      />
                      {errors.fleetUnits && (
                        <p className="mt-1.5 text-sm text-[#C62828]">
                          {errors.fleetUnits}
                        </p>
                      )}
                    </div>
                  </div>

                  {submitError && (
                    <p
                      className="text-sm text-[#C62828] font-medium"
                      role="alert"
                    >
                      {submitError}
                    </p>
                  )}

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isSending}
                      className="w-full min-h-[54px] px-6 py-3.5 rounded-xl bg-[#FF4F00] hover:bg-[#E04600] active:scale-[0.99] text-white text-base font-semibold transition-all duration-150 cursor-pointer disabled:opacity-60"
                    >
                      {isSending
                        ? "Enviando informe..."
                        : "Enviar diagnóstico completo a mi mail"}
                    </button>
                  </div>
                </form>
              </>
            )}
          </section>

          {!record.contactSubmitted && (
            <p className="mt-6 text-center text-sm text-[#4D4D4D]/80 leading-relaxed">
              ¿Preferís saltear el mail y hablar directo?{" "}
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onClickMeetingCta}
                className="font-semibold text-[#FF4F00] hover:underline whitespace-nowrap"
              >
                Coordinar charla de 20 min por WhatsApp
              </a>
            </p>
          )}
        </section>
      </main>
    </div>
  );
}