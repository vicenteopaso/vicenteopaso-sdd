/**
 * Landing page copy (Spanish), translated from en/home.ts (ES-01 to ES-04):
 * neutral, professional Spanish with "usted"; company and product names in
 * English; key terms once with the English in brackets. Native review done
 * and approved by the owner (ES-05, 2026-12-07). Placeholders: {price}, {discount}.
 */
export const home = {
  meta: {
    title: "Vicente Opaso — Consultoría",
    description:
      "Sus equipos ya usan Claude Code, Cursor o Copilot. Añado el proceso, las salvaguardas y la documentación que hacen que el código generado con IA se pueda revisar, rastrear y fusionar con seguridad, con más de 15 años de experiencia en arquitectura frontend y liderazgo de ingeniería.",
    social: {
      title: "Gobernanza de ingeniería nativa de IA — Vicente Opaso",
      description:
        "Servicios de alcance cerrado para que el código generado con IA se pueda revisar y fusionar con seguridad. En remoto en la UE, Reino Unido y EE. UU., presencial en la UE, en español o inglés. Empiece con una llamada gratuita de 30 minutos.",
    },
    card: {
      offer:
        "Salvaguardas como código para equipos que trabajan con Claude Code, Cursor y Copilot.",
      cta: "Diagnóstico gratuito de ingeniería con IA",
    },
  },
  header: {
    location: "● MÁLAGA · EN REMOTO · PRESENCIAL EN TODA LA UE",
    nav: {
      practices: "ÁREAS",
      engagements: "SERVICIOS",
      process: "PROCESO",
      contact: "CONTACTO",
    },
  },
  hero: {
    eyebrow: "◈ CONSULTOR INDEPENDIENTE — VICENTE OPASO",
    heading: { lead: "Ingeniería nativa de IA, ", accent: "gobernada." },
    intro:
      "Sus equipos ya usan Claude Code, Cursor o Copilot. Añado el proceso, las salvaguardas (guardrails) y la documentación que hacen que el código generado con IA se pueda revisar, rastrear y fusionar con seguridad, con más de 15 años de experiencia en arquitectura frontend y liderazgo de ingeniería.",
    primaryCta: "RESERVAR UN DIAGNÓSTICO GRATUITO →",
    secondaryCta: "VER SERVICIOS ↓",
  },
  contents: {
    navLabel: "Contenido",
    label: "ÍNDICE ————",
    items: [
      {
        number: "§01",
        title: "EL PROBLEMA",
        summary: "— Adopción ≠ resultados",
      },
      { number: "§02", title: "ÁREAS", summary: "— Tres áreas" },
      { number: "§03", title: "SERVICIOS", summary: "— Alcance y precios" },
      {
        number: "§04",
        title: "CÓMO TRABAJO",
        summary: "— Pull requests, no diapositivas",
      },
      { number: "§05", title: "TRAYECTORIA", summary: "— Trabajo verificado" },
      {
        number: "§06",
        title: "PREGUNTAS",
        summary: "— Respuestas breves",
      },
      { number: "§07", title: "CONTACTO", summary: "— Hablemos" },
    ],
  },
  figures: {
    label: "Cifras clave",
    items: [
      {
        value: "15+ años",
        label: "Arquitectura y liderazgo de ingeniería",
      },
      {
        value: "+1.000 M€",
        label: "Ingresos B2B anuales en plataformas que diseñé",
      },
      {
        value: "40 %",
        label: "Menos fricción en los despliegues al modernizar CI/CD",
      },
      {
        value: "EN · ES",
        label:
          "Nativo en ambos. Prioridad al remoto; presencial en toda la UE.",
      },
    ],
  },
  problem: {
    number: "§01",
    heading: "La adopción es universal. Los resultados, no.",
    intro:
      "La IA amplifica el sistema en el que aterriza. Sin salvaguardas, amplifica el desorden: entregas más rápidas, menos estabilidad y revisores que no saben qué supuso el agente.",
    stats: [
      {
        value: "90 %",
        claim:
          "de los profesionales de tecnología usa IA en el trabajo, y la adopción de IA sigue asociada a una mayor inestabilidad en las entregas.",
        source: "DORA 2025, State of AI-assisted Software Development",
      },
      {
        value: "29 %",
        claim:
          "de los desarrolladores confía en la precisión de las herramientas de IA, frente al 40 % un año antes.",
        source: "Stack Overflow Developer Survey 2025",
      },
      {
        value: "40 %+",
        claim:
          "de los proyectos de IA agéntica se cancelarán antes de finales de 2027, según las previsiones; entre las causas, controles de riesgo insuficientes.",
        source: "Gartner, junio de 2025",
      },
    ],
  },
  practices: {
    number: "§02",
    heading: "Un área principal. Dos que la consolidan.",
    items: [
      {
        practice: "A",
        label: "A — ÁREA PRINCIPAL",
        title: "Gobernanza de ingeniería nativa de IA",
        summary:
          "Desarrollo asistido por IA seguro, medible y escalable, con una gobernanza que vive en el repositorio, no en un PDF de políticas.",
        points: [
          "Código preparado para agentes (AX): AGENTS.md / CLAUDE.md, convenciones, estructura",
          "Salvaguardas como código: reglas de permisos, hooks, controles de CI, CodeQL, revisión con IA",
          "Implantación del desarrollo guiado por especificaciones (SDD)",
          "Constitución de ingeniería, ADR, estándares",
          "Línea base DORA y medición del impacto de la IA",
        ],
      },
      {
        practice: "B",
        label: "B — ESPECIALIZACIÓN",
        title: "Arquitectura frontend y sistemas de diseño",
        summary:
          "Plataformas componibles y sistemas de diseño sobre los que los equipos, y sus agentes, construyen de forma coherente.",
        points: [
          "Revisiones de arquitectura frontend (React, TypeScript, Next.js)",
          "Estrategia de microfrontends y plataformas componibles",
          "Auditorías, gobernanza e inner-sourcing de sistemas de diseño",
          "Accesibilidad (WCAG 2.1) y Core Web Vitals",
          "Sistemas de diseño preparados para IA: tokens, documentación y componentes que los agentes pueden usar",
        ],
      },
      {
        practice: "C",
        label: "C — LIDERAZGO",
        title: "Liderazgo técnico y de ingeniería",
        summary:
          "Liderazgo fraccional o interino para equipos que necesitan dirección, estructura y una base de experiencia de desarrollo (DevEx).",
        points: [
          "Tech Lead / Engineering Manager fraccional",
          "Liderazgo de ingeniería interino mientras contrata",
          "Estructura de equipos, onboarding y planes de carrera",
          "Automatización de CI/CD y gobernanza de las entregas",
          "Comunidades de práctica: IA y frontend",
        ],
      },
    ],
  },
  engagements: {
    number: "§03",
    heading: "Servicios",
    intro:
      "Asesoría, alcance cerrado, precio cerrado. El resultado de cada paso es la entrada del siguiente. Las tarifas completas se comparten después del diagnóstico.",
    columns: {
      engagement: "SERVICIO",
      duration: "DURACIÓN",
      outcome: "RESULTADO",
      price: "PRECIO",
    },
    groups: { startHere: "PARA EMPEZAR", then: "DESPUÉS" },
    rows: [
      {
        id: "health-check",
        group: "startHere",
        duration: "30 min",
        outcome:
          "Su equipo evaluado frente a las siete capacidades de IA de DORA, con las tres carencias que cerrar primero",
      },
      {
        id: "ax-audit",
        group: "startHere",
        duration: "2 semanas",
        outcome:
          "Un equipo y sus repositorios evaluados en 8 dimensiones de preparación para agentes, con evidencias, un registro de riesgos y una hoja de ruta a 90 días",
      },
      {
        id: "workshop-half-day",
        group: "startHere",
        duration: "Media jornada",
        outcome:
          "Hasta 15 ingenieros, en remoto. Programación con agentes a partir de especificaciones y archivos de contexto, y los controles de CI que mantienen la calidad",
      },
      {
        id: "workshop",
        group: "startHere",
        duration: "1 día",
        outcome:
          "Hasta 15 ingenieros, sobre su propio repositorio. Convenciones compartidas, archivos de contexto iniciales y una lista de comprobación para revisiones",
      },
      {
        id: "frontend-architecture-review",
        group: "startHere",
        duration: "2 semanas",
        outcome:
          "Evaluación de arquitectura, rendimiento, accesibilidad y entrega, con recomendaciones listas para ADR",
      },
      {
        id: "design-system-audit",
        group: "startHere",
        duration: "2–3 semanas",
        outcome:
          "Adopción, gobernanza, tokens, documentación y modelo de contribución, una revisión WCAG 2.1 AA de los componentes principales y un prototipo MCP de solo lectura para que los agentes de programación usen sus componentes",
      },
      {
        id: "tech-due-diligence",
        group: "startHere",
        duration: "5 días hábiles",
        outcome:
          "Para inversores: un informe escrito sobre cómo una empresa construye software con IA, desde la arquitectura y la entrega hasta la gobernanza y el riesgo de personas clave",
      },
      {
        id: "guardrails-sprint",
        group: "then",
        duration: "3–4 semanas",
        outcome:
          "Constitución, ADR, AGENTS.md / CLAUDE.md, reglas de permisos, hooks, controles de CI y una plantilla de PR con un registro de supuestos, redactados con su equipo y fusionados por sus ingenieros",
      },
      {
        id: "sdd-pilot",
        group: "then",
        duration: "4–6 semanas",
        outcome:
          "Acompaño a un equipo en una funcionalidad real: especificación → plan → tareas → implementación, medido frente a una línea base",
      },
      {
        id: "fractional-lead",
        group: "then",
        duration: "2–4 días / mes",
        outcome:
          "Dirección técnica, mantenimiento de la gobernanza, métricas y revisión de herramientas, asesoría de liderazgo",
      },
      {
        id: "interim-leadership",
        group: "then",
        duration: "3–6 meses",
        outcome:
          "EM o responsable de arquitectura interino mientras contrata: estructura del equipo, onboarding, gobernanza de las entregas",
      },
      {
        id: "community-of-practice",
        group: "then",
        duration: "6–8 semanas",
        outcome:
          "Estatuto, red de referentes, ritmo y guía para una práctica de IA o de frontend",
      },
    ],
    free: "Gratis",
    fromPrice: "desde {price}",
    rateCard: "Ver tarifas",
    partnerTag: "TARIFA PARTNER −{discount}",
    footnote:
      "Precios sin IVA. Los equipos fuera de España reciben el presupuesto del tramo de su región. Los viajes para trabajo presencial se facturan al coste.",
    partnerTermsSummary: "Condiciones de la tarifa partner",
  },
  process: {
    number: "§04",
    heading: "Pull requests, no presentaciones.",
    steps: [
      {
        number: "01 —",
        title: "Diagnosticar",
        detail:
          "Una auditoría breve de un equipo y un repositorio. Primero, la línea base.",
      },
      {
        number: "02 —",
        title: "Implantar",
        detail:
          "Salvaguardas, especificaciones y documentación redactadas con su equipo y fusionadas por sus ingenieros.",
      },
      {
        number: "03 —",
        title: "Medir",
        detail: "Comparar con la línea base. Decidir qué escalar, o parar.",
      },
      {
        number: "04 —",
        title: "Traspasar",
        detail:
          "Su equipo es dueño de todo. Independiente de las herramientas. Sin dependencia.",
      },
    ],
  },
  trackRecord: {
    number: "§05",
    heading: "Trayectoria",
    intro: "Solo trabajo verificado. Detalles en el CV.",
    caseStudy: {
      label: "ESTE SITIO ES EL CASO DE ESTUDIO",
      intro:
        "Hecho con desarrollo guiado por especificaciones y una gobernanza pública:",
      stack: [
        "CONSTITUTION.md",
        "ADRs",
        "AI_GUARDRAILS.md",
        "Lighthouse CI",
        "Vitest",
        "Playwright",
        "CodeQL",
      ],
      repoLink: "VER EL REPOSITORIO ↗",
      repoUrl: "https://github.com/vicenteopaso/vicenteopaso-sdd",
    },
    credentials: [
      {
        name: "CARLSBERG GROUP",
        detail:
          "Arquitectura frontend de comercio electrónico B2B con más de 1.000 M€ de ingresos anuales. Creé y lideré el sistema de diseño de código abierto Malty; fundé la primera comunidad de práctica de frontend.",
      },
      {
        name: "EUROCONTROL",
        detail:
          "Coordiné un equipo de 10 personas en el EUROCONTROL Design System y los microfrontends de NMUI para aviación crítica para la seguridad. ~40 % menos fricción en los despliegues; marco de trazabilidad «Formal Thread».",
      },
      {
        name: "NEXTHINK",
        detail:
          "Dirigí el equipo de ingeniería web. Gobernanza automatizada (CodeQL, GitHub Actions, Copilot, plantillas de PR, protección de ramas), flujos de trabajo aumentados con IA, prácticas guiadas por especificaciones. Core Web Vitals +25 %.",
      },
      {
        name: "INDEPENDIENTE · 2026",
        detail:
          "Diseñé y construí desde cero una PWA para un cliente confidencial, con SDD como metodología rectora desde el primer día.",
      },
      {
        name: "GREYGOO",
        detail:
          "Cofundé y dirigí un estudio digital durante ocho años: General Motors, GO GROUND (NCAA), Paulson Institute.",
      },
      {
        name: "LABORATORIO",
        detail:
          "Un flujo de entrega multiagente expuesto como servidor MCP y una gobernanza por capas para Claude Code: reglas de denegación de permisos, hooks de control, git hooks, plantillas de commit.",
      },
    ],
  },
  faq: {
    number: "§06",
    heading: "Preguntas frecuentes",
    items: [
      {
        question: "¿Con qué herramientas trabaja?",
        answer:
          "Claude Code, Cursor, GitHub Copilot, Codex y agentes similares. El enfoque es independiente de las herramientas: cambian cada trimestre.",
      },
      {
        question: "¿Escribe usted nuestro código?",
        answer:
          "No. Los servicios son de asesoría. Escribo la capa de gobernanza (especificaciones, estándares, ADR, plantillas, reglas y configuración de CI) y sus ingenieros la revisan, la fusionan y son sus dueños. Necesito acceso de solo lectura, nunca acceso de escritura a su código de producto.",
      },
      {
        question: "¿Sustituye a nuestro equipo de plataforma?",
        answer:
          "No. Doy herramientas a su equipo de plataforma o de DevEx y le traspaso todo.",
      },
      {
        question: "¿Cubre la Ley de IA de la UE (EU AI Act)?",
        answer:
          "Ayudo a documentar las políticas de uso de IA y las medidas de alfabetización en IA para ingeniería. El asesoramiento jurídico debe venir de sus abogados.",
      },
      {
        question: "¿Dónde trabaja?",
        answer:
          "En remoto con equipos de la UE, Reino Unido, EE. UU. y Latinoamérica, en inglés o en español. Presencial en cualquier lugar de la UE si lo solicita; viajes facturados al coste.",
      },
      {
        question: "¿Pueden las empresas españolas usar el crédito de FUNDAE?",
        answer:
          "A menudo, en parte. Los talleres pueden ser formación bonificada a través de FUNDAE. El crédito suele cubrir una parte del importe, no la totalidad, y la formación debe comunicarse antes de su inicio; de ello se encarga su gestoría o su entidad organizadora.",
      },
    ],
  },
  contact: {
    number: "§07",
    heading: {
      lead: "¿La IA le hace ir más rápido, o solo ",
      accent: "más ocupado?",
    },
    intro:
      "Reserve un diagnóstico gratuito de 30 minutos. Saldrá con una evaluación y tres cosas que corregir primero.",
    partnerNote: {
      lead: "Socios para casos de estudio:",
      body: "la Auditoría AX tiene un {discount} de descuento a cambio de un caso de estudio anónimo y una llamada de referencia. Plazas limitadas cada trimestre.",
      termsLink: "Condiciones ↓",
    },
    bookCta: "RESERVAR UN DIAGNÓSTICO →",
  },
};
