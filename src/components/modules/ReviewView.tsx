import { ModuleHeader } from "@/components/ModuleHeader";
import { ReviewCta } from "@/components/ReviewCta";
import type { PropertyConfig, PropertyTranslation } from "@/lib/schema";

interface ReviewViewProps {
  config: PropertyConfig;
  t: PropertyTranslation;
}

export function ReviewView({ config, t }: ReviewViewProps) {
  const mod = t.modules.recensione;

  return (
    <div className="space-y-5">
      <ModuleHeader title={mod.title} intro={mod.intro} />

      <section className="space-y-4 rounded-xl border border-[#d4d4d4] bg-white p-5">
        <h2 className="text-lg font-semibold leading-snug text-[#111111]">
          {t.review.heading}
        </h2>
        <p className="text-[15px] leading-relaxed text-[#222222]">{t.review.paragraph1}</p>
        <p className="text-[15px] leading-relaxed text-[#222222]">{t.review.paragraph2}</p>

        <div className="pt-1">
          <ReviewCta
            demoMode={config.review.demoMode}
            reviewUrl={config.review.reviewUrl}
            labels={{
              demoButton: t.review.demoButton,
              realButton: t.review.realButton,
              demoConfirmedTitle: t.review.demoConfirmedTitle,
              demoConfirmedBody: t.review.demoConfirmedBody,
              close: t.common.close,
              newTabSuffix: t.common.openInNewTabSuffix,
            }}
          />
        </div>
      </section>

      <section className="space-y-2 rounded-xl border border-[#d4d4d4] bg-[#f5f5f5] p-4">
        <h2 className="text-base font-semibold leading-snug text-[#111111]">
          {t.review.feedbackTitle}
        </h2>
        <p className="text-sm leading-relaxed text-[#333333]">{t.review.feedbackBody}</p>
      </section>
    </div>
  );
}
