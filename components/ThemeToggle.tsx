"use client";

import { useRef } from "react";
import styles from "./ThemeToggle.module.css";

export default function ThemeToggle({ className }: { className?: string }) {
  const tooltipRef = useRef<HTMLSpanElement>(null);

  function cambiarTema() {
    const temaActual = document.documentElement.dataset.theme;
    const nuevoTema = temaActual === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = nuevoTema;
    document.documentElement.style.colorScheme = nuevoTema;
    localStorage.setItem("tema", nuevoTema);
  }

  function mostrarTooltip(mostrar: boolean) {
    const tooltip = tooltipRef.current;
    if (!tooltip || typeof tooltip.showPopover !== "function") return;

    if (mostrar && !tooltip.matches(":popover-open")) {
      tooltip.showPopover();
    } else if (!mostrar && tooltip.matches(":popover-open")) {
      tooltip.hidePopover();
    }
  }

  return (
    <span className={styles.toggle}>
      <button
        aria-describedby="tooltip-tema"
        aria-label="Cambiar tema"
        className={`${styles.button} ${className ?? ""}`}
        onBlur={() => mostrarTooltip(false)}
        onClick={cambiarTema}
        onFocus={() => mostrarTooltip(true)}
        onPointerEnter={() => mostrarTooltip(true)}
        onPointerLeave={() => mostrarTooltip(false)}
        type="button"
      >
        <svg className={styles.sun} aria-hidden="true" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
        </svg>
        <svg className={styles.moon} aria-hidden="true" viewBox="0 0 24 24">
          <path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z" />
        </svg>
      </button>
      <span
        className={styles.tooltip}
        id="tooltip-tema"
        popover="hint"
        ref={tooltipRef}
        role="tooltip"
      >
        Cambiar tema
      </span>
    </span>
  );
}
