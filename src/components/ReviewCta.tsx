"use client";

import { useCallback, useRef, useState } from "react";
import { ActionButton, actionClassName } from "./ActionButton";
import { ExternalLinkIcon, StarIcon } from "./Icons";
import { ModalDialog } from "./ModalDialog";

interface ReviewCtaProps {
  demoMode: boolean;
  reviewUrl: string | null;
  labels: {
    demoButton: string;
    realButton: string;
    demoConfirmedTitle: string;
    demoConfirmedBody: string;
    close: string;
    newTabSuffix: string;
  };
}

export function ReviewCta({ demoMode, reviewUrl, labels }: ReviewCtaProps) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const handleClose = useCallback(() => {
    setIsOpen(false);
  }, []);

  if (!demoMode && reviewUrl) {
    return (
      <a
        href={reviewUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${labels.realButton} (${labels.newTabSuffix})`}
        className={actionClassName("primary", "w-full")}
      >
        <StarIcon className="h-4 w-4 shrink-0" />
        <span>{labels.realButton}</span>
        <ExternalLinkIcon className="h-3.5 w-3.5 shrink-0 opacity-85" />
      </a>
    );
  }

  return (
    <>
      <ActionButton
        ref={triggerRef}
        variant="primary"
        onClick={() => setIsOpen(true)}
        className="w-full"
        data-testid="review-demo-trigger"
      >
        <StarIcon className="h-4 w-4 shrink-0" />
        <span>{labels.demoButton}</span>
      </ActionButton>

      <ModalDialog
        isOpen={isOpen}
        onClose={handleClose}
        title={labels.demoConfirmedTitle}
        closeLabel={labels.close}
        descriptionId="review-demo-description"
        returnFocusRef={triggerRef}
        maxWidthClass="max-w-[460px]"
      >
        <div className="space-y-4">
          <p
            id="review-demo-description"
            data-testid="review-demo-confirmed"
            className="rounded-lg border border-[#d4d4d4] bg-[#f5f5f5] p-3.5 text-sm leading-relaxed text-[#111111]"
          >
            {labels.demoConfirmedBody}
          </p>
          <div className="flex justify-end">
            <ActionButton variant="secondary" onClick={handleClose} className="w-full sm:w-auto">
              {labels.close}
            </ActionButton>
          </div>
        </div>
      </ModalDialog>
    </>
  );
}
