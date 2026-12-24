import { useSyncExternalStore } from 'react';
import { View } from 'react-native';
import mobileAds, { AdsConsent, BannerAd, BannerAdSize, MaxAdContentRating, TestIds } from 'react-native-google-mobile-ads';

// Test ads unless a real unit ID is supplied in a release build. Never tap your own live ads.
const bannerId = (!__DEV__ && process.env.EXPO_PUBLIC_ADMOB_BANNER_ID) || TestIds.ADAPTIVE_BANNER;

let ready = false;
const listeners = new Set<() => void>();

/** Asks for consent where required (EEA, UK etc.) before any ad is requested. */
export async function startAds() {
  try {
    await AdsConsent.gatherConsent();
  } catch {
    // Offline or no consent form configured: fall through to the stored consent state.
  }
  try {
    if (!(await AdsConsent.getConsentInfo()).canRequestAds) return;
    await mobileAds().setRequestConfiguration({ maxAdContentRating: MaxAdContentRating.G });
    await mobileAds().initialize();
    ready = true;
    listeners.forEach((l) => l());
  } catch (e) {
    console.warn('Ads unavailable', e);
  }
}

export function Banner() {
  const show = useSyncExternalStore(
    (l) => (listeners.add(l), () => void listeners.delete(l)),
    () => ready,
  );
  if (!show) return null;
  return (
    <View style={{ alignItems: 'center' }}>
      <BannerAd unitId={bannerId} size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER} />
    </View>
  );
}
