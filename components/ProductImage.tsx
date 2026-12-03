import Image from "next/image";
import styles from "./ProductImage.module.css";

export default function ProductImage({
  src,
  alt,
  className,
}: {
  src?: string | null;
  alt: string;
  className?: string;
}) {
  return (
    <div className={`${styles.frame} ${className ?? ""}`}>
      {src ? (
        <Image
          alt={alt}
          className={styles.image}
          fill
          sizes="(max-width: 480px) 100vw, (max-width: 1150px) 50vw, 25vw"
          src={src}
          unoptimized
        />
      ) : (
        <span aria-label="Sin imagen" className={styles.placeholder} role="img">
          <svg aria-hidden="true" viewBox="0 0 32 32">
            <rect x="4.5" y="5.5" width="23" height="21" rx="3" />
            <circle cx="12" cy="12.5" r="2" />
            <path d="m6 22 6-5 4 3 4-4 6 6" />
          </svg>
        </span>
      )}
    </div>
  );
}
