import { MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const illustration = require("../assets/images/illustration.png");

export default function AddAccountScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top + (Platform.OS === "web" ? 36 : 6),
          paddingBottom: insets.bottom + (Platform.OS === "web" ? 24 : 14),
        },
      ]}
    >
      {/* Header row */}
      <View style={styles.headerRow}>
        <TouchableOpacity style={styles.iconBtn} onPress={() => {}}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#111B21" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconBtn} onPress={() => {}}>
          <MaterialCommunityIcons name="dots-vertical" size={24} color="#111B21" />
        </TouchableOpacity>
      </View>

      {/* Centre content */}
      <View style={styles.centerContent}>
        {/* Exact illustration image provided by user */}
        <Image
          source={illustration}
          style={styles.illustration}
          resizeMode="contain"
        />

        <Text style={styles.title}>Add an account</Text>

        <Text style={styles.description}>
          {"Read our "}
          <Text style={styles.bold}>Privacy Policies</Text>
          {'. Tap\n"Agree and continue" to accept our\n'}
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
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 24,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  iconBtn: {
    padding: 8,
  },
  centerContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  illustration: {
    width: 220,
    height: 220,
    marginBottom: 24,
  },
  title: {
    fontSize: 26,
    fontFamily: "Inter_400Regular",
    color: "#111B21",
    textAlign: "center",
    marginBottom: 14,
    letterSpacing: -0.2,
  },
  description: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: "#111B21",
    textAlign: "center",
    lineHeight: 24,
    paddingHorizontal: 12,
  },
  bold: {
    fontFamily: "Inter_700Bold",
  },
  button: {
    backgroundColor: "#00A884",
    borderRadius: 32,
    paddingVertical: 17,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.2,
  },
});
