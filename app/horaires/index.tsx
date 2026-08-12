// app/horaires/index.tsx


import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import * as Notifications from "expo-notifications";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Alert,
  Linking,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAds } from "../../context/AdsContext";


// ================== types ==================


interface PrayerTimes {
  Fajr: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
}


type PrayerSoundType = "none" | "bip";


type PrayerSoundPrefs = {
  Fajr: PrayerSoundType;
  Dhuhr: PrayerSoundType;
  Asr: PrayerSoundType;
  Maghrib: PrayerSoundType;
  Isha: PrayerSoundType;
};


const PRAYER_SOUND_PREFS_KEY = "prayer_sound_prefs";


// localisation globale (partagée avec signup / restaurants / mosquées)
const LOCATION_CITY_KEY = "@hf_city";
const LOCATION_COORDS_KEY = "@hf_coords";


// ================== qibla ==================


const MECCA_LAT = 21.4225;
const MECCA_LON = 39.8262;


function calculateQiblaAngle(lat1: number, lon1: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const toDeg = (rad: number) => (rad * Math.PI) / 180;
  const lat1Rad = toRad(lat1);
  const lon1Rad = toRad(lon1);
  const lat2Rad = toRad(MECCA_LAT);
  const lon2Rad = toRad(MECCA_LON);
  const y = Math.sin(lon2Rad - lon1Rad) * Math.cos(lat2Rad);
  const x =
    Math.cos(lat1Rad) * Math.sin(lat2Rad) -
    Math.sin(lat1Rad) * Math.cos(lat2Rad) * Math.cos(lon2Rad - lon1Rad);
  let brng = Math.atan2(y, x);
  brng = toDeg(brng);
  return (brng + 360) % 360;
}


// ================== méthodes ==================


type MethodeId =
  | "isna"
  | "mecque"
  | "jafarite"
  | "mwl"
  | "egypt"
  | "karachi"
  | "gulf"
  | "kuwait"
  | "qatar"
  | "singapore"
  | "turkey"
  | "moonsighting"
  | "dubai"
  | "jordan";


const methodeToAladhanId: Record<MethodeId, number> = {
  isna: 2,
  mecque: 4,
  jafarite: 7,
  mwl: 3,
  egypt: 5,
  karachi: 1,
  gulf: 8,
  kuwait: 9,
  qatar: 10,
  singapore: 11,
  turkey: 13,
  moonsighting: 12,
  dubai: 14,
  jordan: 6,
};


const PRAYER_METHOD_KEY = "prayer_calc_method";
const PRAYER_CITY_KEY = "prayer_city_input";
const PRAYER_COUNTRY_KEY = "prayer_country_input";


const METHODE_OPTIONS: Array<{ label: string; value: MethodeId }> = [
  { label: "ISNA (Amérique du Nord)", value: "isna" },
  { label: "Université de Téhéran (Chiite)", value: "jafarite" },
  { label: "Ligue du Monde Musulman (MWL)", value: "mwl" },
  { label: "Autorité Egyptienne", value: "egypt" },
  { label: "Université de Karachi", value: "karachi" },
  { label: "Umm al-Qura (Mecque)", value: "mecque" },
  { label: "Pays du Golfe", value: "gulf" },
  { label: "Koweït", value: "kuwait" },
  { label: "Qatar", value: "qatar" },
  { label: "Singapour", value: "singapore" },
  { label: "Turquie (Diyanet)", value: "turkey" },
  { label: "Moonsighting Committee Worldwide", value: "moonsighting" },
  { label: "Dubaï (EAU)", value: "dubai" },
  { label: "Jordanie", value: "jordan" },
];


// ================== Notifications helpers ==================


Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});


async function askNotificationPermission() {
  const { status } = await Notifications.getPermissionsAsync();
  if (status !== "granted") {
    const { status: newStatus } = await Notifications.requestPermissionsAsync();
    return newStatus === "granted";
  }
  return true;
}


function timeStringToDateToday(time: string): Date | null {
  const clean = time.split(" ")[0];
  const [hh, mm] = clean.split(":").map(Number);
  if (isNaN(hh) || isNaN(mm)) return null;
  const d = new Date();
  d.setHours(hh, mm, 0, 0);
  return d;
}


function todayDateForTimeIfFuture(time: string): Date | null {
  const base = timeStringToDateToday(time);
  if (!base) return null;
  const now = new Date();
  if (base.getTime() <= now.getTime()) return null;
  return base;
}


async function schedulePrayerNotifications(
  horaires: PrayerTimes,
  prefs: PrayerSoundPrefs
) {
  const granted = await askNotificationPermission();
  if (!granted) return;


  const entries: Array<keyof PrayerTimes> = [
    "Fajr",
    "Dhuhr",
    "Asr",
    "Maghrib",
    "Isha",
  ];


  for (const key of entries) {
    const pref = prefs[key];
    if (pref === "none") continue;


    const date = todayDateForTimeIfFuture(horaires[key]);
    if (!date) continue;


    let soundName: string | undefined = undefined;


    if (Platform.OS === "ios") {
      if (pref === "bip") {
        soundName = "bip.mp3";
      } else {
        soundName = "default";
      }
    } else {
      soundName = undefined;
    }


    const channelId =
      Platform.OS === "android"
        ? "default"
        : undefined;


    await Notifications.scheduleNotificationAsync({
      content: {
        title: `Heure de ${key}`,
        body: `C'est l'heure de la prière de ${key}.`,
        sound: soundName,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date,
        channelId,
      },
    });
  }
}


// ================== Composant principal ==================


export default function HorairePriereScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const { setAdsEnabled } = useAds();


  const isTablet = screenWidth >= 768;


  const [horaires, setHoraires] = useState<PrayerTimes | null>(null);
  const [erreur, setErreur] = useState("");
  const [methode, setMethode] = useState<MethodeId>("isna");
  const [location, setLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [city, setCity] = useState<string | null>(null);
  const [qiblaAngle, setQiblaAngle] = useState<number | null>(null);
  const [loadingLocation, setLoadingLocation] = useState(true);
  const [loadingTimes, setLoadingTimes] = useState(false);


  const [cityInput, setCityInput] = useState<string>("");
  const [countryInput, setCountryInput] = useState<string>("");


  const [prefsLoaded, setPrefsLoaded] = useState(false);
  const [locationDenied, setLocationDenied] = useState(false);


  const [soundPrefs, setSoundPrefs] = useState<PrayerSoundPrefs>({
    Fajr: "none",
    Dhuhr: "none",
    Asr: "none",
    Maghrib: "none",
    Isha: "none",
  });


  const [methodeLocked, setMethodeLocked] = useState(false);
  const [showMethodeModal, setShowMethodeModal] = useState(false);


  useEffect(() => {
    setAdsEnabled(false);
  }, [setAdsEnabled]);


  // charger prefs (méthode, ville, pays, sons + ville/coords globales si dispo)
  useEffect(() => {
    const loadStoredPrefs = async () => {
      try {
        const [
          storedMethod,
          storedCity,
          storedCountry,
          storedSoundPrefs,
          globalCity,
          globalCoords,
        ] = await Promise.all([
          AsyncStorage.getItem(PRAYER_METHOD_KEY),
          AsyncStorage.getItem(PRAYER_CITY_KEY),
          AsyncStorage.getItem(PRAYER_COUNTRY_KEY),
          AsyncStorage.getItem(PRAYER_SOUND_PREFS_KEY),
          AsyncStorage.getItem(LOCATION_CITY_KEY),
          AsyncStorage.getItem(LOCATION_COORDS_KEY),
        ]);


        if (storedMethod) {
          setMethode(storedMethod as MethodeId);
          setMethodeLocked(true);
        }
        if (storedCity) {
          setCityInput(storedCity);
        } else if (globalCity) {
          setCityInput(globalCity);
        }
        if (storedCountry) setCountryInput(storedCountry);


        if (storedSoundPrefs) {
          try {
            const parsed = JSON.parse(storedSoundPrefs) as PrayerSoundPrefs;
            setSoundPrefs(parsed);
          } catch (e) {
            console.warn("Erreur parse prefs son prière", e);
          }
        }


        if (globalCoords) {
          try {
            const parsed = JSON.parse(globalCoords) as {
              lat: number;
              lng: number;
            };
            if (
              typeof parsed.lat === "number" &&
              typeof parsed.lng === "number"
            ) {
              const coords = {
                latitude: parsed.lat,
                longitude: parsed.lng,
              };
              setLocation(coords);
              const angle = calculateQiblaAngle(coords.latitude, coords.longitude);
              setQiblaAngle(angle);
            }
          } catch (e) {
            console.warn("Erreur parse coords globales prière", e);
          }
        }
      } catch (e) {
        console.warn("Erreur chargement prefs prière", e);
      } finally {
        setPrefsLoaded(true);
      }
    };
    loadStoredPrefs();
  }, []);


  const setPrayerSound = async (
    key: keyof PrayerSoundPrefs,
    value: PrayerSoundType
  ) => {
    const updated = { ...soundPrefs, [key]: value };
    setSoundPrefs(updated);
    try {
      await AsyncStorage.setItem(
        PRAYER_SOUND_PREFS_KEY,
        JSON.stringify(updated)
      );
    } catch (e) {
      console.warn("Erreur sauvegarde prefs son prière", e);
    }
  };


  const fetchLocation = async () => {
    try {
      setLoadingLocation(true);
      setLocationDenied(false);
      setErreur("");


      if (Platform.OS === "web") {
        setErreur(
          t(
            "prayer.error_web_location",
            "Localisation non supportée sur le web."
          )
        );
        return;
      }


      const storedCoords = await AsyncStorage.getItem(LOCATION_COORDS_KEY);
      if (storedCoords) {
        try {
          const parsed = JSON.parse(storedCoords) as {
            lat: number;
            lng: number;
          };
          if (
            typeof parsed.lat === "number" &&
            typeof parsed.lng === "number"
          ) {
            const coords = {
              latitude: parsed.lat,
              longitude: parsed.lng,
            };
            setLocation(coords);
            const angle = calculateQiblaAngle(
              coords.latitude,
              coords.longitude
            );
            setQiblaAngle(angle);


            const globalCity = await AsyncStorage.getItem(LOCATION_CITY_KEY);
            if (globalCity && !cityInput) {
              setCityInput(globalCity);
            }


            return;
          }
        } catch (e) {
          console.warn("Erreur parse storedCoords dans fetchLocation", e);
        }
      }


      const { status, canAskAgain } =
        await Location.requestForegroundPermissionsAsync();


      if (status !== "granted") {
        setLocationDenied(!canAskAgain);
        Alert.alert(
          t("prayer.permission_title"),
          t("prayer.permission_message")
        );
        return;
      }


      const loc = await Location.getCurrentPositionAsync({});
      const coords = {
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      };
      setLocation(coords);


      const angle = calculateQiblaAngle(coords.latitude, coords.longitude);
      setQiblaAngle(angle);


      const addresses = await Location.reverseGeocodeAsync({
        latitude: coords.latitude,
        longitude: coords.longitude,
      });


      if (addresses && addresses.length > 0) {
        const addr = addresses[0];
        const detectedCity =
          addr.city || addr.subregion || addr.region || "";
        const detectedCountry = addr.country || "";


        setCity(detectedCity || null);


        if (!cityInput && detectedCity) {
          setCityInput(detectedCity);
          try {
            await AsyncStorage.setItem(PRAYER_CITY_KEY, detectedCity);
          } catch (e) {
            console.warn("Erreur sauvegarde ville auto", e);
          }
        }
        if (!countryInput && detectedCountry) {
          setCountryInput(detectedCountry);
          try {
            await AsyncStorage.setItem(PRAYER_COUNTRY_KEY, detectedCountry);
          } catch (e) {
            console.warn("Erreur sauvegarde pays auto", e);
          }
        }
      }
    } catch (e) {
      console.error(e);
      setErreur(
        t(
          "prayer.error_fetch_location",
          "Impossible de récupérer la position."
        )
      );
    } finally {
      setLoadingLocation(false);
    }
  };


  useEffect(() => {
    if (!prefsLoaded) return;


    if (!location) {
      fetchLocation();
    } else {
      setLoadingLocation(false);
    }
  }, [prefsLoaded, t]);


  const handleChangeMethode = async (val: MethodeId) => {
    try {
      setMethode(val);
      await AsyncStorage.setItem(PRAYER_METHOD_KEY, val);
      setMethodeLocked(true);
      setShowMethodeModal(false);
    } catch (e) {
      console.warn("Erreur sauvegarde méthode prière", e);
    }
  };


  const handleUnlockMethode = () => {
    setShowMethodeModal(true);
  };


  const handleCancelMethode = () => {
    setShowMethodeModal(false);
  };


  const handleChangeCity = async (value: string) => {
    setCityInput(value);
    try {
      await AsyncStorage.setItem(PRAYER_CITY_KEY, value);
    } catch (e) {
      console.warn("Erreur sauvegarde ville prière", e);
    }
  };


  const handleChangeCountry = async (value: string) => {
    setCountryInput(value);
    try {
      await AsyncStorage.setItem(PRAYER_COUNTRY_KEY, value);
    } catch (e) {
      console.warn("Erreur sauvegarde pays prière", e);
    }
  };


  async function getHoraires() {
    setErreur("");
    setHoraires(null);


    const methodId = methodeToAladhanId[methode];


    try {
      setLoadingTimes(true);


      let url: string;


      if (cityInput.trim().length > 0) {
        const cityParam = encodeURIComponent(cityInput.trim());
        const countryParam = encodeURIComponent(countryInput.trim());


        if (countryParam) {
          url = `https://api.aladhan.com/v1/timingsByCity?city=${cityParam}&country=${countryParam}&method=${methodId}`;
        } else {
          url = `https://api.aladhan.com/v1/timingsByAddress?address=${cityParam}&method=${methodId}`;
        }
      } else {
        if (!location) {
          setErreur(
            t(
              "prayer.error_no_location",
              "Position non disponible. Vérifiez vos permissions de localisation."
            )
          );
          return;
        }


        url = `https://api.aladhan.com/v1/timings?latitude=${location.latitude}&longitude=${location.longitude}&method=${methodId}`;
      }


      const response = await fetch(url);
      const data = await response.json();


      if (data.code !== 200 || !data.data?.timings) {
        setErreur(t("prayer.error_not_found"));
        return;
      }


      const timings = data.data.timings as PrayerTimes;
      setHoraires(timings);


      await schedulePrayerNotifications(timings, soundPrefs);
    } catch (e) {
      console.error(e);
      setErreur(t("prayer.error_fetch"));
    } finally {
      setLoadingTimes(false);
    }
  }


  useEffect(() => {
    if (!prefsLoaded) return;
    if (loadingLocation) return;
    if (loadingTimes) return;
    if (horaires) return;
    if (erreur) return;


    if (cityInput.trim().length > 0 || location) {
      getHoraires();
    }
  }, [
    prefsLoaded,
    loadingLocation,
    loadingTimes,
    cityInput,
    location,
    horaires,
    erreur,
  ]);


  const handleRetryLocation = async () => {
    if (locationDenied) {
      Alert.alert(
        t("prayer.permission_title"),
        t(
          "prayer.permission_open_settings",
          "Pour réactiver la géolocalisation, ouvrez les paramètres de l'application."
        ),
        [
          {
            text: t("common.cancel", "Annuler"),
            style: "cancel",
          },
          {
            text: t("prayer.open_settings", "Ouvrir les paramètres"),
            onPress: () => Linking.openSettings(),
          },
        ]
      );
    } else {
      await fetchLocation();
    }
  };


  const getMethodeLabel = (val: MethodeId): string => {
    const found = METHODE_OPTIONS.find((opt) => opt.value === val);
    return found ? found.label : val;
  };


  return (
    <View style={styles.pageContainer}>
      <View
        style={{
          position: "absolute",
          top: (insets.top || 0) + 4,
          left: 8,
          zIndex: 10,
        }}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backBtn}
          activeOpacity={0.7}
        >
          <Text style={styles.backBtnText}>
            ◀ {t("restaurants.back")}
          </Text>
        </TouchableOpacity>
      </View>


      <ScrollView
        contentContainerStyle={[
          styles.container,
          {
            paddingTop: (insets.top || 20) + 24,
            paddingBottom: (insets.bottom || 20) + 40,
          },
          isTablet && { maxWidth: 700, alignSelf: "center", width: "100%" },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ height: 20 }} />
        <Text style={styles.titre}>{t("prayer.title")}</Text>

        {/* DEBUG marker */}
        <Text style={{ textAlign: "center", color: "red", fontSize: 10 }}>
          DEBUG HORAIRES BUILD
        </Text>

        {/* Bouton Activer la localisation */}
        <View style={styles.locationActivatorBlock}>
          <TouchableOpacity
            style={[
              styles.locationActivatorButton,
              loadingLocation && styles.locationActivatorButtonDisabled,
            ]}
            onPress={async () => {
              try {
                setLoadingLocation(true);
                setErreur("");


                const { status } = await Location.requestForegroundPermissionsAsync();
                if (status !== "granted") {
                  Alert.alert(
                    "Localisation refusée",
                    "Vous pourrez toujours saisir une ville manuellement et modifier ce choix plus tard dans les réglages."
                  );
                  setLoadingLocation(false);
                  return;
                }


                const loc = await Location.getCurrentPositionAsync({});
                const geocode = await Location.reverseGeocodeAsync({
                  latitude: loc.coords.latitude,
                  longitude: loc.coords.longitude,
                });


                const cityName =
                  geocode[0]?.city ||
                  geocode[0]?.subregion ||
                  geocode[0]?.region ||
                  null;


                if (cityName) {
                  await AsyncStorage.setItem(LOCATION_CITY_KEY, cityName);
                  setCity(cityName);
                  if (!cityInput) {
                    setCityInput(cityName);
                  }
                }


                const coords = {
                  latitude: loc.coords.latitude,
                  longitude: loc.coords.longitude,
                };


                await AsyncStorage.setItem(
                  LOCATION_COORDS_KEY,
                  JSON.stringify({
                    lat: coords.latitude,
                    lng: coords.longitude,
                  })
                );


                setLocation(coords);
                const angle = calculateQiblaAngle(coords.latitude, coords.longitude);
                setQiblaAngle(angle);
              } catch (e) {
                console.log("Erreur localisation horaires:", e);
                Alert.alert(
                  "Erreur",
                  "Un problème est survenu lors de la détection de votre localisation."
                );
              } finally {
                setLoadingLocation(false);
              }
            }}
            disabled={loadingLocation}
          >
            <Text style={styles.locationActivatorButtonText}>
              {loadingLocation ? "Détection en cours..." : "📍 Activer la localisation"}
            </Text>
          </TouchableOpacity>
        </View>


        {loadingLocation ? (
          <View style={styles.locationRow}>
            <ActivityIndicator color="#379e66" />
            <Text style={styles.locationText}>
              {t(
                "prayer.loading_location",
                "Récupération de votre position..."
              )}
            </Text>
          </View>
        ) : location ? (
          <Text style={styles.locationText}>
            {t("prayer.location_ok", "Position détectée")} (
            {location.latitude.toFixed(3)}, {location.longitude.toFixed(3)})
            {city ? ` – ${city}` : ""}
          </Text>
        ) : (
          <>
            <Text style={styles.error}>
              {t(
                "prayer.error_no_location",
                "Position non disponible. Vérifiez vos permissions de localisation."
              )}
            </Text>
            <View style={{ marginTop: 8 }}>
              <TouchableOpacity
                style={styles.horairesBtn}
                onPress={handleRetryLocation}
                activeOpacity={0.7}
              >
                <Text style={styles.horairesBtnText}>
                  {t(
                    "prayer.reenable_location",
                    "Réactiver la géolocalisation"
                  )}
                </Text>
              </TouchableOpacity>
            </View>
          </>
        )}


        <View style={{ marginTop: 8, marginBottom: 6 }}>
          <Text style={styles.locationText}>
            {t(
              "prayer.city_manual_hint",
              "Vous pouvez aussi saisir une ville précise (facultatif) :"
            )}
          </Text>
          <TextInput
            style={styles.input}
            placeholder={t(
              "prayer.city_placeholder",
              "Ville (ex. Marseille)"
            )}
            value={cityInput}
            onChangeText={handleChangeCity}
          />
          <TextInput
            style={styles.input}
            placeholder={t(
              "prayer.country_placeholder",
              "Pays (ex. France) – optionnel"
            )}
            value={countryInput}
            onChangeText={handleChangeCountry}
          />
        </View>


        {/* Méthode de calcul - verrouillée ou modifiable */}
        <View style={styles.methodeBlock}>
          {methodeLocked ? (
            <>
              <Text style={styles.methodeLabel}>
                {t("prayer.method", "Méthode de calcul")} :{" "}
                <Text style={styles.methodeValue}>{getMethodeLabel(methode)}</Text>
              </Text>
              <TouchableOpacity
                style={styles.changeMethodeBtn}
                onPress={handleUnlockMethode}
                activeOpacity={0.7}
              >
                <Text style={styles.changeMethodeBtnText}>
                  {t("prayer.change_method", "Changer la méthode")}
                </Text>
              </TouchableOpacity>
            </>
          ) : (
            <Text style={styles.methodeLabel}>
              {t("prayer.method", "Méthode de calcul")} :{" "}
              <Text style={styles.methodeValue}>{getMethodeLabel(methode)}</Text>
            </Text>
          )}
        </View>


        <View style={{ marginVertical: 6 }}>
          <TouchableOpacity
            style={styles.horairesBtn}
            onPress={getHoraires}
            activeOpacity={0.7}
            disabled={loadingTimes}
          >
            <Text style={styles.horairesBtnText}>
              {loadingTimes
                ? t("prayer.loading_times", "Calcul des horaires…")
                : t("prayer.show_times")}
            </Text>
          </TouchableOpacity>
        </View>


        {erreur ? <Text style={styles.error}>{erreur}</Text> : null}


        {horaires && (
          <>
            <View style={styles.horaires}>
              {(["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"] as const).map(
                (pKey) => (
                  <View key={pKey} style={{ marginBottom: 8 }}>
                    <Text style={styles.horaireText}>
                      {t(`prayer.${pKey.toLowerCase()}`)} : {horaires[pKey]}
                    </Text>
                    <View
                      style={{
                        flexDirection: "row",
                        justifyContent: "center",
                        marginTop: 4,
                      }}
                    >
                      {(
                        [
                          { val: "none" as PrayerSoundType, label: "Ø" },
                          { val: "bip" as PrayerSoundType, label: "Bip" },
                        ] as const
                      ).map((opt) => {
                        const selected = soundPrefs[pKey] === opt.val;
                        return (
                          <TouchableOpacity
                            key={opt.val}
                            onPress={() => setPrayerSound(pKey, opt.val)}
                            style={{
                              paddingHorizontal: 10,
                              paddingVertical: 4,
                              borderRadius: 12,
                              marginHorizontal: 4,
                              backgroundColor: selected ? "#FFD700" : "#555",
                            }}
                          >
                            <Text
                              style={{
                                color: selected ? "#181c24" : "#fff",
                                fontSize: 12,
                              }}
                            >
                              {opt.label}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                )
              )}
            </View>


            <View style={{ marginTop: 6 }}>
              <TouchableOpacity
                style={styles.boussoleBtn}
                onPress={() => router.push("/horaires/boussole")}
                activeOpacity={0.8}
              >
                <Text style={styles.boussoleBtnText}>
                  {t("prayer.compass")}
                </Text>
              </TouchableOpacity>
            </View>


            {qiblaAngle !== null && (
              <Text style={styles.qiblaText}>
                {t("prayer.qibla_angle", "Angle de la Qibla")} :{" "}
                {qiblaAngle.toFixed(1)}°
              </Text>
            )}
          </>
        )}
      </ScrollView>


      {/* Modal pour choisir la méthode */}
      <Modal
        visible={showMethodeModal}
        transparent
        animationType="slide"
        onRequestClose={handleCancelMethode}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {t("prayer.method", "Méthode de calcul")}
            </Text>
            <ScrollView style={styles.methodeScrollView}>
              {METHODE_OPTIONS.map((opt) => (
                <TouchableOpacity
                  key={opt.value}
                  style={[
                    styles.methodeOption,
                    methode === opt.value && styles.methodeOptionSelected,
                  ]}
                  onPress={() => handleChangeMethode(opt.value)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.methodeOptionText,
                      methode === opt.value && styles.methodeOptionTextSelected,
                    ]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity
              style={styles.modalCancelBtn}
              onPress={handleCancelMethode}
              activeOpacity={0.7}
            >
              <Text style={styles.modalCancelBtnText}>
                {t("common.cancel", "Annuler")}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}


const styles = StyleSheet.create({
  pageContainer: {
    flex: 1,
    backgroundColor: "rgb(222,241,237)",
    justifyContent: "space-between",
  },
  container: {
    padding: 20,
  },
  titre: {
    fontSize: 25,
    marginTop: 18,
    marginBottom: 14,
    fontWeight: "bold",
    textAlign: "center",
    color: "#181c24",
    letterSpacing: 1,
  },
  locationActivatorBlock: {
    marginVertical: 8,
    alignItems: "center",
  },
  locationActivatorButton: {
    backgroundColor: "#32A852",
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  locationActivatorButtonDisabled: {
    opacity: 0.6,
  },
  locationActivatorButtonText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "700",
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
    gap: 8,
  },
  locationText: {
    fontSize: 14,
    color: "#181c24",
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: "#379e66",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: "#fff",
    marginTop: 4,
  },
  horairesBtn: {
    backgroundColor: "#FFD700",
    borderRadius: 22,
    paddingVertical: 12,
    alignItems: "center",
    marginHorizontal: 10,
  },
  horairesBtnText: {
    color: "#181c24",
    fontWeight: "bold",
    fontSize: 18,
    letterSpacing: 0.4,
  },
  horaires: {
    marginTop: 6,
    backgroundColor: "#2d3352",
    padding: 12,
    borderRadius: 8,
    elevation: 1,
  },
  horaireText: {
    fontSize: 17,
    marginBottom: 4,
    color: "#FFD700",
    textAlign: "center",
    fontWeight: "500",
  },
  boussoleBtn: {
    backgroundColor: "#379e66",
    borderRadius: 22,
    marginTop: 10,
    alignItems: "center",
    paddingVertical: 14,
    marginHorizontal: 10,
  },
  boussoleBtnText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    letterSpacing: 0.7,
  },
  qiblaText: {
    marginTop: 8,
    textAlign: "center",
    color: "#181c24",
    fontSize: 14,
  },
  error: {
    color: "red",
    marginTop: 10,
    textAlign: "center",
    fontWeight: "bold",
  },
  backBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 16,
    backgroundColor: "#FFD700",
  },
  backBtnText: {
    fontSize: 14,
    color: "#181c24",
    fontWeight: "bold",
  },
  methodeBlock: {
    marginVertical: 8,
    alignItems: "center",
  },
  methodeLabel: {
    fontSize: 16,
    color: "#181c24",
    marginBottom: 8,
    fontWeight: "500",
  },
  methodeValue: {
    color: "#379e66",
    fontWeight: "bold",
  },
  changeMethodeBtn: {
    backgroundColor: "#379e66",
    borderRadius: 18,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  changeMethodeBtnText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    width: "85%",
    maxHeight: "70%",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#181c24",
    textAlign: "center",
    marginBottom: 16,
  },
  methodeScrollView: {
    maxHeight: 300,
  },
  methodeOption: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  methodeOptionSelected: {
    backgroundColor: "#379e66",
    borderRadius: 8,
  },
  methodeOptionText: {
    fontSize: 15,
    color: "#181c24",
  },
  methodeOptionTextSelected: {
    color: "#fff",
    fontWeight: "600",
  },
  modalCancelBtn: {
    backgroundColor: "#555",
    borderRadius: 18,
    paddingVertical: 12,
    marginTop: 16,
    alignItems: "center",
  },
  modalCancelBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});