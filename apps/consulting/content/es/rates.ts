/**
 * Rate card copy (Spanish), translated from en/rates.ts (ES-01, ES-02).
 * Native review done and approved by the owner (ES-05, 2026-12-07).
 * Placeholders: {days}, {discount}; the
 * validity date comes from pricing.validUntil.
 */
export const rates = {
  meta: {
    title: "Vicente Opaso — Tarifas",
    description:
      "Los precios dependen de dónde se presupuesta el proyecto. Todos los servicios son de asesoría: trabajo con acceso de solo lectura y sus ingenieros son dueños de cada cambio en su código.",
    social: {
      title: "Tarifas 2027 — Vicente Opaso, consultoría de ingeniería con IA",
      description:
        "El precio y el alcance de cada servicio. Solo asesoría: acceso de solo lectura, y sus ingenieros son dueños de cada cambio.",
    },
    card: {
      offer:
        "Cada servicio, con su precio para España, la UE / Reino Unido y EE. UU.",
      cta: "Diagnóstico gratuito de ingeniería con IA",
    },
  },
  header: { badge: "PRIVADO · NO INDEXADO · /RATES" },
  hero: {
    eyebrow: "◈ TARIFAS 2027 — VICENTE OPASO",
    heading: { lead: "Alcance cerrado. ", accent: "Precio cerrado." },
    intro:
      "Los precios dependen de dónde se presupuesta el proyecto. Todos los servicios son de asesoría: trabajo con acceso de solo lectura y sus ingenieros son dueños de cada cambio en su código.",
    validUntil: "VÁLIDO HASTA",
    currency: {
      label: "MONEDA",
      value: "EUR; USD para clientes de EE. UU. IVA no incluido",
    },
  },
  table: {
    label: "Tarifas",
    columns: {
      engagement: "SERVICIO",
      effort: "ESFUERZO",
      es: "ESPAÑA",
      eu: "UE / REINO UNIDO",
      us: "EE. UU.",
    },
    groups: {
      A: "A — GOBERNANZA DE INGENIERÍA NATIVA DE IA",
      B: "B — ARQUITECTURA FRONTEND Y SISTEMAS DE DISEÑO",
      C: "C — LIDERAZGO TÉCNICO Y DE INGENIERÍA",
      adhoc: "PUNTUAL",
    },
    scope: {
      "health-check": "Llamada de 30 min + autoevaluación",
      "ax-audit": "1 equipo, hasta 3 repositorios, 2 semanas",
      "workshop-half-day": "4 horas, hasta 15 ingenieros, en remoto",
      workshop: "1 día, hasta 15 ingenieros, en remoto o presencial",
      "guardrails-sprint": "3–4 semanas, 1–2 repositorios",
      "sdd-pilot": "4–6 semanas, 1 equipo, 1 funcionalidad",
      "frontend-architecture-review": "1 plataforma, 2 semanas",
      "design-system-audit":
        "2–3 semanas, 1 sistema de diseño, con revisión WCAG 2.1 AA y prototipo MCP",
      "fractional-lead": "2–4 días al mes, mínimo 3 meses",
      "interim-leadership": "3–6 meses, 3–5 días a la semana",
      "community-of-practice":
        "6–8 semanas; después, facilitación mensual opcional",
      "tech-due-diligence":
        "1 empresa, 1 producto, 1 equipo, hasta 5 repositorios, un informe escrito en 5 días hábiles, bajo NDA",
      "advisory-day":
        "Revisión de arquitectura o gobernanza, apoyo a decisiones",
    },
    effort: {
      none: "—",
      oneDay: "1 día",
      days: "{days} días",
      perDay: "por día",
      perMonth: "por mes",
    },
    free: "Gratis",
    partnerRow: {
      tag: "TARIFA PARTNER −{discount}",
      note: "Plazas limitadas cada trimestre. Consulte las condiciones.",
    },
  },
  terms: {
    heading: "CONDICIONES",
    payment: {
      term: "PAGO",
      detail:
        "Trabajo a precio cerrado: 50 % a la firma y 50 % en la presentación de resultados. Retainers: mensual por adelantado, mínimo 3 meses, 30 días de preaviso.",
    },
    partnerRate: {
      term: "TARIFA PARTNER",
      detail:
        "{discount} de descuento en la Auditoría AX a cambio de un caso de estudio anónimo y una llamada de referencia.",
    },
    tier: {
      term: "TRAMO",
      detail:
        "Lo define dónde se presupuesta el proyecto, no dónde está el equipo.",
    },
    onSite: {
      term: "PRESENCIAL",
      detail:
        "En cualquier lugar de la UE. Viaje y alojamiento facturados al coste.",
    },
    access: {
      term: "ACCESO",
      detail:
        "Solo lectura a repositorios y CI. Sus ingenieros hacen cada cambio en su código.",
    },
    ip: {
      term: "PI",
      detail:
        "Los entregables son suyos. Mis plantillas y herramientas se le licencian para uso interno.",
    },
  },
  cta: { book: "RESERVAR UNA LLAMADA INICIAL →" },
};
