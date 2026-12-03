"use client";

import { useActionState } from "react";
import { iniciarSesion, type EstadoLogin } from "./actions";
import styles from "./login.module.css";

const estadoInicial: EstadoLogin = {};

export default function LoginForm() {
  const [estado, action, pendiente] = useActionState(iniciarSesion, estadoInicial);

  return (
    <form action={action} className={styles.form}>
      <label className={styles.field}>
        <span>Correo electrónico</span>
        <input
          autoComplete="email"
          autoFocus
          name="email"
          placeholder="tu@correo.com"
          required
          type="email"
        />
      </label>
      <label className={styles.field}>
        <span>Contraseña</span>
        <input
          autoComplete="current-password"
          name="password"
          placeholder="Tu contraseña"
          required
          type="password"
        />
      </label>
      {estado.error && (
        <p aria-live="polite" className={styles.error} role="alert">
          {estado.error}
        </p>
      )}
      <button className={styles.submit} disabled={pendiente} type="submit">
        {pendiente ? (
          <>
            <span aria-hidden="true" className={styles.spinner} />
            Verificando acceso...
          </>
        ) : (
          "Iniciar sesión"
        )}
      </button>
    </form>
  );
}
