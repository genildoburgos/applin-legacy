"use client";

import { useSafeTranslation } from "@/hooks/useSafeTranslation";
import { socialProofContent } from "./config";

export default function SocialProofBar() {
  const { t } = useSafeTranslation();

  return (
    <div className="relative z-10 bg-background py-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 px-4 sm:px-6 lg:px-8">
        <p className="text-center text-sm font-medium uppercase tracking-widest text-muted-foreground/80" suppressHydrationWarning>
          {t("socialProof.label")}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4 md:gap-x-12">
          {socialProofContent.platforms.map((platform) => (
            <span
              key={platform}
              className="select-none text-base font-semibold tracking-wide text-muted-foreground/50 transition-colors duration-200 hover:text-muted-foreground/80"
            >
              {platform}
            </span>
          ))}
        </div>
        <p className="max-w-2xl text-center text-sm text-muted-foreground">{t("socialProof.supportingText")}</p>
      </div>
    </div>
  );
}
