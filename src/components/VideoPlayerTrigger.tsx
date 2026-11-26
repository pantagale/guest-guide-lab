"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ActionButton, actionClassName } from "./ActionButton";
import { ExternalLinkIcon, PlayIcon } from "./Icons";
import { ModalDialog } from "./ModalDialog";

export interface VideoLabels {
  watchVideo: string;
  close: string;
  closeLabel: string;
  demoDisclaimer: string;
  errorMessage: string;
  openFileFallback: string;
}

interface VideoPlayerTriggerProps {
  src?: string;
  orientation?: "vertical" | "horizontal";
  title?: string;
  labels: VideoLabels;
}

export function VideoPlayerTrigger({
  src,
  orientation = "vertical",
  title,
  labels,
}: VideoPlayerTriggerProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [hasError, setHasError] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const stopAndResetVideo = useCallback(() => {
    const videoEl = videoRef.current;
    if (!videoEl) {
      return;
    }
    try {
      videoEl.pause();
      videoEl.currentTime = 0;
      videoEl.removeAttribute("src");
      videoEl.load();
    } catch {
      // Ignore cleanup errors if element is already detached
    }
  }, []);

  const handleClose = useCallback(() => {
    stopAndResetVideo();
    setIsOpen(false);
    setHasError(false);
  }, [stopAndResetVideo]);

  // Stop playback and close modal on route navigation
  useEffect(() => {
    return () => {
      stopAndResetVideo();
    };
  }, [pathname, stopAndResetVideo]);

  if (!src || !title) {
    return null;
  }

  return (
    <>
      <ActionButton
        ref={triggerRef}
        variant="primary"
        onClick={() => {
          setHasError(false);
          setIsOpen(true);
        }}
        className="w-full sm:w-auto"
      >
        <PlayIcon className="h-5 w-5 shrink-0" />
        <span>{labels.watchVideo}</span>
      </ActionButton>

      <ModalDialog
        isOpen={isOpen}
        onClose={handleClose}
        title={title}
        closeLabel={labels.close}
        descriptionId="video-demo-disclaimer"
        returnFocusRef={triggerRef}
        maxWidthClass={orientation === "horizontal" ? "max-w-[680px]" : "max-w-[460px]"}
      >
        <div className="flex flex-col gap-3">
          <p
            id="video-demo-disclaimer"
            className="rounded-lg border border-[#d4d4d4] bg-[#f5f5f5] px-3 py-2 text-xs leading-relaxed text-[#333333]"
          >
            {labels.demoDisclaimer}
          </p>

          {!hasError ? (
            <div className="flex items-center justify-center rounded-lg border border-[#d4d4d4] bg-[#111111] p-1">
              <video
                ref={videoRef}
                src={src}
                controls
                playsInline
                preload="metadata"
                onError={() => setHasError(true)}
                className="max-h-[calc(100dvh-15rem)] w-auto max-w-full rounded object-contain"
              />
            </div>
          ) : (
            <div
              role="alert"
              className="space-y-3 rounded-lg border border-[#111111] bg-[#f5f5f5] p-4"
            >
              <p className="text-sm leading-relaxed text-[#111111]">{labels.errorMessage}</p>
              <a
                href={src}
                target="_blank"
                rel="noopener noreferrer"
                className={actionClassName("primary", "w-full sm:w-auto")}
              >
                <span>{labels.openFileFallback}</span>
                <ExternalLinkIcon className="h-4 w-4 shrink-0" />
              </a>
            </div>
          )}
        </div>
      </ModalDialog>
    </>
  );
}
