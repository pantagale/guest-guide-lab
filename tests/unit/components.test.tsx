import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EmergencyCallCard } from "@/components/EmergencyCallCard";
import { VideoPlayerTrigger } from "@/components/VideoPlayerTrigger";
import { WifiCopyCard } from "@/components/WifiCopyCard";

vi.mock("next/navigation", () => ({
  usePathname: () => "/demo/wifi",
}));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("WifiCopyCard", () => {
  const labels = {
    networkLabel: "Nome rete (SSID)",
    passwordLabel: "Password di esempio",
    copyButton: "Copia password",
    copiedButton: "Copiato",
    copiedAnnouncement: "Password copiata negli appunti.",
    copyError: "Impossibile copiare automaticamente.",
  };

  it("updates button text and announces copy only on clipboard success", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    render(<WifiCopyCard ssid="GuestGuide-DEMO" password="SoloEsempio-1234" labels={labels} />);

    const button = screen.getByTestId("wifi-copy-button");
    expect(button).toHaveTextContent("Copia password");

    fireEvent.click(button);

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith("SoloEsempio-1234");
      expect(button).toHaveTextContent("Copiato");
    });
    expect(screen.getByText("Password copiata negli appunti.")).toBeInTheDocument();
  });

  it("shows localized error and does NOT display Copiato when clipboard fails", async () => {
    const writeText = vi.fn().mockRejectedValue(new Error("Permission denied"));
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    render(<WifiCopyCard ssid="GuestGuide-DEMO" password="SoloEsempio-1234" labels={labels} />);

    const button = screen.getByTestId("wifi-copy-button");
    fireEvent.click(button);

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("Impossibile copiare automaticamente.");
    });
    expect(button).toHaveTextContent("Copia password");
    expect(button).not.toHaveTextContent("Copiato");
  });
});

describe("VideoPlayerTrigger", () => {
  const labels = {
    watchVideo: "Guarda il video",
    close: "Chiudi",
    closeLabel: "Chiudi il video",
    demoDisclaimer: "Video sintetico di prova",
    errorMessage: "Errore video",
    openFileFallback: "Apri il file video direttamente",
  };

  it("renders nothing when no video src is configured", () => {
    const { container } = render(<VideoPlayerTrigger labels={labels} />);
    expect(container.firstChild).toBeNull();
  });

  it("does not mount <video> until dialog opens and shows fallback link only on error", () => {
    const { container } = render(
      <VideoPlayerTrigger
        src="/properties/demo/videos/demo-vertical.mp4"
        orientation="vertical"
        title="Video di esempio"
        labels={labels}
      />,
    );

    expect(container.querySelector("video")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Guarda il video" }));

    const video = document.querySelector("video");
    expect(video).not.toBeNull();
    expect(video?.hasAttribute("autoplay")).toBe(false);
    expect(screen.queryByRole("link", { name: "Apri il file video direttamente" })).toBeNull();

    fireEvent.error(video!);
    expect(screen.getByRole("alert")).toHaveTextContent("Errore video");
    const fallback = screen.getByRole("link", { name: "Apri il file video direttamente" });
    expect(fallback).toHaveAttribute("href", "/properties/demo/videos/demo-vertical.mp4");
  });
});

describe("EmergencyCallCard", () => {
  const labels = {
    numberLabel: "Numero unico di emergenza europeo",
    callButton: "Chiama il 112",
    noJsNotice: "Senza JavaScript 112 resta leggibile.",
    cancel: "Annulla",
    close: "Chiudi",
    dialog: {
      title: "Conferma la chiamata al 112",
      description: "Descrizione demo",
      realDescription: "Descrizione reale",
      confirmButton: "Continua alla chiamata",
      demoConfirmedTitle: "Simulazione completata",
      demoConfirmedBody: "Modalità dimostrativa attiva: nessuna chiamata reale.",
      closeAfterDemo: "Chiudi avviso",
    },
  };

  it("uses a button trigger without tel: link and guards against accidental double-tap", async () => {
    let now = 1000;
    vi.spyOn(performance, "now").mockImplementation(() => now);

    render(<EmergencyCallCard number="112" demoMode={true} labels={labels} />);

    expect(document.querySelector('a[href^="tel:"]')).toBeNull();
    const trigger = screen.getByTestId("emergency-call-trigger");
    expect(trigger.tagName).toBe("BUTTON");

    fireEvent.click(trigger);

    const confirmBtn = screen.getByTestId("emergency-dialog-confirm");
    // Rapid accidental double-tap 100ms later should be ignored
    now = 1100;
    fireEvent.click(confirmBtn);
    expect(screen.queryByTestId("emergency-demo-confirmed")).toBeNull();

    // Intentional click after guard window confirms demo simulation
    now = 1500;
    fireEvent.click(confirmBtn);
    expect(screen.getByTestId("emergency-demo-confirmed")).toHaveTextContent(
      "Modalità dimostrativa attiva: nessuna chiamata reale.",
    );
  });
});
