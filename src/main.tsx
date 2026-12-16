import "allo-font";
import "@fontsource/fira-code/400.css";
import "@fontsource/fira-code/500.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { LocaleProvider } from "./i18n/locale";
import "./styles/theme.css";

// Noto Sans KR for Korean texts. Its @font-face list (~90 KB) loads after first paint, in its own
// chunk; the fonts themselves are split by Unicode range, so only glyphs a page shows download.
void import("@fontsource-variable/noto-sans-kr");

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <LocaleProvider>
      <App />
    </LocaleProvider>
  </StrictMode>,
);
