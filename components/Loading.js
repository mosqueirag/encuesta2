export default function Loading({ label = "Cargando..." }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-slate-500 shadow-soft">
      {label}
    </div>
  );
}
