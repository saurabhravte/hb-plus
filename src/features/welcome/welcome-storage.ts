import { storage } from '@/lib/storage';

const KEY = 'hbplus-welcome-seen';

/** The welcome screen shows once per install (iOS/Android). */
export const hasSeenWelcome = async () => (await storage.getItem(KEY)) === '1';
export const markWelcomeSeen = () => storage.setItem(KEY, '1');
