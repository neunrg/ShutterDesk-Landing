// What this browser has decided. Storage can be blocked: then nothing is remembered, and nothing is counted.
export const recall = (key: string): string | null => { try { return localStorage.getItem(key); } catch { return null; } };
export const keep = (key: string, value: string | null): boolean => {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
    return true;
  } catch { return false; }
};
/** The button on the privacy page. The owner uses the same one. */
export const UNCOUNTED = 'uncounted';
/** 'yes' or 'no' to Google Analytics. */
export const STATISTICS = 'statistics';

const browser = navigator as Navigator & { globalPrivacyControl?: boolean };
/** The browser itself asks not to be tracked. */
export const asksNot = browser.globalPrivacyControl === true || browser.doNotTrack === '1';
export const mayCount = (): boolean => !asksNot && !navigator.webdriver && recall(UNCOUNTED) === null;
