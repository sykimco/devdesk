import styles from "./ui.module.css";
import type { ReactNode } from "react";
import type { NodeType, ChangeType } from "../types/models";
import {
  NODE_COLORS,
  NODE_BG,
  CHANGE_BADGE,
  METHOD_COLORS,
} from "../../styles/palette";

export function Icon({ name, size = 16 }: { name: string; size?: number }) {
  const paths: Record<string, string> = {
    dashboard: "M3 3h7v7H3V3zm0 11h7v7H3v-7zm11-11h7v7h-7V3zm0 11h7v7h-7v-7z",
    projects:
      "M3 7a2 2 0 012-2h4a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V7zm8 0a2 2 0 012-2h4a2 2 0 012 2v10a2 2 0 01-2 2h-4a2 2 0 01-2-2V7z",
    folder:
      "M3 7.5A1.5 1.5 0 0 1 4.5 6h3.8l1.7 2h9.5A1.5 1.5 0 0 1 21 9.5v8A1.5 1.5 0 0 1 19.5 19h-15A1.5 1.5 0 0 1 3 17.5v-10z",
    /* 그룹 머리말용. 안에 든 폴더와 같은 아이콘이면 계층이 안 보인다. */
    folderGroup:
      "M3 7.5A1.5 1.5 0 0 1 4.5 6h3.8l1.7 2h9.5A1.5 1.5 0 0 1 21 9.5v8A1.5 1.5 0 0 1 19.5 19h-15A1.5 1.5 0 0 1 3 17.5v-10zM3 11h18",
    sessions: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z",
    codemap: "M7 10l5 5 5-5M7 14l5 5 5-5M7 6l5 5 5-5",
    todo: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
    api: "M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
    error:
      "M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z",
    search: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z",
    play: "M5 3l14 9-14 9V3z",
    pause: "M7 4v16m10-16v16",
    stop: "M4 4h16v16H4z",
    git: "M12 3C9.27 3 7 5.27 7 8c0 2.09 1.26 3.88 3.08 4.66C9.38 15.28 7.52 17 5 17v2c3.24 0 5.79-2.03 6.73-4.85C13.27 14.84 15 13.03 15 11v-1h2V8h-2V7h-3V5h3V3h-3zm0 2v1h1v2H9.22C8.47 7.38 8 6.74 8 6c0-1.1.9-2 2-2h2z",
    plus: "M12 4v16m8-8H4",
    chevronRight: "M9 18l6-6-6-6",
    chevronDown: "M6 9l6 6 6-6",
    chevronUp: "M6 15l6-6 6 6",
    chevronLeft: "M15 18l-6-6 6-6",
    refresh:
      "M4 4v6h6M20 20v-6h-6M5.6 15a7 7 0 0011.8 2.4L20 14M18.4 9A7 7 0 006.6 6.6L4 10",
    fileOff:
      "M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8l-5-5zm0 0v5h5M4 4l16 16",
    external:
      "M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14",
    x: "M6 18L18 6M6 6l12 12",
    check: "M5 13l4 4L19 7",
    graph: "M4 20h16M4 20V8l8-4 8 4v12M8 20v-6h8v6",
    pencil: "M4 20h4L19 9a2 2 0 00-3-3L5 17v3z",
    pin: "M9 3h6a1 1 0 0 1 0 2v5l3.5 3.5V16h-13v-2.5L9 10V5a1 1 0 0 1 0-2ZM12 16v5",
    pinFilled:
      "M8.5 3a1.25 1.25 0 0 0 0 2.5h.75V10l-3.5 3.5A1.5 1.5 0 0 0 6.8 16h4.3v4.1l.9 1.4.9-1.4V16h4.3a1.5 1.5 0 0 0 1.05-2.5l-3.5-3.5V5.5h.75a1.25 1.25 0 0 0 0-2.5h-7Z",
  };
  const filled = name === "pinFilled";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke={filled ? "none" : "currentColor"}
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name] || paths.x} />
    </svg>
  );
}

// ─── Shared Components ────────────────────────────────────────────────────────

export function Badge({ type }: { type: NodeType }) {
  return (
    <span
      className={styles.nodeBadge}
      style={{
        color: NODE_COLORS[type],
        background: NODE_BG[type],
        border: `1px solid ${NODE_COLORS[type]}22`,
      }}
    >
      {type}
    </span>
  );
}

export function MethodBadge({ method }: { method: string }) {
  return (
    <span
      className={styles.methodBadge}
      style={{
        color: METHOD_COLORS[method],
        background: `${METHOD_COLORS[method]}18`,
        border: `1px solid ${METHOD_COLORS[method]}33`,
      }}
    >
      {method}
    </span>
  );
}

export function ChangeBadge({ type }: { type: ChangeType }) {
  const c = CHANGE_BADGE[type];
  return (
    <span
      className={styles.changeBadge}
      style={{ color: c.color, background: `${c.color}22` }}
    >
      {c.label}
    </span>
  );
}

export function PriorityDot({
  priority,
}: {
  priority: "high" | "medium" | "low";
}) {
  const colors = { high: "#f87171", medium: "#fbbf24", low: "#6b7280" };
  return (
    <span
      className={styles.priorityDot}
      style={{ background: colors[priority] }}
    />
  );
}

export function SectionHeader({
  title,
  action,
}: {
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className={styles.sectionHeading}>
      <h2 className={styles.sectionTitle}>{title}</h2>
      {action}
    </div>
  );
}

export function Card({
  children,
  className = "",
  onClick,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={[
        styles.cardBase,
        onClick ? styles.interactiveCard : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </div>
  );
}

export function StatTile({
  label,
  value,
  accent,
}: {
  label: string;
  value: string | number;
  accent?: string;
}) {
  return (
    <Card className={styles.statCard}>
      <p className={styles.statLabel}>{label}</p>
      <p className={styles.statValue} style={{ color: accent || "#e4e4e7" }}>
        {value}
      </p>
    </Card>
  );
}

export function EmptyState({
  message,
  hint,
}: {
  message: string;
  hint?: string;
}) {
  return (
    <div className={styles.emptyState}>
      <p className={styles.emptyStateMessage}>{message}</p>
      {hint && <p className={styles.emptyStateHint}>{hint}</p>}
    </div>
  );
}
