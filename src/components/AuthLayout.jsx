import React from "react";
import BrandLogo from "@/components/brand/BrandLogo";
import LanguageToggle from "@/i18n/LanguageToggle";
import { useLanguage } from "@/i18n/LanguageContext";

export default function AuthLayout({ icon: Icon, title, subtitle, footer, children }) {
  const { t } = useLanguage();
  return (
    <div className="min-h-screen bg-background">
      <div className="page-shell flex h-20 items-center justify-between"><BrandLogo /><LanguageToggle /></div>
      <div className="flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary mb-4">
              <Icon className="w-7 h-7 text-primary-foreground" aria-hidden="true" />
            </div>
            <h1 className="font-heading text-3xl tracking-tight text-foreground">{t(title)}</h1>
            {subtitle && <p className="text-muted-foreground mt-2">{t(subtitle)}</p>}
          </div>
          <div className="bg-card rounded-2xl shadow-sm border border-border p-8">
            {children}
          </div>
          {footer && (
            <p className="text-center text-sm text-muted-foreground mt-6">{footer}</p>
          )}
        </div>
      </div>
    </div>
  );
}