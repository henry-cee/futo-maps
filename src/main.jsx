import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./styles.css";

class AppErrorBoundary extends React.Component {
  state={hasError:false};

  static getDerivedStateFromError() {
    return {hasError:true};
  }

  componentDidCatch(error,info) {
    console.error("FUTO MAPS application error:",error,info);
  }

  render() {
    if(this.state.hasError){
      return <main className="app-crash-fallback" role="alert">
        <div className="app-crash-card">
          <strong>FUTO MAPS could not finish opening.</strong>
          <p>The app encountered a problem while starting. Reload to try again.</p>
          <button onClick={()=>window.location.reload()}>Reload FUTO MAPS</button>
        </div>
      </main>;
    }
    return this.props.children;
  }
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode><AppErrorBoundary><App /></AppErrorBoundary></React.StrictMode>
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
