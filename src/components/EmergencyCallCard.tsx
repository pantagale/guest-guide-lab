"use client";

import { useCallback, useRef, useState } from "react";
import { executeEmergencyCallAction } from "@/lib/emergency-call";
import { ActionButton } from "./ActionButton";
import { PhoneIcon } from "./Icons";
import { ModalDialog } from "./ModalDialog";

interface EmergencyCallCardProps {
  number: string;
  demoMode: boolean;
  labels: {
    numberLabel: string;
    callButton: string;
    noJsNotice: string;
    cancel: string;
    close: string;
    dialog: {
      title: string;
      description: string;
      realDescription: string;
      confirmButton: string;
      demoConfirmedTitle: string;
      demoConfirmedBody: string;
      closeAfterDemo: string;
    };
  };
}

const DOUBLE_TAP_GUARD_MS = 350;

export function EmergencyCallCard({ number, demoMode, labels }: EmergencyCallCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [demoConfirmed, setDemoConfirmed] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const cancelButtonRef = useRef<HTMLButtonElement>(null);
  const openedAtRef = useRef<number>(0);

  const handleOpen = () => {
    openedAtRef.current = performance.now();
    setDemoConfirmed(false);
    setIsOpen(true);
  };

  const handleClose = useCallback(() => {
    setIsOpen(false);
    setDemoConfirmed(false);
  }, []);

  const handleConfirm = () => {
    // Guard against accidental rapid double-tap on the trigger activating Confirm
    if (performance.now() - openedAtRef.current < DOUBLE_TAP_GUARD_MS) {
      return;
    }

    const result = executeEmergencyCallAction({
      number,
      demoMode,
    });

    if (result.mode === "demo") {
      setDemoConfirmed(true);
    } else {
      handleClose();
    }
  };

  return (
    <section className="space-y-4 rounded-xl border-2 border-[#111111] bg-white p-5">
      <div className="space-y-1 text-center">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#4a4a4a]">
          {labels.numberLabel}
        </p>
        <p
          data-testid="emergency-number"
          className="text-5xl font-bold tracking-wider text-[#111111]"
        >
          {number}
        </p>
      </div>

      <ActionButton
        ref={triggerRef}
        variant="primary"
        onClick={handleOpen}
        className="w-full text-base"
        data-testid="emergency-call-trigger"
      >
        <PhoneIcon className="h-5 w-5 shrink-0" />
        <span>{labels.callButton}</span>
      </ActionButton>

      <noscript>
        <p className="rounded-lg border border-[#d4d4d4] bg-[#f5f5f5] p-3 text-sm leading-relaxed text-[#111111]">
          {labels.noJsNotice}
        </p>
      </noscript>

      <ModalDialog
        isOpen={isOpen}
        onClose={handleClose}
        title={demoConfirmed ? labels.dialog.demoConfirmedTitle : labels.dialog.title}
        closeLabel={labels.close}
        descriptionId="emergency-dialog-description"
        initialFocusRef={cancelButtonRef}
        returnFocusRef={triggerRef}
        maxWidthClass="max-w-[460px]"
      >
        {!demoConfirmed ? (
          <div className="space-y-5">
            <p
              id="emergency-dialog-description"
              className="text-sm leading-relaxed text-[#111111]"
            >
              {demoMode ? labels.dialog.description : labels.dialog.realDescription}
            </p>

            <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
              <ActionButton
                ref={cancelButtonRef}
                variant="secondary"
                onClick={handleClose}
                className="w-full sm:w-auto"
                data-testid="emergency-dialog-cancel"
              >
                {labels.cancel}
              </ActionButton>
              <ActionButton
                variant="primary"
                onClick={handleConfirm}
                className="w-full sm:w-auto"
                data-testid="emergency-dialog-confirm"
              >
                <PhoneIcon className="h-4 w-4 shrink-0" />
                <span>{labels.dialog.confirmButton}</span>
              </ActionButton>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <p
              id="emergency-dialog-description"
              data-testid="emergency-demo-confirmed"
              className="rounded-lg border border-[#111111] bg-[#f5f5f5] p-3.5 text-sm font-medium leading-relaxed text-[#111111]"
            >
              {labels.dialog.demoConfirmedBody}
            </p>
            <div className="flex justify-end">
              <ActionButton
                ref={cancelButtonRef}
                variant="secondary"
                onClick={handleClose}
                className="w-full sm:w-auto"
              >
                {labels.dialog.closeAfterDemo}
              </ActionButton>
            </div>
          </div>
        )}
      </ModalDialog>
    </section>
  );
}
