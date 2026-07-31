// context/AdsContext.tsx
import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  ReactNode,
} from "react";

const IS_DEV = __DEV__;
const DEFAULT_TEST_MODE = IS_DEV;

const REAL_BANNER_AD_UNIT_ID = "ca-app-pub-3770827382234019/9244295501";

type AdsContextValue = {
  adsEnabled: boolean;
  isTestMode: boolean;
  bannerAdUnitId: string;
  setAdsEnabled: (enabled: boolean) => void;
  setTestMode: (isTest: boolean) => void;
  registerAdError: (where: string, error: unknown) => void;
};

const AdsContext = createContext<AdsContextValue | undefined>(undefined);

type AdsProviderProps = {
  children: ReactNode;
  initialAdsEnabled?: boolean;
  initialTestMode?: boolean;
};

export const AdsProvider: React.FC<AdsProviderProps> = ({
  children,
  initialAdsEnabled = false, // IMPORTANT: par défaut PAS de pubs
  initialTestMode = DEFAULT_TEST_MODE,
}) => {
  const [adsEnabled, setAdsEnabled] = useState<boolean>(initialAdsEnabled);
  const [isTestMode, setTestMode] = useState<boolean>(initialTestMode);

  const registerAdError = useCallback((where: string, error: unknown) => {
    console.warn(`[Ads] error in ${where}`, error);
  }, []);

  const bannerAdUnitId = useMemo(() => {
    if (!adsEnabled) return "";
    if (isTestMode) {
      // unitId de test
      return "ca-app-pub-3940256099942544/6300978111";
    }
    return REAL_BANNER_AD_UNIT_ID;
  }, [adsEnabled, isTestMode]);

  const value = useMemo<AdsContextValue>(
    () => ({
      adsEnabled,
      isTestMode,
      bannerAdUnitId,
      setAdsEnabled,
      setTestMode,
      registerAdError,
    }),
    [adsEnabled, isTestMode, bannerAdUnitId, registerAdError],
  );

  return <AdsContext.Provider value={value}>{children}</AdsContext.Provider>;
};

export const useAds = (): AdsContextValue => {
  const ctx = useContext(AdsContext);
  if (!ctx) {
    throw new Error("useAds must be used within an AdsProvider");
  }
  return ctx;
};
