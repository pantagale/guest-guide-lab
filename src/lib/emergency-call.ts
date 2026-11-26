export interface EmergencyCallExecutionOptions {
  number: string;
  demoMode: boolean;
  launchUri?: (uri: string) => void;
}

export type EmergencyCallResult =
  | {
      mode: "demo";
      initiated: false;
      uri: null;
    }
  | {
      mode: "real";
      initiated: true;
      uri: string;
    };

export function buildEmergencyTelUri(number: string): string {
  const sanitized = number.trim();
  if (!/^[0-9]{3,6}$/.test(sanitized)) {
    throw new Error(`Invalid emergency phone number: "${number}"`);
  }
  return `tel:${sanitized}`;
}

function defaultLaunchUri(uri: string): void {
  if (typeof window !== "undefined") {
    window.location.href = uri;
  }
}

/**
 * Isolated emergency call adapter.
 * - In demoMode (default for Guest Guide Lab): never invokes any tel: URI.
 * - In real mode: builds tel:<number> from config and invokes launchUri ONLY after explicit confirmation.
 */
export function executeEmergencyCallAction(
  options: EmergencyCallExecutionOptions,
): EmergencyCallResult {
  if (options.demoMode) {
    return {
      mode: "demo",
      initiated: false,
      uri: null,
    };
  }

  const uri = buildEmergencyTelUri(options.number);
  const launcher = options.launchUri ?? defaultLaunchUri;
  launcher(uri);

  return {
    mode: "real",
    initiated: true,
    uri,
  };
}
