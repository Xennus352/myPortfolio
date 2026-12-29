import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Soe Moe Kyaw (Xennus) — Creative Full-Stack & 3D Developer",
    short_name: "SMK Studio OS",
    description:
      "Interactive MacBook Pro M6 portfolio of Soe Moe Kyaw (Xennus) — UNITECH Hackathon 2026 Champion & Full-Stack / 3D Web Developer from UCSTGO, Myanmar.",
    start_url: "/",
    display: "standalone",
    background_color: "#060911",
    theme_color: "#060911",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
