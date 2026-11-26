import type { PropertyConfig, PropertyTranslation } from "./schema";
import type { VideoLabels } from "@/components/VideoPlayerTrigger";

export function getVideoLabels(t: PropertyTranslation): VideoLabels {
  return {
    watchVideo: t.common.watchVideo,
    close: t.common.close,
    closeLabel: t.video.closeLabel,
    demoDisclaimer: t.video.demoDisclaimer,
    errorMessage: t.video.errorMessage,
    openFileFallback: t.video.openFileFallback,
  };
}

export function resolveVideoForKey(
  videoId: string | undefined,
  titleKey: string,
  config: PropertyConfig,
  t: PropertyTranslation,
): { src: string; orientation: "vertical" | "horizontal"; title: string } | null {
  if (!videoId) {
    return null;
  }
  const media = config.media.videos[videoId];
  const title = t.video.titles[titleKey];
  if (!media || !title) {
    return null;
  }
  return {
    src: media.src,
    orientation: media.orientation,
    title,
  };
}
