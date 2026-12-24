interface BottleneckPayload {
  questionId: number;
  score: number;
  title: string;
  impact: string;
  actionHint: string;
}

interface DiagnosisEmailPayload {
  name: string;
  company: string;
  email: string;
  fleetUnits: number | null;
  score: number;
  maxScore: number;
  level: number;
  levelName: string;
  nextSteps: string[];
  bottlenecks: BottleneckPayload[];
  answers: number[];
  questionTexts: string[];
  leadPriority: "ALTA" | "MEDIA" | "EXPLORATORIA";
  leadReason: string;
}

const ANSWER_LABELS: Record<number, string> = {
  0: "No (0 pts)",
  1: "En parte (1 pt)",
  2: "Sí, pero a mano (2 pts)",
  3: "Sí, y automático (3 pts)",
};

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export async function POST(request: Request): Promise<Response> {
  const resendApiKey = process.env.RESEND_API_KEY;
  if (!resendApiKey) {
    return new Response(
      JSON.stringify({ ok: false, error: "RESEND_API_KEY no configurada." }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }

  let data: DiagnosisEmailPayload;
  try {
    data = (await request.json()) as DiagnosisEmailPayload;
  } catch {
    return new Response(JSON.stringify({ ok: false, error: "JSON inválido." }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (!data?.email || !data?.name || !data?.company) {
    return new Response(
      JSON.stringify({ ok: false, error: "Faltan datos obligatorios." }),
      { status: 400, headers: { "Content-Type": "application/json" } },
    );
  }

  const fromAddress =
    process.env.RESEND_FROM_EMAIL || "Itiers Flota <onboarding@resend.dev>";
  const alertEmail = process.env.ALERT_EMAIL || "sosay@itiers.com";

  const safeName = escapeHtml(data.name.trim());
  const firstName = data.name.trim().split(/\s+/)[0] || data.name.trim();
  const safeCompany = escapeHtml(data.company.trim());
  const safeEmail = escapeHtml(data.email.trim());
  const safeLevelName = escapeHtml(data.levelName);
  const unitsText =
    typeof data.fleetUnits === "number" && data.fleetUnits > 0
      ? `${data.fleetUnits} unidades`
      : "No informada";

  const draftSubject = `Tu diagnóstico de madurez de datos: ${data.company.trim()} (${data.score}/${data.maxScore})`;
  const draftBody = [
    `Hola ${firstName},`,
    "",
    `Gracias por completar el autodiagnóstico de madurez de datos de flota para ${data.company.trim()}.`,
    `Resultado: Nivel ${data.level} — ${data.levelName} (${data.score}/${data.maxScore} pts).`,
    "",
    "A partir de tus respuestas, estos son los 3 frenos principales que detectamos:",
    "",
    ...data.bottlenecks.flatMap((b, idx) => [
      `${idx + 1}. ${b.title}`,
      `   - Impacto: ${b.impact}`,
      `   - Acción recomendada: ${b.actionHint}`,
      "",
    ]),
    "Hoja de ruta sugerida para pasar al siguiente nivel:",
    ...data.nextSteps.map((step, idx) => `${idx + 1}. ${step}`),
    "",
    "¿Lo bajamos a tierra en 20 minutos?",
    `Te propongo una conversación breve de 20 minutos (sin cargo) para revisar estos 3 frenos con la realidad de ${data.company.trim()} y definir 2 o 3 acciones concretas aplicables de inmediato.`,
    "",
    "Si preferís, respondeme este mail con dos horarios que te queden cómodos y lo coordinamos.",
    "",
    "Un saludo,",
    "Sonia Osay",
    "Líder en Estrategia de IA · Operaciones y Flotas",
    "Itiers Flota",
  ].join("\n");

  const mailtoUrl = `mailto:${encodeURIComponent(data.email.trim())}?subject=${encodeURIComponent(draftSubject)}&body=${encodeURIComponent(draftBody)}`;

  const answersTableHtml = data.answers
    .map((ans, idx) => {
      const qText = escapeHtml(data.questionTexts[idx] ?? `Pregunta ${idx + 1}`);
      const label = ANSWER_LABELS[ans] ?? String(ans);
      const badgeColor = ans <= 1 ? "#DC2626" : ans === 2 ? "#D97706" : "#059669";
      return `
        <tr>
          <td style="padding:8px 10px;border-bottom:1px solid #E5E7EB;font-size:13px;color:#374151;">${idx + 1}. ${qText}</td>
          <td style="padding:8px 10px;border-bottom:1px solid #E5E7EB;font-size:13px;font-weight:700;color:${badgeColor};white-space:nowrap;">${label}</td>
        </tr>`;
    })
    .join("");

  const priorityBadgeColor =
    data.leadPriority === "ALTA"
      ? "#DC2626"
      : data.leadPriority === "MEDIA"
        ? "#D97706"
        : "#2563EB";

  const alertHtml = `
  <div style="font-family:Arial,sans-serif;color:#1F2937;max-width:680px;margin:0 auto;">
    <div style="background:#0B1117;color:#FFFFFF;padding:18px 22px;border-radius:10px 10px 0 0;">
      <span style="display:inline-block;background:${priorityBadgeColor};color:#FFFFFF;font-size:12px;font-weight:700;padding:4px 10px;border-radius:999px;margin-bottom:8px;">
        PRIORIDAD ${data.leadPriority}
      </span>
      <h2 style="margin:0;font-size:19px;">Nuevo Lead: ${safeName} (${safeCompany})</h2>
      <p style="margin:6px 0 0;font-size:13px;color:#D1D5DB;">${escapeHtml(data.leadReason)}</p>
    </div>

    <div style="border:1px solid #E5E7EB;border-top:0;padding:20px 22px;border-radius:0 0 10px 10px;">
      <p style="margin:0 0 6px;font-size:14px;"><strong>Nombre:</strong> ${safeName}</p>
      <p style="margin:0 0 6px;font-size:14px;"><strong>Empresa:</strong> ${safeCompany}</p>
      <p style="margin:0 0 6px;font-size:14px;"><strong>Email para enviar:</strong> <a href="mailto:${safeEmail}">${safeEmail}</a></p>
      <p style="margin:0 0 6px;font-size:14px;"><strong>Unidades de flota:</strong> ${escapeHtml(unitsText)}</p>
      <p style="margin:0 0 16px;font-size:14px;"><strong>Resultado:</strong> ${data.score}/${data.maxScore} — Nivel ${data.level}: ${safeLevelName}</p>

      <div style="background:#FFF7F3;border:1px solid #FED7AA;border-radius:10px;padding:16px;margin-bottom:20px;">
        <div style="font-size:14px;font-weight:700;color:#111827;margin-bottom:8px;">
          Paso siguiente: Enviar informe desde tu Gmail
        </div>
        <a href="${mailtoUrl}" style="display:inline-block;background:#FF4F00;color:#FFFFFF;text-decoration:none;font-weight:700;font-size:14px;padding:10px 16px;border-radius:8px;margin-bottom:12px;">
          Abrir correo pre-redactado en tu app de mail
        </a>
        <div style="font-size:12px;color:#4B5563;margin-bottom:6px;">
          <strong>Asunto sugerido:</strong> ${escapeHtml(draftSubject)}
        </div>
        <pre style="white-space:pre-wrap;font-family:Arial,sans-serif;font-size:13px;line-height:1.5;background:#FFFFFF;border:1px solid #E5E7EB;border-radius:8px;padding:12px;margin:0;color:#1F2937;">${escapeHtml(draftBody)}</pre>
      </div>

      <h3 style="margin:16px 0 8px;font-size:15px;">Detalle de sus 10 respuestas:</h3>
      <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;border:1px solid #E5E7EB;">
        ${answersTableHtml}
      </table>
    </div>
  </div>`;

  const resendResponse = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromAddress,
      to: [alertEmail],
      reply_to: data.email.trim(),
      subject: `[Lead ${data.leadPriority}] ${data.name} - ${data.company} (${data.score}/${data.maxScore})`,
      html: alertHtml,
      text: `Lead ${data.leadPriority}: ${data.name} (${data.company}) - ${data.email}\n\nASUNTO:\n${draftSubject}\n\nTEXTO PARA ENVIAR:\n${draftBody}`,
    }),
  });

  if (!resendResponse.ok) {
    const errText = await resendResponse.text();
    return new Response(
      JSON.stringify({
        ok: false,
        error: "No se pudo registrar la alerta en Resend.",
        detail: errText,
      }),
      { status: 502, headers: { "Content-Type": "application/json" } },
    );
  }

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}
