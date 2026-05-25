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
  G,
  Line,
  Path,
  Rect,
} from "react-native-svg";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/**
 * WhatsApp-style illustration reconstructed from the reference image.
 *
 * Composition (back → front):
 *  1. Beige organic speech-bubble (background)
 *  2. Green globe (top-right, overlapping bubble)
 *  3. Green phone handset (top-left, on bubble)
 *  4. Light-green chat bubble with text lines (foreground, slightly rotated)
 *  5. Teal heart (lower-left)
 *  6. Open green padlock (lower-right)
 *
 * ViewBox: 0 0 260 215  →  rendered at 220 × 187
 */
function WhatsAppIllustration() {
  const S = "#1A1A1A"; // universal dark stroke colour

  return (
    <Svg width={220} height={187} viewBox="0 0 260 215">

      {/* ── 1. BEIGE SPEECH BUBBLE ── */}
      {/*
          Organic teardrop / speech-bubble shape.
          The "tail" exits from the lower-left corner.
          Reference: fills roughly the upper-left 45 % of the composition.
      */}
      <Path
        d={[
          "M 28 8",
          "C 5 8, -4 24, 0 46",
          "C 4 68, 22 86, 48 90",
          "L 34 114",  // tail tip
          "L 56 90",   // tail right edge
          "C 62 91, 68 91, 72 90",
          "C 108 86, 126 66, 122 44",
          "C 118 22, 98 8, 72 8",
          "Z",
        ].join(" ")}
        fill="#F2E5CC"
        stroke={S}
        strokeWidth={2.8}
        strokeLinejoin="round"
      />

      {/* ── 2. GREEN GLOBE ── */}
      {/*
          Solid green sphere with latitude + longitude lines.
          Centre: (188, 46)  Radius: 46
          Overlaps the right side of the beige bubble.
      */}
      <Circle cx={188} cy={46} r={46} fill="#7CBB3F" />
      {/* longitude (vertical ellipse) */}
      <Ellipse
        cx={188} cy={46}
        rx={23} ry={46}
        fill="none" stroke="#3A7A1A" strokeWidth={1.6}
      />
      {/* latitude lines */}
      <Line x1={142} y1={46} x2={234} y2={46} stroke="#3A7A1A" strokeWidth={1.6} />
      <Line x1={146} y1={25} x2={230} y2={25} stroke="#3A7A1A" strokeWidth={1.3} />
      <Line x1={146} y1={67} x2={230} y2={67} stroke="#3A7A1A" strokeWidth={1.3} />
      {/* globe outline */}
      <Circle cx={188} cy={46} r={46} fill="none" stroke={S} strokeWidth={2.8} />

      {/* ── 3. GREEN PHONE HANDSET ── */}
      {/*
          Classic telephone handset icon (Material Icons "phone" path).
          Original 24 × 24 grid → scaled ×3.6, rotated –25 °, then
          translated so the icon sits in the upper-left of the composition.

          The transform stack reads right-to-left in SVG:
            1. rotate(-25) around icon's own centre (12,12)
            2. scale(3.6)  ← expands the 24-unit icon
            3. translate(-4, -8)  ← final position nudge
      */}
      <G transform="translate(-4,-8) scale(3.6) rotate(-25, 12, 12)">
        <Path
          d={[
            "M 6.62 10.79",
            "C 8.06 13.62 10.38 15.94 13.21 17.38",
            "L 15.41 15.18",
            "C 15.69 14.9 16.08 14.82 16.43 14.93",
            "C 17.55 15.3 18.75 15.5 20 15.5",
            "C 20.55 15.5 21 15.95 21 16.5",
            "V 20",
            "C 21 20.55 20.55 21 20 21",
            "C 10.61 21 3 13.39 3 4",
            "C 3 3.45 3.45 3 4 3",
            "H 7.5",
            "C 8.05 3 8.5 3.45 8.5 4",
            "C 8.5 5.25 8.7 6.45 9.07 7.57",
            "C 9.18 7.92 9.1 8.31 8.82 8.59",
            "Z",
          ].join(" ")}
          fill="#25D366"
          stroke={S}
          strokeWidth={0.76}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </G>

      {/* ── 4. LIGHT-GREEN CHAT BUBBLE ── */}
      {/*
          Large rounded-rectangle speech bubble in the foreground.
          Tail exits top-left (pointing to speaker, upper-left direction).
          Rotated ~ +7 ° clockwise to add the organic tilt from the reference.
          Two horizontal "text" lines inside.

          Base shape (before rotation):
            top-left: (36, 88)  bottom-right: (220, 178)
            corner-radius: 18
            tail: points up at x≈85, going to x≈68, y=68
      */}
      <G transform="rotate(7, 128, 133)">
        <Path
          d={[
            "M 54 88",
            "C 41 88, 33 96, 33 108",
            "L 33 168",
            "C 33 180, 41 188, 54 188",
            "L 210 188",
            "C 223 188, 231 180, 231 168",
            "L 231 108",
            "C 231 96, 223 88, 210 88",
            "L 100 88",
            "L 84 70",   // tail tip
            "L 70 88",
            "Z",
          ].join(" ")}
          fill="#C8F5D0"
          stroke={S}
          strokeWidth={2.8}
          strokeLinejoin="round"
        />
        {/* Text lines */}
        <Line
          x1={58} y1={124} x2={196} y2={124}
          stroke="#5CA870" strokeWidth={5} strokeLinecap="round"
        />
        <Line
          x1={58} y1={148} x2={170} y2={148}
          stroke="#5CA870" strokeWidth={5} strokeLinecap="round"
        />
      </G>

      {/* ── 5. TEAL HEART ── */}
      {/*
          Positioned lower-left, clearly visible and sized to match the reference.
          In the original the heart is about 40px wide, solid teal, no outline.
      */}
      <Path
        d="M 58 163 C 58 151, 46 143, 36 150 C 26 143, 14 151, 14 163 C 14 177, 36 191, 36 191 C 36 191, 58 177, 58 163 Z"
        fill="#26A69A"
      />

      {/* ── 6. OPEN GREEN PADLOCK ── */}
      {/*
          Body: rounded rectangle, lower-right area.
          Shackle: OPEN — left arm goes up from body, arcs over the top,
                   right arm ends well ABOVE the body (clearly open position).
          Keyhole: circle + rectangular slot.
      */}

      {/* shackle green fill (thick, so the inside looks solid) */}
      <Path
        d="M 178 158 L 178 136 Q 178 122, 192 122 Q 206 122, 206 136 L 206 144"
        fill="none"
        stroke="#25D366"
        strokeWidth={11}
        strokeLinecap="round"
      />
      {/* shackle dark outline on top */}
      <Path
        d="M 178 158 L 178 136 Q 178 122, 192 122 Q 206 122, 206 136 L 206 144"
        fill="none"
        stroke={S}
        strokeWidth={2.8}
        strokeLinecap="round"
      />

      {/* padlock body */}
      <Rect
        x={165} y={156} width={48} height={38}
        rx={7}
        fill="#25D366" stroke={S} strokeWidth={2.8}
      />

      {/* keyhole */}
      <Circle cx={189} cy={170} r={6} fill="#1B5E20" />
      <Rect x={186} y={170} width={6} height={11} rx={2} fill="#1B5E20" />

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
        <View style={styles.illustrationBox}>
          <WhatsAppIllustration />
        </View>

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
  illustrationBox: {
    marginBottom: 30,
    alignItems: "center",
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
