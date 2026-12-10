import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  IconArrowUpRight,
  IconBolt,
  IconBrain,
  IconChartBar,
  IconChevronRight,
  IconClock,
  IconMessage,
  IconMessagePlus,
  IconPlugConnected,
  IconRobot,
  IconSparkles,
} from "@/components/icons";
import { agentListQueryOptions } from "@/lib/agents/queries";
import { channelListQueryOptions } from "@/lib/channels/queries";
import { modelCatalogueQueryOptions } from "@/lib/models/queries";
import { relativeTime } from "@/lib/relative-time";
import { tokenUsageQueryOptions } from "@/lib/token-usage/queries";
import { compact, rangeDays } from "@/lib/token-usage/view";

const quickLinks = [
  {
    label: "Explore Bots",
    detail: "Your AI workforce",
    to: "/bots",
    icon: IconRobot,
  },
  {
    label: "AI providers",
    detail: "Connections and models",
    to: "/connections",
    icon: IconPlugConnected,
  },
  {
    label: "Usage analytics",
    detail: "Token activity",
    to: "/settings/usage",
    icon: IconChartBar,
  },
] as const;

function Metric({
  label,
  value,
  caption,
  icon: Icon,
  accent,
  loading,
}: {
  label: string;
  value: string;
  caption: string;
  icon: typeof IconRobot;
  accent: "gold" | "teal" | "blue" | "violet";
  loading?: boolean;
}) {
  const accents = {
    gold: "text-amber-300 bg-amber-300/10 ring-amber-300/20",
    teal: "text-teal-300 bg-teal-300/10 ring-teal-300/20",
    blue: "text-sky-300 bg-sky-300/10 ring-sky-300/20",
    violet: "text-violet-300 bg-violet-300/10 ring-violet-300/20",
  };
  return (
    <article className="group rounded-2xl border border-white/[0.08] bg-[#101a2a]/80 p-4 transition-colors hover:border-white/[0.14] sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium tracking-wide text-slate-400">
            {label}
          </p>
          <p
            className="mt-3 text-2xl font-semibold tracking-tight text-slate-50 sm:text-3xl"
            aria-live="polite"
          >
            {loading ? (
              <span className="inline-block h-8 w-16 animate-pulse rounded bg-white/10" />
            ) : (
              value
            )}
          </p>
          <p className="mt-1.5 truncate text-xs text-slate-500">{caption}</p>
        </div>
        <span
          className={`grid size-10 shrink-0 place-items-center rounded-xl ring-1 ${accents[accent]}`}
        >
          <Icon className="size-5" />
        </span>
      </div>
    </article>
  );
}

function SectionHeading({
  eyebrow,
  title,
  href,
  linkLabel,
}: {
  eyebrow: string;
  title: string;
  href?: "/bots" | "/connections" | "/settings/usage";
  linkLabel?: string;
}) {
  const headingId = `dashboard-${title.toLowerCase().replaceAll(" ", "-")}`;
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-300/80">
          {eyebrow}
        </p>
        <h2
          className="mt-1 text-lg font-semibold tracking-tight text-slate-100"
          id={headingId}
        >
          {title}
        </h2>
      </div>
      {href && linkLabel ? (
        <Link
          className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-slate-400 transition hover:text-amber-200"
          to={href}
        >
          {linkLabel}
          <IconArrowUpRight className="size-3.5" />
        </Link>
      ) : null}
    </div>
  );
}

function UsagePanel() {
  const [today] = useState(() => new Date());
  const usageDays = rangeDays("7d", today);
  const usage = useInfiniteQuery(
    tokenUsageQueryOptions({
      ...usageDays,
      interval: "day",
      groupBy: "bot",
      person: "me",
    }),
  );
  const report = usage.data?.pages[0];
  const periods = report?.periods ?? [];
  const maxTokens = Math.max(
    1,
    ...periods.map((period) => period.totals.totalTokens),
  );

  return (
    <section
      className="rounded-2xl border border-white/[0.08] bg-[#101a2a]/80 p-5 sm:p-6"
      aria-labelledby="dashboard-token-activity"
    >
      <SectionHeading
        eyebrow="Usage overview"
        title="Token activity"
        href="/settings/usage"
        linkLabel="Full report"
      />
      {usage.isPending ? (
        <div
          className="flex h-36 items-end gap-2"
          aria-label="Loading token activity"
          role="status"
        >
          {["one", "two", "three", "four", "five", "six", "seven"].map(
            (key) => (
              <div
                className="h-16 flex-1 animate-pulse rounded-t-md bg-white/[0.06]"
                key={key}
              />
            ),
          )}
        </div>
      ) : usage.error ? (
        <p
          className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4 text-sm text-slate-400"
          role="status"
        >
          Token usage could not be loaded right now. Try the usage report again
          later.
        </p>
      ) : report ? (
        <>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-3xl font-semibold tracking-tight text-white">
                {compact(report.totals.totalTokens)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                tokens · last 7 days · your activity
              </p>
            </div>
            <p className="text-xs text-slate-500">
              {report.totals.requests.toLocaleString()} model requests
            </p>
          </div>
          <div
            className="mt-6 grid h-28 grid-cols-7 items-end gap-2"
            role="img"
            aria-label={`Daily token activity for the last seven days, ${report.totals.totalTokens.toLocaleString()} tokens total`}
          >
            {periods.map((period) => {
              const height =
                period.totals.totalTokens === 0
                  ? 4
                  : Math.max(12, (period.totals.totalTokens / maxTokens) * 100);
              const day = new Intl.DateTimeFormat(undefined, {
                weekday: "short",
                timeZone: "UTC",
              }).format(new Date(`${period.start}T00:00:00Z`));
              return (
                <div
                  className="flex h-full min-w-0 flex-col items-center justify-end gap-2"
                  key={period.start}
                  title={`${day}: ${period.totals.totalTokens.toLocaleString()} tokens`}
                >
                  <div
                    className="w-full max-w-8 rounded-t-md bg-gradient-to-t from-amber-500/55 to-amber-200 transition-all"
                    style={{ height: `${height}%` }}
                  />
                  <span className="text-[10px] text-slate-500">{day}</span>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <p className="rounded-xl border border-dashed border-white/10 p-5 text-sm text-slate-400">
          No token usage has been reported for the last 7 days.
        </p>
      )}
    </section>
  );
}

export function PersianDashboard() {
  const bots = useQuery(agentListQueryOptions());
  const channels = useInfiniteQuery(channelListQueryOptions());
  const catalogue = useQuery(modelCatalogueQueryOptions());
  const botList = bots.data ?? [];
  const channelList = channels.data ?? [];
  const connections = catalogue.data?.connections ?? [];
  const activeConnections = connections.filter(
    (connection) => connection.ready,
  ).length;
  const busyCount = channelList.filter((channel) => channel.busy).length;
  const recent = channelList.slice(0, 5);

  return (
    <div
      className="mx-auto w-full max-w-7xl px-4 pb-8 sm:px-6 lg:px-8"
      data-testid="persian-dashboard"
    >
      <header className="relative mb-7 overflow-hidden rounded-3xl border border-amber-200/15 bg-[radial-gradient(ellipse_at_top_right,rgba(21,96,100,0.3),transparent_48%),linear-gradient(120deg,#111a2a_0%,#101827_55%,#172033_100%)] px-5 py-6 sm:px-8 sm:py-8">
        <div className="pointer-events-none absolute -right-12 -top-20 size-64 rounded-full border border-amber-200/10" />
        <div className="pointer-events-none absolute -right-3 -top-11 size-44 rounded-full border border-teal-200/10" />
        <div className="relative max-w-3xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-200/20 bg-amber-100/[0.04] px-3 py-1.5 text-[10px] font-semibold tracking-[0.18em] text-amber-200">
            <IconSparkles className="size-3.5" /> PERSIAN BOT · COMMAND CENTER
          </div>
          <p className="text-[10px] font-semibold tracking-[0.24em] text-teal-200/80">
            THE INTELLIGENCE OF AN EMPIRE
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Your intelligence, at a glance.
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-300/75">
            A live overview of your Bots, connected AI, conversations, and usage
            — drawn from the workspace data available to you.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-300 to-amber-200 px-3.5 py-2 text-xs font-semibold text-slate-950 shadow-sm transition hover:brightness-105"
              to="/channel/new"
            >
              <IconMessagePlus className="size-4" />
              Start a conversation
            </Link>
            {quickLinks.map(({ label, detail, to, icon: Icon }) => (
              <Link
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-black/10 px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-amber-200/30 hover:bg-white/[0.06]"
                key={to}
                title={detail}
                to={to}
              >
                <Icon className="size-4 text-amber-200" />
                {label}
                <IconChevronRight className="size-3.5 text-slate-500" />
              </Link>
            ))}
          </div>
        </div>
      </header>

      <section
        className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
        aria-label="Workspace metrics"
      >
        <Metric
          label="YOUR BOTS"
          value={botList.length.toLocaleString()}
          caption={
            bots.isError
              ? "Could not refresh Bot list"
              : "Bots in your workspace"
          }
          icon={IconRobot}
          accent="gold"
          loading={bots.isPending}
        />
        <Metric
          label="IN PROGRESS"
          value={busyCount.toLocaleString()}
          caption={
            channels.isError
              ? "Could not refresh conversations"
              : "Conversations working now"
          }
          icon={IconBolt}
          accent="teal"
          loading={channels.isPending}
        />
        <Metric
          label="AI CONNECTIONS"
          value={connections.length.toLocaleString()}
          caption={
            catalogue.isError
              ? "Connection status unavailable"
              : `${activeConnections} ready to use`
          }
          icon={IconPlugConnected}
          accent="blue"
          loading={catalogue.isPending}
        />
        <Metric
          label="MODELS AVAILABLE"
          value={(catalogue.data?.models.length ?? 0).toLocaleString()}
          caption={
            catalogue.isError
              ? "Model catalogue unavailable"
              : "In your current catalogue"
          }
          icon={IconBrain}
          accent="violet"
          loading={catalogue.isPending}
        />
      </section>

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,0.9fr)]">
        <UsagePanel />
        <section
          className="rounded-2xl border border-white/[0.08] bg-[#101a2a]/80 p-5 sm:p-6"
          aria-labelledby="dashboard-recent-conversations"
        >
          <SectionHeading
            eyebrow="Workspace pulse"
            title="Recent conversations"
          />
          {channels.isPending ? (
            <div
              className="space-y-3"
              aria-label="Loading recent conversations"
              role="status"
            >
              {[0, 1, 2].map((i) => (
                <div
                  className="h-12 animate-pulse rounded-xl bg-white/[0.04]"
                  key={i}
                />
              ))}
            </div>
          ) : channels.error ? (
            <p
              className="rounded-xl border border-white/[0.07] p-4 text-sm text-slate-400"
              role="status"
            >
              Recent activity could not be loaded.
            </p>
          ) : recent.length ? (
            <ul className="divide-y divide-white/[0.06]">
              {recent.map((channel) => {
                const label =
                  channel.summary ||
                  channel.opening ||
                  channel.name ||
                  "Conversation";
                const botNames = channel.agentIds
                  .map((id) => botList.find((bot) => bot.id === id)?.name)
                  .filter(Boolean);
                return (
                  <li key={channel.id}>
                    <Link
                      className="group flex items-center gap-3 py-3 first:pt-0 last:pb-0"
                      params={{ channelId: channel.id }}
                      to="/channel/$channelId"
                    >
                      <span className="grid size-9 shrink-0 place-items-center rounded-full border border-white/10 bg-teal-300/10 text-teal-200">
                        <IconMessage className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-slate-200 group-hover:text-white">
                          {label}
                        </span>
                        <span className="mt-0.5 block truncate text-[11px] text-slate-500">
                          {botNames.length
                            ? botNames.join(", ")
                            : "Your workspace"}
                        </span>
                      </span>
                      <span className="flex shrink-0 items-center gap-1 text-[10px] text-slate-500">
                        <IconClock className="size-3" />
                        {relativeTime(
                          channel.lastMessageAt || channel.createdAt,
                        )}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="rounded-xl border border-dashed border-white/10 px-4 py-7 text-center">
              <IconMessage className="mx-auto size-5 text-slate-500" />
              <p className="mt-2 text-sm text-slate-300">
                No conversations yet
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Start one below to see activity here.
              </p>
            </div>
          )}
          {busyCount > 0 ? (
            <p className="mt-4 flex items-center gap-2 border-t border-white/[0.06] pt-3 text-xs text-teal-200">
              <span className="size-1.5 animate-pulse rounded-full bg-teal-300" />
              {busyCount} conversation{busyCount === 1 ? "" : "s"} actively
              working
            </p>
          ) : null}
        </section>
      </div>

      <section className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section
          className="rounded-2xl border border-white/[0.08] bg-[#101a2a]/80 p-5 sm:p-6"
          aria-labelledby="dashboard-bots-at-a-glance"
        >
          <SectionHeading
            eyebrow="Your AI workforce"
            title="Bots at a glance"
            href="/bots"
            linkLabel="Manage Bots"
          />
          {bots.isPending ? (
            <div className="grid grid-cols-2 gap-3">
              {[0, 1].map((i) => (
                <div
                  className="h-20 animate-pulse rounded-xl bg-white/[0.04]"
                  key={i}
                />
              ))}
            </div>
          ) : bots.error ? (
            <p className="text-sm text-slate-400" role="status">
              Your Bot roster is unavailable right now.
            </p>
          ) : botList.length ? (
            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {botList.slice(0, 4).map((bot) => (
                <li
                  className="flex min-w-0 items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3"
                  key={bot.id}
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-full border border-amber-200/10 bg-amber-200/[0.06] text-amber-200">
                    <IconRobot className="size-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-slate-200">
                      {bot.name}
                    </span>
                    <span className="block truncate text-[11px] text-slate-500">
                      {bot.title ||
                        bot.roleDescription ||
                        (bot.builtIn ? "Built-in Bot" : "Custom Bot")}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-400">
              No Bots are available in your roster yet.
            </p>
          )}
        </section>

        <section
          className="rounded-2xl border border-white/[0.08] bg-[#101a2a]/80 p-5 sm:p-6"
          aria-labelledby="dashboard-ai-connections"
        >
          <SectionHeading
            eyebrow="Connected intelligence"
            title="AI connections"
            href="/connections"
            linkLabel="Manage connections"
          />
          {catalogue.isPending ? (
            <div className="space-y-3">
              {[0, 1].map((i) => (
                <div
                  className="h-12 animate-pulse rounded-xl bg-white/[0.04]"
                  key={i}
                />
              ))}
            </div>
          ) : catalogue.error ? (
            <p className="text-sm text-slate-400" role="status">
              Connection information could not be loaded.
            </p>
          ) : connections.length ? (
            <ul className="space-y-2">
              {connections.slice(0, 4).map((connection) => (
                <li
                  className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5"
                  key={connection.id}
                >
                  <span
                    className={`size-2 shrink-0 rounded-full ${connection.ready ? "bg-teal-300 shadow-[0_0_10px_rgba(94,234,212,0.45)]" : "bg-amber-300"}`}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium capitalize text-slate-200">
                      {connection.provider}
                    </span>
                    <span className="block truncate text-[11px] text-slate-500">
                      {connection.owner === "personal"
                        ? "Personal connection"
                        : "Workspace connection"}
                    </span>
                  </span>
                  <span
                    className={`text-[10px] font-medium ${connection.ready ? "text-teal-200" : "text-amber-200"}`}
                  >
                    {connection.ready ? "Ready" : "Needs attention"}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-xl border border-dashed border-white/10 px-4 py-6 text-center">
              <p className="text-sm text-slate-300">No AI connections listed</p>
              <p className="mt-1 text-xs text-slate-500">
                Check provider settings to make models available.
              </p>
            </div>
          )}
        </section>
      </section>
      <p className="mt-6 flex items-center justify-center gap-2 text-[10px] tracking-wide text-slate-600">
        <IconChartBar className="size-3" />
        Live workspace data · values appear only when reported by your
        deployment
      </p>
    </div>
  );
}
