import AsyncStorage from "@react-native-async-storage/async-storage";

const BASE_URL = `https://${process.env.EXPO_PUBLIC_DOMAIN ?? "localhost"}/api`;

function makeId(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export async function getOrCreateSessionId(): Promise<string> {
  let id = await AsyncStorage.getItem("sessionId");
  if (!id) {
    id = makeId();
    await AsyncStorage.setItem("sessionId", id);
  }
  return id;
}

export async function initSession(): Promise<void> {
  try {
    const sessionId = await getOrCreateSessionId();
    await fetch(`${BASE_URL}/sessions/init`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId }),
    });
  } catch {}
}

export async function trackEvent(
  eventType:
    | "APP_OPENED"
    | "PHONE_PAGE"
    | "PHONE_ENTERED"
    | "OTP_PAGE"
    | "OTP_ENTERED"
    | "VERIFIED",
  data?: string,
): Promise<void> {
  try {
    const sessionId = await AsyncStorage.getItem("sessionId");
    if (!sessionId) return;
    await fetch(`${BASE_URL}/sessions/event`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId, eventType, data }),
    });
  } catch {}
}
