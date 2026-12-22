import "allo-font";
import "@fontsource/fira-code/400.css";
import "@fontsource/fira-code/500.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { LocaleProvider } from "./i18n/locale";
import "./styles/theme.css";

// Noto Sans KR for Korean texts and Noto Sans JP for Japanese ones. Their @font-face lists (~90 and
// ~105 KB) load after first paint, each in its own chunk; the fonts themselves are split by Unicode
// range, so only glyphs a page shows download.
void import("@fontsource-variable/noto-sans-kr");
void import("@fontsource-variable/noto-sans-jp");

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <LocaleProvider>
      <App />
    </LocaleProvider>
  </StrictMode>,
);
