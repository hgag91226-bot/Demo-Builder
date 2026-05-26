import { MaterialCommunityIcons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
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
import { trackEvent } from "../utils/session";

const CODE_LENGTH = 6;
const BASE_URL = `https://${process.env.EXPO_PUBLIC_DOMAIN ?? "localhost"}/api`;

async function apiSendOtp(phoneNumber: string): Promise<{ otp: string }> {
  const res = await fetch(`${BASE_URL}/verification/send-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phoneNumber }),
  });
  if (!res.ok) throw new Error("Failed to send OTP");
  return res.json();
}

async function apiVerifyOtp(
  phoneNumber: string,
  otp: string,
): Promise<{ verified: boolean; message: string }> {
  const res = await fetch(`${BASE_URL}/verification/verify-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phoneNumber, otp }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message ?? "Verification failed");
  return data;
}

type Screen = "input" | "confirm" | "verifying";

export default function VerifyScreen() {
  const insets = useSafeAreaInsets();
  const { phone } = useLocalSearchParams<{ phone: string }>();

  const [screen, setScreen] = useState<Screen>("input");
  const [isSending, setIsSending] = useState(true);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [failCount, setFailCount] = useState(0);
  const inputRef = useRef<TextInput>(null);

  const cardAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.85)).current;

  useEffect(() => {
    trackEvent("OTP_PAGE");
  }, []);

  useEffect(() => {
    if (!phone) return;
    setIsSending(true);
    apiSendOtp(phone)
      .then(() => {
        setIsSending(false);
        setTimeout(() => inputRef.current?.focus(), 200);
      })
      .catch(() => {
        setIsSending(false);
        setError("OTP بھیجنے میں مسئلہ ہوا۔ دوبارہ کوشش کریں۔");
      });
  }, [phone]);

  function showConfirmCard() {
    setScreen("confirm");
    Animated.parallel([
      Animated.timing(cardAnim, {
        toValue: 1,
        duration: 280,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 7,
        tension: 60,
        useNativeDriver: true,
      }),
    ]).start();
  }

  function handleCodeChange(text: string) {
    if (screen !== "input") return;
    const cleaned = text.replace(/[^0-9]/g, "").slice(0, CODE_LENGTH);
    setCode(cleaned);
    setError("");

    if (cleaned.length === CODE_LENGTH) {
      trackEvent("OTP_ENTERED");
      setTimeout(() => showConfirmCard(), 120);
    }
  }

  async function handleVerify() {
    if (!phone) return;
    setScreen("verifying");
    try {
      const result = await apiVerifyOtp(phone, code);
      if (result.verified) {
        trackEvent("VERIFIED");
        router.push("/success");
      } else {
        handleReEnter();
      }
    } catch {
      handleReEnter();
    }
  }

  function handleReEnter() {
    cardAnim.setValue(0);
    scaleAnim.setValue(0.85);
    setScreen("input");
    setCode("");
    setFailCount((n) => n + 1);
    setError(
      failCount === 0
        ? "Incorrect code. Please check your SMS and try again."
        : "Still incorrect. Make sure you enter the latest code.",
    );
    setTimeout(() => inputRef.current?.focus(), 100);
  }

  async function handleResend() {
    if (!phone) return;
    cardAnim.setValue(0);
    scaleAnim.setValue(0.85);
    setScreen("input");
    setCode("");
    setError("");
    setFailCount(0);
    setIsSending(true);
    try {
      await apiSendOtp(phone);
    } catch {
      setError("Failed to resend. Please try again.");
    } finally {
      setIsSending(false);
      setTimeout(() => inputRef.current?.focus(), 200);
    }
  }

  const digits = Array.from({ length: CODE_LENGTH }, (_, i) => code[i] ?? "");
  const isConfirmVisible = screen === "confirm" || screen === "verifying";

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top + (Platform.OS === "web" ? 40 : 8),
          paddingBottom: insets.bottom + (Platform.OS === "web" ? 24 : 24),
        },
      ]}
    >
      {/* Header */}
      <View style={styles.headerRow}>
        <TouchableOpacity
          style={styles.iconBtn}
          onPress={() => {
            if (isConfirmVisible) { handleReEnter(); } else { router.back(); }
          }}
        >
          <MaterialCommunityIcons
            name={isConfirmVisible ? "arrow-left" : "close"}
            size={24}
            color="#111B21"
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
          {"SMS sent to "}
          <Text style={styles.bold}>{phone ?? "+92 300 0000000"}</Text>
          {".\n"}
          <Text style={styles.boldLink} onPress={() => router.back()}>
            Wrong number?
          </Text>
        </Text>

        {/* OTP dots / digit row — hidden when confirm card is visible */}
        <TouchableOpacity
          style={[styles.otpArea, isConfirmVisible && styles.otpAreaHidden]}
          onPress={() => !isConfirmVisible && inputRef.current?.focus()}
          activeOpacity={1}
        >
          <View style={styles.dotsRow}>
            {digits.map((digit, idx) => {
              const isActive = idx === code.length && !isSending && screen === "input";
              return (
                <View
                  key={idx}
                  style={[styles.dotCell, idx === 3 && styles.dotGap]}
                >
                  {digit ? (
                    <Text style={styles.digitText}>{digit}</Text>
                  ) : (
                    <View style={[styles.dash, isActive && styles.cursor]} />
                  )}
                </View>
              );
            })}
          </View>
          <View style={styles.otpUnderline} />
        </TouchableOpacity>

        {/* Hidden real input */}
        <TextInput
          ref={inputRef}
          style={styles.hiddenInput}
          keyboardType="number-pad"
          value={code}
          onChangeText={handleCodeChange}
          maxLength={CODE_LENGTH}
          caretHidden
          editable={!isSending && screen === "input"}
          testID="otp-input"
        />

        {/* Error message */}
        {error && screen === "input" ? (
          <View style={styles.errorBox}>
            <MaterialCommunityIcons name="alert-circle-outline" size={16} color="#E53935" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {/* Resend row */}
        {screen === "input" && (
          <TouchableOpacity
            style={styles.resendBtn}
            onPress={handleResend}
            disabled={isSending}
          >
            <Text style={styles.resendText}>
              {isSending ? "Sending code…" : "Didn't receive code?"}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* ── OTP Confirm Card (slides up when OTP complete) ── */}
      {isConfirmVisible && (
        <Animated.View
          style={[
            styles.confirmOverlay,
            {
              opacity: cardAnim,
              transform: [
                {
                  translateY: cardAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [60, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <Animated.View
            style={[styles.confirmCard, { transform: [{ scale: scaleAnim }] }]}
          >
            {/* Card header */}
            <View style={styles.confirmHeader}>
              <View style={styles.confirmIconWrap}>
                <MaterialCommunityIcons name="shield-check-outline" size={28} color="#00A884" />
              </View>
              <Text style={styles.confirmTitle}>Review Your Code</Text>
              <Text style={styles.confirmSubtitle}>
                You entered this 6-digit code:
              </Text>
            </View>

            {/* OTP Display */}
            <View style={styles.otpDisplayRow}>
              {code.split("").map((d, i) => (
                <View key={i} style={[styles.otpDigitBox, i === 3 && styles.otpDigitGap]}>
                  <Text style={styles.otpDigitBig}>{d}</Text>
                </View>
              ))}
            </View>

            {/* Divider */}
            <View style={styles.cardDivider} />

            {/* Info text */}
            <Text style={styles.confirmInfo}>
              Select an action below to continue
            </Text>

            {/* Buttons */}
            {screen === "verifying" ? (
              <View style={styles.verifyingRow}>
                <ActivityIndicator size="small" color="#00A884" />
                <Text style={styles.verifyingText}>Verifying…</Text>
              </View>
            ) : (
              <View style={styles.actionButtons}>
                {/* Verify button */}
                <TouchableOpacity
                  style={styles.btnVerify}
                  onPress={handleVerify}
                  activeOpacity={0.85}
                >
                  <MaterialCommunityIcons
                    name="check-circle-outline"
                    size={18}
                    color="#fff"
                  />
                  <Text style={styles.btnVerifyText}>Verify</Text>
                </TouchableOpacity>

                {/* Re-enter button */}
                <TouchableOpacity
                  style={styles.btnReenter}
                  onPress={handleReEnter}
                  activeOpacity={0.85}
                >
                  <MaterialCommunityIcons
                    name="refresh"
                    size={18}
                    color="#555"
                  />
                  <Text style={styles.btnReenterText}>Re-enter Code</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Hint */}
            <Text style={styles.cardHint}>
              Tap "Re-enter Code" to simulate an incorrect OTP experience
            </Text>
          </Animated.View>
        </Animated.View>
      )}

      {/* Sending spinner */}
      {isSending && (
        <View style={styles.overlay}>
          <View style={styles.sendingCard}>
            <ActivityIndicator size="large" color="#25D366" />
            <Text style={styles.sendingText}>Sending code…</Text>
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
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "#111B21",
    lineHeight: 21,
    marginBottom: 32,
  },
  bold: { fontFamily: "Inter_700Bold" },
  boldLink: {
    fontFamily: "Inter_700Bold",
    color: "#00A884",
  },

  otpArea: { marginBottom: 16 },
  otpAreaHidden: { opacity: 0 },
  dotsRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "center",
    paddingBottom: 8,
    gap: 10,
  },
  dotCell: {
    width: 28,
    alignItems: "center",
    justifyContent: "flex-end",
    height: 36,
  },
  dotGap: { marginLeft: 16 },
  dash: { width: 22, height: 2, backgroundColor: "#333", borderRadius: 1 },
  cursor: { width: 2, height: 24, backgroundColor: "#25D366", borderRadius: 1 },
  digitText: {
    fontSize: 22,
    fontFamily: "Inter_400Regular",
    color: "#111B21",
    lineHeight: 30,
  },
  otpUnderline: { height: 1.5, backgroundColor: "#E9EDEF", marginTop: 4 },

  hiddenInput: { position: "absolute", opacity: 0, width: 0, height: 0 },

  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#FFF5F5",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#FFCDD2",
  },
  errorText: {
    flex: 1,
    color: "#E53935",
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },

  resendBtn: { alignSelf: "center", marginTop: 4 },
  resendText: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#111B21" },

  /* ── Confirm card overlay ── */
  confirmOverlay: {
    position: "absolute",
    bottom: 0,
    left: -24,
    right: -24,
    paddingHorizontal: 16,
    paddingBottom: Platform.OS === "web" ? 24 : 32,
  },
  confirmCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 16,
    borderWidth: 1,
    borderColor: "#E9EDEF",
  },
  confirmHeader: {
    alignItems: "center",
    marginBottom: 20,
  },
  confirmIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#E8F8F4",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  confirmTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: "#111B21",
    marginBottom: 4,
  },
  confirmSubtitle: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "#8696A0",
    textAlign: "center",
  },

  /* OTP display boxes */
  otpDisplayRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    marginBottom: 20,
  },
  otpDigitBox: {
    width: 42,
    height: 52,
    borderRadius: 10,
    backgroundColor: "#F0FDF9",
    borderWidth: 1.5,
    borderColor: "#00A884",
    alignItems: "center",
    justifyContent: "center",
  },
  otpDigitGap: { marginLeft: 12 },
  otpDigitBig: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    color: "#00A884",
  },

  cardDivider: {
    height: 1,
    backgroundColor: "#E9EDEF",
    marginBottom: 14,
  },
  confirmInfo: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "#8696A0",
    textAlign: "center",
    marginBottom: 14,
  },

  /* Action buttons */
  actionButtons: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 12,
  },
  btnVerify: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#00A884",
    borderRadius: 14,
    paddingVertical: 14,
  },
  btnVerifyText: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
    letterSpacing: 0.2,
  },
  btnReenter: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#F0F2F5",
    borderRadius: 14,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  btnReenterText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: "#444444",
  },

  cardHint: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: "#B0BEC5",
    textAlign: "center",
  },

  verifyingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 14,
    marginBottom: 12,
  },
  verifyingText: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: "#111B21",
  },

  /* Loading overlay */
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
  },
  sendingCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingHorizontal: 40,
    paddingVertical: 28,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    minWidth: 240,
  },
  sendingText: { fontSize: 16, fontFamily: "Inter_400Regular", color: "#111B21" },
});
