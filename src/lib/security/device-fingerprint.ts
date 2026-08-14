/**
 * Generador de huella anónima no invasiva en el cliente (Antifraude).
 * No recopila información personal identificable (PII).
 */
export async function getAnonymousDeviceHash(): Promise<string> {
  if (typeof window === "undefined") {
    return "server-mock-hash";
  }

  try {
    const existing = localStorage.getItem("quibor_device_id");
    if (existing) return existing;

    const components = [
      navigator.userAgent,
      navigator.language,
      screen.width + "x" + screen.height,
      screen.colorDepth,
      new Date().getTimezoneOffset(),
      Math.random().toString(36).substring(2, 10),
    ];

    const rawString = components.join("###");
    const encoder = new TextEncoder();
    const data = encoder.encode(rawString);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("").substring(0, 24);

    localStorage.setItem("quibor_device_id", hashHex);
    return hashHex;
  } catch {
    const fallback = "dev-" + Math.random().toString(36).substring(2, 12);
    return fallback;
  }
}
