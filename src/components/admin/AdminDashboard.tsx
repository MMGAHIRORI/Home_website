"use client";

import OperationsDesk from "./OperationsDesk";
import { mailVerifiedReceipt } from "@/lib/admin/receipt";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CalendarDays,
  Check,
  ChevronRight,
  Cloud,
  Database,
  Download,
  ExternalLink,
  HeartHandshake,
  Home,
  Image as ImageIcon,
  Inbox,
  Info,
  Landmark,
  LayoutDashboard,
  Loader2,
  LockKeyhole,
  Mail,
  Newspaper,
  Pencil,
  Plus,
  Radio,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  UserRound,
  X,
} from "lucide-react";

import { LiveStreamPreview } from "@/components/admin/LiveStreamPreview";
import { collections, type AdminCollection, type AdminField } from "@/lib/admin/config";
import type { AdminAdapter, AdminRow } from "@/lib/admin/types";
import type { AdminSeed } from "@/lib/admin/seed";
import {
  clearLocalDrafts,
  exportLocalDrafts,
} from "@/lib/admin/local-adapter";
import { sha256Hex } from "@/lib/file-hash";
import type { Lang } from "@/lib/types";
import { localizedPath } from "@/lib/site";
import { cn } from "@/lib/utils";

const tabIcons: Record<string, typeof LayoutDashboard> = {
  overview: LayoutDashboard,
  events: CalendarDays,
  news: Newspaper,
  daily_darshan: ImageIcon,
  aarti_schedule: CalendarDays,
  gallery: ImageIcon,
  settings: Settings,
  homepage: Home,
  live_streams: Radio,
  mahant_profiles: UserRound,
  temples: Landmark,
  donations: HeartHandshake,
  about: Info,
  seva_requests: HeartHandshake,
  event_registrations: CalendarDays,
  contact_messages: Mail,
  donation_inquiries: Inbox,
};

function labelFor(key: string) {
  if (key === "operations") return "Ashram operations";
  if (key === "overview") return "Overview";
  return collections.find((collection) => collection.key === key)?.label ?? key;
}

function displayValue(value: unknown): string {
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (value === null || value === undefined || value === "") return "—";
  if (Array.isArray(value)) return `${value.length} paragraphs`;
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(value)) {
    const date = new Date(value);
    if (Number.isFinite(date.getTime())) {
      return new Intl.DateTimeFormat("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Asia/Kolkata",
      }).format(date);
    }
  }
  return String(value);
}

function makeDefaultRow(collection: AdminCollection): AdminRow {
  if (collection.key === "daily_darshan") return {
    day: new Intl.DateTimeFormat("sv-SE", {timeZone:"Asia/Kolkata"}).format(new Date()),
    session: "morning", src:"", caption_hi:"", caption_en:"", published:false,
  };
  if (collection.key === "aarti_schedule") return {
    day:"", weekday:"date", morning:"", evening:"", cancelled:false, note_hi:"", note_en:"", published:false,
  };
  if (collection.key === "live_streams") {
    return {
      title_hi: "",
      title_en: "",
      speaker_hi: "महंत दिव्यगिरि जी महाराज",
      speaker_en: "Mahant Divyagiri Ji Maharaj",
      description_hi: [],
      description_en: [],
      platform: "youtube",
      stream_url: "",
      stream_id: "",
      thumbnail_url: "",
      status: "scheduled",
      scheduled_at: "",
      recording_url: "",
      sort_order: 0,
      published: false,
    };
  }
  if (collection.key === "events") {
    return {
      slug: "",
      title_hi: "",
      title_en: "",
      summary_hi: "",
      summary_en: "",
      description_hi: [],
      description_en: [],
      date_iso: "",
      date_note_hi: "तिथि की घोषणा शीघ्र",
      date_note_en: "Date to be announced",
      location_hi: "महर्षि मंगल गिरि आश्रम, अहिरोरी, हरदोई",
      location_en: "Maharshi Mangal Giri Ashram, Ahirori, Hardoi",
      status: "upcoming",
      image: "",
      featured: false,
      published: false,
    };
  }
  if (collection.key === "news") {
    return {
      slug: "",
      title_hi: "",
      title_en: "",
      excerpt_hi: "",
      excerpt_en: "",
      body_hi: [],
      body_en: [],
      category_hi: "आश्रम सूचना",
      category_en: "Ashram notice",
      published_at: "",
      image: "",
      featured: false,
      published: false,
    };
  }
  if (collection.key === "gallery") {
    return {
      src: "",
      alt_hi: "",
      alt_en: "",
      caption_hi: "",
      caption_en: "",
      category: "ashram",
      width: 1200,
      height: 800,
      sort_order: 0,
      published: false,
    };
  }
  if (collection.key === "temples") {
    return {
      slug: "",
      name_hi: "",
      name_en: "",
      category_hi: "",
      category_en: "",
      description_hi: [],
      description_en: [],
      darshan_hi: "",
      darshan_en: "",
      aarti_hi: "",
      aarti_en: "",
      image: "",
      image_alt_hi: "",
      image_alt_en: "",
      is_main: false,
      sort_order: 0,
      published: false,
    };
  }
  if (collection.key === "donations") {
    return {
      slug: "",
      title_hi: "",
      title_en: "",
      category_hi: "",
      category_en: "",
      description_hi: [],
      description_en: [],
      cta_label_hi: "संपर्क करें",
      cta_label_en: "Contact us",
      cta_href_hi: "/contact",
      cta_href_en: "/contact",
      image: "",
      sort_order: 0,
      published: false,
    };
  }
  return { published: false, sort_order: 0 };
}

function formatError(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong.";
}

interface AdminDashboardProps {
  lang: Lang;
  adapter: AdminAdapter;
  seed: AdminSeed;
  header: ReactNode;
  email?: string | null;
  localPreview?: boolean;
}

export function AdminDashboard({
  lang,
  adapter,
  seed,
  header,
  email,
  localPreview = false,
}: AdminDashboardProps) {
  const [active, setActive] = useState("overview");
  const [counts, setCounts] = useState<Record<string, number | null>>({});
  const [refreshKey, setRefreshKey] = useState(0);
  const [notice, setNotice] = useState("");

  const canManageSettings =
    !adapter.role || adapter.role === "owner" || adapter.role === "admin";

  const visibleCollections = useMemo(
    () =>
      collections.filter((collection) => {
        if (collection.key === "settings") return canManageSettings;
        if (
          collection.key === "seva_requests" ||
          collection.key === "event_registrations" ||
          collection.key === "contact_messages" ||
          collection.key === "donation_inquiries"
        ) {
          return canManageSettings;
        }
        return true;
      }),
    [canManageSettings],
  );

  const contentCollections = useMemo(
    () => visibleCollections.filter((collection) => !collection.singleton),
    [visibleCollections],
  );

  useEffect(() => {
    let mounted = true;
    Promise.all(
      contentCollections.map(async (collection) => {
        try {
          if (adapter.count) return [collection.key, await adapter.count(collection)] as const;
          const rows = await adapter.list(collection);
          return [collection.key, rows.length] as const;
        } catch {
          return [collection.key, null] as const;
        }
      }),
    ).then((entries) => {
      if (!mounted) return;
      setCounts(Object.fromEntries(entries));
    });
    return () => {
      mounted = false;
    };
  }, [adapter, contentCollections, refreshKey]);

  const handleChanged = async (savedRow?: AdminRow) => {
    setRefreshKey((current) => current + 1);
    let revalidated = true;
    if (!localPreview) {
      try {
        const response = await fetch("/api/admin/revalidate", { method: "POST" });
        revalidated = response.ok;
      } catch {
        revalidated = false;
      }
    }
    if (savedRow && "published" in savedRow && savedRow.published === false) {
      setNotice(
        "Saved as draft (hidden from public site). Enable 'Published' to show it live.",
      );
    } else if (localPreview) {
      setNotice("Saved to local preview.");
    } else if (revalidated) {
      setNotice("Saved and live website cache refreshed.");
    } else {
      setNotice(
        "Saved to Supabase, but instant cache refresh failed. Live pages will update automatically within 60 seconds.",
      );
    }
    window.setTimeout(() => setNotice(""), 5000);
  };

  const downloadDrafts = () => {
    const payload = exportLocalDrafts();
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `mmg-admin-drafts-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const resetDrafts = () => {
    const confirmed = window.confirm(
      "Delete all local draft changes and reload the original content? This cannot be undone.",
    );
    if (!confirmed) return;
    clearLocalDrafts();
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-cream">
      {header}
      <div className="mx-auto w-full max-w-7xl px-4 py-7 sm:px-6 lg:px-8 lg:py-10">
        {localPreview && (
          <div className="mb-6 overflow-hidden rounded-2xl border border-saffron/40 bg-saffron/[0.07]">
            <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-saffron/30 bg-cream text-saffron-deep">
                  <AlertTriangle className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-saffron-deep">
                    Local preview — not published
                  </p>
                  <p className="mt-1 max-w-2xl text-[11px] leading-5 text-muted">
                    Changes are stored only in this browser using localStorage. Nothing is
                    saved to Supabase and nothing appears on the public website. Export the
                    draft JSON when you are ready to review it.
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <button
                  type="button"
                  onClick={downloadDrafts}
                  className="inline-flex min-h-9 items-center gap-2 rounded-full bg-maroon px-4 text-[10px] font-medium text-cream hover:bg-maroon-deep"
                >
                  <Download className="h-3 w-3" strokeWidth={1.7} aria-hidden="true" />
                  Export drafts
                </button>
                <button
                  type="button"
                  onClick={resetDrafts}
                  className="inline-flex min-h-9 items-center gap-2 rounded-full border border-maroon/20 px-4 text-[10px] font-medium text-maroon hover:border-maroon hover:bg-cream"
                >
                  <RotateCcw className="h-3 w-3" strokeWidth={1.7} aria-hidden="true" />
                  Reset
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="lg:grid lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-8">
          <aside className="mb-5 lg:mb-0">
            <nav
              aria-label="Admin sections"
              className="flex gap-1.5 overflow-x-auto rounded-2xl border border-line bg-cream-light p-1.5 lg:flex-col lg:overflow-visible"
            >
              {["overview", ...(adapter.operations ? ["operations"] : []), ...visibleCollections.map((collection) => collection.key)].map((key) => {
                const Icon = tabIcons[key] ?? LayoutDashboard;
                const isActive = active === key;
                const count = counts[key];
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActive(key)}
                    className={cn(
                      "inline-flex min-h-10 shrink-0 items-center gap-2 rounded-xl px-3 text-left text-[11px] font-medium transition-colors",
                      isActive
                        ? "bg-maroon text-cream"
                        : "text-muted hover:bg-cream-deep hover:text-maroon",
                    )}
                    aria-current={isActive ? "page" : undefined}
                  >
                    <Icon className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
                    <span className="flex-1 whitespace-nowrap">{labelFor(key)}</span>
                    {typeof count === "number" && (
                      <span
                        className={cn(
                          "rounded-full px-1.5 py-0.5 text-[9px]",
                          isActive ? "bg-cream/15 text-cream/80" : "bg-cream-deep text-muted/70",
                        )}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="mt-4 hidden rounded-2xl border border-line bg-cream-light p-3.5 lg:block">
              <p className="flex items-center gap-1.5 text-[9px] uppercase tracking-[0.16em] text-gold-dark">
                {localPreview ? (
                  <Database className="h-3 w-3" strokeWidth={1.7} aria-hidden="true" />
                ) : (
                  <Cloud className="h-3 w-3" strokeWidth={1.7} aria-hidden="true" />
                )}
                Connection
              </p>
              <p className="mt-2 text-[11px] font-medium text-maroon">
                {localPreview ? "Local browser" : "Supabase"}
              </p>
              <p className="mt-1 text-[10px] leading-5 text-muted/70">
                {localPreview
                  ? "Draft-only preview. Not connected to the live site."
                  : "Authenticated CRUD with Row Level Security."}
              </p>
            </div>
          </aside>

          <div className="min-w-0">
            {notice && (
              <div className="mb-4 flex items-center gap-2 rounded-xl border border-[#3f7b56]/25 bg-[#f2f8f3] px-4 py-3 text-[11px] text-[#2f5c40]" role="status">
                <Check className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                {notice}
              </div>
            )}

            {active === "operations" && adapter.operations && <OperationsDesk db={adapter.operations} navigate={setActive} />}
            {active === "overview" && (
              <Overview
                lang={lang}
                counts={counts}
                localPreview={localPreview}
                email={email}
                role={adapter.role}
                canManageSettings={canManageSettings}
                onNavigate={setActive}
              />
            )}

            {active !== "overview" && active !== "settings" && (() => {
              const collection = collections.find((candidate) => candidate.key === active);
              if (!collection) return null;
              return (
                <CollectionManager
                  key={collection.key}
                  lang={lang}
                  collection={collection}
                  adapter={adapter}
                  onChanged={handleChanged}
                />
              );
            })()}

            {active === "settings" && canManageSettings && (() => {
              const collection = collections.find((candidate) => candidate.key === "settings");
              if (!collection) return null;
              return (
                <SettingsManager
                  key={collection.key}
                  lang={lang}
                  collection={collection}
                  adapter={adapter}
                  seed={seed}
                  onChanged={handleChanged}
                />
              );
            })()}
          </div>
        </div>
      </div>
    </div>
  );
}

function PageHeading({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-maroon sm:text-3xl">
          {title}
        </h1>
        <p className="mt-2 max-w-2xl text-[12px] leading-6 text-muted">{description}</p>
      </div>
      {action}
    </div>
  );
}

function Overview({
  lang,
  counts,
  localPreview,
  email,
  role,
  canManageSettings,
  onNavigate,
}: {
  lang: Lang;
  counts: Record<string, number | null>;
  localPreview: boolean;
  email?: string | null;
  role?: "owner" | "admin" | "editor" | null;
  canManageSettings: boolean;
  onNavigate: (key: string) => void;
}) {
  const roleLabel =
    role === "owner"
      ? "Owner"
      : role === "editor"
        ? "Editor"
        : role === "admin"
          ? "Administrator"
          : "Administrator";

  const cards = [
    { key: "live_streams", label: "Live Katha", description: "Live, scheduled & recordings" },
    { key: "events", label: "Events", description: "Programmes and festivals" },
    { key: "news", label: "Announcements", description: "Notices and updates" },
    { key: "daily_darshan", label: "Daily Darshan", description: "Dated photos" },
    { key: "aarti_schedule", label: "Aarti Schedule", description: "Weekly and festival timings" },
    { key: "gallery", label: "Gallery images", description: "Authentic photographs" },
    { key: "temples", label: "Temples", description: "Sacred campus temples" },
    { key: "mahant_profiles", label: "Mahant profiles", description: "Leadership & navbar" },
    { key: "donations", label: "Donations & Seva", description: "Seva purposes" },
    ...(canManageSettings
      ? [
          { key: "seva_requests", label: "Puja & seva requests", description: "Approval and scheduling" },
          { key: "event_registrations", label: "Event registrations", description: "Attendance requests" },
          { key: "contact_messages", label: "Contact messages", description: "Visitor enquiries" },
          { key: "donation_inquiries", label: "Donation inquiries", description: "Seva support requests" },
        ]
      : []),
  ];

  return (
    <div>
      <PageHeading
        title="Content dashboard"
        description="Manage the content records that appear on the public website. Only verified, authentic information should be published."
      />

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <button
            key={card.key}
            type="button"
            onClick={() => onNavigate(card.key)}
            className="group rounded-2xl border border-line bg-cream-light p-5 text-left transition-colors hover:border-gold"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="text-[9px] uppercase tracking-[0.18em] text-gold-dark">
                {card.label}
              </span>
              <ChevronRight
                className="h-3.5 w-3.5 text-gold-dark/50 transition-transform group-hover:translate-x-0.5"
                strokeWidth={1.7}
                aria-hidden="true"
              />
            </div>
            <p className="mt-4 font-heading text-3xl font-semibold text-maroon">
              {typeof counts[card.key] === "number" ? counts[card.key] : "—"}
            </p>
            <p className="mt-1 text-[10px] text-muted/70">{card.description}</p>
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-2xl border border-line bg-cream-light p-5">
          <p className="flex items-center gap-2 text-[9px] uppercase tracking-[0.18em] text-gold-dark">
            <ShieldCheck className="h-3 w-3" strokeWidth={1.7} aria-hidden="true" />
            Publishing discipline
          </p>
          <ul className="mt-4 space-y-3">
            {[
              "Publish dates only after they are confirmed by the Ashram.",
              "Use authentic photographs only. Never substitute a religious personality.",
              "Do not add bank details, UPI IDs, QR codes or payment links without written confirmation.",
              "Keep Hindi and English fields complete and consistent.",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-[11px] leading-5 text-muted">
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-gold/15 text-gold-dark">
                  <Check className="h-2.5 w-2.5" strokeWidth={2.4} aria-hidden="true" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-line bg-cream-light p-5">
          <p className="flex items-center gap-2 text-[9px] uppercase tracking-[0.18em] text-gold-dark">
            <LockKeyhole className="h-3 w-3" strokeWidth={1.7} aria-hidden="true" />
            Connection
          </p>
          <p className="mt-4 text-[13px] font-medium text-maroon">
            {localPreview ? "Local preview mode" : `Signed in as ${roleLabel}`}
          </p>
          <p className="mt-2 text-[11px] leading-5 text-muted">
            {localPreview
              ? "Changes are stored in this browser only. They are not published and must be exported for review."
              : role === "editor"
                ? `Signed in${email ? ` as ${email}` : ""}. You can create records and edit or delete only the records you created. Site settings and enquiry statuses are administrator-only.`
                : `Signed in${email ? ` as ${email}` : ""}. Writes are protected by Supabase Row Level Security.`}
          </p>
          {!localPreview && (
            <p className="mt-4 rounded-xl border border-gold/30 bg-gold/[0.06] p-3 text-[10px] leading-5 text-muted">
              Changes saved with <strong>Published</strong> enabled immediately update the
              live website and purge cached pages.
            </p>
          )}
          <Link
            href={localizedPath(lang)}
            className="mt-4 inline-flex items-center gap-2 text-[10px] font-medium text-maroon underline decoration-gold/50 underline-offset-4 hover:text-saffron-deep"
          >
            <ExternalLink className="h-3 w-3" strokeWidth={1.7} aria-hidden="true" />
            Open public website
          </Link>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-line bg-cream-light p-5">
        <p className="text-[9px] uppercase tracking-[0.18em] text-gold-dark">Quick actions</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {collections
            .filter(
              (collection) =>
                collection.supportsCreate &&
                (collection.key !== "settings" || canManageSettings),
            )
            .map((collection) => (
              <button
                key={collection.key}
                type="button"
                onClick={() => onNavigate(collection.key)}
                className="inline-flex min-h-9 items-center gap-2 rounded-full border border-line px-3.5 text-[10px] font-medium text-muted transition-colors hover:border-gold hover:text-maroon"
              >
                <Plus className="h-3 w-3" strokeWidth={1.7} aria-hidden="true" />
                {collection.singular}
              </button>
            ))}
          {canManageSettings && (
            <button
              type="button"
              onClick={() => onNavigate("settings")}
              className="inline-flex min-h-9 items-center gap-2 rounded-full border border-line px-3.5 text-[10px] font-medium text-muted transition-colors hover:border-gold hover:text-maroon"
            >
              <Settings className="h-3 w-3" strokeWidth={1.7} aria-hidden="true" />
              Site settings
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function CollectionManager({
  lang,
  collection,
  adapter,
  onChanged,
}: {
  lang: Lang;
  collection: AdminCollection;
  adapter: AdminAdapter;
  onChanged: (savedRow?: AdminRow) => void;
}) {
  const [rows, setRows] = useState<AdminRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [decision,setDecision] = useState("");
  const [slotDay,setSlotDay] = useState("");
  const [editing, setEditing] = useState<{ row: AdminRow; isNew: boolean } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await adapter.list(collection);
      setRows(data);
    } catch (cause) {
      setError(formatError(cause));
    } finally {
      setLoading(false);
    }
  }, [adapter, collection]);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    let candidates = rows;
    if (collection.key === "seva_requests") {
      candidates = rows.filter(row => {
        if (decision && row.status !== decision) return false;
        if (!slotDay) return true;
        const day = row.scheduled_at ? new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Kolkata"}).format(new Date(String(row.scheduled_at))) : row.preferred_day;
        return day === slotDay;
      });
      if (decision === "scheduled") candidates.sort((a,b)=>Date.parse(String(a.scheduled_at))-Date.parse(String(b.scheduled_at)));
    }
    if (!needle) return candidates;
    return candidates.filter((row) =>
      (collection.key === "seva_requests" && [row.phone,row.id].some(v=>String(v).toLowerCase().includes(needle))) ||
      collection.listFields.some((field) =>
        displayValue(row[field.name]).toLowerCase().includes(needle),
      ),
    );
  }, [collection, rows, search, decision, slotDay]);

  const handleSaved = (savedRow?: AdminRow) => {
    setEditing(null);
    void load();
    onChanged(savedRow);
  };

  return (
    <div>
      <PageHeading
        title={collection.label}
        description={collection.description}
        action={
          collection.supportsCreate ? (
            <button
              type="button"
              onClick={() => setEditing({ row: makeDefaultRow(collection), isNew: true })}
              className="inline-flex min-h-10 items-center gap-2 rounded-full bg-maroon px-4 text-[11px] font-medium text-cream transition-colors hover:bg-maroon-deep"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
              New {collection.singular.toLowerCase()}
            </button>
          ) : null
        }
      />

      <div className="mt-5 flex flex-wrap items-center gap-3">
        {collection.key === "seva_requests" && <>
          <select aria-label="Filter by decision" className="min-h-10 rounded-xl border border-line px-3 text-sm" value={decision} onChange={e=>setDecision(e.target.value)}>
            <option value="">All decisions</option>
            {["pending","scheduled","completed","declined","cancelled"].map(value=><option key={value} value={value}>{value}</option>)}
          </select>
          <label className="text-xs">Appointment or requested day (IST)
            <input type="date" className="ml-2 min-h-10 rounded-xl border border-line px-2" value={slotDay} onChange={e=>setSlotDay(e.target.value)} />
          </label>
        </>}
        <label className="relative block w-full max-w-xs">
          <span className="sr-only">Search {collection.label}</span>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted/60"
            strokeWidth={1.7}
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={`Search ${collection.label.toLowerCase()}…`}
            className="min-h-10 w-full rounded-xl border border-line bg-cream-light pl-9 pr-3 text-[11px] text-ink outline-none transition-colors placeholder:text-muted/50 focus:border-gold-dark focus:ring-2 focus:ring-gold/20"
          />
        </label>
        <span className="text-[10px] text-muted/60">
          {filtered.length} of {rows.length} records
        </span>
        <button
          type="button"
          onClick={() => void load()}
          className="ml-auto inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line bg-cream-light px-3 text-[10px] font-medium text-muted hover:border-gold hover:text-maroon"
        >
          <RotateCcw className="h-3 w-3" strokeWidth={1.7} aria-hidden="true" />
          Refresh
        </button>
      </div>

      {error && (
        <div className="mt-5 rounded-2xl border border-maroon/20 bg-maroon/[0.04] p-4" role="alert">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-maroon" strokeWidth={1.8} aria-hidden="true" />
            <div>
              <p className="text-[11px] font-medium text-maroon">Could not load records</p>
              <p className="mt-1 text-[10px] leading-5 text-muted">{error}</p>
              <p className="mt-2 text-[10px] leading-5 text-muted/70">
                Ensure supabase/schema.sql has been applied and the signed-in user is in
                public.admin_users.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-cream-light">
        {loading ? (
          <div className="flex min-h-48 items-center justify-center gap-2 text-muted">
            <Loader2 className="h-4 w-4 animate-spin text-gold-dark" strokeWidth={1.7} aria-hidden="true" />
            <span className="text-[11px]">Loading {collection.label.toLowerCase()}…</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex min-h-48 flex-col items-center justify-center px-6 py-10 text-center">
            <Database className="h-6 w-6 text-gold-dark" strokeWidth={1.4} aria-hidden="true" />
            <p className="mt-3 text-[12px] font-medium text-maroon">
              {rows.length === 0 ? `No ${collection.label.toLowerCase()} yet` : "No matching records"}
            </p>
            <p className="mt-1 max-w-sm text-[10px] leading-5 text-muted/70">
              {rows.length === 0
                ? collection.supportsCreate ? `Create the first ${collection.singular.toLowerCase()} to make it available to the content integration.` : "New website submissions will appear here."
                : "Try a different search term."}
            </p>
            {rows.length === 0 && collection.supportsCreate && (
              <button
                type="button"
                onClick={() => setEditing({ row: makeDefaultRow(collection), isNew: true })}
                className="mt-4 inline-flex min-h-9 items-center gap-2 rounded-full bg-maroon px-4 text-[10px] font-medium text-cream hover:bg-maroon-deep"
              >
                <Plus className="h-3 w-3" strokeWidth={1.7} aria-hidden="true" />
                New {collection.singular.toLowerCase()}
              </button>
            )}
          </div>
        ) : (
          <>
            <table className="hidden w-full text-left md:table">
              <thead>
                <tr className="border-b border-line bg-cream-deep/60">
                  {collection.listFields.map((field) => (
                    <th
                      key={field.name}
                      className="px-4 py-3 text-[9px] font-medium uppercase tracking-[0.14em] text-muted/70"
                    >
                      {field.label}
                    </th>
                  ))}
                  <th className="w-20 px-4 py-3 text-right text-[9px] font-medium uppercase tracking-[0.14em] text-muted/70">
                    Edit
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/80">
                {filtered.map((row, index) => (
                  <tr key={String(row.id ?? index)} className="transition-colors hover:bg-cream-deep/30">
                    {collection.listFields.map((field, fieldIndex) => {
                      const value = row[field.name];
                      return (
                        <td
                          key={field.name}
                          className={cn(
                            "px-4 py-3 text-[11px]",
                            fieldIndex === 0 ? "font-medium text-maroon" : "text-muted",
                          )}
                        >
                          {field.name === "published" || field.name === "featured" ? (
                            <span
                              className={cn(
                                "inline-flex rounded-full px-2 py-0.5 text-[9px] font-medium",
                                value
                                  ? "bg-[#3f7b56]/10 text-[#2f5c40]"
                                  : "bg-cream-deep text-muted/70",
                              )}
                            >
                              {displayValue(value)}
                            </span>
                          ) : (
                            displayValue(value)
                          )}
                        </td>
                      );
                    })}
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setEditing({ row, isNew: false })}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-gold hover:text-maroon"
                        aria-label={`${adapter.canManage && !adapter.canManage(collection, row) ? "View" : "Edit"} ${displayValue(row[collection.listFields[0]?.name])}`}
                      >
                        {adapter.canManage && !adapter.canManage(collection, row) ? (
                          <LockKeyhole className="h-3 w-3" strokeWidth={1.7} aria-hidden="true" />
                        ) : (
                          <Pencil className="h-3 w-3" strokeWidth={1.7} aria-hidden="true" />
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="divide-y divide-line/80 md:hidden">
              {filtered.map((row, index) => (
                <button
                  key={String(row.id ?? index)}
                  type="button"
                  onClick={() => setEditing({ row, isNew: false })}
                  className="flex w-full items-start justify-between gap-3 px-4 py-4 text-left transition-colors hover:bg-cream-deep/30"
                >
                  <span>
                    <span className="block text-[12px] font-medium text-maroon">
                      {displayValue(row[collection.listFields[0]?.name])}
                    </span>
                    <span className="mt-1 block text-[10px] text-muted/70">
                      {collection.listFields
                        .slice(1)
                        .map((field) => displayValue(row[field.name]))
                        .join(" · ")}
                    </span>
                  </span>
                  <ChevronRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-dark" strokeWidth={1.7} aria-hidden="true" />
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {editing && (
        <RecordModal
          lang={lang}
          collection={collection}
          adapter={adapter}
          row={editing.row}
          isNew={editing.isNew}
          readOnly={
            !editing.isNew &&
            Boolean(adapter.canManage) &&
            !adapter.canManage?.(collection, editing.row)
          }
          onClose={() => setEditing(null)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}

function RecordModal({
  lang,
  collection,
  adapter,
  row,
  isNew,
  readOnly = false,
  onClose,
  onSaved,
}: {
  lang: Lang;
  collection: AdminCollection;
  adapter: AdminAdapter;
  row: AdminRow;
  isNew: boolean;
  readOnly?: boolean;
  onClose: () => void;
  onSaved: (savedRow?: AdminRow) => void;
}) {
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!collection.supportsDelete) return;
    const confirmed = window.confirm(
      `Delete this ${collection.singular.toLowerCase()}? This cannot be undone.`,
    );
    if (!confirmed) return;
    setDeleting(true);
    try {
      await adapter.remove(collection, row);
      onSaved();
    } catch (cause) {
      setDeleting(false);
      throw cause;
    }
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-maroon-deep/60 p-3 backdrop-blur-sm sm:p-6">
      <div
        className="relative my-4 w-full max-w-3xl rounded-3xl border border-line bg-cream shadow-soft"
        role="dialog"
        aria-modal="true"
        aria-label={`${isNew ? "New" : "Edit"} ${collection.singular}`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-7">
          <div>
            <p className="text-[9px] uppercase tracking-[0.2em] text-gold-dark">
              {readOnly ? "View only" : isNew ? "Create" : "Edit"}
            </p>
            <h2 className="mt-1 font-heading text-xl font-semibold text-maroon">
              {readOnly
                ? `View ${collection.singular.toLowerCase()}`
                : isNew
                  ? `New ${collection.singular.toLowerCase()}`
                  : `Edit ${collection.singular.toLowerCase()}`}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-gold hover:text-maroon"
            aria-label="Close editor"
          >
            <X className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
          </button>
        </div>

        <div className="px-5 py-5 sm:px-7 sm:py-6">
          <RecordForm
            lang={lang}
            collection={collection}
            row={row}
            readOnly={readOnly}
            onSubmit={async (payload) => {
              const approving = collection.key === "donation_inquiries" && payload.status === "verified";
              if (approving && !window.confirm("Have you matched the UTR, donor and amount with the bank statement? Issuing the receipt is permanent.")) return;
              const submission = collection.key === "seva_requests"
                ? {...payload, updated_at:row.updated_at}
                : payload;
              const saved = await adapter.save(collection, submission);
              if (approving && adapter.mode === "supabase" && saved.receipt_number) {
                const sent = await mailVerifiedReceipt(String(saved.id)).catch(() => false);
                if (!sent) window.alert("Receipt issued. Email delivery could not be confirmed. The donor can retrieve it using email and UTR on the donation page.");
              }
              onSaved(saved);
            }}
            onCancel={onClose}
            onDelete={collection.supportsDelete && !readOnly ? handleDelete : undefined}
            deleting={deleting}
          />
        </div>
      </div>
    </div>
  );
}

function SettingsManager({
  lang,
  collection,
  adapter,
  seed,
  onChanged,
}: {
  lang: Lang;
  collection: AdminCollection;
  adapter: AdminAdapter;
  seed: AdminSeed;
  onChanged: (savedRow?: AdminRow) => void;
}) {
  const [row, setRow] = useState<AdminRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    adapter
      .list(collection)
      .then((rows) => {
        if (!active) return;
        setRow(rows[0] ?? (seed.settings[0] as AdminRow) ?? { id: 1 });
      })
      .catch((cause) => {
        if (active) setError(formatError(cause));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [adapter, collection, seed.settings]);

  return (
    <div>
      <PageHeading
        title="Site settings"
        description={collection.description}
      />

      {error && (
        <div className="mt-5 rounded-2xl border border-maroon/20 bg-maroon/[0.04] p-4 text-[11px] leading-5 text-maroon" role="alert">
          {error}
        </div>
      )}

      <div className="mt-5 rounded-2xl border border-line bg-cream-light p-5 sm:p-6">
        {loading || !row ? (
          <div className="flex min-h-40 items-center justify-center gap-2 text-muted">
            <Loader2 className="h-4 w-4 animate-spin text-gold-dark" strokeWidth={1.7} aria-hidden="true" />
            <span className="text-[11px]">Loading settings…</span>
          </div>
        ) : (
          <RecordForm
            lang={lang}
            collection={collection}
            row={row}
            submitLabel="Save settings"
            onSubmit={async (payload) => {
              const saved = await adapter.save(collection, { ...payload, id: 1 });
              setRow(saved);
              onChanged();
            }}
          />
        )}
      </div>

      <p className="mt-4 flex items-start gap-2 text-[10px] leading-5 text-muted/70">
        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-dark" strokeWidth={1.7} aria-hidden="true" />
        These details are read by the public website from Supabase. Changes appear
        within about a minute after the next revalidation, and the static values in
        <code className="mx-1 rounded bg-cream-deep px-1 py-0.5 text-[9px]">src/lib/site.ts</code>
        remain as a fallback if a field is left blank.
      </p>
    </div>
  );
}

type FormValues = Record<string, string | boolean>;

function toFormValues(collection: AdminCollection, row: AdminRow): FormValues {
  const result: FormValues = {};
  for (const field of collection.fields) {
    const value = row[field.name];
    if (field.type === "boolean") {
      result[field.name] = Boolean(value);
    } else if (field.type === "lines") {
      result[field.name] = Array.isArray(value)
        ? value.join("\n")
        : value === null || value === undefined
          ? ""
          : String(value);
    } else if (field.type === "datetime") {
      const text = value === null || value === undefined ? "" : String(value);
      const parsed = text ? new Date(text) : null;
      result[field.name] =
        parsed && Number.isFinite(parsed.getTime())
          ? new Date(parsed.getTime() + 330 * 60000)
              .toISOString()
              .slice(0, 16)
          : "";
    } else {
      result[field.name] = value === null || value === undefined ? "" : String(value);
    }
  }
  return result;
}

function buildPayload(collection: AdminCollection, values: FormValues): AdminRow {
  const payload: AdminRow = {};
  for (const field of collection.fields) {
    if (field.readOnly) continue;
    const value = values[field.name];
    if (field.type === "boolean") {
      payload[field.name] = Boolean(value);
    } else if (field.type === "lines") {
      payload[field.name] = String(value ?? "")
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);
    } else if (field.type === "number") {
      const text = String(value ?? "").trim();
      if (text === "") {
        payload[field.name] = field.name === "sort_order" ? 0 : null;
      } else {
        const parsed = Number(text);
        payload[field.name] = Number.isFinite(parsed)
          ? Math.trunc(parsed)
          : field.name === "sort_order"
            ? 0
            : null;
      }
    } else if (field.type === "date") {
      const text = String(value ?? "").trim();
      payload[field.name] = text === "" ? null : text;
    } else if (field.type === "datetime") {
      const text = String(value ?? "").trim();
      const timestamp = text ? Date.parse(text + "+05:30") : NaN;
      payload[field.name] = Number.isFinite(timestamp)
        ? new Date(timestamp).toISOString()
        : null;
    } else if (field.name === "slug") {
      payload[field.name] = String(value ?? "")
        .trim()
        .toLowerCase()
        .replace(/^\/+|\/+$/g, "")
        .replace(/\s+/g, "-");
    } else {
      payload[field.name] = String(value ?? "").trim();
    }
  }
  return payload;
}

function RecordForm({
  lang,
  collection,
  row,
  onSubmit,
  onCancel,
  onDelete,
  deleting = false,
  readOnly = false,
  submitLabel,
}: {
  lang: Lang;
  collection: AdminCollection;
  row: AdminRow;
  onSubmit: (payload: AdminRow) => Promise<void>;
  onCancel?: () => void;
  onDelete?: () => Promise<void>;
  deleting?: boolean;
  readOnly?: boolean;
  submitLabel?: string;
}) {
  const [values, setValues] = useState<FormValues>(() => toFormValues(collection, row));
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const update = (name: string, value: string | boolean) => {
    setValues((current) => ({ ...current, [name]: value }));
    if (error) setError("");
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    for (const field of collection.fields) {
      if (!field.required) continue;
      const value = values[field.name];
      if (typeof value === "boolean" ? !value : !String(value).trim()) {
        setError(`Please complete the required field: ${field.label}.`);
        return;
      }
    }

    setSubmitting(true);
    try {
      const payload = buildPayload(collection, values);
      if (collection.key === "seva_requests") {
        if (String(payload.visitor_note ?? "").length > 400) throw new Error("Please shorten the message to 400 characters.");
        if (payload.status === "scheduled" && (!payload.scheduled_at ||
          (Date.parse(String(payload.scheduled_at)) !== Date.parse(String(row.scheduled_at)) && Date.parse(String(payload.scheduled_at)) <= Date.now()))) {
          throw new Error("Select a future appointment in India Standard Time.");
        }
        if (payload.status === "completed") {
          if (!row.scheduled_at || Date.parse(String(row.scheduled_at)) > Date.now())
            throw new Error("Only mark a scheduled service complete after its start time.");
          payload.scheduled_at = row.scheduled_at;
        } else if (payload.status !== "scheduled") payload.scheduled_at = null;
      }
      if (collection.key === "live_streams" && payload.published && payload.status === "scheduled" && !payload.scheduled_at) {
        throw new Error("Scheduled broadcasts require a date and time in IST.");
      }
      if (collection.key === "events" && payload.registration_open &&
          (!payload.date_iso || payload.status !== "upcoming")) {
        throw new Error("Set a confirmed date and choose Upcoming before opening registration.");
      }
      if (collection.key === "aarti_schedule") {
        if ((payload.weekday === "date") !== Boolean(payload.day)) throw new Error("Choose a date only for a one-day override.");
        if (payload.cancelled ? payload.morning || payload.evening : !payload.morning && !payload.evening)
          throw new Error("Enter at least one time, or clear both times for a cancellation.");
        if (payload.morning && payload.evening && String(payload.morning) >= String(payload.evening))
          throw new Error("Morning aarti must be before evening aarti.");
      }
      if (row.id !== undefined && row.id !== null) payload.id = row.id;
      await onSubmit(payload);
    } catch (cause) {
      setError(formatError(cause));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid gap-4 sm:grid-cols-2">
        {collection.fields.map((field) => (
          <FieldControl
            key={field.name}
            field={readOnly ? { ...field, readOnly: true } : field}
            value={values[field.name]}
            onChange={(value) => update(field.name, value)}
          />
        ))}
      </div>

      {collection.key === "live_streams" && (
        <LiveStreamPreview
          lang={lang}
          values={{
            platform: String(values.platform ?? "youtube"),
            stream_url: String(values.stream_url ?? ""),
            stream_id: String(values.stream_id ?? ""),
            title_hi: String(values.title_hi ?? ""),
            title_en: String(values.title_en ?? ""),
            thumbnail_url: String(values.thumbnail_url ?? ""),
            status: String(values.status ?? "scheduled"),
            published: Boolean(values.published),
          }}
        />
      )}

      {error && (
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-maroon/20 bg-maroon/[0.04] p-3 text-[11px] leading-5 text-maroon" role="alert">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.8} aria-hidden="true" />
          {error}
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
        <div>
          {readOnly && (
            <p className="inline-flex items-center gap-2 text-[10px] leading-5 text-muted/70">
              <LockKeyhole className="h-3 w-3" strokeWidth={1.7} aria-hidden="true" />
              You can view this record but not change it.
            </p>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={() => {
                void onDelete().catch((cause) => setError(formatError(cause)));
              }}
              disabled={deleting || submitting}
              className="inline-flex min-h-9 items-center gap-2 rounded-full border border-maroon/25 px-4 text-[10px] font-medium text-maroon transition-colors hover:bg-maroon/[0.05] disabled:opacity-60"
            >
              {deleting ? (
                <Loader2 className="h-3 w-3 animate-spin" strokeWidth={1.7} aria-hidden="true" />
              ) : (
                <Trash2 className="h-3 w-3" strokeWidth={1.7} aria-hidden="true" />
              )}
              Delete
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex min-h-10 items-center rounded-full border border-line px-5 text-[11px] font-medium text-muted transition-colors hover:border-maroon/30 hover:text-maroon"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={submitting || deleting || readOnly}
            className="inline-flex min-h-10 items-center gap-2 rounded-full bg-maroon px-5 text-[11px] font-medium text-cream transition-colors hover:bg-maroon-deep disabled:cursor-not-allowed disabled:opacity-70"
          >
            {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.7} aria-hidden="true" />}
            {submitLabel ?? "Save record"}
          </button>
        </div>
      </div>
    </form>
  );
}

function ImageUploadFieldControl({
  field,
  value,
  onChange,
}: {
  field: AdminField;
  value: string | boolean;
  onChange: (value: string | boolean) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const currentUrl = String(value ?? "");
  const hasImage = currentUrl.length > 0;
  const allowedTypes = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/avif",
  ]);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!allowedTypes.has(file.type)) {
      setError("Please select a JPEG, PNG, WebP or AVIF image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be smaller than 5 MB.");
      return;
    }
    setError("");
    setInfo("");

    // Hash before uploading so an identical image already in the media library
    // is reused instead of stored a second time.
    let hash: string | null = null;
    try {
      if (globalThis.crypto?.subtle) {
        hash = await sha256Hex(await file.arrayBuffer());
      }
    } catch {
      hash = null;
    }

    if (hash) {
      try {
        const check = await fetch("/api/admin/upload-image/check", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ hash, type: file.type }),
        });
        const result = await check.json();
        if (check.ok && result.duplicate && result.url) {
          onChange(result.url);
          setInfo(
            "This image already exists in the media library. The existing file was reused.",
          );
          event.target.value = "";
          return;
        }
      } catch {
        // The authoritative duplicate check also runs during upload.
      }
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch("/api/admin/upload-image", {
        method: "POST",
        body: formData,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Upload failed.");
      onChange(result.url);
      if (result.duplicate) {
        setInfo(
          "These exact image bytes were already stored. The existing file was reused.",
        );
      }
      event.target.value = "";
    } catch (cause) {
      setError(formatError(cause));
    } finally {
      setUploading(false);
    }
  };

  const handleClear = () => {
    onChange("");
    setInfo("");
  };

  if (field.readOnly) {
    return (
      <div className="flex flex-col gap-2">
        {hasImage ? (
          <img
            src={currentUrl}
            alt={String(field.label)}
            width={200}
            height={150}
            loading="lazy"
            decoding="async"
            className="rounded-lg border border-line object-cover"
            style={{ objectFit: "cover" }}
          />
        ) : (
          <span className="text-[10px] text-muted/60">No image</span>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {hasImage && (
        <div className="relative inline-block">
          <img
            src={currentUrl}
            alt={String(field.label)}
            width={200}
            height={150}
            loading="lazy"
            decoding="async"
            className="rounded-lg border border-line object-cover"
            style={{ objectFit: "cover" }}
          />
          <button
            type="button"
            onClick={handleClear}
            aria-label="Remove image"
            className="absolute -top-2 -right-2 h-5 w-5 rounded-full border border-line bg-cream text-[9px] text-muted transition-colors hover:bg-maroon hover:text-cream"
          >
            <X className="h-2.5 w-2.5" strokeWidth={1.7} aria-hidden="true" />
          </button>
        </div>
      )}
      <div>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          disabled={uploading}
          onChange={handleFileSelect}
          className="block w-full text-sm text-muted file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-sm file:font-medium file:bg-gold/20 file:text-gold-dark hover:file:bg-gold/40"
        />
      </div>
      {uploading && (
        <p className="flex items-center gap-2 text-[10px] text-gold-dark">
          <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.6} aria-hidden="true" />
          Checking and uploading…
        </p>
      )}
      {info && <p className="mt-1 text-[10px] leading-4 text-[#2f5c40]">{info}</p>}
      {error && <p className="mt-1 text-[10px] leading-4 text-maroon">{error}</p>}
      {field.help && (
        <span className="mt-1.5 block text-[9px] leading-4 text-muted/60">{field.help}</span>
      )}
    </div>
  );
}

function FieldControl({
  field,
  value,
  onChange,
}: {
  field: AdminField;
  value: string | boolean;
  onChange: (value: string | boolean) => void;
}) {
  const inputClass = cn(
    "min-h-10 w-full rounded-xl border border-line bg-cream px-3 text-[12px] text-ink outline-none transition-colors placeholder:text-muted/40 focus:border-gold-dark focus:ring-2 focus:ring-gold/20",
    field.readOnly && "cursor-not-allowed bg-cream-deep/60 text-muted",
  );
  const wide =
    field.wide || field.type === "textarea" || field.type === "lines";

  if (field.type === "boolean") {
    return (
      <label className={cn("flex items-start gap-3 rounded-xl border border-line bg-cream px-3 py-3", wide && "sm:col-span-2")}>
        <input
          type="checkbox"
          checked={Boolean(value)}
          disabled={field.readOnly}
          onChange={(event) => onChange(event.target.checked)}
          className="mt-0.5 h-4 w-4 accent-maroon"
        />
        <span>
          <span className="block text-[11px] font-medium text-maroon">{field.label}</span>
          {field.help && <span className="mt-0.5 block text-[10px] leading-4 text-muted/70">{field.help}</span>}
        </span>
      </label>
    );
  }

  return (
    <label className={cn("block", wide && "sm:col-span-2")}>
      <span className="mb-1.5 flex items-center gap-1 text-[10px] font-medium text-maroon">
        {field.label}
        {field.required && <span className="text-saffron-deep">*</span>}
      </span>

      {field.type === "image" ? (
        <ImageUploadFieldControl field={field} value={value} onChange={onChange} />
      ) : field.type === "textarea" || field.type === "lines" ? (
        <textarea
          value={String(value ?? "")}
          readOnly={field.readOnly}
          onChange={(event) => onChange(event.target.value)}
          rows={field.type === "lines" ? 5 : 3}
          placeholder={field.placeholder}
          className={cn(inputClass, "resize-y py-2.5 leading-6")}
        />
      ) : field.type === "select" ? (
        <select
          value={String(value ?? "")}
          disabled={field.readOnly}
          onChange={(event) => onChange(event.target.value)}
          className={inputClass}
        >
          {field.options?.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          type={
            field.type === "number"
              ? "number"
              : field.type === "time" ? "time"
              : field.type === "date"
                ? "date"
                : field.type === "datetime"
                  ? "datetime-local"
                  : field.type === "email"
                    ? "email"
                    : field.type === "url"
                      ? "url"
                      : "text"
          }
          value={String(value ?? "")}
          readOnly={field.readOnly}
          onChange={(event) => onChange(event.target.value)}
          placeholder={field.placeholder}
          className={inputClass}
        />
      )}

      {field.type !== "image" && field.help && (
        <span className="mt-1.5 block text-[9px] leading-4 text-muted/60">{field.help}</span>
      )}
    </label>
  );
}
