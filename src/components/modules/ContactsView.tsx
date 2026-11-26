import { InternalActionLink } from "@/components/ActionButton";
import { ModuleHeader } from "@/components/ModuleHeader";
import { buildLocalizedHref, type Lang } from "@/lib/i18n";
import { isModuleVisible } from "@/lib/property-rules";
import type { PropertyConfig, PropertyTranslation } from "@/lib/schema";

interface ContactsViewProps {
  config: PropertyConfig;
  t: PropertyTranslation;
  lang: Lang;
}

export function ContactsView({ config, t, lang }: ContactsViewProps) {
  const mod = t.modules.contatti;
  const emergencyActive = isModuleVisible("emergenze", config);
  const emergencyHref = buildLocalizedHref(`/${config.property.slug}/emergenze`, lang);

  return (
    <div className="space-y-5">
      <ModuleHeader title={mod.title} intro={mod.intro} />

      <section className="space-y-3 rounded-xl border border-[#d4d4d4] bg-white p-4">
        <h2 className="text-lg font-semibold leading-snug text-[#111111]">
          {t.contacts.groupTitle}
        </h2>
        <p className="text-[15px] leading-relaxed text-[#222222]">{t.contacts.groupBody}</p>
        <p className="rounded-lg border border-[#d4d4d4] bg-[#f5f5f5] p-3 text-sm leading-relaxed text-[#333333]">
          {t.contacts.responseNote}
        </p>
      </section>

      {emergencyActive && (
        <section className="space-y-3 rounded-xl border border-[#111111] bg-white p-4">
          <h2 className="text-base font-semibold leading-snug text-[#111111]">
            {t.contacts.emergencyTitle}
          </h2>
          <p className="text-sm leading-relaxed text-[#333333]">{t.contacts.emergencyBody}</p>
          <InternalActionLink href={emergencyHref} variant="secondary" className="w-full sm:w-auto">
            {t.contacts.emergencyAction}
          </InternalActionLink>
        </section>
      )}
    </div>
  );
}
