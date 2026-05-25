import { router } from "expo-router";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import colors from "@/constants/colors";

function Sparkle({ style }: { style: object }) {
  return (
    <View style={[styles.sparkle, style]}>
      <MaterialCommunityIcons name="star-four-points" size={14} color="#25D366" />
    </View>
  );
}

function Dot({ style }: { style: object }) {
  return <View style={[styles.dot, style]} />;
}

export default function SuccessScreen() {
  const insets = useSafeAreaInsets();
  const scaleAnim = useRef(new Animated.Value(0.5)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 80,
        friction: 6,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top + (Platform.OS === "web" ? 67 : 16),
          paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 32),
        },
      ]}
    >
      <View style={styles.centerContent}>
        {/* Animated checkmark circle */}
        <Animated.View
          style={[
            styles.checkmarkWrapper,
            { transform: [{ scale: scaleAnim }], opacity: opacityAnim },
          ]}
        >
          {/* Sparkles around the circle */}
          <Sparkle style={{ top: -18, right: 10 }} />
          <Sparkle style={{ top: 10, right: -20 }} />
          <Dot style={{ top: -10, right: 32 }} />
          <Dot style={{ top: 28, right: -8 }} />
          <Dot style={{ top: -8, left: 20 }} />
          <Dot style={{ top: 20, left: -12 }} />

          <View style={styles.checkCircle}>
            <MaterialCommunityIcons name="check" size={60} color="#25D366" />
          </View>
        </Animated.View>

        <Text style={styles.title}>
          Your WhatsApp{"\n"}Account is{"\n"}Successfully Verified
        </Text>
        <Text style={styles.subtitle}>
          You can now access all WhatsApp{"\n"}features and settings.
        </Text>
      </View>

      {/* Continue button */}
      <TouchableOpacity
        style={styles.button}
        onPress={() => router.replace("/")}
        activeOpacity={0.85}
      >
        <Text style={styles.buttonText}>Continue</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background,
    paddingHorizontal: 32,
  },
  centerContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  checkmarkWrapper: {
    position: "relative",
    marginBottom: 48,
    alignItems: "center",
    justifyContent: "center",
    width: 160,
    height: 160,
  },
  checkCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#E8F9EE",
    alignItems: "center",
    justifyContent: "center",
  },
  sparkle: {
    position: "absolute",
  },
  dot: {
    position: "absolute",
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#25D366",
  },
  title: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    color: colors.light.text,
    textAlign: "center",
    lineHeight: 38,
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: colors.light.mutedForeground,
    textAlign: "center",
    lineHeight: 21,
  },
  button: {
    backgroundColor: "#075E54",
    borderRadius: 14,
    paddingVertical: 18,
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.3,
  },
});
