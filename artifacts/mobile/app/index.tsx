import { MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Svg, {
  Circle,
  Ellipse,
  Line,
  Path,
  Rect,
} from "react-native-svg";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import colors from "@/constants/colors";

function WhatsAppIllustration() {
  return (
    <Svg width={240} height={200} viewBox="0 0 240 200">
      {/* ---- Beige speech bubble (phone sits on it) ---- */}
      <Path
        d="M20 40 Q20 10 50 10 L130 10 Q160 10 160 40 L160 90 Q160 115 135 118 L80 118 L60 138 L62 118 Q20 115 20 90 Z"
        fill="#F0EBE0"
        stroke="#E8E0D0"
        strokeWidth={1}
      />

      {/* ---- Green globe (top right) ---- */}
      <Circle cx={185} cy={45} r={38} fill="#4CAF50" />
      {/* Globe grid lines */}
      <Ellipse cx={185} cy={45} rx={20} ry={38} fill="none" stroke="#2E7D32" strokeWidth={1.5} />
      <Ellipse cx={185} cy={45} rx={38} ry={38} fill="none" stroke="#2E7D32" strokeWidth={1.5} />
      <Line x1={147} y1={45} x2={223} y2={45} stroke="#2E7D32" strokeWidth={1.5} />
      <Line x1={150} y1={28} x2={220} y2={28} stroke="#2E7D32" strokeWidth={1.2} />
      <Line x1={150} y1={62} x2={220} y2={62} stroke="#2E7D32" strokeWidth={1.2} />
      {/* Globe outline */}
      <Circle cx={185} cy={45} r={38} fill="none" stroke="#1B5E20" strokeWidth={2} />

      {/* ---- Green phone handset (on top of beige bubble) ---- */}
      <Path
        d="M55 25 C52 22 48 21 45 24 L38 31 C35 34 36 38 39 41 C44 46 50 51 57 56 C64 61 71 65 77 68 C81 70 85 69 88 66 L95 59 C98 56 97 52 94 49 L87 44 C85 42 82 42 80 44 L76 48 C72 46 64 40 60 36 L64 32 C66 30 66 27 64 25 Z"
        fill="#4CAF50"
        stroke="#2E7D32"
        strokeWidth={1.5}
      />

      {/* ---- Large light-green message bubble (center) ---- */}
      <Path
        d="M30 95 Q28 75 50 75 L175 75 Q195 75 195 95 L195 148 Q195 168 175 168 L90 168 L70 185 L72 168 Q50 168 50 148 L50 100"
        fill="#C8F2D0"
        stroke="#A8DEB4"
        strokeWidth={1}
      />
      {/* Text lines inside message bubble */}
      <Rect x={65} y={100} width={110} height={4} rx={2} fill="#7DC98C" />
      <Rect x={65} y={114} width={90} height={4} rx={2} fill="#7DC98C" />
      <Rect x={65} y={128} width={100} height={4} rx={2} fill="#7DC98C" />

      {/* ---- Teal heart (bottom left) ---- */}
      <Path
        d="M48 160 C48 155 42 148 36 153 C30 148 24 155 24 160 C24 167 36 177 36 177 C36 177 48 167 48 160 Z"
        fill="#00897B"
      />

      {/* ---- Green open padlock (bottom right) ---- */}
      {/* Padlock body */}
      <Rect x={145} y={158} width={34} height={28} rx={5} fill="#4CAF50" />
      {/* Padlock shackle (open) */}
      <Path
        d="M152 158 L152 146 Q152 136 162 136 Q172 136 172 146 L172 152"
        fill="none"
        stroke="#4CAF50"
        strokeWidth={6}
        strokeLinecap="round"
      />
      {/* Keyhole */}
      <Circle cx={162} cy={170} r={5} fill="#2E7D32" />
      <Rect x={159} y={170} width={6} height={8} rx={1} fill="#2E7D32" />
      {/* Padlock border */}
      <Rect x={145} y={158} width={34} height={28} rx={5} fill="none" stroke="#2E7D32" strokeWidth={1.5} />
    </Svg>
  );
}

export default function AddAccountScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top + (Platform.OS === "web" ? 40 : 8),
          paddingBottom: insets.bottom + (Platform.OS === "web" ? 24 : 16),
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

      {/* Center content */}
      <View style={styles.centerContent}>
        {/* Illustration */}
        <View style={styles.illustrationContainer}>
          <WhatsAppIllustration />
        </View>

        <Text style={styles.title}>Add an account</Text>

        <Text style={styles.description}>
          {"Read our "}
          <Text style={styles.bold}>Privacy Policies</Text>
          {'. Tap\n"Agree and continue" to accept our '}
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
    marginBottom: 0,
  },
  iconBtn: {
    padding: 8,
  },
  centerContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 0,
  },
  illustrationContainer: {
    marginBottom: 28,
    alignItems: "center",
  },
  title: {
    fontSize: 28,
    fontFamily: "Inter_400Regular",
    color: "#111B21",
    textAlign: "center",
    marginBottom: 14,
    letterSpacing: -0.3,
  },
  description: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: "#111B21",
    textAlign: "center",
    lineHeight: 23,
    paddingHorizontal: 4,
  },
  bold: {
    fontFamily: "Inter_700Bold",
    color: "#111B21",
  },
  button: {
    backgroundColor: "#00A884",
    borderRadius: 32,
    paddingVertical: 17,
    alignItems: "center",
    marginTop: 12,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.2,
  },
});
