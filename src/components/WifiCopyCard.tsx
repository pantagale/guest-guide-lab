"use client";

import { useEffect, useRef, useState } from "react";
import { ActionButton } from "./ActionButton";
import { CheckIcon, CopyIcon } from "./Icons";

interface WifiCopyCardProps {
  ssid: string;
  password: string;
  labels: {
    networkLabel: string;
    passwordLabel: string;
    copyButton: string;
    copiedButton: string;
    copiedAnnouncement: string;
    copyError: string;
  };
}

export function WifiCopyCard({ ssid, password, labels }: WifiCopyCardProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }

    try {
      if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
        throw new Error("Clipboard API unavailable");
      }
      await navigator.clipboard.writeText(password);
      setStatus("copied");
      resetTimerRef.current = window.setTimeout(() => {
        setStatus("idle");
        resetTimerRef.current = null;
      }, 3000);
    } catch {
      setStatus("error");
    }
  };

  const isCopied = status === "copied";

  return (
    <section className="space-y-4 rounded-xl border border-[#d4d4d4] bg-white p-4">
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#4a4a4a]">
          {labels.networkLabel}
        </p>
        <p
          data-testid="wifi-ssid"
          className="break-all rounded-lg border border-[#e5e5e5] bg-[#f5f5f5] px-3 py-2.5 font-mono text-base font-semibold text-[#111111]"
        >
          {ssid}
        </p>
      </div>

      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#4a4a4a]">
          {labels.passwordLabel}
        </p>
        <p
          data-testid="wifi-password"
          className="break-all rounded-lg border border-[#e5e5e5] bg-[#f5f5f5] px-3 py-2.5 font-mono text-base font-semibold text-[#111111]"
        >
          {password}
        </p>
      </div>

      <ActionButton
        variant={isCopied ? "inverted" : "primary"}
        onClick={handleCopy}
        className="w-full"
        data-testid="wifi-copy-button"
      >
        {isCopied ? (
          <CheckIcon className="h-5 w-5 shrink-0" />
        ) : (
          <CopyIcon className="h-5 w-5 shrink-0" />
        )}
        <span>{isCopied ? labels.copiedButton : labels.copyButton}</span>
      </ActionButton>

      <div aria-live="polite" className="min-h-[1.25rem]">
        {status === "copied" && (
          <p className="text-sm font-medium text-[#111111]">{labels.copiedAnnouncement}</p>
        )}
        {status === "error" && (
          <p role="alert" className="text-sm font-medium text-[#111111] underline decoration-1">
            {labels.copyError}
          </p>
        )}
      </div>
    </section>
  );
}
