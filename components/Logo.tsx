"use client";

import { cn } from "@/lib/utils";

export function Logo({
  variant = "header",
  className,
}: {
  variant?: "header" | "preloader";
  className?: string;
}) {
  const isPreloader = variant === "preloader";

  if (isPreloader) {
    return (
      <div
        className={cn(
          "relative flex w-[330px] max-w-[86vw] items-center justify-center sm:w-[460px]",
          className
        )}
      >
        <img
          src="/logo.png"
          alt="Lockspin Deadlock Wheel"
          className="h-auto w-full object-contain drop-shadow-[0_0_30px_rgba(220,174,58,0.24)]"
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden",
        // Mobile: compact wordmark width that still shows the icon + LOCKSPIN
        "h-[2.4rem] w-[122px] sm:h-[3.25rem] sm:w-[195px] lg:w-[215px]",
        className
      )}
    >
      <img
        src="/logo.png"
        alt="Lockspin Deadlock Wheel"
        className={cn(
          "absolute left-1/2 top-1/2 max-w-none -translate-x-1/2 -translate-y-1/2 object-contain drop-shadow-[0_0_24px_rgba(220,174,58,0.22)]",
          "h-[5.6rem] sm:h-[8.1rem]"
        )}
      />
    </div>
  );
}
