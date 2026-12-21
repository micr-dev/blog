import type { Metadata } from "next";
import type { PostThemeColors } from "@/types/post";

/*
 * Per-post favicon: the transparent pixel scythe from src/app/icon.png with
 * only the scythe body recolored to the post's accent color.
 *
 * Non-post pages keep the default file-based icons (src/app/favicon.ico and
 * src/app/icon.png). Post pages override `icons` through generateMetadata, so
 * Next.js swaps the <link rel="icon"> on SSR and on client-side navigations.
 * Next.js still prepends /favicon.ico (sizes="48x48"); browsers pick the SVG
 * anyway: Firefox always prefers SVG icons, and Chromium scores a size-less
 * icon 1.0 against roughly 0.16 for a 48px icon at its 16/32px targets.
 * Browsers without SVG favicon support fall back to /favicon.ico.
 */

/*
 * Pixel paths for the scythe on its 97x97 cell grid (each cell is 10x10 px in
 * the 970px src/app/icon.png). Runs of same-color cells are merged into
 * rectangles. SILHOUETTE covers every opaque cell (outline + fill) and FILL
 * covers only the colored cells, so painting FILL over SILHOUETTE reproduces
 * the original outlined sprite. Regenerate both if icon.png changes (sample one
 * pixel per 10px cell: transparent, #050404 outline, or #df7dcd fill).
 */
const SCYTHE_SILHOUETTE_PATH =
  "M68 3h4v1h-4zM68 4h5v1h-5zM67 5h7v1h-7zM66 6h8v2h-8zM65 8h11v1h-11zM64 9h13v1h-13zM63 10h15v1h-15zM63 11h16v1h-16zM62 12h18v1h-18zM61 13h20v1h-20zM61 14h21v1h-21zM60 15h23v1h-23zM59 16h25v1h-25zM58 17h27v1h-27zM57 18h28v1h-28zM57 19h29v1h-29zM56 20h31v1h-31zM55 21h32v1h-32zM55 22h33v2h-33zM54 24h8v1h-8zM63 24h26v1h-26zM53 25h9v2h-9zM66 25h23v1h-23zM67 26h23v1h-23zM52 27h7v1h-7zM68 27h22v1h-22zM51 28h7v1h-7zM69 28h22v1h-22zM50 29h7v1h-7zM70 29h21v2h-21zM50 30h6v1h-6zM49 31h7v1h-7zM71 31h21v1h-21zM48 32h7v1h-7zM72 32h20v1h-20zM47 33h7v1h-7zM74 33h18v2h-18zM47 34h6v1h-6zM46 35h7v1h-7zM75 35h18v2h-18zM45 36h7v1h-7zM44 37h7v1h-7zM76 37h17v3h-17zM44 38h6v1h-6zM43 39h7v1h-7zM42 40h7v1h-7zM77 40h16v3h-16zM41 41h7v1h-7zM41 42h6v1h-6zM40 43h7v1h-7zM78 43h15v1h-15zM39 44h7v1h-7zM78 44h3v2h-3zM82 44h11v2h-11zM38 45h7v1h-7zM38 46h6v1h-6zM79 46h1v1h-1zM83 46h9v5h-9zM37 47h7v1h-7zM36 48h7v1h-7zM35 49h7v1h-7zM35 50h6v1h-6zM34 51h6v1h-6zM83 51h8v1h-8zM33 52h7v1h-7zM84 52h7v2h-7zM32 53h7v1h-7zM31 54h7v1h-7zM84 54h6v3h-6zM31 55h6v1h-6zM30 56h6v1h-6zM29 57h7v1h-7zM84 57h5v2h-5zM28 58h7v1h-7zM28 59h6v1h-6zM84 59h4v3h-4zM27 60h7v1h-7zM26 61h7v1h-7zM25 62h7v1h-7zM84 62h3v2h-3zM25 63h6v1h-6zM24 64h6v1h-6zM84 64h2v1h-2zM23 65h7v1h-7zM84 65h1v1h-1zM22 66h7v1h-7zM22 67h6v1h-6zM21 68h6v1h-6zM20 69h7v1h-7zM19 70h7v1h-7zM18 71h7v1h-7zM18 72h6v1h-6zM17 73h6v1h-6zM16 74h7v1h-7zM15 75h7v1h-7zM15 76h6v1h-6zM14 77h6v1h-6zM13 78h7v1h-7zM12 79h7v1h-7zM11 80h7v1h-7zM11 81h6v1h-6zM10 82h6v1h-6zM9 83h7v1h-7zM8 84h7v1h-7zM7 85h7v1h-7zM7 86h6v1h-6zM6 87h7v1h-7zM6 88h6v1h-6zM5 89h6v1h-6zM5 90h5v1h-5zM4 91h5v1h-5zM4 92h3v1h-3z";
const SCYTHE_FILL_PATH =
  "M69 4h3v1h-3zM69 5h4v1h-4zM67 6h6v2h-6zM66 8h7v1h-7zM65 9h7v1h-7zM74 9h2v1h-2zM64 10h8v1h-8zM73 10h4v1h-4zM64 11h7v1h-7zM72 11h6v1h-6zM63 12h7v1h-7zM71 12h8v1h-8zM62 13h7v2h-7zM70 13h10v1h-10zM70 14h11v1h-11zM61 15h7v1h-7zM69 15h13v1h-13zM60 16h7v1h-7zM68 16h15v1h-15zM59 17h8v1h-8zM68 17h16v1h-16zM58 18h8v1h-8zM67 18h17v1h-17zM58 19h7v1h-7zM66 19h19v1h-19zM57 20h7v1h-7zM65 20h21v2h-21zM56 21h8v1h-8zM57 22h6v1h-6zM64 22h23v1h-23zM56 23h1v1h-1zM58 23h4v1h-4zM63 23h24v1h-24zM55 24h3v1h-3zM59 24h2v1h-2zM66 24h22v1h-22zM54 25h5v2h-5zM60 25h1v1h-1zM67 25h21v1h-21zM68 26h21v1h-21zM53 27h5v1h-5zM69 27h20v1h-20zM52 28h5v1h-5zM70 28h20v1h-20zM51 29h5v1h-5zM71 29h19v2h-19zM51 30h4v1h-4zM50 31h5v1h-5zM72 31h19v1h-19zM49 32h5v1h-5zM74 32h17v1h-17zM48 33h5v1h-5zM75 33h16v2h-16zM48 34h4v1h-4zM47 35h5v1h-5zM76 35h16v2h-16zM46 36h5v1h-5zM45 37h5v1h-5zM77 37h15v3h-15zM45 38h4v1h-4zM44 39h5v1h-5zM43 40h5v1h-5zM78 40h14v3h-14zM42 41h5v1h-5zM42 42h4v1h-4zM41 43h5v1h-5zM79 43h2v1h-2zM83 43h9v3h-9zM40 44h5v1h-5zM79 44h1v2h-1zM39 45h5v1h-5zM39 46h4v1h-4zM84 46h7v5h-7zM38 47h5v1h-5zM37 48h5v1h-5zM36 49h5v1h-5zM36 50h4v1h-4zM35 51h4v1h-4zM84 51h6v1h-6zM34 52h5v1h-5zM85 52h5v2h-5zM33 53h5v1h-5zM32 54h5v1h-5zM85 54h4v3h-4zM32 55h4v1h-4zM31 56h4v1h-4zM30 57h5v1h-5zM85 57h3v2h-3zM29 58h5v1h-5zM29 59h4v1h-4zM85 59h2v3h-2zM28 60h5v1h-5zM27 61h5v1h-5zM26 62h5v1h-5zM85 62h1v2h-1zM26 63h4v1h-4zM25 64h4v1h-4zM24 65h5v1h-5zM23 66h5v1h-5zM23 67h4v1h-4zM22 68h4v1h-4zM21 69h5v1h-5zM20 70h5v1h-5zM19 71h5v1h-5zM19 72h4v1h-4zM18 73h4v1h-4zM17 74h5v1h-5zM16 75h5v1h-5zM16 76h4v1h-4zM15 77h4v1h-4zM14 78h5v1h-5zM13 79h5v1h-5zM12 80h5v1h-5zM12 81h4v1h-4zM11 82h4v1h-4zM10 83h5v1h-5zM9 84h5v1h-5zM8 85h5v1h-5zM8 86h4v1h-4zM7 87h5v1h-5zM7 88h4v1h-4zM6 89h4v1h-4zM6 90h3v1h-3zM5 91h2v1h-2z";

/** Outline color sampled from icon.png. */
const SCYTHE_OUTLINE_COLOR = "#050404";

/** Build the transparent themed favicon SVG markup for a post. */
export function getPostFaviconSvg(colors: PostThemeColors): string {
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 97 97">`,
    `<path fill="${SCYTHE_OUTLINE_COLOR}" d="${SCYTHE_SILHOUETTE_PATH}"/>`,
    `<path fill="${colors.accent}" d="${SCYTHE_FILL_PATH}"/>`,
    "</svg>",
  ].join("");
}

/**
 * Metadata `icons` for a post page. A data URI keeps the icon inline with the
 * statically generated page (allowed by the `img-src data:` CSP directive) and
 * gives every theme a distinct URL, so browsers never reuse a cached icon from
 * another post. Setting `icons` drops Next.js's file-based apple-icon for the
 * page, so it is re-declared here.
 */
export function getPostIcons(colors: PostThemeColors): NonNullable<Metadata["icons"]> {
  return {
    icon: {
      url: `data:image/svg+xml,${encodeURIComponent(getPostFaviconSvg(colors))}`,
      type: "image/svg+xml",
    },
    apple: "/apple-icon.png",
  };
}
