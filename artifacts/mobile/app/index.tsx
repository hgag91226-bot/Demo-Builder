import { MaterialCommunityIcons, MaterialIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import colors from "@/constants/colors";

function Illustration() {
  return (
    <View style={styles.illustrationWrapper}>
      <View style={styles.illustrationContainer}>
        {/* Globe - top right */}
        <View style={[styles.iconCircle, styles.globe]}>
          <MaterialCommunityIcons name="earth" size={36} color="#25D366" />
        </View>
        {/* Speech bubble - center large */}
        <View style={[styles.speechBubble]}>
          <MaterialCommunityIcons
            name="chat-outline"
            size={52}
            color="#B8F0C8"
          />
        </View>
        {/* Phone handset - top left */}
        <View style={[styles.iconCircle, styles.phone]}>
          <MaterialCommunityIcons
            name="phone"
            size={32}
            color="#25D366"
            style={{ transform: [{ rotate: "-30deg" }] }}
          />
        </View>
        {/* Heart - bottom left */}
        <View style={[styles.iconCircle, styles.heart]}>
          <MaterialCommunityIcons name="heart" size={24} color="#25D366" />
        </View>
        {/* Lock - bottom center */}
        <View style={[styles.iconCircle, styles.lock]}>
          <MaterialCommunityIcons name="lock-open-variant" size={24} color="#fff" />
        </View>
      </View>
    </View>
  );
}

export default function AddAccountScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top + (Platform.OS === "web" ? 67 : 16),
          paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 20),
        },
      ]}
    >
      {/* Header row */}
      <View style={styles.headerRow}>
        <TouchableOpacity style={styles.iconBtn} onPress={() => {}}>
          <MaterialIcons name="arrow-back" size={24} color="#111B21" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconBtn} onPress={() => {}}>
          <MaterialCommunityIcons name="dots-vertical" size={24} color="#111B21" />
        </TouchableOpacity>
      </View>

      {/* Illustration */}
      <View style={styles.centerContent}>
        <Illustration />

        <Text style={styles.title}>Add an account</Text>
        <Text style={styles.description}>
          Read our{" "}
          <Text style={styles.bold}>Privacy Policies</Text>
          {". Tap \"Agree and continue\" to accept our "}
          <Text style={styles.bold}>Terms of Service</Text>
          {"."}
        </Text>
      </View>

      {/* Bottom button */}
      <TouchableOpacity
        style={styles.button}
        onPress={() => router.push("/phone")}
        activeOpacity={0.85}
      >
        <Text style={styles.buttonText}>Agree and continue</Text>
      </TouchableOpacity>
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
    marginBottom: 8,
  },
  iconBtn: {
    padding: 4,
  },
  centerContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
  },
  illustrationWrapper: {
    width: 200,
    height: 180,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 32,
  },
  illustrationContainer: {
    width: 200,
    height: 180,
    position: "relative",
  },
  iconCircle: {
    position: "absolute",
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  globe: {
    top: 0,
    right: 10,
    width: 64,
    height: 64,
    backgroundColor: colors.light.greenLight,
  },
  speechBubble: {
    position: "absolute",
    top: 30,
    left: 30,
    width: 110,
    height: 90,
    backgroundColor: colors.light.greenLight,
    borderRadius: 20,
    borderBottomLeftRadius: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  phone: {
    top: 0,
    left: 0,
    width: 56,
    height: 56,
    backgroundColor: "#F5F5F0",
  },
  heart: {
    bottom: 20,
    left: 20,
    width: 44,
    height: 44,
    backgroundColor: colors.light.greenLight,
  },
  lock: {
    bottom: 10,
    right: 20,
    width: 44,
    height: 44,
    backgroundColor: "#25D366",
  },
  title: {
    fontSize: 26,
    fontFamily: "Inter_400Regular",
    color: colors.light.text,
    textAlign: "center",
    marginBottom: 16,
  },
  description: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: colors.light.text,
    textAlign: "center",
    lineHeight: 22,
    paddingHorizontal: 8,
  },
  bold: {
    fontFamily: "Inter_700Bold",
  },
  button: {
    backgroundColor: "#00A884",
    borderRadius: 28,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 16,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.3,
  },
});
