import Link from "next/link";
import type { AnchorHTMLAttributes, ComponentPropsWithRef, ReactNode } from "react";
import { ExternalLinkIcon, MapPinIcon } from "./Icons";

export type ActionVariant = "primary" | "secondary" | "inverted";

const BASE_CLASSES =
  "inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-center text-[15px] font-medium leading-snug transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111] disabled:cursor-not-allowed disabled:opacity-50";

const VARIANT_CLASSES: Record<ActionVariant, string> = {
  primary: "bg-[#111111] text-white border border-[#111111] hover:bg-[#2b2b2b] active:bg-black",
  secondary:
    "bg-white text-[#111111] border border-[#111111] hover:bg-[#f5f5f5] active:bg-[#ebebeb]",
  inverted:
    "bg-white text-[#111111] border-2 border-[#111111] hover:bg-[#f5f5f5] active:bg-[#ebebeb]",
};

export function actionClassName(variant: ActionVariant = "primary", className = ""): string {
  return `${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${className}`.trim();
}

interface ActionButtonProps extends ComponentPropsWithRef<"button"> {
  variant?: ActionVariant;
  children: ReactNode;
}

export function ActionButton({
  variant = "primary",
  className = "",
  type = "button",
  children,
  ...rest
}: ActionButtonProps) {
  return (
    <button type={type} className={actionClassName(variant, className)} {...rest}>
      {children}
    </button>
  );
}

interface InternalActionLinkProps {
  href: string;
  variant?: ActionVariant;
  className?: string;
  children: ReactNode;
  ariaLabel?: string;
}

export function InternalActionLink({
  href,
  variant = "primary",
  className = "",
  children,
  ariaLabel,
}: InternalActionLinkProps) {
  return (
    <Link href={href} aria-label={ariaLabel} className={actionClassName(variant, className)}>
      {children}
    </Link>
  );
}

interface ExternalMapsLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "target" | "rel"> {
  href: string;
  label: string;
  accessibleLabel: string;
  newTabSuffix: string;
  variant?: ActionVariant;
  showPin?: boolean;
}

export function ExternalMapsLink({
  href,
  label,
  accessibleLabel,
  newTabSuffix,
  variant = "primary",
  showPin = true,
  className = "",
  ...rest
}: ExternalMapsLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${accessibleLabel} (${newTabSuffix})`}
      className={actionClassName(variant, className)}
      {...rest}
    >
      {showPin && <MapPinIcon className="h-4 w-4 shrink-0" />}
      <span>{label}</span>
      <ExternalLinkIcon className="h-3.5 w-3.5 shrink-0 opacity-85" />
    </a>
  );
}
