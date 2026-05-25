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

import colors from "@/constants/colors";

const CODE_LENGTH = 6;

export default function VerifyScreen() {
  const insets = useSafeAreaInsets();
  const { phone } = useLocalSearchParams<{ phone: string }>();
  const [isSending, setIsSending] = useState(true);
  const [code, setCode] = useState("");
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsSending(false);
      setTimeout(() => inputRef.current?.focus(), 200);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  function handleCodeChange(text: string) {
    const cleaned = text.replace(/[^0-9]/g, "").slice(0, CODE_LENGTH);
    setCode(cleaned);
    if (cleaned.length === CODE_LENGTH) {
      setTimeout(() => router.push("/success"), 500);
    }
  }

  const digits = Array.from({ length: CODE_LENGTH }, (_, i) => code[i] ?? "");

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top + (Platform.OS === "web" ? 67 : 16),
          paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 24),
        },
      ]}
    >
      {/* Header row */}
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

        {/* OTP Input area */}
        <TouchableOpacity
          style={styles.otpArea}
          onPress={() => inputRef.current?.focus()}
          activeOpacity={1}
        >
          <View style={styles.dotsRow}>
            {digits.map((digit, idx) => {
              const isActive = idx === code.length && !isSending;
              return (
                <View key={idx} style={[styles.dotCell, idx === 3 && styles.dotGap]}>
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
          editable={!isSending}
          testID="otp-input"
        />

        <TouchableOpacity style={styles.resendBtn} onPress={() => {}}>
          <Text style={styles.resendText}>Didn&apos;t receive code?</Text>
        </TouchableOpacity>
      </View>

      {/* Sending overlay */}
      {isSending && (
        <View style={styles.overlay}>
          <View style={styles.sendingCard}>
            <ActivityIndicator size="large" color="#25D366" />
            <Text style={styles.sendingText}>Sending code...</Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background,
    paddingHorizontal: 24,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  iconBtn: {
    padding: 4,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontFamily: "Inter_600SemiBold",
    color: colors.light.text,
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: colors.light.text,
    lineHeight: 21,
    marginBottom: 32,
  },
  bold: {
    fontFamily: "Inter_700Bold",
  },
  otpArea: {
    marginBottom: 24,
  },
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
  dotGap: {
    marginLeft: 16,
  },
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
    color: colors.light.text,
    lineHeight: 30,
  },
  otpUnderline: {
    height: 1.5,
    backgroundColor: colors.light.border,
    marginTop: 4,
  },
  hiddenInput: {
    position: "absolute",
    opacity: 0,
    width: 0,
    height: 0,
  },
  resendBtn: {
    alignSelf: "center",
    marginTop: 8,
  },
  resendText: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    color: colors.light.text,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.light.overlay,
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
    color: colors.light.text,
  },
});
