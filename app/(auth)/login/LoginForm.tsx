"use client";

import { useActionState } from "react";
import { useState } from "react";
import { iniciarSesion, type EstadoLogin } from "./actions";
import styles from "./login.module.css";

const estadoInicial: EstadoLogin = {};

export default function LoginForm() {
  const [estado, action, pendiente] = useActionState(iniciarSesion, estadoInicial);
  const [mostrarClave, setMostrarClave] = useState(false);

  return (
    <form action={action} className={styles.form}>
      <div className={styles.field}>
        <label htmlFor="correo">Correo</label>
        <input
          autoComplete="username"
          id="correo"
          name="email"
          required
          type="email"
          spellCheck={false}
        />
      </div>
      <div className={styles.field}>
        <label htmlFor="contrasena">Contraseña</label>
        <div className={styles.passwordControl}>
          <input
            autoComplete="current-password"
            id="contrasena"
            name="password"
            required
            type={mostrarClave ? "text" : "password"}
          />
          <button
            aria-label={mostrarClave ? "Ocultar contraseña" : "Mostrar contraseña"}
            aria-pressed={mostrarClave}
            className={styles.passwordToggle}
            onClick={() => setMostrarClave((visible) => !visible)}
            type="button"
          >
            {mostrarClave ? (
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                <path d="M9.9 5.2A10.7 10.7 0 0 1 12 5c5.5 0 9 7 9 7a15 15 0 0 1-3.1 3.8M6.2 6.2C3.9 7.7 3 12 3 12s3.5 7 9 7a9.9 9.9 0 0 0 3-.5" />
              </svg>
            ) : (
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M3 12s3.5-7 9-7 9 7 9 7-3.5 7-9 7-9-7-9-7Z" />
                <circle cx="12" cy="12" r="2.5" />
              </svg>
            )}
          </button>
        </div>
      </div>
      {estado.error && (
        <p aria-live="polite" className={styles.error} role="alert">
          {estado.error}
        </p>
      )}
      <button aria-busy={pendiente} className={styles.submit} disabled={pendiente} type="submit">
        Entrar
      </button>
    </form>
  );
}
