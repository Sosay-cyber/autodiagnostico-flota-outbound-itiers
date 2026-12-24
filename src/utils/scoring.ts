import { MATURITY_LEVELS, QUESTIONS, TOTAL_QUESTIONS } from "../data/assessment";
import type {
  AnswerValue,
  ContactValidationResult,
  DetectedBottleneck,
  InternalLeadScore,
  MaturityLevelDefinition,
  UrlLeadContext,
} from "../types";

export function calculateScore(answers: ReadonlyArray<AnswerValue | null>): number {
  let total = 0;
  for (const answer of answers) {
    if (answer !== null && answer >= 0 && answer <= 3) {
      total += answer;
    }
  }
  return total;
}

export function getMaturityLevel(score: number): MaturityLevelDefinition {
  const clamped = Math.max(0, Math.min(TOTAL_QUESTIONS * 3, Math.round(score)));
  const found = MATURITY_LEVELS.find(
    (item) => clamped >= item.minScore && clamped <= item.maxScore,
  );
  return found ?? MATURITY_LEVELS[0];
}

export function getTopBottlenecks(
  answers: ReadonlyArray<AnswerValue>,
  limit = 3,
): DetectedBottleneck[] {
  const priorityOrder = new Map<number, number>([
    [6, 1],
    [2, 2],
    [7, 3],
    [10, 4],
    [3, 5],
    [5, 6],
    [4, 7],
    [1, 8],
    [8, 9],
    [9, 10],
  ]);

  const ranked = QUESTIONS.map((question, index) => {
    const score = (answers[index] ?? 0) as AnswerValue;
    return {
      question,
      score,
      tieBreaker: priorityOrder.get(question.id) ?? question.id,
    };
  }).sort((a, b) => {
    if (a.score !== b.score) {
      return a.score - b.score;
    }
    return a.tieBreaker - b.tieBreaker;
  });

  return ranked.slice(0, limit).map(({ question, score }) => ({
    questionId: question.id,
    score,
    title: question.bottleneckTitle,
    impact: question.bottleneckImpact,
    actionHint: question.actionHint,
  }));
}

export function computeInternalLeadScore(
  score: number,
  answers: ReadonlyArray<AnswerValue>,
  fleetUnits?: number | null,
): InternalLeadScore {
  const units = typeof fleetUnits === "number" && fleetUnits > 0 ? fleetUnits : null;
  const manualCostOrReports = (answers[5] ?? 0) <= 2 || (answers[9] ?? 0) <= 2;

  if (units !== null && units >= 30 && score <= 22) {
    return {
      priority: "ALTA",
      reason: `Flota de ${units} unidades con alto margen de mejora (${score}/30 pts).`,
    };
  }

  if (score <= 14 && manualCostOrReports) {
    return {
      priority: "ALTA",
      reason: `Dolor operativo fuerte (${score}/30 pts) en costos/reportes${units ? ` (${units} unidades)` : ""}.`,
    };
  }

  if (score >= 25) {
    return {
      priority: "EXPLORATORIA",
      reason: `Madurez avanzada (${score}/30 pts): ángulo ideal de IA aplicada y optimización fina.`,
    };
  }

  return {
    priority: "MEDIA",
    reason: `Madurez intermedia/inicial (${score}/30 pts)${units ? ` con ${units} unidades` : ""}.`,
  };
}

export function getUrlLeadContext(): UrlLeadContext {
  if (typeof window === "undefined") return {};
  const params = new URLSearchParams(window.location.search);
  const nombre = (params.get("nombre") ?? params.get("name") ?? "").trim();
  const empresa = (params.get("empresa") ?? params.get("company") ?? "").trim();
  return {
    nombre: nombre.length > 0 ? nombre.slice(0, 80) : undefined,
    empresa: empresa.length > 0 ? empresa.slice(0, 100) : undefined,
  };
}

export function validateContactForm(input: {
  name: string;
  company: string;
  email: string;
  fleetUnitsRaw: string;
}): ContactValidationResult {
  const errors: ContactValidationResult["errors"] = {};

  if (!input.name.trim()) {
    errors.name = "Ingresá tu nombre.";
  }

  if (!input.company.trim()) {
    errors.company = "Ingresá el nombre de tu empresa.";
  }

  const trimmedEmail = input.email.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!trimmedEmail) {
    errors.email = "Ingresá tu correo electrónico.";
  } else if (!emailPattern.test(trimmedEmail)) {
    errors.email = "Ingresá un correo electrónico válido.";
  }

  const trimmedUnits = input.fleetUnitsRaw.trim();
  if (trimmedUnits !== "") {
    const parsed = Number(trimmedUnits);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 1000000) {
      errors.fleetUnits = "Ingresá un número entero mayor a 0.";
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}