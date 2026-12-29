import { cookies } from "next/headers"
import ArticlePage from "./article-detail";



export default async function ServerArticlePage() {
  let settings: SettingsT | null = null;

  try {
    const cookieStore = await cookies();
    const settingsCookie = cookieStore.get("settings");
    if (settingsCookie?.value) {
      settings = JSON.parse(settingsCookie.value) as SettingsT;
    }
  } catch (e) {
    console.error("Failed to parse settings cookie:", e);
    // Fallback to null/default safely
  }

  return <ArticlePage initialSettings={settings} />;
}