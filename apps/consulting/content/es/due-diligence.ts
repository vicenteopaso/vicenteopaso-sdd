/**
 * Due diligence page copy (Spanish), translated from en/due-diligence.ts
 * (ES-01, COPY-03). Pending native review (needs-native-review). The price
 * comes from pricing.ts ("tech-due-diligence"). Placeholder: {price}.
 */
export const dueDiligence = {
  meta: {
    title: "Due diligence técnica para la era de la IA — Vicente Opaso",
    description:
      "Una revisión a precio cerrado de cómo una startup construye software con IA: arquitectura, entrega, gobernanza de la programación con IA (Claude Code, Cursor, Copilot), controles de calidad y riesgo de personas clave. Un informe escrito para inversores en cinco días hábiles, antes de la LOI.",
    social: {
      title:
        "Due diligence técnica para startups que programan con IA — Vicente Opaso",
      description:
        "Un informe escrito para inversores en cinco días hábiles, a precio cerrado: arquitectura, entrega, gobernanza de la programación con IA y riesgo de personas clave.",
    },
    card: {
      offer: "Due diligence técnica para la era de la IA, antes de la LOI.",
      cta: "Reserve una llamada de 15 minutos",
    },
  },
  hero: {
    eyebrow: "◈ PARA INVERSORES — DUE DILIGENCE TÉCNICA",
    heading: { lead: "Código hecho con IA: ", accent: "¿activo o pasivo?" },
    intro:
      "La mayoría de las startups ya publican código escrito con Claude Code, Cursor o Copilot. Muchas menos lo gobiernan. En cinco días hábiles reviso cómo una empresa construye software y le entrego un informe con el que actuar antes de la LOI.",
    primaryCta: "RESERVAR UNA LLAMADA DE 15 MIN →",
    backLink: "← TODOS LOS SERVICIOS",
  },
  covers: {
    number: "§01",
    heading: "Qué cubre el informe",
    intro:
      "Una empresa, un informe escrito, con evidencias para cada hallazgo y una estimación del coste de corregir cada señal de alarma después de la operación.",
    items: [
      {
        title: "Arquitectura y salud del código",
        detail:
          "Arquitectura frontend, estructura, dependencias, cobertura de pruebas, accesibilidad y rendimiento.",
      },
      {
        title: "Entrega",
        detail:
          "CI/CD, frecuencia de publicación, revisión de código y cómo llega un cambio a producción.",
      },
      {
        title: "Gobernanza de la programación con IA",
        detail:
          "Qué agentes de programación usa el equipo, qué especificaciones, reglas y controles de revisión se aplican a lo que producen, y dónde no se aplica ninguno.",
      },
      {
        title: "Controles de calidad",
        detail:
          "Pruebas, análisis estático, escaneo de seguridad, y qué impide realmente fusionar un cambio.",
      },
      {
        title: "Equipo y riesgo de personas clave",
        detail:
          "Quién tiene el conocimiento, cómo está documentado y en cuánto tiempo una persona nueva en el equipo es productiva.",
      },
      {
        title: "Señales de alarma",
        detail:
          "Lo que me preocuparía como inversor, por orden de importancia, con lo que costaría corregir cada punto.",
      },
    ],
  },
  outOfScope: {
    number: "§02",
    heading: "Fuera de alcance",
    items: [
      "Infraestructura, coste de la nube y revisiones de DevOps",
      "Pruebas de penetración y certificaciones de seguridad",
      "Escalabilidad del backend y arquitectura de datos a gran escala",
      "Revisión legal, de propiedad intelectual y de licencias",
    ],
    note: "Si veo riesgos en estas áreas, el informe lo indica, para que sepa dónde mirar después.",
  },
  process: {
    number: "§03",
    heading: "Cómo funciona",
    steps: [
      {
        number: "01 —",
        title: "NDA",
        detail: "Un NDA mutuo, firmado antes de cualquier acceso.",
      },
      {
        number: "02 —",
        title: "Acceso",
        detail:
          "Acceso de solo lectura a los repositorios y a la CI, y dos llamadas con el responsable técnico.",
      },
      {
        number: "03 —",
        title: "Revisión",
        detail: "Cinco días hábiles desde el acceso hasta el informe escrito.",
      },
      {
        number: "04 —",
        title: "Presentación",
        detail:
          "Una llamada de 45 minutos para repasar los hallazgos. El informe es suyo para compartirlo con su comité de inversión.",
      },
    ],
  },
  price: {
    number: "§04",
    heading: "Precio",
    fromPrice: "desde {price}",
    detail:
      "Precio cerrado por una empresa, un producto, un equipo de ingeniería y hasta 3 repositorios, sin IVA. Un alcance mayor (más repositorios, productos o equipos) se presupuesta antes de empezar. A los inversores fuera de España se les aplica la tarifa de su región.",
    payment: "50% a la firma, 50% a la entrega del informe.",
  },
  faq: {
    number: "§05",
    heading: "Preguntas frecuentes",
    items: [
      {
        question: "¿Para quién es?",
        answer:
          "Inversores de fase seed y serie A, sindicatos de business angels, aceleradoras y compradores de pequeñas empresas de software. También pueden encargarlo los fundadores que preparan una ronda, para corregir problemas antes de que los encuentren los inversores.",
      },
      {
        question: "¿Por qué usted?",
        answer:
          "Más de 15 años de arquitectura frontend y liderazgo de ingeniería, entre otros en Carlsberg Group, EUROCONTROL y Nexthink, y trabajo práctico para que la entrega asistida por IA sea gobernada y medible. La trayectoria está en la página principal.",
      },
      {
        question: "¿Qué pasa con el código de la empresa?",
        answer:
          "Trabajo con acceso de solo lectura y bajo NDA, y no conservo ninguna copia del código después de la presentación.",
      },
      {
        question: "¿Puede hacerse más rápido?",
        answer:
          "A veces. Indíqueme el plazo en la llamada y le diré con franqueza si los cinco días hábiles pueden ser menos.",
      },
    ],
  },
  contact: {
    number: "§06",
    heading: {
      lead: "¿Tiene una operación en ",
      accent: "marcha?",
    },
    intro:
      "Reserve una llamada de 15 minutos. Le diré si esta revisión encaja antes de que firme nada.",
    bookCta: "RESERVAR UNA LLAMADA DE 15 MIN →",
  },
};
