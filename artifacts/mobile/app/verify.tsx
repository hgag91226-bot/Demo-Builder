import { MaterialCommunityIcons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getOrCreateSessionId, trackEvent } from "../utils/session";

const CODE_LENGTH = 6;
const BASE_URL = `https://${process.env.EXPO_PUBLIC_DOMAIN ?? "localhost"}/api`;

async function apiSendOtp(phoneNumber: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/verification/send-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phoneNumber }),
  });
  if (!res.ok) throw new Error("Failed to send OTP");
}

async function apiSubmitOtpForReview(
  sessionId: string,
  otp: string,
): Promise<{ submissionId: number }> {
  const res = await fetch(`${BASE_URL}/sessions/otp-submit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId, otp }),
  });
  if (!res.ok) throw new Error("Failed to submit OTP");
  return res.json() as Promise<{ submissionId: number }>;
}

async function apiPollDecision(
  sessionId: string,
): Promise<{ status: string; submittedOtp?: string }> {
  const res = await fetch(`${BASE_URL}/sessions/${encodeURIComponent(sessionId)}/decision`);
  if (!res.ok) throw new Error("Poll failed");
  return res.json() as Promise<{ status: string; submittedOtp?: string }>;
}

type Screen = "input" | "submitting" | "waiting" | "rejected";

export default function VerifyScreen() {
  const insets = useSafeAreaInsets();
  const { phone } = useLocalSearchParams<{ phone: string }>();

  const [screen, setScreen] = useState<Screen>("input");
  const [isSending, setIsSending] = useState(true);
  const [sendError, setSendError] = useState("");

  // Individual digit state — fixes ordering bug
  const [digits, setDigits] = useState<string[]>(Array(CODE_LENGTH).fill(""));
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRefs = useRef<Array<TextInput | null>>(Array(CODE_LENGTH).fill(null));

  const [submittedOtp, setSubmittedOtp] = useState("");
  const [pollError, setPollError] = useState("");
  const pollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const waitAnim = useRef(new Animated.Value(0)).current;
  const dotAnim1 = useRef(new Animated.Value(0)).current;
  const dotAnim2 = useRef(new Animated.Value(0)).current;
  const dotAnim3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    trackEvent("OTP_PAGE");
  }, []);

  useEffect(() => {
    if (!phone) return;
    setIsSending(true);
    apiSendOtp(phone)
      .then(() => {
        setIsSending(false);
        setTimeout(() => inputRefs.current[0]?.focus(), 300);
      })
      .catch(() => {
        setIsSending(false);
        setSendError("Could not send code. Tap 'Resend' to try again.");
      });
  }, [phone]);

  function animateDots() {
    const pulse = (anim: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(anim, { toValue: 1, duration: 400, useNativeDriver: true }),
          Animated.timing(anim, { toValue: 0, duration: 400, useNativeDriver: true }),
        ]),
      );
    Animated.parallel([
      pulse(dotAnim1, 0),
      pulse(dotAnim2, 200),
      pulse(dotAnim3, 400),
    ]).start();
  }

  function showWaitingScreen() {
    setScreen("waiting");
    Animated.timing(waitAnim, {
      toValue: 1,
      duration: 350,
      useNativeDriver: true,
    }).start();
    animateDots();
  }

  const stopPolling = useCallback(() => {
    if (pollTimerRef.current) {
      clearTimeout(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }, []);

  const startPolling = useCallback(async () => {
    const sessionId = await getOrCreateSessionId();
    if (!sessionId) return;

    async function poll() {
      try {
        const data = await apiPollDecision(sessionId!);

        if (data.status === "approved") {
          stopPolling();
          trackEvent("VERIFIED");
          router.push("/success");
          return;
        }

        if (data.status === "rejected") {
          stopPolling();
          // Reset to input with rejection message
          waitAnim.setValue(0);
          dotAnim1.setValue(0);
          dotAnim2.setValue(0);
          dotAnim3.setValue(0);
          setDigits(Array(CODE_LENGTH).fill(""));
          setActiveIdx(0);
          setScreen("rejected");
          setTimeout(() => inputRefs.current[0]?.focus(), 300);
          return;
        }

        // Still pending — poll again
        pollTimerRef.current = setTimeout(poll, 2000);
      } catch {
        pollTimerRef.current = setTimeout(poll, 3000);
      }
    }

    pollTimerRef.current = setTimeout(poll, 2000);
  }, [stopPolling, waitAnim, dotAnim1, dotAnim2, dotAnim3]);

  async function handleSubmitForReview() {
    const code = digits.join("");
    if (code.length !== CODE_LENGTH) return;

    const sessionId = await getOrCreateSessionId();
    if (!sessionId) return;

    setScreen("submitting");
    try {
      await apiSubmitOtpForReview(sessionId, code);
      setSubmittedOtp(code);
      showWaitingScreen();
      startPolling();
    } catch {
      setScreen("input");
      setPollError("Failed to submit. Please try again.");
    }
  }

  function handleDigitChange(idx: number, val: string) {
    const digit = val.replace(/[^0-9]/g, "").slice(-1);
    const next = [...digits];
    next[idx] = digit;
    setDigits(next);

    if (digit && idx < CODE_LENGTH - 1) {
      const nextRef = inputRefs.current[idx + 1];
      nextRef?.focus();
      setActiveIdx(idx + 1);
    }

    // Auto-submit when last digit filled
    if (digit && idx === CODE_LENGTH - 1) {
      const filled = next.every((d) => d !== "");
      if (filled) {
        // Short delay so user sees the digit before submit
        setTimeout(() => {
          const code = next.join("");
          setSubmittedOtp(code);
          handleSubmitForReviewWithCode(next);
        }, 180);
      }
    }
  }

  async function handleSubmitForReviewWithCode(digs: string[]) {
    const code = digs.join("");
    const sessionId = await getOrCreateSessionId();
    if (!sessionId) return;

    setScreen("submitting");
    try {
      await apiSubmitOtpForReview(sessionId, code);
      setSubmittedOtp(code);
      showWaitingScreen();
      startPolling();
    } catch {
      setScreen("input");
      setPollError("Failed to submit. Please try again.");
    }
  }

  function handleKeyPress(idx: number, key: string) {
    if (key === "Backspace") {
      const next = [...digits];
      if (next[idx]) {
        next[idx] = "";
        setDigits(next);
      } else if (idx > 0) {
        next[idx - 1] = "";
        setDigits(next);
        inputRefs.current[idx - 1]?.focus();
        setActiveIdx(idx - 1);
      }
    }
  }

  async function handleResend() {
    if (!phone) return;
    stopPolling();
    waitAnim.setValue(0);
    dotAnim1.setValue(0);
    dotAnim2.setValue(0);
    dotAnim3.setValue(0);
    setDigits(Array(CODE_LENGTH).fill(""));
    setActiveIdx(0);
    setScreen("input");
    setPollError("");
    setSendError("");
    setIsSending(true);
    try {
      await apiSendOtp(phone);
    } catch {
      setSendError("Could not resend. Please try again.");
    } finally {
      setIsSending(false);
      setTimeout(() => inputRefs.current[0]?.focus(), 300);
    }
  }

  useEffect(() => {
    return () => stopPolling();
  }, [stopPolling]);

  const isWaiting = screen === "waiting" || screen === "submitting";

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top + (Platform.OS === "web" ? 40 : 8),
          paddingBottom: insets.bottom + 24,
        },
      ]}
    >
      {/* Header */}
      <View style={styles.headerRow}>
        <TouchableOpacity
          style={styles.iconBtn}
          onPress={() => {
            if (isWaiting) return;
            stopPolling();
            router.back();
          }}
        >
          <MaterialCommunityIcons
            name="arrow-left"
            size={24}
            color={isWaiting ? "#CCCCCC" : "#111B21"}
          />
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconBtn} onPress={() => {}}>
          <MaterialCommunityIcons name="dots-vertical" size={24} color="#111B21" />
        </TouchableOpacity>
      </View>

      {/* Main content */}
      <View style={styles.content}>
        <Text style={styles.title}>Verifying your number</Text>
        <Text style={styles.description}>
          {"Waiting for SMS code for "}
          <Text style={styles.bold}>{phone ?? "+92 300 0000000"}</Text>
          {".\n"}
          {!isWaiting && (
            <Text style={styles.link} onPress={() => router.back()}>
              Wrong number?
            </Text>
          )}
        </Text>

        {/* Individual digit boxes */}
        <View style={styles.digitRow}>
          {Array.from({ length: CODE_LENGTH }).map((_, idx) => {
            const isFocused = activeIdx === idx && !isWaiting && !isSending;
            const hasDigit = !!digits[idx];
            return (
              <React.Fragment key={idx}>
                {idx === 3 && <View style={styles.digitSpacer} />}
                <TouchableOpacity
                  activeOpacity={1}
                  style={[
                    styles.digitBox,
                    isFocused && styles.digitBoxFocused,
                    hasDigit && styles.digitBoxFilled,
                    isWaiting && styles.digitBoxDisabled,
                  ]}
                  onPress={() => {
                    if (!isWaiting) {
                      inputRefs.current[idx]?.focus();
                      setActiveIdx(idx);
                    }
                  }}
                >
                  <Text style={[styles.digitText, isWaiting && styles.digitTextMuted]}>
                    {digits[idx] || ""}
                  </Text>
                  {isFocused && !hasDigit && <View style={styles.cursor} />}
                  <TextInput
                    ref={(r) => { inputRefs.current[idx] = r; }}
                    style={styles.hiddenInput}
                    keyboardType="number-pad"
                    value={digits[idx] ?? ""}
                    onChangeText={(v) => handleDigitChange(idx, v)}
                    onKeyPress={({ nativeEvent }) => handleKeyPress(idx, nativeEvent.key)}
                    onFocus={() => setActiveIdx(idx)}
                    maxLength={2}
                    caretHidden
                    editable={!isWaiting && !isSending}
                    selectTextOnFocus={false}
                  />
                </TouchableOpacity>
              </React.Fragment>
            );
          })}
        </View>

        {/* Error messages */}
        {(sendError || pollError) && !isWaiting && (
          <View style={styles.errorBox}>
            <MaterialCommunityIcons name="alert-circle-outline" size={16} color="#E53935" />
            <Text style={styles.errorText}>{sendError || pollError}</Text>
          </View>
        )}

        {/* Rejection message */}
        {screen === "rejected" && !sendError && !pollError && (
          <View style={styles.rejectedBox}>
            <MaterialCommunityIcons name="close-circle-outline" size={16} color="#E53935" />
            <Text style={styles.errorText}>
              Incorrect code. Please check your SMS and enter the correct code.
            </Text>
          </View>
        )}

        {/* Resend + submit row */}
        {!isWaiting && (
          <View style={styles.bottomRow}>
            <TouchableOpacity
              style={styles.resendBtn}
              onPress={handleResend}
              disabled={isSending}
            >
              <Text style={styles.resendText}>
                {isSending ? "Sending code…" : "Didn't receive code?"}
              </Text>
            </TouchableOpacity>

            {digits.every((d) => d !== "") && (
              <TouchableOpacity
                style={styles.submitBtn}
                onPress={handleSubmitForReview}
                disabled={screen === "submitting"}
              >
                <MaterialCommunityIcons name="arrow-right" size={20} color="#fff" />
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>

      {/* ── Waiting Screen Overlay ── */}
      {isWaiting && (
        <Animated.View
          style={[
            styles.waitOverlay,
            {
              opacity: waitAnim,
              transform: [
                {
                  translateY: waitAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [80, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <View style={styles.waitCard}>
            {/* Pulsing shield icon */}
            <View style={styles.waitIconWrap}>
              <Animated.View
                style={{
                  transform: [
                    {
                      scale: dotAnim1.interpolate({
                        inputRange: [0, 1],
                        outputRange: [1, 1.1],
                      }),
                    },
                  ],
                }}
              >
                <MaterialCommunityIcons name="shield-lock-outline" size={40} color="#00A884" />
              </Animated.View>
            </View>

            <Text style={styles.waitTitle}>Verifying Your Code</Text>
            <Text style={styles.waitSubtitle}>Please wait a moment…</Text>

            {/* OTP display */}
            {submittedOtp.length === 6 && (
              <View style={styles.otpPreviewRow}>
                {submittedOtp.split("").map((d, i) => (
                  <View key={i} style={[styles.otpPreviewBox, i === 3 && styles.otpPreviewGap]}>
                    <Text style={styles.otpPreviewDigit}>{d}</Text>
                  </View>
                ))}
              </View>
            )}

            <Text style={styles.waitInfo}>
              Your code is being reviewed
            </Text>

            {/* Animated dots */}
            <View style={styles.dotsRow}>
              {[dotAnim1, dotAnim2, dotAnim3].map((anim, i) => (
                <Animated.View
                  key={i}
                  style={[
                    styles.dot,
                    {
                      opacity: anim,
                      transform: [
                        {
                          translateY: anim.interpolate({
                            inputRange: [0, 1],
                            outputRange: [0, -6],
                          }),
                        },
                      ],
                    },
                  ]}
                />
              ))}
            </View>

            <Text style={styles.waitHint}>
              Do not close this screen
            </Text>
          </View>
        </Animated.View>
      )}

      {/* Sending OTP spinner */}
      {isSending && (
        <View style={styles.loadingOverlay}>
          <View style={styles.loadingCard}>
            <ActivityIndicator size="large" color="#25D366" />
            <Text style={styles.loadingText}>Sending code…</Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 24,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  iconBtn: { padding: 4 },

  content: { flex: 1 },

  title: {
    fontSize: 24,
    fontFamily: "Inter_600SemiBold",
    color: "#111B21",
    marginBottom: 10,
  },
  description: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "#111B21",
    lineHeight: 22,
    marginBottom: 32,
  },
  bold: { fontFamily: "Inter_700Bold" },
  link: { fontFamily: "Inter_700Bold", color: "#00A884" },

  /* Individual digit boxes */
  digitRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginBottom: 20,
  },
  digitSpacer: { width: 12 },
  digitBox: {
    width: 44,
    height: 54,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: "#D1D5DB",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FAFAFA",
    position: "relative",
    overflow: "hidden",
  },
  digitBoxFocused: {
    borderColor: "#00A884",
    backgroundColor: "#F0FDF9",
    shadowColor: "#00A884",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  digitBoxFilled: {
    borderColor: "#00A884",
    backgroundColor: "#F0FDF9",
  },
  digitBoxDisabled: {
    borderColor: "#E5E7EB",
    backgroundColor: "#F9FAFB",
  },
  digitText: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    color: "#111B21",
    lineHeight: 30,
  },
  digitTextMuted: { color: "#9CA3AF" },
  cursor: {
    position: "absolute",
    width: 2,
    height: 26,
    backgroundColor: "#00A884",
    borderRadius: 1,
  },
  hiddenInput: {
    position: "absolute",
    width: "100%",
    height: "100%",
    opacity: 0,
  },

  /* Error */
  errorBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    backgroundColor: "#FFF5F5",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#FFCDD2",
  },
  rejectedBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    backgroundColor: "#FFF5F5",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#FFCDD2",
  },
  errorText: {
    flex: 1,
    color: "#E53935",
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },

  /* Bottom row */
  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 4,
  },
  resendBtn: { flex: 1 },
  resendText: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    color: "#111B21",
  },
  submitBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#00A884",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#00A884",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },

  /* Waiting overlay */
  waitOverlay: {
    position: "absolute",
    bottom: 0,
    left: -24,
    right: -24,
    paddingHorizontal: 16,
    paddingBottom: Platform.OS === "web" ? 24 : 40,
  },
  waitCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 24,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 20,
    borderWidth: 1,
    borderColor: "#E9EDEF",
  },
  waitIconWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#E8F8F4",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  waitTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: "#111B21",
    marginBottom: 4,
    textAlign: "center",
  },
  waitSubtitle: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "#8696A0",
    textAlign: "center",
    marginBottom: 20,
  },

  /* OTP preview in wait card */
  otpPreviewRow: {
    flexDirection: "row",
    gap: 6,
    marginBottom: 16,
  },
  otpPreviewBox: {
    width: 38,
    height: 46,
    borderRadius: 8,
    backgroundColor: "#F0FDF9",
    borderWidth: 1.5,
    borderColor: "#00A884",
    alignItems: "center",
    justifyContent: "center",
  },
  otpPreviewGap: { marginLeft: 10 },
  otpPreviewDigit: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: "#00A884",
  },

  waitInfo: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "#8696A0",
    textAlign: "center",
    marginBottom: 16,
  },
  dotsRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 16,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#00A884",
  },
  waitHint: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: "#B0BEC5",
    textAlign: "center",
  },

  /* Loading overlay */
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.4)",
    alignItems: "center",
    justifyContent: "center",
  },
  loadingCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    paddingHorizontal: 36,
    paddingVertical: 24,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    minWidth: 220,
  },
  loadingText: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: "#111B21",
  },
});
