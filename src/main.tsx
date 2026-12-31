import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/schibsted-grotesk/index.css";
import "./ui/style.css";
import { startAnalytics } from "./analytics";
import { App } from "./ui/App";

startAnalytics();
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
