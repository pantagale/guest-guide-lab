import { ModuleHeader } from "@/components/ModuleHeader";
import { VideoPlayerTrigger } from "@/components/VideoPlayerTrigger";
import { WifiCopyCard } from "@/components/WifiCopyCard";
import { getVideoLabels, resolveVideoForKey } from "@/lib/page-helpers";
import type { PropertyConfig, PropertyTranslation } from "@/lib/schema";

interface WifiViewProps {
  config: PropertyConfig;
  t: PropertyTranslation;
}

export function WifiView({ config, t }: WifiViewProps) {
  const mod = t.modules.wifi;
  const videoLabels = getVideoLabels(t);
  const modemVideo = resolveVideoForKey(config.wifi.modemVideoId, "modem-gateway", config, t);

  return (
    <div className="space-y-5">
      <ModuleHeader title={mod.title} intro={mod.intro} />

      <WifiCopyCard
        ssid={config.wifi.ssid}
        password={config.wifi.password}
        labels={{
          networkLabel: t.wifi.networkLabel,
          passwordLabel: t.wifi.passwordLabel,
          copyButton: t.wifi.copyButton,
          copiedButton: t.wifi.copiedButton,
          copiedAnnouncement: t.wifi.copiedAnnouncement,
          copyError: t.wifi.copyError,
        }}
      />

      <section className="space-y-3.5 rounded-xl border border-[#111111] bg-[#f5f5f5] p-4">
        <h2 className="text-base font-semibold leading-snug text-[#111111]">
          {t.wifi.modemWarningTitle}
        </h2>
        <p className="text-[15px] leading-relaxed text-[#333333]">{t.wifi.modemWarningBody}</p>
        {modemVideo && (
          <div className="pt-1">
            <VideoPlayerTrigger
              src={modemVideo.src}
              orientation={modemVideo.orientation}
              title={modemVideo.title}
              labels={videoLabels}
            />
          </div>
        )}
      </section>
    </div>
  );
}
