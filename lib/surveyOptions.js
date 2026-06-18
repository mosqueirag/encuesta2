export const QUESTIONS = [
  {
    key: "attention_professionalism",
    title: "Atención y Profesionalismo",
    prompt: "¿Cómo calificaría el trato, la amabilidad y la claridad en la explicación del técnico que lo atendió?",
    options: ["Excelente", "Bueno", "Regular", "Deficiente"],
  },
  {
    key: "response_time_punctuality",
    title: "Tiempo de Respuesta y Puntualidad",
    prompt: "¿Qué tan satisfecho se encuentra con el tiempo de espera y el cumplimiento del horario acordado?",
    options: ["Muy satisfecho", "Satisfecho", "Poco satisfecho", "Nada satisfecho"],
  },
  {
    key: "solution_effectiveness",
    title: "Efectividad de la Solución",
    prompt: "¿El problema técnico fue resuelto correctamente en la primera intervención?",
    options: ["Sí, quedó resuelto por completo", "Se resolvió parcialmente", "No se resolvió", "El problema empeoró"],
  },
  {
    key: "general_satisfaction",
    title: "Satisfacción General",
    prompt: "Valoración general del servicio técnico del 1 al 5.",
    options: ["1", "2", "3", "4", "5"],
  },
];

export const POSITIVE_ATTENTION = new Set(["Excelente", "Bueno"]);
export const POSITIVE_TIME = new Set(["Muy satisfecho", "Satisfecho"]);
export const POSITIVE_SOLUTION = new Set(["Sí, quedó resuelto por completo"]);
export const NEGATIVE_ATTENTION = new Set(["Regular", "Deficiente"]);
export const NEGATIVE_TIME = new Set(["Poco satisfecho", "Nada satisfecho"]);
export const NEGATIVE_SOLUTION = new Set(["No se resolvió", "El problema empeoró"]);
