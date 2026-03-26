// src/hooks/useT.ts
import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import type { TranslationKey } from '../store';

export const useT = () => {
  const { current, translations } = useSelector((s: RootState) => s.language);
  // @ts-ignore
  const t = (key: TranslationKey): string => translations[current][key] || key;
  return { t, lang: current };
};
