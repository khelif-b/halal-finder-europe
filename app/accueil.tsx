import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  ImageBackground,
  GestureResponderEvent,
  Alert,
  Linking,
  useWindowDimensions,
  ActivityIndicator,
  Animated,
  Easing,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useUserPresence } from "@/hooks/presence";
import {
  collection,
  query,
  where,
  getDocs,
  DocumentData,
  QueryDocumentSnapshot,
  doc,
  getDoc,
} from "firebase/firestore";
import { db } from "../firebaseConfig";
import { Auth, onAuthStateChanged } from "firebase/auth";
import Constants from "expo-constants";

// eslint-disable-next-line @typescript-eslint/no-var-requires
const { auth }: { auth: Auth } = require("../firebaseConfig");

const STORAGE_KEY = "@hf_menu_prefs";
const USER_EMAIL_KEY = "user_email";
const USER_ID_KEY = "@hf_user_id";
const ADMIN_EMAIL = "kbeghri@gmail.com";

const APP_VERSION = Constants.expoConfig?.version ?? "-";

const APPSTORE_URL =
  "https://apps.apple.com/fr/app/halal-vibe/id6758450862";
const PLAYSTORE_URL =
  "https://play.google.com/store/apps/details?id=com.kbeghri.halalfinder.android";

const IOS_BUNDLE_ID = "com.kbeghri.halalfinder";

type MenuPrefs = {
  showReligion?: boolean;
  showQuran?: boolean;
  showAds?: boolean;
  showJeux?: boolean;
};

type MenuButtonProps = {
  label: string;
  icon?: any;
  onPress: (event: GestureResponderEvent) => void;
  allowWrap?: boolean;
  width: number;
  iconStyleOverride?: any;
  subtitle?: string;
  showNewBadge?: boolean;
};

type UserStatus = "pending" | "accepted" | "refused" | "unknown";

function MenuButton({
  label,
  icon,
  onPress,
  allowWrap,
  width,
  iconStyleOverride,
  subtitle,
  showNewBadge,
}: MenuButtonProps) {
  const isNewButton = showNewBadge === true;
  const blinkOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!isNewButton) return;

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(blinkOpacity, {
          toValue: 0,
          duration: 500,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.timing(blinkOpacity, {
          toValue: 1,
          duration: 500,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      ])
    );

    loop.start();
    return () => {
      loop.stop();
    };
  }, [blinkOpacity, isNewButton]);

  return (
    <TouchableOpacity
      style={[styles.menuButton, { width }]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      {isNewButton ? (
        <View style={{ alignItems: "center" }}>
          <Text style={styles.newBadgeFullText}>Restos+Mosquées</Text>
          <Text style={styles.newBadgeFullText}>sur Carte Map</Text>
        </View>
      ) : (
        <>
          {icon && (
            <Image source={icon} style={[styles.menuIcon, iconStyleOverride]} />
          )}
          <Text
            style={styles.buttonText}
            numberOfLines={allowWrap ? undefined : 1}
            ellipsizeMode={allowWrap ? undefined : "tail"}
          >
            {label}
          </Text>
          {subtitle && (
            <Text
              style={styles.buttonSubtitle}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {subtitle}
            </Text>
          )}
        </>
      )}
    </TouchableOpacity>
  );
}

type SplitMenuButtonProps = {
  leftLabel: string;
  leftIcon?: any;
  leftOnPress: (event: GestureResponderEvent) => void;
  rightLabel: string;
  rightIcon?: any;
  rightOnPress: (event: GestureResponderEvent) => void;
  width: number;
};

function SplitMenuButton({
  leftLabel,
  leftIcon,
  leftOnPress,
  rightLabel,
  rightIcon,
  rightOnPress,
  width,
}: SplitMenuButtonProps) {
  return (
    <View style={[styles.menuButton, { width, padding: 0 }]}>
      <View style={styles.splitButtonRow}>
        <TouchableOpacity
          style={styles.splitButtonHalf}
          onPress={leftOnPress}
          activeOpacity={0.85}
        >
          {leftIcon && (
            <Image source={leftIcon} style={styles.menuIcon} />
          )}
          <Text
            style={styles.buttonText}
            numberOfLines={2}
            ellipsizeMode="tail"
          >
            {leftLabel}
          </Text>
        </TouchableOpacity>

        <View style={styles.splitButtonDivider} />

        <TouchableOpacity
          style={styles.splitButtonHalf}
          onPress={rightOnPress}
          activeOpacity={0.85}
        >
          {rightIcon && (
            <Image source={rightIcon} style={styles.menuIcon} />
          )}
          <Text
            style={[styles.buttonText, styles.splitButtonTextSmall]}
            numberOfLines={2}
            ellipsizeMode="tail"
          >
            {rightLabel}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function Accueil() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();

  const isTablet = screenWidth >= 768;

  const [showReligion, setShowReligion] = useState<boolean>(true);
  const [showQuran, setShowQuran] = useState<boolean>(true);
  const [showAds, setShowAds] = useState<boolean>(true);
  const [showJeux, setShowJeux] = useState<boolean>(true);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);

  const [userStatus, setUserStatus] = useState<UserStatus>("unknown");
  const [userStatusLoading, setUserStatusLoading] = useState<boolean>(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  const [latestStoreVersion, setLatestStoreVersion] = useState<string | null>(
    null
  );
  const [checkingVersion, setCheckingVersion] = useState<boolean>(false);

  useUserPresence();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      const email = firebaseUser?.email?.trim().toLowerCase() || "";
      const admin = email === ADMIN_EMAIL.toLowerCase();
      setIsAdmin(admin);

      if (admin) {
        setUserEmail(email);
        setUserStatus("accepted");
        setUserStatusLoading(false);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const loadPrefsAndStatus = async () => {
      try {
        const json = await AsyncStorage.getItem(STORAGE_KEY);
        if (json) {
          const parsed: MenuPrefs = JSON.parse(json);
          setShowReligion(
            typeof parsed.showReligion === "boolean"
              ? parsed.showReligion
              : true
          );
          setShowQuran(
            typeof parsed.showQuran === "boolean" ? parsed.showQuran : true
          );
          setShowAds(typeof parsed.showAds === "boolean" ? parsed.showAds : true);
          setShowJeux(
            typeof parsed.showJeux === "boolean" ? parsed.showJeux : true
          );
        } else {
          setShowReligion(true);
          setShowQuran(true);
          setShowAds(true);
          setShowJeux(true);
        }

        if (isAdmin) return;

        const storedUserId = await AsyncStorage.getItem(USER_ID_KEY);

        if (storedUserId) {
          try {
            const refUser = doc(db, "users", storedUserId);
            const snapUser = await getDoc(refUser);

            if (snapUser.exists()) {
              const d = snapUser.data() as any;
              const emailNorm =
                typeof d.email === "string"
                  ? d.email.trim().toLowerCase()
                  : null;

              if (emailNorm) {
                setUserEmail(emailNorm);
                await AsyncStorage.setItem(USER_EMAIL_KEY, emailNorm);
              } else {
                setUserEmail(null);
              }

              const statusRaw = d.status;
              let status: UserStatus = "unknown";
              if (statusRaw === "accepted" || statusRaw === "approved") {
                status = "accepted";
              } else if (statusRaw === "refused" || statusRaw === "rejected") {
                status = "refused";
              } else if (statusRaw === "pending") {
                status = "pending";
              }

              setUserStatus(status);
              setUserStatusLoading(false);
              return;
            }
          } catch (e) {
            console.log("Erreur lecture user via USER_ID_KEY:", e);
          }
        }

        const storedEmail = await AsyncStorage.getItem(USER_EMAIL_KEY);
        if (storedEmail) {
          const emailNorm = storedEmail.trim().toLowerCase();
          setUserEmail(emailNorm);

          setUserStatusLoading(true);
          const qUsers = query(
            collection(db, "users"),
            where("email", "==", emailNorm)
          );
          const snap = await getDocs(qUsers);

          if (snap.empty) {
            setUserStatus("unknown");
          } else {
            let hasAccepted = false;
            let hasRefused = false;
            let hasPending = false;

            snap.forEach((docSnap: QueryDocumentSnapshot<DocumentData>) => {
              const d = docSnap.data() as any;
              if (d.status === "accepted" || d.status === "approved") {
                hasAccepted = true;
              } else if (d.status === "refused" || d.status === "rejected") {
                hasRefused = true;
              } else if (d.status === "pending") {
                hasPending = true;
              }
            });

            let status: UserStatus = "unknown";
            if (hasAccepted) status = "accepted";
            else if (hasRefused) status = "refused";
            else if (hasPending) status = "pending";

            setUserStatus(status);
          }
        } else {
          setUserEmail(null);
          setUserStatus("unknown");
        }
      } catch (e) {
        console.log("Erreur chargement prefs/role/status accueil:", e);
        setShowReligion(true);
        setShowQuran(true);
        setShowAds(true);
        setShowJeux(true);
        setUserStatus("unknown");
      } finally {
        if (!isAdmin) setUserStatusLoading(false);
      }
    };

    loadPrefsAndStatus();
  }, [isAdmin]);

  useEffect(() => {
    const fetchLatestStoreVersion = async () => {
      try {
        setCheckingVersion(true);
        const res = await fetch(
          `https://itunes.apple.com/lookup?bundleId=${IOS_BUNDLE_ID}&country=fr`
        );
        if (!res.ok) throw new Error("HTTP " + res.status);
        const json = await res.json();
        if (
          json &&
          Array.isArray(json.results) &&
          json.results.length > 0 &&
          typeof json.results[0].version === "string"
        ) {
          setLatestStoreVersion(json.results[0].version);
        } else {
          setLatestStoreVersion(null);
        }
      } catch (e) {
        console.log("Erreur récupération version App Store:", e);
        setLatestStoreVersion(null);
      } finally {
        setCheckingVersion(false);
      }
    };

    fetchLatestStoreVersion();
  }, []);

  const handleChangeLanguage = (lng: "fr" | "en" | "ar") => {
    i18n.changeLanguage(lng);
  };

  const handlePressPub = () => {
    const message =
      "Vous êtes restaurateur, commerçant ou marque et vous souhaitez promouvoir votre établissement auprès d'un public 100 % halal en Europe ?\n\n" +
      "Halal Vibe Europe propose des emplacements publicitaires dédiés ainsi que la possibilité d'afficher des coupons de remise dans le menu « Publicités et coupons » de l'application.\n\n" +
      "Pour toute demande d'information, de tarifs ou de mise en place d'une campagne, veuillez envoyer un e‑mail à [contact@halal-finder-europe.com](mailto:contact@halal-finder-europe.com).\n\n" +
      "Vous pouvez également utiliser cette adresse pour poser la moindre question ou demander un accompagnement personnalisé.";

    Alert.alert("Espace publicitaire Halal Vibe Europe", message, [
      { text: "Fermer", style: "cancel" },
      {
        text: "Écrire un e‑mail",
        onPress: () =>
          Linking.openURL(
            "mailto:contact@halal-finder-europe.com?subject=Demande%20d%27information%20-%20Publicit%C3%A9%20Halal%20Vibe%20Europe"
          ).catch(() => {}),
      },
    ]);
  };

  const handleOpenFaq = () => {
    Linking.openURL("https://www.halal-finder-europe.com/faq.html").catch(
      () => {}
    );
  };

  const handleOpenStore = () => {
    const url = Platform.OS === "ios" ? APPSTORE_URL : PLAYSTORE_URL;
    Linking.openURL(url).catch(() => {});
  };

  const isOutdated =
    latestStoreVersion != null &&
    latestStoreVersion.length > 0 &&
    APP_VERSION !== "-" &&
    latestStoreVersion !== APP_VERSION;

  // --- BOUTONS "NORMAUX" (grille 2 par ligne) ---
  const menuButtons: Array<{
    key: string;
    label: string;
    icon?: any;
    onPress: () => void;
    allowWrap?: boolean;
    iconStyleOverride?: any;
    subtitle?: string;
    showNewBadge?: boolean;
  }> = [];

  menuButtons.push({
    key: "restaurants",
    label: t("menu.restaurants"),
    icon: require("../assets/food.png"),
    onPress: () => router.push("/restaurants"),
  });

  menuButtons.push({
    key: "mosquees",
    label: t("menu.mosques"),
    icon: require("../assets/mosque.png"),
    onPress: () => router.push("/mosquees"),
  });

  menuButtons.push({
    key: "prayer",
    label: t("menu.prayer_times"),
    icon: require("../assets/prayer.png"),
    onPress: () => router.push("/horaires"),
  });

  if (showQuran) {
    menuButtons.push({
      key: "quran",
      label: t("menu.quran"),
      icon: require("../assets/quran.png"),
      onPress: () => router.push("/coran"),
    });
  }

  // Jeux : affiché uniquement si showJeux === true
  if (showJeux) {
    menuButtons.push({
      key: "jeux",
      label: "Jeux",
      subtitle: "Apprendre le Coran",
      icon: undefined,
      onPress: () => router.push("/jeux"),
      allowWrap: true,
    });
  }

  // GPS en DERNIER pour qu'il soit toujours le bouton "seul" si besoin
  menuButtons.push({
    key: "gps_carte",
    label: "Restos+Mosquées sur Carte Map",
    icon: undefined,
    onPress: () => router.push("/gps/carte"),
    allowWrap: true,
    showNewBadge: true,
  });

  // Placeholder si nombre de boutons normaux impair
  const needPlaceholder = menuButtons.length % 2 === 1;

  const horizontalPaddingTotal = 24;
  const buttonWidth = Math.min(220, (screenWidth - horizontalPaddingTotal) / 2);

  const renderStatusBanner = () => {
    if (userStatusLoading) {
      return (
        <View style={styles.statusBanner}>
          <ActivityIndicator size="small" color="#4E342E" />
          <Text style={styles.statusText}>Chargement de votre statut...</Text>
        </View>
      );
    }

    if (isAdmin) return null;

    if (!userEmail || userStatus === "unknown") {
      return (
        <View style={[styles.statusBanner, { backgroundColor: "#FFF3CD" }]}>
          <Text style={styles.statusText}>
            Vous n&apos;êtes pas encore inscrit. Certaines fonctionnalités
            pourraient être limitées.
          </Text>
        </View>
      );
    }

    if (userStatus === "pending") {
      return (
        <View style={[styles.statusBanner, { backgroundColor: "#E3F2FD" }]}>
          <Text style={styles.statusText}>
            Votre inscription est en cours de validation. Vous pouvez utiliser
            l&apos;application en tant qu&apos;utilisateur simple.
          </Text>
        </View>
      );
    }

    if (userStatus === "refused") {
      return (
        <View style={[styles.statusBanner, { backgroundColor: "#FFCDD2" }]}>
          <Text style={styles.statusText}>
            Votre inscription a été refusée. Certaines fonctionnalités peuvent
            être désactivées. Contactez l&apos;administrateur si nécessaire.
          </Text>
        </View>
      );
    }

    return null;
  };

  return (
    <View style={styles.root}>
      <View style={[styles.imageContainer, { paddingTop: insets.top }]}>
        <ImageBackground
          source={require("../assets/fond_jeune_algerie.png")}
          style={[
            styles.imageBackground,
            isTablet && { height: screenHeight * 0.3 },
          ]}
          resizeMode={isTablet ? "contain" : "cover"}
        />
      </View>
      {renderStatusBanner()}

      <View
        style={[
          styles.buttonsContainer,
          { paddingBottom: (insets.bottom || 8) + 40 },
          isTablet && { paddingTop: 16 },
        ]}
      >
        <View style={styles.menusBlock}>
          <View style={styles.menuGrid}>
            {/* 2 premières lignes : 4 premiers boutons (Restaurants, Mosquées, Prières, Coran) */}
            {menuButtons.slice(0, 4).map((btn) => (
              <MenuButton
                key={btn.key}
                icon={btn.icon}
                label={btn.label}
                subtitle={btn.subtitle}
                onPress={btn.onPress}
                allowWrap={btn.allowWrap}
                width={buttonWidth}
                iconStyleOverride={btn.iconStyleOverride}
                showNewBadge={btn.showNewBadge}
              />
            ))}

            {/* LIGNE SPÉCIALE : Religion + (Pubs | PF et Janazas) */}
            {showReligion && showAds && (
              <View style={styles.specialRow}>
                <MenuButton
                  key="religion_dua"
                  label={t("menu.religion_dua")}
                  icon={require("../assets/duas.png")}
                  onPress={() => router.push("/duas/choix-ecole")}
                  allowWrap={true}
                  width={buttonWidth}
                />

                <SplitMenuButton
                  leftLabel="Pubs"
                  leftIcon={require("../assets/pub.png")}
                  leftOnPress={() => router.push("/publicites")}
                  rightLabel="PF et Janazas"
                  rightIcon={require("../assets/pf.png")}
                  rightOnPress={() => {
                    console.log("PF et Janazas pressé");
                    router.push("/pf");
                  }}
                  width={buttonWidth}
                />
              </View>
            )}

            {showReligion && !showAds && (
              <MenuButton
                key="religion_dua"
                label={t("menu.religion_dua")}
                icon={require("../assets/duas.png")}
                onPress={() => router.push("/duas/choix-ecole")}
                allowWrap={true}
                width={buttonWidth}
              />
            )}

            {!showReligion && showAds && (
              <SplitMenuButton
                leftLabel="Pubs"
                leftIcon={require("../assets/pub.png")}
                leftOnPress={() => router.push("/publicites")}
                rightLabel="PF et Janazas"
                rightIcon={require("../assets/pf.png")}
                rightOnPress={() => {
                  console.log("PF et Janazas pressé");
                  router.push("/pf");
                }}
                width={buttonWidth}
              />
            )}

            {/* Ligne suivante : Jeux + GPS (ou GPS seul si Jeux désactivé) */}
            {menuButtons.slice(4).map((btn) => (
              <MenuButton
                key={btn.key}
                icon={btn.icon}
                label={btn.label}
                subtitle={btn.subtitle}
                onPress={btn.onPress}
                allowWrap={btn.allowWrap}
                width={buttonWidth}
                iconStyleOverride={btn.iconStyleOverride}
                showNewBadge={btn.showNewBadge}
              />
            ))}

            {/* Placeholder pour garantir un nombre pair de slots (bouton invisible à la fin) */}
            {needPlaceholder && (
              <View
                style={[styles.menuButton, { width: buttonWidth, opacity: 0 }]}
              />
            )}
          </View>
        </View>
      </View>

      <View
        style={[
          styles.versionContainer,
          { bottom: (insets.bottom || 10) + 50 },
        ]}
      >
        {checkingVersion ? (
          <Text style={styles.versionText}>
            Version actuelle : v{APP_VERSION}
          </Text>
        ) : latestStoreVersion ? (
          <>
            <Text style={styles.versionText}>
              Version actuelle : v{APP_VERSION}
            </Text>
            <Text style={styles.versionText}>
              Dernière version : v{latestStoreVersion}
            </Text>
            {isOutdated && (
              <TouchableOpacity onPress={handleOpenStore}>
                <Animated.Text style={[styles.versionText, { color: "#007AFF" }]}>
                  Mettre à jour
                </Animated.Text>
              </TouchableOpacity>
            )}
          </>
        ) : (
          <Text style={styles.versionText}>Version : v{APP_VERSION}</Text>
        )}
      </View>

      <View
        style={[
          styles.languageSwitcherContainer,
          { bottom: (insets.bottom || 10) + 10 },
        ]}
      >
        <TouchableOpacity
          style={styles.languageButton}
          onPress={() => handleChangeLanguage("fr")}
        >
          <Text style={styles.languageText}>FR</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.languageButton}
          onPress={() => handleChangeLanguage("en")}
        >
          <Text style={styles.languageText}>EN</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.languageButton}
          onPress={() => handleChangeLanguage("ar")}
        >
          <Text style={styles.languageText}>AR</Text>
        </TouchableOpacity>
      </View>

      <View
        style={[
          styles.bottomLeftQrcode,
          { bottom: (insets.bottom || 10) + 50 },
        ]}
      >
        <TouchableOpacity onPress={() => router.push("/qrcode")}>
          <Text style={styles.qrToggleText}>QRCODE</Text>
        </TouchableOpacity>
      </View>

      {isAdmin && (
        <View
          style={[
            styles.bottomCenterAdmin,
            { bottom: (insets.bottom || 10) + 70 },
          ]}
        >
          <TouchableOpacity onPress={() => router.push("/admin")}>
            <Text style={styles.adminText}>Admin</Text>
          </TouchableOpacity>
        </View>
      )}

      <View
        style={[
          styles.bottomLeftButtons,
          { bottom: (insets.bottom || 10) + 10 },
        ]}
      >
        <TouchableOpacity
          style={styles.smallRoundButton}
          onPress={() => router.push("/settings")}
          activeOpacity={0.85}
        >
          <Image
            source={require("../assets/settings.png")}
            style={styles.smallIcon}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.smallRoundButton}
          onPress={handlePressPub}
          activeOpacity={0.85}
        >
          <Image
            source={require("../assets/pub.png")}
            style={styles.smallIcon}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.smallRoundButton}
          onPress={() => router.push("/admin/delete-request")}
          activeOpacity={0.85}
        >
          <Image
            source={require("../assets/desinscrip.png")}
            style={styles.smallIcon}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.smallRoundButton}
          onPress={() => router.push("/a-propos")}
          activeOpacity={0.85}
        >
          <Image
            source={require("../assets/info.png")}
            style={styles.smallIcon}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.smallRoundButton}
          onPress={handleOpenFaq}
          activeOpacity={0.85}
        >
          <Image
            source={require("../assets/faq.png")}
            style={styles.smallIcon}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  imageContainer: {
    width: "100%",
  },
  imageBackground: {
    width: "100%",
    height: 200,
  },
  statusBanner: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: "#E3F2FD",
  },
  statusText: {
    fontSize: 13,
    color: "#222",
    textAlign: "center",
  },
  buttonsContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-start",
  },
  menusBlock: {
    marginTop: 8,
    alignItems: "center",
  },
  menuGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
  },
  menuButton: {
    height: 90,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 6,
    marginBottom: 14,
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 8,
    elevation: 8,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderWidth: 2,
    borderColor: "#252525",
    overflow: "hidden",
  },
  menuIcon: {
    width: 34,
    height: 34,
    marginBottom: 4,
    resizeMode: "contain",
  },
  menuIconJeux: {
    width: 48,
    height: 48,
  },
  buttonText: {
    color: "#212121",
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 1,
    textAlign: "center",
    includeFontPadding: false,
  },
  buttonSubtitle: {
    color: "#212121",
    fontSize: 12,
    marginTop: 2,
    textAlign: "center",
  },
  versionContainer: {
    position: "absolute",
    right: 20,
  },
  versionText: {
    fontSize: 11,
    color: "#666666",
    textAlign: "right",
  },
  languageSwitcherContainer: {
    position: "absolute",
    right: 20,
    flexDirection: "row",
    backgroundColor: "rgb(222,241,237)",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 8,
    zIndex: 20,
  },
  languageButton: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 14,
  },
  languageText: {
    fontWeight: "bold",
    color: "#000000",
    fontSize: 12,
  },
  bottomLeftQrcode: {
    position: "absolute",
    left: 20,
    zIndex: 20,
  },
  qrToggleText: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#000000",
  },
  bottomCenterAdmin: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 20,
  },
  adminText: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#000000",
  },
  bottomLeftButtons: {
    position: "absolute",
    left: 20,
    flexDirection: "row",
    alignItems: "center",
    zIndex: 20,
  },
  smallRoundButton: {
    backgroundColor: "rgb(222,241,237)",
    borderRadius: 20,
    paddingHorizontal: 6,
    paddingVertical: 4,
    marginRight: 8,
  },
  smallIcon: {
    width: 22,
    height: 22,
    resizeMode: "contain",
  },
  newBadgeFullText: {
    color: "#000000",
    fontSize: 12,
    fontWeight: "700",
    textAlign: "center",
  },
  specialRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 6,
    marginBottom: 14,
  },
  splitButtonRow: {
    flexDirection: "row",
    width: "100%",
    height: "100%",
  },
  splitButtonHalf: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  splitButtonDivider: {
    width: 2,
    height: "80%",
    backgroundColor: "#000000",
    marginHorizontal: 4,
  },
  splitButtonTextSmall: {
    fontSize: 12,
  },
});