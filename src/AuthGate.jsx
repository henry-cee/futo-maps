import {lazy,Suspense,useEffect,useRef,useState} from "react";
import {Compass,LogOut,Mail,Camera,ArrowLeft,ShieldCheck,House,MapPin} from "lucide-react";
import {onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,signInWithPopup,GoogleAuthProvider,sendEmailVerification,sendPasswordResetEmail,signOut,updateProfile,reload,getIdTokenResult} from "firebase/auth";
import {doc,onSnapshot,setDoc,serverTimestamp,getDocFromServer,deleteDoc} from "firebase/firestore";
import {auth,db,persistenceReady} from "./lib/firebase.js";
import {getDeviceId,classifySession,processAvatar} from "./lib/accountSession.js";
import {normalizeHomePoint} from "./lib/homeLocation.js";
import AccountAvatar from "./components/AccountAvatar.jsx";
import "./auth.css";
let mapImport;
const loadMap=()=>mapImport||(mapImport=import("./App.jsx"));
const MapApp=lazy(loadMap);
const ACTIVE_HINT="futo-maps-auth-active-v1";
const hint=(active)=>{try{if(active)localStorage.setItem(ACTIVE_HINT,"1");else localStorage.removeItem(ACTIVE_HINT);}catch{}};
function OpeningScreen({slow=false,message,onSignOut}){
  // Also used by Suspense while the lazily loaded map bundle is in flight.
  const [timedOut,setTimedOut]=useState(()=>navigator.onLine===false);
  useEffect(()=>{
    const timer=window.setTimeout(()=>setTimedOut(true),8000);
    const offline=()=>setTimedOut(true);
    window.addEventListener("offline",offline);
    return()=>{clearTimeout(timer);window.removeEventListener("offline",offline);};
  },[]);
  const failed=slow||timedOut;
  return <main className="auth-opening" aria-label="Opening FUTO Maps"><Brand/>{!failed&&<div className="auth-loader" role="status" aria-label="Loading FUTO Maps"/>}{failed&&<div className="auth-opening-help network-recovery" role="alert"><strong>{message&&/authorized|sign in again/i.test(message)?"Unable to open account":"Poor network connection"}</strong><p>{message||"FUTO Maps is taking too long to load. Check your connection and retry."}</p><button className="network-retry" onClick={event=>window.futoRetryNow(event.currentTarget)}>Retry</button>{onSignOut&&<button className="auth-link" onClick={onSignOut}>Sign out</button>}</div>}</main>;
}

const errorText=error=>{
 const code=error?.code;
 return ({
  "auth/invalid-credential":"Incorrect email or password.",
  "auth/email-already-in-use":"This email already has an account. Sign in instead.",
  "auth/weak-password":"Use a password with at least 6 characters.",
  "auth/invalid-email":"Enter a valid email address.",
  "auth/popup-blocked":"Allow pop-ups or open FUTO Maps in your browser, then try again.",
  "auth/popup-closed-by-user":"Google sign-in was cancelled.",
  "auth/operation-not-allowed":"This sign-in method is not available yet.",
  "auth/network-request-failed":"Check your connection and try again.",
  "auth/too-many-requests":"Too many attempts. Wait a moment and try again.",
  "permission-denied":"Your session is no longer authorized. Sign in again."
 })[code] || (code?"Could not complete the request. Check your connection and try again.":error?.message||"Something went wrong. Try again.");
};
function Brand(){return <div className="auth-brand"><div className="auth-mark"><Compass size={27}/></div><div><strong>FUTO MAPS</strong><small>Explore Every Corner</small></div></div>}
function GoogleIcon(){return <svg viewBox="0 0 48 48" width="21" height="21" aria-hidden="true"><path fill="#4285F4" d="M43.6 20.5H24v7.2h11.2a9.6 9.6 0 0 1-4.2 6.3v5.2h6.8c4-3.7 6.3-9.1 6.3-15.5 0-1.1-.2-2.2-.5-3.2z"/><path fill="#34A853" d="M24 44c5.4 0 10-1.8 13.3-4.8L30.5 34c-1.9 1.3-4.2 2-6.5 2-5.2 0-9.6-3.5-11.2-8.3h-7v5.4A20 20 0 0 0 24 44z"/><path fill="#FBBC05" d="M12.8 27.7a12 12 0 0 1 0-7.4v-5.4h-7a20 20 0 0 0 0 18.2z"/><path fill="#EA4335" d="M24 12c2.9 0 5.5 1 7.5 2.9l5.9-5.8A20 20 0 0 0 5.8 14.9l7 5.4C14.4 15.5 18.8 12 24 12z"/></svg>}
function Screen({children}){return <main className="auth-screen"><section className="auth-card"><Brand/>{children}</section></main>}

export default function AuthGate(){
 const [user,setUser]=useState(undefined);
 const [phase,setPhase]=useState("checking");
 const [attempt,setAttempt]=useState(0);
 const [message,setMessage]=useState("");
 const [busy,setBusy]=useState(false);
 const [mode,setMode]=useState("signin");
 const [email,setEmail]=useState("");
 const [password,setPassword]=useState("");
 const [name,setName]=useState("");
 const [avatar,setAvatar]=useState("");
 const [accountOpen,setAccountOpen]=useState(false);
 const [mapMounted,setMapMounted]=useState(false);
 const [homeRecord,setHomeRecord]=useState(null);
 const [homeAttempt,setHomeAttempt]=useState(0);
 const [homePicking,setHomePicking]=useState(false);
 const [homeDraft,setHomeDraft]=useState(null);
 const [homeBusy,setHomeBusy]=useState(false);
 const [homeError,setHomeError]=useState("");
 const [homeMessage,setHomeMessage]=useState("");
 const [homeRemoveConfirm,setHomeRemoveConfirm]=useState(false);
 const homeWrite=useRef(false);
 const home=homeRecord&&homeRecord.uid===user?.uid?homeRecord.point:null;
 const homeStatus=homeRecord&&homeRecord.uid===user?.uid?homeRecord.status:"loading";
 const activeUid=phase==="active"?user?.uid:null;
 // Home data is fetched only after the authenticated session has been confirmed.
 // It is held in account-scoped memory, never in localStorage or the shared map catalogue.
 useEffect(()=>{
   if(!activeUid)return;
   let disposed=false;
   const uid=activeUid;
   const unsubscribe=onSnapshot(doc(db,"homes",uid),{includeMetadataChanges:true},snapshot=>{
     if(disposed||snapshot.metadata.fromCache||snapshot.metadata.hasPendingWrites)return;
     setHomeRecord({uid,status:"ready",point:normalizeHomePoint(snapshot.data())});
   },()=>{if(!disposed)setHomeRecord({uid,status:"error",point:null});});
   return()=>{disposed=true;unsubscribe();};
 },[activeUid,homeAttempt]);
 useEffect(()=>{
   setHomePicking(false);setHomeDraft(null);setHomeError("");setHomeMessage("");setHomeRemoveConfirm(false);setHomeRecord(null);
 },[user?.uid]);
 const retryHome=()=>{setHomeRecord(null);setHomeAttempt(n=>n+1);};
 const beginHomePick=()=>{
   if(homeStatus!=="ready"||homeBusy)return;
   setHomeError("");setHomeMessage("");setHomeDraft(home);setHomePicking(true);setAccountOpen(false);setHomeRemoveConfirm(false);
 };
 const cancelHomePick=()=>{
   if(homeWrite.current)return;
   setHomePicking(false);setHomeDraft(null);setHomeError("");setAccountOpen(true);
 };
 const selectHomePoint=point=>{
   if(homeWrite.current)return;
   const normalized=normalizeHomePoint(point);
   if(!normalized){setHomeError("Choose a point inside FUTO or the nearby mapped communities.");return;}
   setHomeDraft(normalized);setHomeError("");
 };
 const writeHome=async(remove=false)=>{
   if(homeWrite.current||!activeUid||auth.currentUser?.uid!==activeUid)return;
   const point=normalizeHomePoint(homeDraft);
   if(!remove&&!point){setHomeError("Tap the map to select your Home first.");return;}
   if(!navigator.onLine){setHomeError("Connect to the internet to save your changes.");return;}
   const uid=activeUid;
   homeWrite.current=true;setHomeBusy(true);setHomeError("");setHomeMessage("");
   try{
     const reference=doc(db,"homes",uid);
     if(remove)await deleteDoc(reference);
     else await setDoc(reference,{...point,updatedAt:serverTimestamp()});
     if(auth.currentUser?.uid!==uid)return;
     setHomeRecord({uid,status:"ready",point:remove?null:point});
     setHomePicking(false);setHomeDraft(null);setHomeRemoveConfirm(false);setAccountOpen(true);
     setHomeMessage(remove?"Home removed.":"Home location saved.");
   }catch(error){if(auth.currentUser?.uid===uid)setHomeError(errorText(error));}
   finally{homeWrite.current=false;setHomeBusy(false);}
 };
 useEffect(()=>{
   if(!homePicking)return;
   const key=e=>{if(e.key==="Escape")cancelHomePick();};
   window.addEventListener("keydown",key);return()=>window.removeEventListener("keydown",key);
 },[homePicking]);
 const [slowOpening,setSlowOpening]=useState(false);
 const [confirmSignOut,setConfirmSignOut]=useState(false);
 useEffect(()=>{if(phase!=="checking"){setSlowOpening(false);return;}const timer=setTimeout(()=>setSlowOpening(true),8000);return()=>clearTimeout(timer);},[phase,attempt]);
 const action=useRef(false),claim=useRef(false),sessionRef=useRef(null);
 const openAccount=()=>{setMessage("");setAccountOpen(true);};
 useEffect(()=>{if(!accountOpen)return;const key=e=>{if(e.key==="Escape")setAccountOpen(false);};window.addEventListener("keydown",key);return()=>window.removeEventListener("keydown",key);},[accountOpen]);
 useEffect(()=>{
   let disposed=false,unsub=()=>{};
   persistenceReady.then(()=>{if(!disposed)unsub=onAuthStateChanged(auth,next=>{
      if(action.current)return;
      claim.current=false;
      setUser(next);setAttempt(n=>n+1);
      if(!next){hint(false);setPhase("signedout");setMapMounted(false);setAccountOpen(false);setAvatar("");}
      else {if(next.emailVerified)loadMap().catch(()=>{});setPhase(next.emailVerified?"checking":"verify");}
   });}).catch(e=>{setMessage(errorText(e));setUser(null);setPhase("signedout");});
   return()=>{disposed=true;unsub();};
 },[]);
 useEffect(()=>{
   if(!user||!user.emailVerified)return;
   let cancelled=false,unsub=()=>{},profileUnsub=()=>{},sessionVersion=0,serverConfirmed=false;
   const shouldClaim=claim.current;claim.current=false;
   const lock=()=>{serverConfirmed=false;if(!cancelled)setPhase("checking");};
   const displaced=async()=>{
     if(cancelled)return;
     hint(false);setPhase("signedout");setMapMounted(false);setAccountOpen(false);setConfirmSignOut(false);setAvatar("");
     setMessage("You signed in on another device or browser. Sign in again to use FUTO Maps here.");
     await signOut(auth); 
   };
   async function start(){
     try{
       const deviceId=getDeviceId();
       // A restored user already has a valid cached ID token. Avoid an unnecessary
       // network refresh; Firebase refreshes an expired token automatically.
       loadMap().catch(()=>{});
       const authTime=Number((await getIdTokenResult(user)).claims.auth_time);
       if(cancelled)return;
       const reference=doc(db,"sessions",user.uid);
       sessionRef.current=reference;
       let profileListening=false;
       const activate=()=>{
         if(cancelled)return;
         serverConfirmed=true;hint(true);setPhase("active");setMapMounted(true);
         if(!profileListening){
           profileListening=true;
           profileUnsub=onSnapshot(doc(db,"profiles",user.uid),snap=>{if(!cancelled)setAvatar(snap.data()?.avatarDataUrl||"");},()=>{});
         }
       };
       // An acknowledged server write has already authenticated the new session.
       // Open immediately instead of waiting for a second round trip.
       if(shouldClaim){await setDoc(reference,{deviceId,authTime,updatedAt:serverTimestamp()});if(cancelled)return;activate();}
       if(cancelled)return;
       const evaluate=async(snapshot)=>{
         if(cancelled)return;
         const status=classifySession(snapshot,deviceId,authTime);
         if(status==="checking"){if(!serverConfirmed||!navigator.onLine)lock();return;}
         if(status==="displaced"){await displaced();return;}
         activate();
       };
       unsub=onSnapshot(reference,{includeMetadataChanges:true},evaluate,err=>{if(!cancelled){lock();setMessage(errorText(err));}});
       const verify=async()=>{
         if(cancelled)return;
         const version=++sessionVersion;
         // Foreground/resume checks are silent while an already-confirmed
         // session stays online. An offline or never-verified session remains locked.
         if(!serverConfirmed||!navigator.onLine)lock();
         try{const snapshot=await getDocFromServer(reference);if(!cancelled&&version===sessionVersion)await evaluate(snapshot);}
         catch{if(!cancelled&&version===sessionVersion&&!serverConfirmed)lock();}
       };
       sessionRef.current={verify,lock};
     }catch(err){
       if(!cancelled){if(shouldClaim)claim.current=true;setPhase("checking");setMessage(errorText(err));}
     }
   }
   start();
   const online=()=>sessionRef.current?.verify?.();
   const offline=()=>{sessionVersion++;lock();};
   const resumed=()=>{if(document.visibilityState==="visible")online();};
   window.addEventListener("online",online);window.addEventListener("offline",offline);
   document.addEventListener("visibilitychange",resumed);
   return()=>{cancelled=true;unsub();profileUnsub();sessionRef.current=null;window.removeEventListener("online",online);window.removeEventListener("offline",offline);document.removeEventListener("visibilitychange",resumed);};
 },[user,attempt]);
 async function run(fn){
   if(action.current)return;
   action.current=true;setBusy(true);setMessage("");
   try{await persistenceReady;await fn();}catch(error){setMessage(errorText(error));}
   finally{action.current=false;setBusy(false);}
 }
 function proceed(next,claimSession){
   claim.current=claimSession;
   if(next.emailVerified)loadMap().catch(()=>{});
   setUser(next);setAttempt(n=>n+1);setPhase(next.emailVerified?"checking":"verify");setPassword("");
 }
 const submit=event=>{
   event.preventDefault();
   run(async()=>{
      if(mode==="reset"){await sendPasswordResetEmail(auth,email.trim());setMessage("If that account exists, a password reset email has been sent.");setMode("signin");return;}
      if(mode==="signup"){
        const {user:next}=await createUserWithEmailAndPassword(auth,email.trim(),password);
        proceed(next,false);
        if(name.trim())await updateProfile(next,{displayName:name.trim()});
        await sendEmailVerification(next);
        setMessage("Verification email sent. Check your inbox and spam folder.");
      }else{
        const {user:next}=await signInWithEmailAndPassword(auth,email.trim(),password);
        proceed(next,next.emailVerified);
      }
   });
 };
 const google=()=>run(async()=>{const provider=new GoogleAuthProvider();provider.setCustomParameters({prompt:"select_account"});const result=await signInWithPopup(auth,provider);proceed(result.user,result.user.emailVerified);});
 const logout=()=>run(async()=>{hint(false);setConfirmSignOut(false);setMapMounted(false);setAccountOpen(false);setPhase("signedout");await signOut(auth);setUser(null);setAvatar("");setMessage("");});
 const requestSignOut=()=>setConfirmSignOut(true);
 const confirmation=confirmSignOut&&<div className="signout-overlay"><section className="signout-dialog" role="alertdialog" aria-modal="true" aria-labelledby="signout-title"><h2 id="signout-title">Sign out?</h2><p>You'll need to sign in again to use FUTO Maps.</p><div className="signout-actions"><button className="auth-secondary" onClick={()=>setConfirmSignOut(false)}>Cancel</button><button className="auth-danger" disabled={busy} onClick={logout}>Sign out</button></div></section></div>;
 const verify=()=>run(async()=>{await reload(user);if(!user.emailVerified){setMessage("Your email is not verified yet. Open the verification link, then try again.");return;}await user.getIdToken(true);proceed(user,true);});
 const resend=()=>run(async()=>{await sendEmailVerification(user);setMessage("A new verification email has been sent.");});
 async function changeAvatar(event){
   const file=event.target.files?.[0];event.target.value="";
   if(!file)return;
   await run(async()=>{const data=await processAvatar(file);await setDoc(doc(db,"profiles",user.uid),{avatarDataUrl:data,updatedAt:serverTimestamp()});setAvatar(data);setMessage("Profile picture updated.");});
 }
 const account=user?{displayName:user.displayName,email:user.email,photoURL:user.photoURL,avatar,home,homeStatus}:null;
 if(user===undefined)return <OpeningScreen slow={slowOpening} message={message}/>;
 if(phase==="verify"&&user)return <><Screen><Mail className="auth-feature-icon" size={35}/><h1>Verify your email</h1><p>Open the verification link sent to <strong>{user.email}</strong>, then return here.</p>{message&&<p role="status" className="auth-message">{message}</p>}<button className="auth-primary" disabled={busy} onClick={verify}>I've verified my email</button><button className="auth-secondary" disabled={busy} onClick={resend}>Resend verification email</button><button className="auth-link" disabled={busy} onClick={requestSignOut}>Sign out</button></Screen>{confirmation}</>;
 if(!user||phase==="signedout")return <Screen>
    <h1>{mode==="signup"?"Create your account":mode==="reset"?"Reset your password":"Welcome to FUTO Maps"}</h1><p>{mode==="signup"?"Create an account to explore your campus.":mode==="reset"?"Enter your email to receive a reset link.":"Sign in to find your way around FUTO."}</p>
    {mode!=="reset"&&<><button className="auth-google" disabled={busy} onClick={google}><GoogleIcon/> Continue with Google</button><div className="auth-divider"><span/>or use email<span/></div></>}
    <form className="auth-form" onSubmit={submit}>
     {mode==="signup"&&<label>Full name<input autoComplete="name" value={name} onChange={e=>setName(e.target.value)} required maxLength={100}/></label>}
     <label>Email address<input type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label>
     {mode!=="reset"&&<label>Password<input type="password" autoComplete={mode==="signup"?"new-password":"current-password"} value={password} onChange={e=>setPassword(e.target.value)} required minLength={mode==="signup"?6:undefined}/></label>}
     {mode==="signin"&&<button className="auth-link auth-forgot" type="button" onClick={()=>{setMode("reset");setMessage("");}}>Forgot password?</button>}
     {message&&<p className="auth-message" role="status">{message}</p>}
     <button className="auth-primary" disabled={busy}>{busy?"Please wait…":mode==="signup"?"Create account":mode==="reset"?"Send reset email":"Sign in"}</button>
    </form><p className="auth-switch">{mode==="signin"?"New to FUTO Maps?":"Already have an account?"} <button className="auth-link" onClick={()=>{setMessage("");setMode(mode==="signin"?"signup":"signin");}}>{mode==="signin"?"Create account":"Sign in"}</button></p>
 </Screen>;
 return <>
   {mapMounted&&<div className={phase==="active"&&!accountOpen?"auth-map-host":"auth-map-host auth-map-suspended"} inert={phase!=="active"||accountOpen?true:undefined} aria-hidden={phase!=="active"||accountOpen||undefined}><Suspense fallback={<OpeningScreen/>}><MapApp account={account} onOpenAccount={openAccount} homePicker={homePicking?{draft:homeDraft,busy:homeBusy,error:homeError,onPick:selectHomePoint,onCancel:cancelHomePick,onSave:()=>writeHome(false)}:null}/></Suspense></div>}
   {phase!=="active"&&<OpeningScreen slow={slowOpening||!!message} message={message} onSignOut={requestSignOut}/>}
   {phase==="active"&&accountOpen&&<main className="account-page" aria-label="Your account"><header className="account-page-header"><button type="button" className="account-back" aria-label="Back to FUTO Maps" onClick={()=>{setAccountOpen(false);setMessage("");}}><ArrowLeft size={23}/></button><div><h1>Your account</h1><p>FUTO Maps</p></div></header><div className="account-page-content"><section className="account-page-profile"><AccountAvatar account={account} className="account-avatar-large"/><strong>{account.displayName||account.email}</strong><p>{account.email}</p><label className="auth-secondary account-photo-change"><Camera size={17}/> {busy?"Please wait…":"Change profile picture"}<input type="file" accept="image/*" disabled={busy} onChange={changeAvatar}/></label>{message&&<p className="auth-message" role="status">{message}</p>}</section><section className="account-page-home" aria-label="Saved Home location"><div className="account-home-title"><div className="account-home-icon"><House size={24}/></div><div><h2>Home</h2><p>Save your home in FUTO for faster directions.</p></div></div>
    {homeStatus==="loading"?<p role="status">Loading saved Home…</p>:homeStatus==="error"?<><p>Could not load Home. Check your connection.</p><button className="auth-secondary" onClick={retryHome}>Try again</button></>:<>
    {home?<div className="account-home-saved"><MapPin size={19}/><div><strong>Home saved</strong><small>{home.latitude.toFixed(6)}, {home.longitude.toFixed(6)}</small></div></div>:<p className="account-home-empty">No home location set yet.</p>}
    <button className="auth-primary" onClick={beginHomePick} disabled={homeBusy}><MapPin size={18}/> {home?"Change Home on map":"Set Home on map"}</button>
    {home&&(homeRemoveConfirm?<div className="account-home-remove"><p>Remove your saved Home?</p><div className="signout-actions"><button className="auth-secondary" onClick={()=>setHomeRemoveConfirm(false)} disabled={homeBusy}>Cancel</button><button className="auth-danger" onClick={()=>writeHome(true)} disabled={homeBusy}>{homeBusy?"Removing…":"Remove Home"}</button></div></div>:<button className="auth-link" onClick={()=>{setHomeRemoveConfirm(true);setHomeError("");}}>Remove Home</button>)}
    </>}{homeError&&<p className="auth-message" role="alert">{homeError}</p>}{homeMessage&&<p className="auth-message" role="status">{homeMessage}</p>}<p className="account-home-private"><ShieldCheck size={14}/> Only your signed-in account can access this saved location. Route endpoints are sent to the routing service when you request directions.</p></section><section className="account-page-security"><h2>Security</h2><div className="account-session"><ShieldCheck size={22}/><div><strong>One active device or browser</strong><p>Signing in somewhere else signs out this session.</p></div></div><button className="auth-danger account-signout" disabled={busy} onClick={requestSignOut}><LogOut size={18}/> Sign out</button></section></div></main>}
   {confirmation}
 </>;
}
