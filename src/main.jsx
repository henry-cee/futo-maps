import React from "react";
import { createRoot } from "react-dom/client";
import AuthGate from "./AuthGate.jsx";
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

function Startup(){
  React.useEffect(()=>{
    const splash=document.getElementById("startup-splash");
    if(!splash)return;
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
