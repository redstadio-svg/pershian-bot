import { appConfig } from "@/lib/generated/application-config";

/** Compact, custom winged-rosette mark created for Persian Bot. */
export function PersianBotMark({ size = 30 }: { size?: number }) {
  return (
    <img
      alt=""
      aria-hidden="true"
      className="shrink-0 drop-shadow-[0_1px_8px_rgba(201,154,70,0.25)]"
      height={size}
      src="/persian-bot-mark.svg"
      width={size}
    />
  );
}

/** Name and wordmark for places where the full product identity is useful. */
export function PersianBotWordmark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-2.5">
      <PersianBotMark size={compact ? 26 : 34} />
      <span className="min-w-0 leading-tight">
        <span className="block truncate text-[0.92em] font-semibold tracking-[0.08em] text-foreground">
          {appConfig.brand.productName.toLocaleUpperCase()}
        </span>
        {!compact && (
          <span className="mt-0.5 block truncate text-[0.55em] font-medium tracking-[0.13em] text-primary">
            THE INTELLIGENCE OF AN EMPIRE
          </span>
        )}
      </span>
    </span>
  );
}
