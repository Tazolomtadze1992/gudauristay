import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Home-screen icon on iPhones and iPads: the logo mark on white (iOS rounds the corners itself). */
export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#ffffff",
      }}
    >
      <svg width="136" height="53" viewBox="0 0 214 83">
        <path
          fill="#035E82"
          d="M78.6157 0L130.394 54.3582C137.151 61.44 150.306 74.4932 155.976 81.7625C105.524 82.8952 50.8845 81.8 0 81.905L78.6157 0Z"
        />
        <path
          fill="#05A8E9"
          d="M159.022 27.6816C177.337 44.4332 195.495 64.2906 213.292 81.7249C195.015 81.8674 174.15 82.2574 155.977 81.7623C150.307 74.493 137.152 61.4398 130.395 54.3581C139.86 45.3859 149.407 36.4963 159.022 27.6816Z"
        />
      </svg>
    </div>,
    size,
  );
}
