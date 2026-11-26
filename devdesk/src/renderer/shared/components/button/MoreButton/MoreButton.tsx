import styles from "./MoreButton.module.css";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export type MoreButtonAction = {
  label: string;
  onClick: () => void;
  destructive?: boolean;
};

type MoreButtonProps = {
  label: string;
  actions: MoreButtonAction[];
};

export function MoreButton({ label, actions }: MoreButtonProps) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ top: 0, right: 0 });
  const menuRef = useRef<HTMLDivElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: PointerEvent) => {
      if (
        !menuRef.current?.contains(event.target as Node) &&
        !popupRef.current?.contains(event.target as Node)
      )
        setOpen(false);
    };
    const closeEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeEscape);
    window.addEventListener("scroll", closeEscapeOnScroll, true);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeEscape);
      window.removeEventListener("scroll", closeEscapeOnScroll, true);
    };
  }, [open]);

  function closeEscapeOnScroll() {
    setOpen(false);
  }

  return (
    <div className={styles.wrapper} ref={menuRef}>
      <button
        type="button"
        className={styles.button}
        aria-label={label}
        aria-expanded={open}
        aria-haspopup="menu"
        title={label}
        onClick={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          setPosition({
            top: rect.bottom + 4,
            right: window.innerWidth - rect.right,
          });
          setOpen((current) => !current);
        }}
      >
        ⋮
      </button>
      {open &&
        createPortal(
          <div
            className={styles.menu}
            ref={popupRef}
            role="menu"
            aria-label={label}
            style={position}
          >
            {actions.map((action) => (
              <button
                key={action.label}
                type="button"
                role="menuitem"
                className={action.destructive ? styles.destructive : undefined}
                onClick={() => {
                  setOpen(false);
                  action.onClick();
                }}
              >
                {action.label}
              </button>
            ))}
          </div>,
          document.body,
        )}
    </div>
  );
}
