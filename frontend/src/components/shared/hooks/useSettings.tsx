"use client"
import { useSettingsStore } from '@/shared/store';

export const useSettings = () => {
  const { settings, setSettings, replaceSettings, resetSettings } = useSettingsStore();
  return { ...settings, setSettings, replaceSettings, resetSettings };
};
