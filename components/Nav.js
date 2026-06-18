import Link from "next/link";
import Image from "next/image";

export default function Nav() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center">
          <Image
            src="/logocoopsar.png"
            alt="COOPSAR"
            width={190}
            height={56}
            priority
            className="h-10 w-auto object-contain"
          />
        </Link>
        <nav className="flex flex-wrap gap-2 text-sm font-medium text-slate-700">
          <Link className="rounded-md px-3 py-2 hover:bg-slate-100" href="/encuesta">Encuesta</Link>
          <Link className="rounded-md px-3 py-2 hover:bg-slate-100" href="/dashboard">Dashboard</Link>
          <Link className="rounded-md px-3 py-2 hover:bg-slate-100" href="/analisis-ia">Análisis IA</Link>
        </nav>
      </div>
    </header>
  );
}
