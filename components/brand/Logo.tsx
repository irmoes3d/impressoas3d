import Image from "next/image";
import Link from "next/link";

interface LogoProps {
  size?: number;
  variant?: "mark" | "full";
  className?: string;
  href?: string | null;
  priority?: boolean;
}

export function Logo({
  size = 46,
  variant = "mark",
  className = "",
  href = "/",
  priority = false,
}: LogoProps) {
  const src = variant === "full" ? "/brand/logo-full.png" : "/brand/logo-mark.png";
  const image = (
    <Image
      src={src}
      alt="Irmãos 3D — Modelagem e Impressão 3D"
      width={size}
      height={size}
      preload={priority}
      className="h-auto max-w-full shrink-0 object-contain drop-shadow-[0_0_14px_rgba(69,220,19,0.22)]"
    />
  );

  if (!href) return <span className={className}>{image}</span>;

  return (
    <Link
      href={href}
      className={`inline-flex items-center transition hover:opacity-90 ${className}`}
      aria-label="Irmãos 3D — início"
    >
      {image}
    </Link>
  );
}
