"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";
import { cerrarSesion } from "@/app/actions/auth";
import ThemeToggle from "@/components/ThemeToggle";
import styles from "./AppShell.module.css";

const navegacion = [
  {
    etiqueta: "Dashboard",
    destino: "/",
    icono: "/menu-logos/dashboard.webp",
  },
  {
    etiqueta: "Productos",
    destino: "/productos",
    icono: "/menu-logos/productos.webp",
  },
  {
    etiqueta: "Por caducar",
    destino: "/caducidad",
    icono: "/menu-logos/por-caducar.webp",
  },
  {
    etiqueta: "Lista de compras",
    destino: "/compras",
    icono: "/menu-logos/lista-compras.webp",
  },
  {
    etiqueta: "Movimientos",
    destino: "/movimientos",
    icono: "/menu-logos/movimientos.webp",
  },
];

const navegacionMovil = [
  { etiqueta: "Dashboard", destino: "/", icono: "/menu-logos/dashboard.webp" },
  { etiqueta: "Productos", destino: "/productos", icono: "/menu-logos/productos.webp" },
  { etiqueta: "Caducar", destino: "/caducidad", icono: "/menu-logos/por-caducar.webp" },
  { etiqueta: "Compras", destino: "/compras", icono: "/menu-logos/lista-compras.webp" },
];

function Icono({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      className={className}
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
  caducidadCount,
}: {
  children: React.ReactNode;
  email: string;
  caducidadCount: number;
}) {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const rutaBusqueda = pathname.startsWith("/caducidad")
    ? "/caducidad"
    : pathname.startsWith("/compras")
      ? "/compras"
      : pathname.startsWith("/movimientos")
        ? "/movimientos"
        : pathname === "/"
          ? "/"
          : "/productos";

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
      <aside
        className={`${styles.sidebar} ${menuAbierto ? styles.sidebarOpen : ""}`}
        id="side-navigation"
      >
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
              <span aria-hidden="true" className={styles.navIconWrap}>
                <Image
                  alt=""
                  className={styles.navIcon}
                  height={40}
                  src={item.icono}
                  width={40}
                />
              </span>
              <span>{item.etiqueta}</span>
              {item.etiqueta === "Por caducar" && (
                <span className={styles.navCount}>{caducidadCount}</span>
              )}
            </Link>
            );
          })}
        </nav>

        <div className={styles.sidebarBottom}>
          <Link
            aria-current={pathname === "/ajustes" ? "page" : undefined}
            className={`${styles.navItem} ${pathname === "/ajustes" ? styles.navItemActive : ""}`}
            href="/ajustes"
            onClick={() => setMenuAbierto(false)}
          >
            <span aria-hidden="true" className={styles.navIconWrap}>
              <Icono className={styles.navIcon}>
                <circle cx="12" cy="12" r="3" />
                <path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.5-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.5.9l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.7Z" />
              </Icono>
            </span>
            <span>Ajustes</span>
          </Link>
          <form action={cerrarSesion}>
            <button className={styles.navItem} type="submit">
              <span aria-hidden="true" className={styles.navIconWrap}>
                <Icono className={styles.navIcon}>
                  <path d="M10 17l5-5-5-5M15 12H3M21 19V5" />
                </Icono>
              </span>
              <span>Cerrar sesión</span>
            </button>
          </form>
        </div>
      </aside>

      <div className={styles.mainArea}>
        <header className={styles.topbar}>
          <div className={styles.topbarLeft}>
            <form action={rutaBusqueda} className={styles.search} method="get" role="search">
              <Icono><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4 4" /></Icono>
              <input aria-label="Buscar por nombre o marca" defaultValue={searchParams.get("q") ?? ""} name="q" placeholder="Buscar..." type="search" />
              {pathname.startsWith("/productos") && searchParams.get("categoria") && (
                <input name="categoria" type="hidden" value={searchParams.get("categoria") ?? ""} />
              )}
              {pathname.startsWith("/movimientos") && searchParams.get("tipo") && (
                <input name="tipo" type="hidden" value={searchParams.get("tipo") ?? ""} />
              )}
            </form>
          </div>
          <div className={styles.topbarRight}>
            <ThemeToggle className={styles.iconButton} />
            <span className={styles.topbarDivider} />
            <details className={styles.profileMenu}>
              <summary aria-label="Abrir menú de cuenta" className={styles.profile}>
                <span className={styles.avatar}>{email.charAt(0).toUpperCase() || "U"}</span>
                <span className={styles.profileInfo}>
                  <strong className={styles.accountName}>Mi cuenta</strong>
                  <small>{email}</small>
                </span>
              </summary>
              <div className={styles.accountDropdown}>
                <strong className={styles.accountName}>Mi cuenta</strong>
                <span className={styles.accountEmail}>{email}</span>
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
        <div className={styles.content} id="main-content">{children}</div>
      </div>
      <nav aria-label="Navegación móvil" className={styles.mobileNav}>
        {navegacionMovil.map((item) => {
          const activo =
            pathname === item.destino ||
            (item.destino !== "/" && pathname.startsWith(`${item.destino}/`));
          return (
            <Link
              aria-current={activo ? "page" : undefined}
              className={styles.mobileNavItem}
              href={item.destino}
              key={item.destino}
              onClick={() => setMenuAbierto(false)}
            >
              <span className={styles.mobileNavIcon}>
                <Image alt="" height={28} src={item.icono} width={28} />
              </span>
              <span>{item.etiqueta}</span>
            </Link>
          );
        })}
        <button
          aria-controls="side-navigation"
          aria-expanded={menuAbierto}
          className={`${styles.mobileNavItem} ${menuAbierto ? styles.mobileNavMoreActive : ""}`}
          onClick={() => setMenuAbierto((abierto) => !abierto)}
          type="button"
        >
          <span className={styles.mobileNavIcon}>
            <Icono><path d="M4 6h16M4 12h16M4 18h16" /></Icono>
          </span>
          <span>Más</span>
        </button>
      </nav>
    </div>
  );
}
