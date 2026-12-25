const DEMO_TOKEN_KEY = "turismo-epuyen-portal-demo-token";

// Local demo auth - passwords stay on the preview server, never in public JSON.
export async function localDemoLogin(email: string, password: string) {
  const response = await fetch("/portal-data/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const payload = (await response.json()) as {
    ok?: boolean;
    profileId?: string;
    token?: string;
    role?: string;
    error?: string;
  };
  if (!response.ok || !payload.ok || !payload.profileId) {
    throw new Error(payload.error || "Invalid credentials");
  }
  if (payload.token) saveDemoAuthToken(payload.token);
  return payload.profileId;
}

export async function localDemoChangePassword(email: string, current: string, next: string) {
  const response = await fetch("/portal-data/change-password", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, current, next }),
  });
  const payload = (await response.json()) as { ok?: boolean; error?: string };
  if (!response.ok || !payload.ok) throw new Error(payload.error || "Invalid credentials");
}

export async function localDemoSetPassword(
  email: string,
  password: string,
  mustChangePassword: boolean,
  profileId?: string,
) {
  const token = readDemoAuthToken();
  const response = await fetch("/portal-data/set-password", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ email, password, mustChangePassword, profileId }),
  });
  const payload = (await response.json()) as { ok?: boolean; error?: string };
  if (!response.ok || !payload.ok) throw new Error(payload.error || "No se pudo actualizar la clave local");
}

// Sidecar status - disable/enable must survive other browsers and HTTP login.
export async function localDemoSetStatus(email: string, status: "active" | "disabled") {
  const token = readDemoAuthToken();
  const response = await fetch("/portal-data/set-status", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ email, status }),
  });
  const payload = (await response.json()) as { ok?: boolean; error?: string };
  if (!response.ok || !payload.ok) throw new Error(payload.error || "No se pudo actualizar el estado local");
}

export function saveDemoAuthToken(token: string) {
  sessionStorage.setItem(DEMO_TOKEN_KEY, token);
}

export function readDemoAuthToken(): string | null {
  return sessionStorage.getItem(DEMO_TOKEN_KEY);
}

export function clearDemoAuthToken() {
  sessionStorage.removeItem(DEMO_TOKEN_KEY);
}
