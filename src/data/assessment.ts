import type {
  AnswerOption,
  MaturityLevelDefinition,
  QuestionItem,
} from "../types";

export const ANSWER_OPTIONS: readonly AnswerOption[] = [
  { value: 0, label: "No" },
  { value: 1, label: "En parte" },
  { value: 2, label: "Sí, pero a mano" },
  { value: 3, label: "Sí, y automático" },
] as const;

export const QUESTIONS: readonly QuestionItem[] = [
  {
    id: 1,
    text: "¿Sabés qué sistemas generan datos de tu flota y quién es responsable de cada uno?",
    bottleneckTitle: "Falta de mapa de sistemas y dueños del dato",
    bottleneckImpact:
      "La información de GPS, combustible, taller y facturación convive aislada y nadie responde por su calidad.",
    actionHint:
      "Inventariar las fuentes clave de la flota y asignar un responsable operativo por cada origen.",
  },
  {
    id: 2,
    text: "¿Tenés un registro único de tu flota que todos usan como referencia?",
    bottleneckTitle: "Sin maestro único de unidades",
    bottleneckImpact:
      "Cada área identifica camiones y semis con criterios distintos, impidiendo cruzar costos e historial por unidad.",
    actionHint:
      "Consolidar un padrón único de flota vinculado a las plataformas de rastreo y mantenimiento.",
  },
  {
    id: 3,
    text: "Si dos sistemas te dan kilómetros distintos, ¿sabés explicar por qué?",
    bottleneckTitle: "Brechas sin resolver entre odómetro, GPS y operación",
    bottleneckImpact:
      "Las diferencias de kilometraje distorsionan liquidaciones, consumo real y rentabilidad por servicio.",
    actionHint:
      "Definir una regla única de conciliación de kilómetros entre telemetría, tablero y partes de viaje.",
  },
  {
    id: 4,
    text: "¿Sabés cada semana qué unidades no están reportando?",
    bottleneckTitle: "Unidades operando a ciegas sin reporte semanal",
    bottleneckImpact:
      "Equipos de GPS o carga desconectados pasan días sin detectarse y generan huecos irreversibles en el mes.",
    actionHint:
      "Implementar una alerta semanal automática de unidades sin transmisión o con datos faltantes.",
  },
  {
    id: 5,
    text: "¿Controlás que tus datos estén completos, y no solo que lleguen?",
    bottleneckTitle: "Datos incompletos que invalidan los tableros",
    bottleneckImpact:
      "Los reportes muestran números parciales y obligan a rehacer cálculos antes de tomar decisiones.",
    actionHint:
      "Agregar controles automáticos de completitud antes de cerrar los indicadores operativos.",
  },
  {
    id: 6,
    text: "¿Conocés el costo de combustible por kilómetro de cada contrato?",
    bottleneckTitle: "Costo de combustible por contrato estimado a mano",
    bottleneckImpact:
      "Sin cruzar cargas, kilómetros y servicio en tiempo real, es imposible saber qué contrato deja margen y cuál pierde.",
    actionHint:
      "Cruzar automáticamente vales/cargas de combustible contra kilómetros recorridos por cliente o contrato.",
  },
  {
    id: 7,
    text: "¿Tenés los kilómetros reales de cada unidad para programar el mantenimiento preventivo?",
    bottleneckTitle: "Mantenimiento preventivo sin kilometraje real confiable",
    bottleneckImpact:
      "Se llega tarde al service (roturas costosas en ruta) o se interviene antes de tiempo aumentando el gasto.",
    actionHint:
      "Alimentar el plan de mantenimiento directamente con el kilometraje validado de telemetría.",
  },
  {
    id: 8,
    text: "¿Las decisiones sobre choferes salen de datos revisados y con el mes cerrado?",
    bottleneckTitle: "Evaluación de choferes sin datos auditados",
    bottleneckImpact:
      "Las conversaciones sobre conducción, consumo o desvíos se basan en percepciones y generan roces evitables.",
    actionHint:
      "Establecer un cierre mensual validado de indicadores de conducción por unidad y chofer.",
  },
  {
    id: 9,
    text: "Cuando un número no cierra, ¿tenés forma de encontrar la causa antes de culpar a alguien?",
    bottleneckTitle: "Sin trazabilidad para auditar desvíos rápidamente",
    bottleneckImpact:
      "Se pierden horas en discusiones entre Operaciones, Taller y Administración buscando dónde se rompió el dato.",
    actionHint:
      "Dejar trazabilidad desde el indicador final hasta el viaje o comprobante de origen.",
  },
  {
    id: 10,
    text: "Si mañana se va quien arma tus reportes, ¿siguen saliendo?",
    bottleneckTitle: "Reportes críticos dependientes de planillas manuales y personas clave",
    bottleneckImpact:
      "El conocimiento operativo queda atrapado en Excels individuales y frena la velocidad de gestión.",
    actionHint:
      "Automatizar la consolidación y el armado de reportes para eliminar la carga manual recurrente.",
  },
] as const;

export const MATURITY_LEVELS: readonly MaturityLevelDefinition[] = [
  {
    level: 1,
    name: "Datos dispersos",
    shortLabel: "Nivel 1",
    minScore: 0,
    maxScore: 8,
    nextSteps: [
      "Listar los sistemas de flota con un responsable claro por cada uno.",
      "Armar un registro único de unidades como referencia para toda la empresa.",
      "Cruzar ese padrón con el rastreo GPS para detectar brechas de reporte.",
    ],
  },
  {
    level: 2,
    name: "Datos a mano",
    shortLabel: "Nivel 2",
    minScore: 9,
    maxScore: 16,
    nextSteps: [
      "Unificar telemetría, combustible y mantenimiento en una sola base.",
      "Establecer un control semanal de unidades sin reporte o datos incompletos.",
      "Automatizar el reporte operativo que hoy más horas manuales consume.",
    ],
  },
  {
    level: 3,
    name: "Datos controlados",
    shortLabel: "Nivel 3",
    minScore: 17,
    maxScore: 24,
    nextSteps: [
      "Implementar reglas automáticas de calidad y cierre mensual de datos.",
      "Medir el costo real por kilómetro y servicio de cada contrato.",
      "Conectar el kilometraje validado con mantenimiento preventivo y choferes.",
    ],
  },
  {
    level: 4,
    name: "Eficiencia de flota",
    shortLabel: "Nivel 4",
    minScore: 25,
    maxScore: 30,
    nextSteps: [
      "Optimizar combustible, mantenimiento y conducta por unidad en tiempo real.",
      "Aplicar analítica avanzada e IA sobre datos ya ordenados y auditados.",
      "Evaluar contratos, rutas y proveedores con evidencia continua.",
    ],
  },
] as const;

export const TOTAL_QUESTIONS = QUESTIONS.length;
export const MAX_SCORE = TOTAL_QUESTIONS * 3;