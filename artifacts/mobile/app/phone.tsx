import { MaterialCommunityIcons, MaterialIcons } from "@expo/vector-icons";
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

import colors from "@/constants/colors";

const COUNTRIES = [
  { name: "Pakistan", code: "+92" },
  { name: "India", code: "+91" },
  { name: "United States", code: "+1" },
  { name: "United Kingdom", code: "+44" },
  { name: "UAE", code: "+971" },
  { name: "Saudi Arabia", code: "+966" },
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
      params: {
        phone: `${selectedCountry.code} ${phoneNumber}`,
      },
    });
  }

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
        <TouchableOpacity style={styles.iconBtn} onPress={() => router.back()}>
          <MaterialIcons name="arrow-back" size={24} color="#111B21" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconBtn} onPress={() => {}}>
          <MaterialCommunityIcons name="dots-vertical" size={24} color="#111B21" />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>Enter your phone number</Text>
        <Text style={styles.description}>
          {"WhatsApp will need to verify your phone number. Carrier charges may apply. "}
          <Text style={styles.bold}>What&apos;s my number?</Text>
        </Text>

        {/* Country Picker */}
        <TouchableOpacity
          style={styles.countryRow}
          onPress={() => setShowCountryPicker(!showCountryPicker)}
          activeOpacity={0.7}
        >
          <Text style={styles.countryText}>{selectedCountry.name}</Text>
          <MaterialIcons name="arrow-drop-down" size={24} color="#00A884" />
        </TouchableOpacity>
        <View style={styles.underline} />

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
                <Text style={styles.dropdownText}>{country.name}</Text>
                <Text style={styles.dropdownCode}>{country.code}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Phone Number Row */}
        <View style={styles.phoneRow}>
          <View style={styles.dialCodeBox}>
            <Text style={styles.dialCode}>{selectedCountry.code}</Text>
          </View>
          <View style={styles.phoneDivider} />
          <TextInput
            style={styles.phoneInput}
            placeholder="Phone number"
            placeholderTextColor={colors.light.mutedForeground}
            keyboardType="phone-pad"
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            autoFocus
            selectionColor="#00A884"
          />
        </View>
        <View style={styles.underline} />
      </View>

      {/* Next button */}
      <TouchableOpacity
        style={[styles.button, isValid ? styles.buttonActive : styles.buttonDisabled]}
        onPress={handleNext}
        activeOpacity={isValid ? 0.85 : 1}
      >
        <Text style={[styles.buttonText, !isValid && styles.buttonTextDisabled]}>
          Next
        </Text>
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
    marginBottom: 28,
  },
  bold: {
    fontFamily: "Inter_700Bold",
  },
  countryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
  },
  countryText: {
    fontSize: 16,
    fontFamily: "Inter_400Regular",
    color: colors.light.text,
    flex: 1,
    textAlign: "center",
  },
  underline: {
    height: 1.5,
    backgroundColor: "#00A884",
    marginBottom: 16,
  },
  dropdown: {
    backgroundColor: "#fff",
    borderRadius: 8,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    marginBottom: 8,
    zIndex: 100,
  },
  dropdownItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.light.border,
  },
  dropdownText: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: colors.light.text,
  },
  dropdownCode: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
    color: colors.light.mutedForeground,
  },
  phoneRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 6,
  },
  dialCodeBox: {
    paddingRight: 12,
  },
  dialCode: {
    fontSize: 16,
    fontFamily: "Inter_500Medium",
    color: colors.light.text,
  },
  phoneDivider: {
    width: 1,
    height: 20,
    backgroundColor: colors.light.border,
    marginRight: 12,
  },
  phoneInput: {
    flex: 1,
    fontSize: 16,
    fontFamily: "Inter_400Regular",
    color: colors.light.text,
    paddingVertical: 4,
  },
  button: {
    borderRadius: 28,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 16,
  },
  buttonActive: {
    backgroundColor: "#00A884",
  },
  buttonDisabled: {
    backgroundColor: colors.light.secondary,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  buttonTextDisabled: {
    color: colors.light.mutedForeground,
  },
});
