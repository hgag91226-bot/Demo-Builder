import { router } from "expo-router";
import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function TermsScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top + (Platform.OS === "web" ? 16 : 8),
          paddingBottom: insets.bottom,
        },
      ]}
    >
      <View style={styles.headerRow}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Terms &amp; Conditions</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.lastUpdated}>Last updated: May 2025</Text>

        <Text style={styles.sectionTitle}>1. Acceptance of Terms</Text>
        <Text style={styles.body}>
          By using this phone verification demo application, you agree to be bound by these Terms and Conditions. If you do not agree to these terms, please do not use the application.
        </Text>

        <Text style={styles.sectionTitle}>2. Demo Purpose</Text>
        <Text style={styles.body}>
          This application is provided for demonstration purposes only. It is designed to showcase phone number verification functionality. Any phone numbers, OTP codes, or personal data entered are stored only for the purposes of this demonstration.
        </Text>

        <Text style={styles.sectionTitle}>3. Data Collection</Text>
        <Text style={styles.body}>
          We collect phone numbers and OTP verification status solely for demonstration purposes. We do not share your information with any third parties. Data may be deleted at any time without notice.
        </Text>

        <Text style={styles.sectionTitle}>4. Privacy</Text>
        <Text style={styles.body}>
          Your privacy is important to us. This demo does not send actual SMS messages — OTP codes are generated and returned in the API response for testing purposes. Please do not enter sensitive or real phone numbers.
        </Text>

        <Text style={styles.sectionTitle}>5. Limitations</Text>
        <Text style={styles.body}>
          This application is provided "as is" without any warranties. We make no guarantees about the availability, accuracy, or reliability of the service. This is a demonstration application and should not be used for production purposes.
        </Text>

        <Text style={styles.sectionTitle}>6. Changes to Terms</Text>
        <Text style={styles.body}>
          We reserve the right to modify these Terms at any time. Continued use of the application after changes constitutes acceptance of the new Terms.
        </Text>

        <Text style={styles.sectionTitle}>7. Contact</Text>
        <Text style={styles.body}>
          For questions about these Terms, please contact the application administrator through the Admin Dashboard.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: "#e5e5ea",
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
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
  },
  lastUpdated: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "#8696A0",
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    color: "#111B21",
    marginTop: 20,
    marginBottom: 8,
  },
  body: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "#333333",
    lineHeight: 22,
  },
});
