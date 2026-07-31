// app/duas/zakat.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";

export default function ZakatScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === "ar";

  const [cash, setCash] = useState<string>("");
  const [gold, setGold] = useState<string>("");
  const [investments, setInvestments] = useState<string>("");
  const [businessStock, setBusinessStock] = useState<string>("");
  const [otherAssets, setOtherAssets] = useState<string>("");
  const [shortTermDebts, setShortTermDebts] = useState<string>("");
  const [nisab, setNisab] = useState<string>("");

  const parseNumber = (value: string) => {
    const v = parseFloat(value.replace(",", "."));
    return isNaN(v) ? 0 : v;
  };

  const totalAssets =
    parseNumber(cash) +
    parseNumber(gold) +
    parseNumber(investments) +
    parseNumber(businessStock) +
    parseNumber(otherAssets);

  const totalDebts = parseNumber(shortTermDebts);
  const netWealth = Math.max(totalAssets - totalDebts, 0);
  const nisabValue = parseNumber(nisab);
  const zakatDue =
    nisabValue > 0 && netWealth >= nisabValue ? netWealth * 0.025 : 0;

  return (
    <View style={styles.screen}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.container,
            { paddingBottom: (insets.bottom || 20) + 100 },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          {/* Titre principal */}
          <Text style={[styles.title, { textAlign: isRTL ? "right" : "center" }]}>
            {t("duas_zakat.title")}
          </Text>

          {/* Introduction */}
          <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
            {t("duas_zakat.intro")}
          </Text>

          {/* Qu'est-ce que la Zakat */}
          <Text style={[styles.sectionTitle, { textAlign: isRTL ? "right" : "left" }]}>
            {t("duas_zakat.what_is_zakat_title")}
          </Text>
          <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
            {t("duas_zakat.what_is_zakat_content")}
          </Text>

          {/* Section Nisab */}
          <Text style={[styles.sectionTitle, { textAlign: isRTL ? "right" : "left" }]}>
            {t("duas_zakat.nisab_title")}
          </Text>
          <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
            {t("duas_zakat.nisab_content")}
          </Text>
          <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
            {t("duas_zakat.nisab_gold")}
          </Text>
          <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
            {t("duas_zakat.nisab_silver")}
          </Text>
          <Text style={[styles.paragraphNote, { textAlign: isRTL ? "right" : "left" }]}>
            {t("duas_zakat.nisab_note")}
          </Text>

          {/* Section Taux */}
          <Text style={[styles.sectionTitle, { textAlign: isRTL ? "right" : "left" }]}>
            {t("duas_zakat.rate_title")}
          </Text>
          <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
            {t("duas_zakat.rate_content")}
          </Text>

          {/* Section Calcul */}
          <Text style={[styles.sectionTitle, { textAlign: isRTL ? "right" : "left" }]}>
            {t("duas_zakat.calculation_title")}
          </Text>
          <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
            {t("duas_zakat.calculation_intro")}
          </Text>

          {/* Champ Nisab */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { textAlign: isRTL ? "right" : "left" }]}>
              {t("duas_zakat.nisab_title")}
            </Text>
            <TextInput
              style={[styles.input, { textAlign: isRTL ? "right" : "left" }]}
              keyboardType="numeric"
              placeholder={t("duas_zakat.field_total_assets_placeholder")}
              value={nisab}
              onChangeText={setNisab}
            />
          </View>

          {/* Section Biens zakâtables */}
          <Text style={[styles.sectionTitle, { textAlign: isRTL ? "right" : "left" }]}>
            {t("duas_zakat.what_is_zakat_title")}
          </Text>

          {/* Champ : Argent liquide */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { textAlign: isRTL ? "right" : "left" }]}>
              {t("duas_zakat.field_cash")}
            </Text>
            <TextInput
              style={[styles.input, { textAlign: isRTL ? "right" : "left" }]}
              keyboardType="numeric"
              placeholder={t("duas_zakat.field_total_assets_placeholder")}
              value={cash}
              onChangeText={setCash}
            />
          </View>

          {/* Champ : Or et argent */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { textAlign: isRTL ? "right" : "left" }]}>
              {t("duas_zakat.field_gold")}
            </Text>
            <TextInput
              style={[styles.input, { textAlign: isRTL ? "right" : "left" }]}
              keyboardType="numeric"
              placeholder={t("duas_zakat.field_total_assets_placeholder")}
              value={gold}
              onChangeText={setGold}
            />
          </View>

          {/* Champ : Investissements */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { textAlign: isRTL ? "right" : "left" }]}>
              {t("duas_zakat.field_investments")}
            </Text>
            <TextInput
              style={[styles.input, { textAlign: isRTL ? "right" : "left" }]}
              keyboardType="numeric"
              placeholder={t("duas_zakat.field_total_assets_placeholder")}
              value={investments}
              onChangeText={setInvestments}
            />
          </View>

          {/* Champ : Stock commercial */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { textAlign: isRTL ? "right" : "left" }]}>
              {t("duas_zakat.field_business_stock")}
            </Text>
            <TextInput
              style={[styles.input, { textAlign: isRTL ? "right" : "left" }]}
              keyboardType="numeric"
              placeholder={t("duas_zakat.field_total_assets_placeholder")}
              value={businessStock}
              onChangeText={setBusinessStock}
            />
          </View>

          {/* Champ : Autres biens */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { textAlign: isRTL ? "right" : "left" }]}>
              {t("duas_zakat.field_other_assets")}
            </Text>
            <TextInput
              style={[styles.input, { textAlign: isRTL ? "right" : "left" }]}
              keyboardType="numeric"
              placeholder={t("duas_zakat.field_total_assets_placeholder")}
              value={otherAssets}
              onChangeText={setOtherAssets}
            />
          </View>

          {/* Section Dettes */}
          <Text style={[styles.sectionTitle, { textAlign: isRTL ? "right" : "left" }]}>
            {t("duas_zakat.beneficiary_6")}
          </Text>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { textAlign: isRTL ? "right" : "left" }]}>
              {t("duas_zakat.field_short_term_debts")}
            </Text>
            <TextInput
              style={[styles.input, { textAlign: isRTL ? "right" : "left" }]}
              keyboardType="numeric"
              placeholder={t("duas_zakat.field_total_assets_placeholder")}
              value={shortTermDebts}
              onChangeText={setShortTermDebts}
            />
          </View>

          {/* Section Résultat */}
          <Text style={[styles.sectionTitle, { textAlign: isRTL ? "right" : "left" }]}>
            {t("duas_zakat.field_zakat_due")}
          </Text>
          
          <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
            {t("duas_zakat.total_assets_label")}{" "}
            <Text style={styles.highlight}>{totalAssets.toFixed(2)}</Text>
          </Text>
          <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
            {t("duas_zakat.total_debts_label")}{" "}
            <Text style={styles.highlight}>{totalDebts.toFixed(2)}</Text>
          </Text>
          <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
            {t("duas_zakat.net_wealth_label")}{" "}
            <Text style={styles.highlight}>{netWealth.toFixed(2)}</Text>
          </Text>

          {nisabValue > 0 ? (
            <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
              {t("duas_zakat.nisab_title")} :{" "}
              <Text style={styles.highlight}>{nisabValue.toFixed(2)}</Text>
            </Text>
          ) : (
            <Text style={[styles.paragraphNote, { textAlign: isRTL ? "right" : "left" }]}>
              {t("duas_zakat.important_note")}
            </Text>
          )}

          <Text style={[styles.resultTitle, { textAlign: isRTL ? "right" : "center" }]}>
            {t("duas_zakat.field_zakat_due")}
          </Text>
          <Text style={[styles.resultAmount, { textAlign: isRTL ? "right" : "center" }]}>
            {t("duas_zakat.field_zakat_result", {
              amount: (nisabValue > 0 ? zakatDue : netWealth * 0.025).toFixed(2),
            })}
          </Text>

          {nisabValue > 0 && netWealth < nisabValue && (
            <Text style={[styles.paragraphNote, { textAlign: isRTL ? "right" : "left" }]}>
              {t("duas_zakat.important_note")}
            </Text>
          )}

          {/* Section Bénéficiaires */}
          <Text style={[styles.sectionTitle, { textAlign: isRTL ? "right" : "left" }]}>
            {t("duas_zakat.beneficiaries_title")}
          </Text>
          <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
            {t("duas_zakat.beneficiaries_content")}
          </Text>
          <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
            {t("duas_zakat.beneficiary_1")}
          </Text>
          <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
            {t("duas_zakat.beneficiary_2")}
          </Text>
          <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
            {t("duas_zakat.beneficiary_3")}
          </Text>
          <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
            {t("duas_zakat.beneficiary_4")}
          </Text>
          <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
            {t("duas_zakat.beneficiary_5")}
          </Text>
          <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
            {t("duas_zakat.beneficiary_6")}
          </Text>
          <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
            {t("duas_zakat.beneficiary_7")}
          </Text>
          <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
            {t("duas_zakat.beneficiary_8")}
          </Text>

          {/* Section Conditions */}
          <Text style={[styles.sectionTitle, { textAlign: isRTL ? "right" : "left" }]}>
            {t("duas_zakat.conditions_title")}
          </Text>
          <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
            {t("duas_zakat.conditions_content")}
          </Text>

        </ScrollView>

        {/* Footer avec bouton Retour */}
        <View
          style={[
            styles.footer,
            { bottom: (insets.bottom || 20) + 0 },
          ]}
        >
          <Text style={styles.backLink} onPress={() => router.back()}>
            {t("common.back")}
          </Text>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "rgb(222,241,237)",
  },
  container: {
    paddingHorizontal: 18,
    paddingTop: 30,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#181c24",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#181c24",
    marginTop: 16,
    marginBottom: 6,
  },
  paragraph: {
    fontSize: 14,
    color: "#111827",
    marginBottom: 8,
    lineHeight: 20,
  },
  paragraphNote: {
    fontSize: 13,
    color: "#374151",
    marginBottom: 10,
    lineHeight: 19,
    fontStyle: "italic",
  },
  inputGroup: {
    marginBottom: 10,
  },
  label: {
    fontSize: 13,
    color: "#111827",
    marginBottom: 4,
  },
  input: {
    backgroundColor: "white",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    fontSize: 14,
  },
  highlight: {
    fontWeight: "bold",
    color: "#047857",
  },
  resultTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
    marginTop: 10,
  },
  resultAmount: {
    fontSize: 24,
    fontWeight: "700",
    color: "#047857",
    marginVertical: 8,
  },
  footer: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
  },
  backLink: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#181c24",
    paddingVertical: 10,
    paddingHorizontal: 40,
    backgroundColor: "#FFD700",
    borderRadius: 22,
  },
});