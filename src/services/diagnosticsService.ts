import { APPS_SCRIPT_URL, SESSION_KEY, STORAGE_KEY } from "../config";
import { MAX_SCORE, QUESTIONS } from "../data/assessment";
import type {
  AnswerValue,
  ContactSubmission,
  DiagnosticRecord,
  FunnelEventName,
} from "../types";
import {
  calculateScore,
  computeInternalLeadScore,
  getMaturityLevel,
  getTopBottlenecks,
} from "../utils/scoring";

const FUNNEL_STORAGE_KEY = "itiers_outbound_funnel_events_v1";

export function createSessionId(): string {
  const randomPart =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  return `it-out-${randomPart}`;
}

export function getOrCreateSessionId(): string {
  try {
    const existing = localStorage.getItem(SESSION_KEY);
    if (existing && existing.trim().length > 0) {
      return existing;
    }
    const created = createSessionId();
    localStorage.setItem(SESSION_KEY, created);
    return created;
  } catch {
    return createSessionId();
  }
}

export function resetSessionId(): string {
  const created = createSessionId();
  try {
    localStorage.setItem(SESSION_KEY, created);
  } catch {
    // Ignore storage errors
  }
  return created;
}

export function trackFunnelEvent(
  sessionId: string,
  event: FunnelEventName,
  meta?: Record<string, unknown>,
): void {
  try {
    const raw = localStorage.getItem(FUNNEL_STORAGE_KEY);
    const list: unknown[] = raw ? (JSON.parse(raw) as unknown[]) : [];
    const next = [
      ...(Array.isArray(list) ? list : []).slice(-99),
      {
        sessionId,
        event,
        timestamp: new Date().toISOString(),
        ...(meta ?? {}),
      },
    ];
    localStorage.setItem(FUNNEL_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }

  if (APPS_SCRIPT_URL.trim().length > 0) {
    void fetch(APPS_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        action: "trackFunnel",
        sessionId,
        event,
        timestamp: new Date().toISOString(),
        meta: meta ?? {},
      }),
      keepalive: true,
    }).catch(() => {});
  }
}

function readLocalRecords(): DiagnosticRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as DiagnosticRecord[]) : [];
  } catch {
    return [];
  }
}

function writeLocalRecords(records: DiagnosticRecord[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage errors
  }
}

export async function saveDiagnosticResult(
  sessionId: string,
  answers: AnswerValue[],
): Promise<DiagnosticRecord> {
  const score = calculateScore(answers);
  const levelDef = getMaturityLevel(score);
  const bottlenecks = getTopBottlenecks(answers, 3);
  const leadScore = computeInternalLeadScore(score, answers, null);

  const record: DiagnosticRecord = {
    sessionId,
    timestamp: new Date().toISOString(),
    answers: [...answers],
    score,
    level: levelDef.level,
    levelName: levelDef.name,
    bottlenecks,
    leadScore,
    contactSubmitted: false,
    emailSent: false,
  };

  const existing = readLocalRecords();
  const idx = existing.findIndex((item) => item.sessionId === sessionId);
  if (idx >= 0) {
    existing[idx] = { ...existing[idx], ...record };
  } else {
    existing.push(record);
  }
  writeLocalRecords(existing);

  if (APPS_SCRIPT_URL.trim().length > 0) {
    void fetch(APPS_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        action: "saveResult",
        origen: "outbound",
        sessionId: record.sessionId,
        timestamp: record.timestamp,
        puntaje: record.score,
        nivel: record.level,
        nombreNivel: record.levelName,
        respuestas: record.answers,
      }),
    }).catch(() => {});
  }

  return record;
}

export async function saveDiagnosticContact(
  record: DiagnosticRecord,
  contact: ContactSubmission,
): Promise<DiagnosticRecord> {
  const levelDef = getMaturityLevel(record.score);
  const leadScore = computeInternalLeadScore(
    record.score,
    record.answers,
    contact.fleetUnits,
  );

  const response = await fetch("/api/send-diagnosis", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: contact.name.trim(),
      company: contact.company.trim(),
      email: contact.email.trim(),
      fleetUnits: contact.fleetUnits,
      score: record.score,
      maxScore: MAX_SCORE,
      level: record.level,
      levelName: record.levelName,
      nextSteps: [...levelDef.nextSteps],
      bottlenecks: record.bottlenecks,
      answers: record.answers,
      questionTexts: QUESTIONS.map((q) => q.text),
      leadPriority: leadScore.priority,
      leadReason: leadScore.reason,
    }),
  });

  if (!response.ok) {
    throw new Error("No se pudo enviar el diagnóstico a tu correo.");
  }

  const updated: DiagnosticRecord = {
    ...record,
    contactName: contact.name.trim(),
    company: contact.company.trim(),
    email: contact.email.trim(),
    fleetUnits: contact.fleetUnits,
    leadScore,
    contactSubmitted: true,
    emailSent: true,
  };

  const existing = readLocalRecords();
  const idx = existing.findIndex((item) => item.sessionId === updated.sessionId);
  if (idx >= 0) {
    existing[idx] = updated;
  } else {
    existing.push(updated);
  }
  writeLocalRecords(existing);

  if (APPS_SCRIPT_URL.trim().length > 0) {
    void fetch(APPS_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        action: "saveContact",
        origen: "outbound",
        sessionId: updated.sessionId,
        nombre: updated.contactName,
        empresa: updated.company,
        email: updated.email,
        unidades: updated.fleetUnits ?? "",
        puntaje: updated.score,
        nivel: updated.level,
        nombreNivel: updated.levelName,
        prioridad: updated.leadScore.priority,
        respuestas: updated.answers,
      }),
    }).catch(() => {});
  }

  return updated;
}