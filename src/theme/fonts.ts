import { fontFamily } from '@/core';

/** Manrope files bundled with the app (SIL Open Font License, see assets/fonts/OFL.txt). */
export const FONT_ASSETS = {
  [fontFamily.regular]: require('../../assets/fonts/Manrope-Regular.ttf'),
  [fontFamily.medium]: require('../../assets/fonts/Manrope-Medium.ttf'),
  [fontFamily.semibold]: require('../../assets/fonts/Manrope-SemiBold.ttf'),
  [fontFamily.bold]: require('../../assets/fonts/Manrope-Bold.ttf'),
  [fontFamily.extrabold]: require('../../assets/fonts/Manrope-ExtraBold.ttf'),
};
