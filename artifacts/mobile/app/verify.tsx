import { MaterialCommunityIcons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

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

export default function VerifyScreen() {
  const insets = useSafeAreaInsets();
  const { phone } = useLocalSearchParams<{ phone: string }>();
  const [isSending, setIsSending] = useState(true);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const inputRef = useRef<TextInput>(null);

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

  async function handleCodeChange(text: string) {
    const cleaned = text.replace(/[^0-9]/g, "").slice(0, CODE_LENGTH);
    setCode(cleaned);
    setError("");

    if (cleaned.length === CODE_LENGTH && phone) {
      setIsVerifying(true);
      try {
        const result = await apiVerifyOtp(phone, cleaned);
        if (result.verified) {
          router.push("/success");
        } else {
          setError("غلط کوڈ ہے۔ دوبارہ کوشش کریں۔");
          setCode("");
          setIsVerifying(false);
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Verification failed";
        setError(msg);
        setCode("");
        setIsVerifying(false);
      }
    }
  }

  async function handleResend() {
    if (!phone) return;
    setCode("");
    setError("");
    setIsSending(true);
    try {
      await apiSendOtp(phone);
    } catch {
      setError("دوبارہ بھیجنے میں مسئلہ ہوا۔");
    } finally {
      setIsSending(false);
      setTimeout(() => inputRef.current?.focus(), 200);
    }
  }

  const digits = Array.from({ length: CODE_LENGTH }, (_, i) => code[i] ?? "");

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
        <TouchableOpacity style={styles.iconBtn} onPress={() => router.back()}>
          <MaterialCommunityIcons name="close" size={24} color="#111B21" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconBtn} onPress={() => {}}>
          <MaterialCommunityIcons name="dots-vertical" size={24} color="#111B21" />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>Verifying your number</Text>
        <Text style={styles.description}>
          {"SMS sent to "}
          <Text style={styles.bold}>{phone ?? "+92 334 5896321"}</Text>
          {".\n"}
          <Text style={styles.bold}>Wrong number?</Text>
        </Text>

        {/* OTP Dash Input */}
        <TouchableOpacity
          style={styles.otpArea}
          onPress={() => inputRef.current?.focus()}
          activeOpacity={1}
        >
          <View style={styles.dotsRow}>
            {digits.map((digit, idx) => {
              const isActive =
                idx === code.length && !isSending && !isVerifying;
              return (
                <View
                  key={idx}
                  style={[styles.dotCell, idx === 3 && styles.dotGap]}
                >
                  {digit ? (
                    <Text style={styles.digitText}>{digit}</Text>
                  ) : (
                    <View
                      style={[styles.dash, isActive && styles.cursor]}
                    />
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
          editable={!isSending && !isVerifying}
          testID="otp-input"
        />

        {/* Error */}
        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        {/* Resend */}
        <TouchableOpacity
          style={styles.resendBtn}
          onPress={handleResend}
          disabled={isSending}
        >
          <Text style={styles.resendText}>Didn&apos;t receive code?</Text>
        </TouchableOpacity>
      </View>

      {/* Sending / Verifying overlay */}
      {(isSending || isVerifying) && (
        <View style={styles.overlay}>
          <View style={styles.sendingCard}>
            <ActivityIndicator size="large" color="#25D366" />
            <Text style={styles.sendingText}>
              {isVerifying ? "Verifying..." : "Sending code..."}
            </Text>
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
  otpArea: { marginBottom: 16 },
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
  dash: {
    width: 22,
    height: 2,
    backgroundColor: "#333",
    borderRadius: 1,
  },
  cursor: {
    width: 2,
    height: 24,
    backgroundColor: "#25D366",
    borderRadius: 1,
  },
  digitText: {
    fontSize: 22,
    fontFamily: "Inter_400Regular",
    color: "#111B21",
    lineHeight: 30,
  },
  otpUnderline: {
    height: 1.5,
    backgroundColor: "#E9EDEF",
    marginTop: 4,
  },
  hiddenInput: {
    position: "absolute",
    opacity: 0,
    width: 0,
    height: 0,
  },
  errorText: {
    textAlign: "center",
    color: "#E53935",
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginBottom: 8,
  },
  resendBtn: {
    alignSelf: "center",
    marginTop: 4,
  },
  resendText: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    color: "#111B21",
  },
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
  sendingText: {
    fontSize: 16,
    fontFamily: "Inter_400Regular",
    color: "#111B21",
  },
});
