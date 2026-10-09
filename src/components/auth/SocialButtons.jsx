import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n/LanguageContext";
const Facebook = () => <svg className="mr-2 h-5 w-5" viewBox="0 0 24 24" aria-hidden="true"><path fill="#1877F2" d="M24 12a12 12 0 1 0-13.9 11.9v-8.4H7.1V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12Z" /></svg>;
const Apple = () => <svg className="mr-2 h-5 w-5" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.8 1.2 1.8 2.6 3.1 2.5 1.2 0 1.7-.8 3.2-.8s1.9.8 3.2.8c1.3 0 2.2-1.2 3-2.4.9-1.4 1.3-2.7 1.3-2.8 0 0-2.6-1-2.6-4.2ZM14 5c.7-.8 1.1-1.9 1-3-1 0-2.1.7-2.8 1.5-.6.7-1.2 1.8-1 2.9 1.1.1 2.1-.6 2.8-1.4Z" /></svg>;
export default function SocialButtons({ returnTo }) {
  const { t } = useLanguage();
  const go = (p) => base44.auth.loginWithProvider(p, returnTo);
  return <div className="-mt-3 mb-6 space-y-3">
    <Button type="button" variant="outline" className="h-12 w-full text-sm font-medium" onClick={() => go("facebook")}><Facebook />{t("Continue with Facebook")}</Button>
    <Button type="button" variant="outline" className="h-12 w-full text-sm font-medium" onClick={() => go("apple")}><Apple />{t("Continue with Apple")}</Button>
  </div>;
}