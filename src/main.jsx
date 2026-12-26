import React from "react";
import { createRoot } from "react-dom/client";
import AuthGate from "./AuthGate.jsx";
import "./styles.css";

class AppErrorBoundary extends React.Component {
  state={hasError:false,network:false};

  static getDerivedStateFromError(error) {
    return {hasError:true,network:navigator.onLine===false||/failed to fetch|loading chunk|dynamically imported module|importing a module|networkerror|load failed/i.test(String(error?.message))};
  }

  componentDidCatch(error,info) {
    console.error("FUTO MAPS application error:",error,info);
  }

  render() {
    if(this.state.hasError){
      return <main className="app-crash-fallback" role="alert">
        <div className="app-crash-card network-recovery">
          <strong>{this.state.network?"Poor network connection":"FUTO MAPS could not finish opening."}</strong>
          <p>{this.state.network?"Some parts of FUTO Maps could not download. Check your connection and retry.":"The app encountered a problem while starting. Retry to open it again."}</p>
          <button className="network-retry" onClick={event=>window.futoRetryNow(event.currentTarget)}>Retry</button>
        </div>
      </main>;
    }
    return this.props.children;
  }
}

function Startup(){
  React.useEffect(()=>{
    // Fonts are optional; an external font server must never delay application startup.
    if(!document.getElementById("futo-fonts")){
      const font=document.createElement("link");
      font.id="futo-fonts";font.rel="stylesheet";font.media="print";
      font.href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap";
      font.onload=()=>{font.media="all";};document.head.append(font);
    }
    const splash=document.getElementById("startup-splash");
    if(!splash)return;
    window.futoStartupReady?.();
    let returning=false;
    try{returning=localStorage.getItem("futo-maps-auth-active-v1")==="1";}catch{}
    splash.classList.add("startup-splash-ready");
    if(returning)splash.classList.add("startup-splash-fast");
    const timeout=window.setTimeout(()=>splash.remove(),returning?300:1750);
    return()=>window.clearTimeout(timeout);
  },[]);
  return <AuthGate/>;
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode><AppErrorBoundary><Startup /></AppErrorBoundary></React.StrictMode>
);

if ("serviceWorker" in navigator && import.meta.env.PROD) {
  // Never reload an already-open app when a new service worker takes control.
  // The live React screen and interactive map stay in memory until the user leaves.
  (async () => {
    try {
      const registration = await navigator.serviceWorker.register(
        import.meta.env.BASE_URL + "sw.js",
        {updateViaCache:"none"}
      );
      await registration.update();
    } catch (error) {
      console.warn("FUTO MAPS service worker:", error);
    }
  })();
}
