/**
 * App.js — Canadian Payroll Calculator
 * React Native / Expo entry point
 *
 * Install dependencies:
 *   npx expo install expo-status-bar react-native-safe-area-context
 *
 * Run:
 *   npx expo start
 */

import React, { useState, useEffect, useCallback } from "react";
import {
  View, Text, TouchableOpacity, StyleSheet,
  SafeAreaView, StatusBar, Alert,
} from "react-native";

import { BUNDLED_RATES, fetchLatestRates } from "./src/data/craRates";
import { computePayroll } from "./src/engine/PayrollEngine";
import { colors, typography, spacing, radius } from "./src/theme/theme";

import EarningsScreen   from "./src/screens/EarningsScreen";
import DeductionsScreen from "./src/screens/DeductionsScreen";
import SetupScreen      from "./src/screens/SetupScreen";
import ResultsScreen    from "./src/screens/ResultsScreen";

// ─── Default form state ───────────────────────────────────────────────────────
const DEFAULT_INPUTS = {
  // Earnings
  regularPay:     "",
  bonus:          "",
  vacationPay:    "",
  taxableBenefit: "",
  // Pre-tax deductions
  rrsp:            "",
  unionDues:       "",
  groupBenefits:   "",
  otherPreTax:     "",
  pensionAdjustment: "",
  // Post-tax
  otherPostTax:    "",
  // Setup
  payFrequency:    "biweekly",
  province:        "ON",
  td1Code:         "1",
  // YTD
  ytdCPP:          "",
  ytdEI:           "",
};

// ─── Tab Config ───────────────────────────────────────────────────────────────
const TABS = [
  { id: "earnings",   label: "Earnings",   icon: "💵" },
  { id: "deductions", label: "Deductions", icon: "📉" },
  { id: "setup",      label: "Setup",      icon: "⚙️" },
  { id: "results",    label: "Results",    icon: "📄" },
];

// ─── App ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [activeTab,   setActiveTab]   = useState("earnings");
  const [inputs,      setInputs]      = useState(DEFAULT_INPUTS);
  const [result,      setResult]      = useState(null);
  const [rates,       setRates]       = useState(BUNDLED_RATES);
  const [ratesStatus, setRatesStatus] = useState("bundled"); // "bundled" | "live" | "checking"

  // ── Try to fetch live rates on mount ──
  useEffect(() => {
    (async () => {
      setRatesStatus("checking");
      const live = await fetchLatestRates();
      if (live) {
        setRates(live);
        setRatesStatus("live");
      } else {
        setRatesStatus("bundled");
      }
    })();
  }, []);

  // ── Field setter ──
  const setField = useCallback(
    (key) => (val) => setInputs((prev) => ({ ...prev, [key]: val })),
    []
  );

  // ── Calculate ──
  const calculate = useCallback(() => {
    const pay = parseFloat(inputs.regularPay) || 0;
    const bon = parseFloat(inputs.bonus)      || 0;
    const vac = parseFloat(inputs.vacationPay)|| 0;
    if (pay + bon + vac <= 0) {
      Alert.alert(
        "Missing Earnings",
        "Please enter at least one earning amount (Regular Pay, Bonus, or Vacation Pay)."
      );
      return;
    }
    try {
      const res = computePayroll(inputs, rates);
      setResult(res);
      setActiveTab("results");
    } catch (err) {
      Alert.alert("Calculation Error", err.message ?? "An unexpected error occurred.");
    }
  }, [inputs, rates]);

  // ── Reset ──
  const reset = () => {
    setInputs(DEFAULT_INPUTS);
    setResult(null);
    setActiveTab("earnings");
  };

  // ── Render tab content ──
  const renderScreen = () => {
    switch (activeTab) {
      case "earnings":
        return <EarningsScreen inputs={inputs} setField={setField} />;
      case "deductions":
        return <DeductionsScreen inputs={inputs} setField={setField} />;
      case "setup":
        return (
          <SetupScreen
            inputs={inputs}
            setField={setField}
            ratesYear={rates.year}
            ratesDate={rates.lastUpdated}
          />
        );
      case "results":
        return (
          <ResultsScreen
            result={result}
            inputs={inputs}
            onRecalculate={() => setActiveTab("earnings")}
          />
        );
      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />

      {/* ── Header ── */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.logo}>
            <Text style={styles.logoText}>🍁</Text>
          </View>
          <View>
            <Text style={styles.headerTitle}>Payroll CA</Text>
            <View style={styles.ratesRow}>
              <View style={[
                styles.ratesDot,
                { backgroundColor: ratesStatus === "live" ? colors.green : colors.amber }
              ]} />
              <Text style={styles.ratesLabel}>
                {ratesStatus === "checking" ? "Checking rates…"
                  : ratesStatus === "live"  ? `CRA ${rates.year} · Live rates`
                  :                           `CRA ${rates.year} · Bundled rates`}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.calcBtn} onPress={calculate} activeOpacity={0.8}>
            <Text style={styles.calcBtnText}>Calculate</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.resetBtn} onPress={reset} activeOpacity={0.8}>
            <Text style={styles.resetBtnText}>↺</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ── Screen Content ── */}
      <View style={styles.screenWrap}>{renderScreen()}</View>

      {/* ── Bottom Tab Bar ── */}
      <View style={styles.tabBar}>
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          const hasResult = tab.id === "results" && result;
          return (
            <TouchableOpacity
              key={tab.id}
              style={styles.tabItem}
              onPress={() => setActiveTab(tab.id)}
              activeOpacity={0.7}
            >
              <View style={[styles.tabIconWrap, isActive && styles.tabIconWrapActive]}>
                <Text style={styles.tabIcon}>{tab.icon}</Text>
                {hasResult && !isActive && <View style={styles.tabBadge} />}
              </View>
              <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.bgCard,
  },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  logo: {
    width: 38, height: 38,
    borderRadius: radius.md,
    backgroundColor: `${colors.maple}30`,
    borderWidth: 1,
    borderColor: `${colors.maple}60`,
    alignItems: "center",
    justifyContent: "center",
  },
  logoText:    { fontSize: 20 },
  headerTitle: {
    fontSize: typography.md,
    fontWeight: typography.extrabold,
    color: colors.textPrimary,
    letterSpacing: -0.3,
  },
  ratesRow:  { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 1 },
  ratesDot:  { width: 6, height: 6, borderRadius: 3 },
  ratesLabel:{ fontSize: 10, color: colors.textMuted },

  headerRight: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  calcBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
  },
  calcBtnText: {
    color: "#fff",
    fontWeight: typography.extrabold,
    fontSize: typography.sm,
    letterSpacing: 0.3,
  },
  resetBtn: {
    width: 34, height: 34,
    borderRadius: radius.full,
    backgroundColor: colors.bgAccent,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  resetBtnText: { color: colors.textSecondary, fontSize: 18 },

  // Screen
  screenWrap: { flex: 1 },

  // Tab Bar
  tabBar: {
    flexDirection: "row",
    backgroundColor: colors.bgCard,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingBottom: 8,
    paddingTop: spacing.sm,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    gap: 3,
  },
  tabIconWrap: {
    width: 36, height: 36,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  tabIconWrapActive: {
    backgroundColor: `${colors.primary}20`,
  },
  tabIcon: { fontSize: 18 },
  tabBadge: {
    position: "absolute",
    top: 2, right: 2,
    width: 8, height: 8,
    borderRadius: 4,
    backgroundColor: colors.green,
    borderWidth: 1.5,
    borderColor: colors.bgCard,
  },
  tabLabel: {
    fontSize: 10,
    color: colors.textMuted,
    fontWeight: typography.medium,
    letterSpacing: 0.3,
  },
  tabLabelActive: {
    color: colors.primary,
    fontWeight: typography.bold,
  },
});
