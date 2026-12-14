import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./styles.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode><App /></React.StrictMode>
);

if ("serviceWorker" in navigator && import.meta.env.PROD) {
  let reloadedForWorkerUpdate = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (reloadedForWorkerUpdate) return;
    reloadedForWorkerUpdate = true;
    window.location.reload();
  });
  window.addEventListener("load", async () => {
    try {
      const registration = await navigator.serviceWorker.register(
        import.meta.env.BASE_URL + "sw.js",
        {updateViaCache:"none"}
      );
      await registration.update();
    } catch (error) {
      console.warn("FUTO MAPS service worker:", error);
    }
  });
}
