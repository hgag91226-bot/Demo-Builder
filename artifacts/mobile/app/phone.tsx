import { router } from "expo-router";
import React, { useState } from "react";
import {
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const COUNTRIES = [
  { name: "Pakistan", code: "+ 92" },
  { name: "India", code: "+ 91" },
  { name: "United States", code: "+ 1" },
  { name: "United Kingdom", code: "+ 44" },
  { name: "UAE", code: "+ 971" },
  { name: "Saudi Arabia", code: "+ 966" },
];

export default function PhoneScreen() {
  const insets = useSafeAreaInsets();
  const [selectedCountry, setSelectedCountry] = useState(COUNTRIES[0]);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [showCountryPicker, setShowCountryPicker] = useState(false);

  const isValid = phoneNumber.replace(/\s/g, "").length >= 7;

  function handleNext() {
    if (!isValid) return;
    router.push({
      pathname: "/verify",
      params: { phone: `${selectedCountry.code} ${phoneNumber}` },
    });
  }

  return (
    <View
      style={[
        styles.screen,
        {
          paddingTop: insets.top + (Platform.OS === "web" ? 0 : 0),
          paddingBottom: insets.bottom + (Platform.OS === "web" ? 0 : 0),
        },
      ]}
    >
      {/* ── Top Bar ── */}
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <View style={styles.threeDots}>
          <View style={styles.dot} />
          <View style={styles.dot} />
          <View style={styles.dot} />
        </View>
      </View>

      {/* ── Main Content ── */}
      <View style={styles.content}>
        <Text style={styles.mainTitle}>Enter your phone number</Text>

        <Text style={styles.subText}>
          {"WhatsApp will need to verify your phone number. Carrier charges may apply. "}
          <Text style={styles.subTextBold}>What&apos;s my number?</Text>
        </Text>

        <View style={styles.fieldsContainer}>
          {/* Country Selector */}
          <TouchableOpacity
            style={styles.countryField}
            onPress={() => setShowCountryPicker(!showCountryPicker)}
            activeOpacity={0.7}
          >
            <Text style={styles.countryName}>{selectedCountry.name}</Text>
            <Text style={styles.dropdownArrow}>▼</Text>
          </TouchableOpacity>

          {/* Country Dropdown */}
          {showCountryPicker && (
            <View style={styles.dropdown}>
              {COUNTRIES.map((country) => (
                <TouchableOpacity
                  key={country.code}
                  style={styles.dropdownItem}
                  onPress={() => {
                    setSelectedCountry(country);
                    setShowCountryPicker(false);
                  }}
                >
                  <Text style={styles.dropdownItemName}>{country.name}</Text>
                  <Text style={styles.dropdownItemCode}>{country.code}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Phone Number Row */}
          <View style={styles.phoneRow}>
            <View style={styles.countryCodeBox}>
              <Text style={styles.countryCode}>{selectedCountry.code}</Text>
            </View>
            <View style={styles.dividerLine} />
            <TextInput
              style={styles.phoneInput}
              placeholder="Phone number"
              placeholderTextColor="#aaaaaa"
              keyboardType="phone-pad"
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              autoFocus
              selectionColor="#00a884"
            />
          </View>
        </View>
      </View>

      {/* Spacer */}
      <View style={styles.spacer} />

      {/* ── Next Button ── */}
      <View style={styles.bottomSection}>
        <TouchableOpacity
          style={[styles.nextBtn, isValid && styles.nextBtnActive]}
          onPress={handleNext}
          activeOpacity={isValid ? 0.85 : 1}
        >
          <Text style={[styles.nextBtnText, isValid && styles.nextBtnTextActive]}>
            Next
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#ffffff",
    maxWidth: 420,
    width: "100%",
    alignSelf: "center",
  },

  /* Top Bar */
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 10,
  },
  backBtn: {
    padding: 4,
  },
  backArrow: {
    fontSize: 22,
    color: "#000000",
    lineHeight: 26,
  },
  threeDots: {
    flexDirection: "column",
    gap: 4,
    padding: 4,
    alignItems: "center",
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#000000",
  },

  /* Content */
  content: {
    alignItems: "center",
    paddingHorizontal: 32,
    paddingTop: 24,
  },
  mainTitle: {
    fontSize: 28,
    fontWeight: "400",
    color: "#000000",
    lineHeight: 35,
    marginBottom: 18,
    letterSpacing: -0.2,
    textAlign: "center",
    fontFamily: "Inter_400Regular",
  },
  subText: {
    fontSize: 15,
    color: "#333333",
    lineHeight: 22.5,
    marginBottom: 36,
    maxWidth: 320,
    textAlign: "center",
    fontFamily: "Inter_400Regular",
  },
  subTextBold: {
    fontWeight: "700",
    color: "#000000",
    fontFamily: "Inter_700Bold",
  },

  /* Fields */
  fieldsContainer: {
    width: "100%",
    maxWidth: 320,
  },
  countryField: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: 8,
    borderBottomWidth: 1.5,
    borderBottomColor: "#00a884",
    marginBottom: 20,
  },
  countryName: {
    fontSize: 17,
    color: "#000000",
    fontWeight: "400",
    flex: 1,
    textAlign: "center",
    paddingRight: 24,
    fontFamily: "Inter_400Regular",
  },
  dropdownArrow: {
    position: "absolute",
    right: 0,
    color: "#00a884",
    fontSize: 11,
  },

  /* Dropdown */
  dropdown: {
    backgroundColor: "#ffffff",
    borderRadius: 8,
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    marginBottom: 12,
    zIndex: 100,
  },
  dropdownItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 0.5,
    borderBottomColor: "#e0e0e0",
  },
  dropdownItemName: {
    fontSize: 15,
    color: "#000",
    fontFamily: "Inter_400Regular",
  },
  dropdownItemCode: {
    fontSize: 14,
    color: "#777",
    fontFamily: "Inter_400Regular",
  },

  /* Phone Row */
  phoneRow: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1.5,
    borderBottomColor: "#00a884",
    paddingBottom: 8,
  },
  countryCodeBox: {
    paddingRight: 0,
  },
  countryCode: {
    fontSize: 17,
    color: "#000000",
    fontWeight: "400",
    fontFamily: "Inter_400Regular",
    whiteSpace: "nowrap",
  },
  dividerLine: {
    width: 1,
    height: 20,
    backgroundColor: "#bbbbbb",
    marginHorizontal: 14,
  },
  phoneInput: {
    flex: 1,
    fontSize: 17,
    color: "#000000",
    fontFamily: "Inter_400Regular",
    fontWeight: "400",
    paddingVertical: 0,
    outlineStyle: "none",
    backgroundColor: "transparent",
  },

  /* Bottom */
  spacer: {
    flex: 1,
  },
  bottomSection: {
    paddingHorizontal: 24,
    paddingBottom: 32,
    alignItems: "center",
  },
  nextBtn: {
    width: "100%",
    maxWidth: 360,
    paddingVertical: 16,
    backgroundColor: "#e8e8e8",
    borderRadius: 28,
    alignItems: "center",
  },
  nextBtnActive: {
    backgroundColor: "#00a884",
  },
  nextBtnText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#000000",
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.3,
  },
  nextBtnTextActive: {
    color: "#ffffff",
  },
});
