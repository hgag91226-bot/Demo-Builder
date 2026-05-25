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
  const [phoneFocused, setPhoneFocused] = useState(false);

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
        styles.container,
        {
          paddingTop: insets.top + (Platform.OS === "web" ? 40 : 8),
          paddingBottom: insets.bottom + (Platform.OS === "web" ? 24 : 16),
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
          {"WhatsApp will need to verify your\nphone number. Carrier charges may\napply. "}
          <Text style={styles.bold}>What&apos;s my number?</Text>
        </Text>

        {/* Country Picker */}
        <View style={styles.fieldGroup}>
          <TouchableOpacity
            style={styles.countryRow}
            onPress={() => setShowCountryPicker(!showCountryPicker)}
            activeOpacity={0.7}
          >
            <Text style={styles.countryText}>{selectedCountry.name}</Text>
            <MaterialIcons name="arrow-drop-down" size={26} color="#00A884" />
          </TouchableOpacity>
          <View style={styles.greenLine} />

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
        </View>

        {/* Phone Number Row */}
        <View style={styles.phoneGroup}>
          <View style={styles.phoneRow}>
            <Text style={styles.dialCode}>{selectedCountry.code}</Text>
            <View style={styles.phoneInputWrap}>
              <TextInput
                style={[
                  styles.phoneInput,
                  phoneFocused && styles.phoneInputFocused,
                ]}
                placeholder="Phone number"
                placeholderTextColor="#8696A0"
                keyboardType="phone-pad"
                value={phoneNumber}
                onChangeText={setPhoneNumber}
                onFocus={() => setPhoneFocused(true)}
                onBlur={() => setPhoneFocused(false)}
                autoFocus
                selectionColor="#00A884"
              />
            </View>
          </View>
          <View style={[styles.greenLine, phoneFocused && styles.greenLineFocused]} />
        </View>
      </View>

      {/* Next button */}
      <TouchableOpacity
        style={[
          styles.button,
          isValid ? styles.buttonActive : styles.buttonDisabled,
        ]}
        onPress={handleNext}
        activeOpacity={isValid ? 0.85 : 1}
      >
        <Text
          style={[
            styles.buttonText,
            !isValid && styles.buttonTextDisabled,
          ]}
        >
          Next
        </Text>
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
    marginBottom: 20,
  },
  iconBtn: {
    padding: 8,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    color: "#111B21",
    marginBottom: 10,
    lineHeight: 34,
  },
  description: {
    fontSize: 14.5,
    fontFamily: "Inter_400Regular",
    color: "#111B21",
    lineHeight: 22,
    marginBottom: 32,
  },
  bold: {
    fontFamily: "Inter_700Bold",
  },
  fieldGroup: {
    marginBottom: 8,
  },
  countryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    paddingHorizontal: 4,
  },
  countryText: {
    flex: 1,
    fontSize: 16,
    fontFamily: "Inter_400Regular",
    color: "#111B21",
    textAlign: "center",
  },
  greenLine: {
    height: 1.8,
    backgroundColor: "#00A884",
  },
  greenLineFocused: {
    height: 2,
    backgroundColor: "#00A884",
  },
  dropdown: {
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    elevation: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
    marginTop: 2,
    zIndex: 100,
  },
  dropdownItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 15,
    borderBottomWidth: 0.5,
    borderBottomColor: "#E9EDEF",
  },
  dropdownText: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: "#111B21",
  },
  dropdownCode: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    color: "#667781",
  },
  phoneGroup: {
    marginTop: 8,
  },
  phoneRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 4,
    gap: 16,
  },
  dialCode: {
    fontSize: 16,
    fontFamily: "Inter_400Regular",
    color: "#00A884",
    minWidth: 36,
  },
  phoneInputWrap: {
    flex: 1,
  },
  phoneInput: {
    fontSize: 16,
    fontFamily: "Inter_400Regular",
    color: "#111B21",
    paddingVertical: 2,
    paddingHorizontal: 0,
    outlineStyle: "none",
  },
  phoneInputFocused: {
    outlineStyle: "none",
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
    backgroundColor: "#EDEDED",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  buttonTextDisabled: {
    color: "#8696A0",
  },
});
