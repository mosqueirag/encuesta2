"use client";

import { useState } from "react";
import Nav from "@/components/Nav";
import { QUESTIONS } from "@/lib/surveyOptions";

const initialForm = {
  attention_professionalism: "",
  response_time_punctuality: "",
  solution_effectiveness: "",
  general_satisfaction: "",
  additional_comment: "",
};

export default function EncuestaPage() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(null);

  function updateField(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setSuccess(null);
    const response = await fetch("/api/responses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await response.json();
    setSubmitting(false);

    if (!response.ok) {
      setErrors(data.errors || { form: "No se pudo guardar la encuesta." });
      return;
    }

    setForm(initialForm);
    setErrors({});
    setSuccess(data.response);
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <Nav />
      <section className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-600">Encuesta</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-950">Calidad del Servicio Técnico</h1>
          <p className="mt-3 text-slate-600">
            Sus respuestas nos ayudan a mejorar la atención, la puntualidad y la efectividad de cada intervención.
          </p>
        </div>

        {success ? (
          <div className="mb-6 rounded-lg border border-green-200 bg-green-50 p-4 text-green-900">
            Gracias por responder. Su encuesta fue registrada con el ID <strong>{success.survey_code}</strong>.
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-5 rounded-lg border border-slate-200 bg-white p-5 shadow-soft sm:p-6">
          {QUESTIONS.map((question, index) => (
            <fieldset key={question.key} className="border-b border-slate-100 pb-5 last:border-b-0 last:pb-0">
              <legend className="text-base font-semibold text-slate-950">
                {index + 1}. {question.title}
              </legend>
              <p className="mt-1 text-sm text-slate-600">{question.prompt}</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {question.options.map((option) => (
                  <label
                    key={option}
                    className={`flex cursor-pointer items-center gap-3 rounded-md border p-3 text-sm transition ${
                      form[question.key] === option
                        ? "border-brand-500 bg-brand-50 text-brand-900"
                        : "border-slate-200 bg-white hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name={question.key}
                      value={option}
                      checked={form[question.key] === option}
                      onChange={(event) => updateField(question.key, event.target.value)}
                      className="h-4 w-4 accent-brand-600"
                    />
                    <span>{option}</span>
                  </label>
                ))}
              </div>
              {errors[question.key] ? <p className="mt-2 text-sm text-red-600">{errors[question.key]}</p> : null}
            </fieldset>
          ))}

          <label className="block">
            <span className="font-semibold text-slate-950">5. Comentario adicional</span>
            <textarea
              value={form.additional_comment}
              onChange={(event) => updateField("additional_comment", event.target.value)}
              rows={4}
              placeholder="Puede dejar un comentario opcional sobre su experiencia."
              className="focus-ring mt-2 w-full rounded-md border border-slate-300 px-3 py-2"
            />
          </label>

          {errors.form ? <p className="text-sm text-red-600">{errors.form}</p> : null}

          <button
            type="submit"
            disabled={submitting}
            className="focus-ring w-full rounded-md bg-brand-600 px-5 py-3 font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Guardando..." : "Enviar encuesta"}
          </button>
        </form>
      </section>
    </main>
  );
}
