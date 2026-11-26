import { headers } from "next/headers";
import { InternalActionLink } from "@/components/ActionButton";
import { buildLocalizedHref, LANG_HEADER_NAME, resolveLang } from "@/lib/i18n";
import { loadProperty } from "@/lib/property-loader";

export default async function NotFoundPage() {
  const headerList = await headers();
  const lang = resolveLang(headerList.get(LANG_HEADER_NAME));
  const demo = loadProperty("demo");
  const t = demo?.translations[lang];

  const title = t?.common.notFoundTitle ?? "Pagina non trovata";
  const body =
    t?.common.notFoundBody ??
    "La guida o la sezione richiesta non esiste in questo ambiente dimostrativo.";
  const actionLabel = t?.common.notFoundAction ?? "Vai alla guida dimostrativa";
  const demoBadge = t?.common.demoBadge ?? "Ambiente dimostrativo — dati di esempio";

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[560px] flex-col justify-center px-4 py-12">
      <div className="space-y-4 rounded-xl border border-[#111111] bg-white p-6">
        <p className="inline-block rounded-md border border-[#d4d4d4] bg-[#f5f5f5] px-2.5 py-1 text-xs font-medium text-[#333333]">
          {demoBadge}
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-[#111111]">404 — {title}</h1>
        <p className="text-[15px] leading-relaxed text-[#4a4a4a]">{body}</p>
        <div className="pt-2">
          <InternalActionLink href={buildLocalizedHref("/demo", lang)} variant="primary">
            {actionLabel}
          </InternalActionLink>
        </div>
      </div>
    </main>
  );
}
