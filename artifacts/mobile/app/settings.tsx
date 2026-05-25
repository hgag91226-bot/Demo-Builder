import { router } from "expo-router";
import React from "react";
import {
  Linking,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const ADMIN_URL = `https://${process.env.EXPO_PUBLIC_DOMAIN ?? "localhost"}/admin/`;

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top + (Platform.OS === "web" ? 16 : 8),
          paddingBottom: insets.bottom + 24,
        },
      ]}
    >
      <View style={styles.headerRow}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>GENERAL</Text>

        <TouchableOpacity
          style={styles.row}
          activeOpacity={0.7}
          onPress={() => router.push("/terms")}
        >
          <View style={styles.rowIcon}>
            <Text style={styles.rowIconText}>📋</Text>
          </View>
          <Text style={styles.rowLabel}>Terms &amp; Conditions</Text>
          <Text style={styles.rowChevron}>›</Text>
        </TouchableOpacity>

        <View style={styles.separator} />

        <TouchableOpacity
          style={styles.row}
          activeOpacity={0.7}
          onPress={() => {
            if (Platform.OS === "web") {
              window.open(ADMIN_URL, "_blank");
            } else {
              Linking.openURL(ADMIN_URL);
            }
          }}
        >
          <View style={[styles.rowIcon, styles.adminIcon]}>
            <Text style={styles.rowIconText}>🛡️</Text>
          </View>
          <View style={styles.rowContent}>
            <Text style={styles.rowLabel}>Admin Dashboard</Text>
            <Text style={styles.rowSubLabel}>Monitor verification sessions</Text>
          </View>
          <Text style={styles.rowChevron}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>APP INFO</Text>
        <View style={styles.row}>
          <View style={[styles.rowIcon, styles.infoIcon]}>
            <Text style={styles.rowIconText}>ℹ️</Text>
          </View>
          <View style={styles.rowContent}>
            <Text style={styles.rowLabel}>Version</Text>
            <Text style={styles.rowSubLabel}>1.0.0 (Demo)</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f2f2f7",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: "#ffffff",
    borderBottomWidth: 0.5,
    borderBottomColor: "#c8c8cc",
    marginBottom: 28,
  },
  backBtn: {
    padding: 4,
    width: 36,
  },
  backArrow: {
    fontSize: 22,
    color: "#00a884",
    lineHeight: 26,
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
    color: "#111B21",
    letterSpacing: -0.2,
  },
  headerSpacer: {
    width: 36,
  },
  section: {
    marginHorizontal: 16,
    marginBottom: 24,
    backgroundColor: "#ffffff",
    borderRadius: 12,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionLabel: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    color: "#6d6d72",
    letterSpacing: 0.5,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4,
    backgroundColor: "#f2f2f7",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: "#ffffff",
  },
  rowIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: "#e8f5e9",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  adminIcon: {
    backgroundColor: "#e3f2fd",
  },
  infoIcon: {
    backgroundColor: "#fff3e0",
  },
  rowIconText: {
    fontSize: 16,
  },
  rowContent: {
    flex: 1,
  },
  rowLabel: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: "#111B21",
  },
  rowSubLabel: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "#8696A0",
    marginTop: 1,
  },
  rowChevron: {
    fontSize: 20,
    color: "#c7c7cc",
    marginLeft: 8,
  },
  separator: {
    height: 0.5,
    backgroundColor: "#e5e5ea",
    marginLeft: 60,
  },
});
