"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cerrarSesion } from "@/app/actions/auth";
import ThemeToggle from "@/components/ThemeToggle";
import styles from "./AppShell.module.css";

const navegacion = [
  {
    etiqueta: "Dashboard",
    destino: "/",
    icono: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="5" rx="1.5" />
        <rect x="14" y="12" width="7" height="9" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
      </>
    ),
  },
  {
    etiqueta: "Productos",
    destino: "/productos",
    icono: (
      <>
        <path d="m4 7 8-4 8 4-8 4-8-4Z" />
        <path d="M4 12l8 4 8-4M4 17l8 4 8-4M12 11v5" />
      </>
    ),
  },
  {
    etiqueta: "Por caducar",
    destino: "/caducidad",
    icono: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
  },
  {
    etiqueta: "Lista de compras",
    destino: "/compras",
    icono: (
      <>
        <path d="M5 8h14l1 12H4L5 8Z" />
        <path d="M9 8V6a3 3 0 0 1 6 0v2M8 12h.01M16 12h.01" />
      </>
    ),
  },
  {
    etiqueta: "Movimientos",
    destino: "/movimientos",
    icono: (
      <>
        <path d="M4 7h15l-3-3M20 17H5l3 3" />
        <path d="M19 7a7 7 0 0 1 0 10M5 17A7 7 0 0 1 5 7" />
      </>
    ),
  },
];

function Icono({ children }: { children: React.ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
    >
      {children}
    </svg>
  );
}

export default function AppShell({
  children,
  email,
}: {
  children: React.ReactNode;
  email: string;
}) {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const pathname = usePathname();

  return (
    <div className={styles.shell}>
      {menuAbierto && (
        <button
          aria-label="Cerrar menú"
          className={styles.scrim}
          onClick={() => setMenuAbierto(false)}
          type="button"
        />
      )}
      <aside className={`${styles.sidebar} ${menuAbierto ? styles.sidebarOpen : ""}`}>
        <div className={styles.brand}>
          <Link className={styles.brandLink} href="/" onClick={() => setMenuAbierto(false)}>
            <Image
              alt=""
              className={styles.brandMark}
              height={44}
              priority
              src="/logoweb.png"
              width={44}
            />
            <span className={styles.brandText}>Arciniega</span>
          </Link>
          <button
            aria-label="Cerrar navegación"
            className={styles.mobileClose}
            onClick={(event) => {
              event.preventDefault();
              setMenuAbierto(false);
            }}
            type="button"
          >
            <Icono><path d="m18 6-12 12M6 6l12 12" /></Icono>
          </button>
        </div>

        <p className={styles.navCaption}>MENÚ</p>
        <nav className={styles.navigation} aria-label="Navegación principal">
          {navegacion.map((item) => {
            const activo =
              pathname === item.destino ||
              (item.destino !== "/" && pathname.startsWith(`${item.destino}/`));

            return (
            <Link
              aria-current={activo ? "page" : undefined}
              className={`${styles.navItem} ${activo ? styles.navItemActive : ""}`}
              href={item.destino}
              key={item.etiqueta}
              onClick={() => setMenuAbierto(false)}
            >
              <Icono>{item.icono}</Icono>
              <span>{item.etiqueta}</span>
              {item.etiqueta === "Por caducar" && <span className={styles.navCount}>2</span>}
            </Link>
            );
          })}
        </nav>

        <div className={styles.sidebarBottom}>
          <div className={styles.storageCard}>
            <span className={styles.storageIcon}>
              <Icono><path d="M4 7h16v13H4zM8 7V4h8v3M8 12h8" /></Icono>
            </span>
            <span>
              <strong>Tu espacio privado</strong>
              <small>Solo tú puedes verlo</small>
            </span>
            <span className={styles.secureDot} />
          </div>
          <Link
            aria-current={pathname === "/ajustes" ? "page" : undefined}
            className={`${styles.navItem} ${pathname === "/ajustes" ? styles.navItemActive : ""}`}
            href="/ajustes"
            onClick={() => setMenuAbierto(false)}
          >
            <Icono>
              <circle cx="12" cy="12" r="3" />
              <path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.5-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.5.9l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.7Z" />
            </Icono>
            <span>Ajustes</span>
          </Link>
          <form action={cerrarSesion}>
            <button className={styles.navItem} type="submit">
              <Icono><path d="M10 17l5-5-5-5M15 12H3M21 19V5" /></Icono>
              <span>Cerrar sesión</span>
            </button>
          </form>
          <div className={styles.sidebarFoot}>INVENTARIO PERSONAL <span>·</span> 2026</div>
        </div>
      </aside>

      <div className={styles.mainArea}>
        <header className={styles.topbar}>
          <div className={styles.topbarLeft}>
            <button
              aria-label="Abrir navegación"
              className={styles.menuButton}
              onClick={() => setMenuAbierto(true)}
              type="button"
            >
              <Icono><path d="M4 6h16M4 12h16M4 18h16" /></Icono>
            </button>
            <form action="/productos" className={styles.search} method="get">
              <Icono><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4 4" /></Icono>
              <input aria-label="Buscar por nombre o marca" name="q" placeholder="Buscar por nombre o marca..." type="search" />
              <kbd>⌘ K</kbd>
            </form>
          </div>
          <div className={styles.topbarRight}>
            <ThemeToggle className={styles.iconButton} />
            <span className={styles.topbarDivider} />
            <details className={styles.profileMenu}>
              <summary aria-label="Abrir menú de cuenta" className={styles.profile}>
                <span className={styles.avatar}>{email.charAt(0).toUpperCase() || "U"}</span>
                <span className={styles.profileInfo}>
                  <strong>Mi cuenta</strong>
                  <small>Inventario privado</small>
                </span>
                <Icono><path d="m7 10 5 5 5-5" /></Icono>
              </summary>
              <div className={styles.accountDropdown}>
                <span className={styles.accountLabel}>Sesión iniciada como</span>
                <strong className={styles.accountEmail}>{email}</strong>
                <form action={cerrarSesion}>
                  <button className={styles.logoutButton} type="submit">
                    <Icono><path d="M10 17l5-5-5-5M15 12H3M21 19V5" /></Icono>
                    Cerrar sesión
                  </button>
                </form>
              </div>
            </details>
          </div>
        </header>
        <div className={styles.content}>{children}</div>
      </div>
    </div>
  );
}
