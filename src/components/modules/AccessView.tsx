import { ModuleHeader } from "@/components/ModuleHeader";
import { VideoPlayerTrigger } from "@/components/VideoPlayerTrigger";
import { getVideoLabels, resolveVideoForKey } from "@/lib/page-helpers";
import { formatDemoAddress, requireTranslationEntry } from "@/lib/property-rules";
import type { PropertyConfig, PropertyTranslation } from "@/lib/schema";

interface AccessViewProps {
  config: PropertyConfig;
  t: PropertyTranslation;
}

export function AccessView({ config, t }: AccessViewProps) {
  const mod = t.modules.accesso;
  const videoLabels = getVideoLabels(t);
  const formattedAddress = formatDemoAddress(config, t);

  return (
    <div className="space-y-5">
      <ModuleHeader title={mod.title} intro={mod.intro} />

      <section className="space-y-2 rounded-xl border-2 border-[#111111] bg-white p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#4a4a4a]">
          {t.common.addressLabel}
        </p>
        <p data-testid="access-address" className="text-lg font-semibold leading-snug text-[#111111]">
          {formattedAddress}
        </p>
        <p className="text-sm text-[#4a4a4a]">
          {t.common.floorLabel}: {t.common.floorExampleValue}
        </p>
      </section>

      <p className="rounded-xl border border-[#d4d4d4] bg-[#f5f5f5] p-3.5 text-sm leading-relaxed text-[#333333]">
        {t.access.codesNotice}
      </p>

      <ol className="space-y-3.5">
        {config.access.steps.map((step) => {
          const stepT = requireTranslationEntry(
            t.access.steps[step.id],
            `access.steps.${step.id}`,
          );
          const video = resolveVideoForKey(step.videoId, step.id, config, t);

          return (
            <li
              key={step.id}
              id={step.id}
              className="scroll-anchor space-y-3 rounded-xl border border-[#d4d4d4] bg-white p-4"
            >
              <h2 className="text-base font-semibold leading-snug text-[#111111]">
                {stepT.title}
              </h2>
              <p className="text-[15px] leading-relaxed text-[#333333]">{stepT.body}</p>
              {video && (
                <div className="pt-1">
                  <VideoPlayerTrigger
                    src={video.src}
                    orientation={video.orientation}
                    title={video.title}
                    labels={videoLabels}
                  />
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
