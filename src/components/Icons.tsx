import type { ModuleId } from "@/lib/schema";

interface IconProps {
  className?: string;
}

export function ModuleIcon({ id, className = "h-14 w-14" }: { id: ModuleId; className?: string }) {
  const common = {
    viewBox: "0 0 56 56",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
    "aria-hidden": true as const,
  };

  switch (id) {
    case "come-arrivare":
      return (
        <svg {...common}>
          <path d="M12 42L24 34L34 40L44 33" />
          <path d="M28 11C22.477 11 18 15.477 18 21C18 28.5 28 38 28 38C28 38 38 28.5 38 21C38 15.477 33.523 11 28 11Z" />
          <circle cx="28" cy="21" r="3.5" />
        </svg>
      );
    case "accesso":
      return (
        <svg {...common}>
          <rect x="14" y="10" width="28" height="36" rx="4" />
          <circle cx="28" cy="24" r="4" />
          <path d="M28 28V35" />
          <path d="M10 46H46" />
        </svg>
      );
    case "wifi":
      return (
        <svg {...common}>
          <path d="M11 23C20.5 14.5 35.5 14.5 45 23" />
          <path d="M17 30C23.2 24.4 32.8 24.4 39 30" />
          <path d="M23 36.5C25.8 34 30.2 34 33 36.5" />
          <circle cx="28" cy="42" r="2.2" fill="currentColor" stroke="none" />
        </svg>
      );
    case "la-casa":
      return (
        <svg {...common}>
          <path d="M10 26L28 11L46 26" />
          <path d="M15 22.5V43H41V22.5" />
          <path d="M23 43V31H33V43" />
        </svg>
      );
    case "dintorni":
      return (
        <svg {...common}>
          <circle cx="28" cy="28" r="17" />
          <polygon points="34,22 30,30 22,34 26,26" />
          <circle cx="28" cy="28" r="1.5" fill="currentColor" stroke="none" />
        </svg>
      );
    case "consigli":
      return (
        <svg {...common}>
          <path d="M28 11L32.8 20.8L43.6 22.4L35.8 30L37.6 40.8L28 35.7L18.4 40.8L20.2 30L12.4 22.4L23.2 20.8L28 11Z" />
        </svg>
      );
    case "emergenze":
      return (
        <svg {...common}>
          <circle cx="28" cy="28" r="17" />
          <path d="M28 19V37" />
          <path d="M19 28H37" />
        </svg>
      );
    case "contatti":
      return (
        <svg {...common}>
          <path d="M13 15H43C44.657 15 46 16.343 46 18V35C46 36.657 44.657 38 43 38H24L15 44V38H13C11.343 38 10 36.657 10 35V18C10 16.343 11.343 15 13 15Z" />
          <path d="M19 24H37" />
          <path d="M19 30H31" />
        </svg>
      );
    case "recensione":
      return (
        <svg {...common}>
          <rect x="11" y="12" width="34" height="32" rx="4" />
          <path d="M28 19L30.4 23.9L35.8 24.7L31.9 28.5L32.8 33.9L28 31.3L23.2 33.9L24.1 28.5L20.2 24.7L25.6 23.9L28 19Z" />
        </svg>
      );
  }
}

export function ArrowLeftIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M19 12H5" />
      <path d="M12 19L5 12L12 5" />
    </svg>
  );
}

export function ChevronDownIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M6 9L12 15L18 9" />
    </svg>
  );
}

export function MapPinIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 21C12 21 18 14.8 18 9.5C18 6.186 15.314 3.5 12 3.5C8.686 3.5 6 6.186 6 9.5C6 14.8 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.2" />
    </svg>
  );
}

export function ExternalLinkIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M14 5H19V10" />
      <path d="M10 14L19 5" />
      <path d="M19 14V19H5V5H10" />
    </svg>
  );
}

export function PlayIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <polygon points="10,8.5 16,12 10,15.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function CopyIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15H4C2.895 15 2 14.105 2 13V4C2 2.895 2.895 2 4 2H13C14.105 2 15 2.895 15 4V5" />
    </svg>
  );
}

export function CheckIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M5 13L9.5 17.5L19 7.5" />
    </svg>
  );
}

export function PhoneIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M5 4H9L11 9L8.5 10.5C9.6 12.9 11.1 14.4 13.5 15.5L15 13L20 15V19C20 20.1 19.1 21 18 21C10.3 21 3 13.7 3 6C3 4.9 3.9 4 5 4Z" />
    </svg>
  );
}

export function CloseIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M6 6L18 18" />
      <path d="M18 6L6 18" />
    </svg>
  );
}

export function StarIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 2.5L14.9 8.4L21.4 9.3L16.7 13.9L17.8 20.4L12 17.3L6.2 20.4L7.3 13.9L2.6 9.3L9.1 8.4L12 2.5Z" />
    </svg>
  );
}
