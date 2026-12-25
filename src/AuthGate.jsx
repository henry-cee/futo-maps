import {lazy,Suspense,useEffect,useRef,useState} from "react";
import {Compass,LogOut,Mail,Camera,X,ShieldCheck} from "lucide-react";
import {onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,signInWithPopup,GoogleAuthProvider,sendEmailVerification,sendPasswordResetEmail,signOut,updateProfile,reload,getIdTokenResult} from "firebase/auth";
import {doc,onSnapshot,setDoc,serverTimestamp,getDocFromServer} from "firebase/firestore";
import {auth,db,persistenceReady} from "./lib/firebase.js";
import {getDeviceId,classifySession,processAvatar} from "./lib/accountSession.js";
import AccountAvatar from "./components/AccountAvatar.jsx";
import "./auth.css";
const MapApp=lazy(()=>import("./App.jsx"));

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
function BusyScreen({text="Checking your account…",children}){return <Screen><div className="auth-loader" role="status"/><h1>{text}</h1>{children}</Screen>}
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
 const action=useRef(false),claim=useRef(false),sessionRef=useRef(null);
 const openAccount=()=>{setMessage("");setAccountOpen(true);};
 useEffect(()=>{if(!accountOpen)return;const key=e=>{if(e.key==="Escape")setAccountOpen(false);};window.addEventListener("keydown",key);return()=>window.removeEventListener("keydown",key);},[accountOpen]);
 useEffect(()=>{
   let disposed=false,unsub=()=>{};
   persistenceReady.then(()=>{if(!disposed)unsub=onAuthStateChanged(auth,next=>{
      if(action.current)return;
      claim.current=false;
      setUser(next);setAttempt(n=>n+1);
      if(!next){setPhase("signedout");setMapMounted(false);setAccountOpen(false);setAvatar("");}
      else setPhase(next.emailVerified?"checking":"verify");
   });}).catch(e=>{setMessage(errorText(e));setUser(null);setPhase("signedout");});
   return()=>{disposed=true;unsub();};
 },[]);
 useEffect(()=>{
   if(!user||!user.emailVerified)return;
   let cancelled=false,unsub=()=>{},profileUnsub=()=>{},sessionVersion=0;
   const shouldClaim=claim.current;claim.current=false;
   const lock=()=>{if(!cancelled)setPhase("checking");};
   const displaced=async()=>{
     if(cancelled)return;
     setPhase("signedout");setMapMounted(false);setAccountOpen(false);setAvatar("");
     setMessage("You signed in on another device or browser. Sign in again to use FUTO Maps here.");
     await signOut(auth); 
   };
   async function start(){
     try{
       const deviceId=getDeviceId();
       const authTime=Number((await getIdTokenResult(user,true)).claims.auth_time);
       if(cancelled)return;
       const reference=doc(db,"sessions",user.uid);
       sessionRef.current=reference;
       if(shouldClaim)await setDoc(reference,{deviceId,authTime,updatedAt:serverTimestamp()});
       if(cancelled)return;
       let profileListening=false;
       const evaluate=async(snapshot)=>{
         if(cancelled)return;
         const status=classifySession(snapshot,deviceId,authTime);
         if(status==="checking"){setPhase("checking");return;}
         if(status==="displaced"){await displaced();return;}
         setPhase("active");setMapMounted(true);
         if(!profileListening){
           profileListening=true;
           profileUnsub=onSnapshot(doc(db,"profiles",user.uid),snap=>{if(!cancelled)setAvatar(snap.data()?.avatarDataUrl||"");},()=>{});
         }
       };
       unsub=onSnapshot(reference,{includeMetadataChanges:true},evaluate,err=>{if(!cancelled){setPhase("checking");setMessage(errorText(err));}});
       const verify=async()=>{
         if(cancelled)return;
         const version=++sessionVersion;
         lock();
         try{const snapshot=await getDocFromServer(reference);if(!cancelled&&version===sessionVersion)await evaluate(snapshot);}
         catch{if(!cancelled&&version===sessionVersion)lock();}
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
 const logout=()=>run(async()=>{setMapMounted(false);setAccountOpen(false);setPhase("signedout");await signOut(auth);setUser(null);setAvatar("");setMessage("");});
 const verify=()=>run(async()=>{await reload(user);if(!user.emailVerified){setMessage("Your email is not verified yet. Open the verification link, then try again.");return;}await user.getIdToken(true);proceed(user,true);});
 const resend=()=>run(async()=>{await sendEmailVerification(user);setMessage("A new verification email has been sent.");});
 async function changeAvatar(event){
   const file=event.target.files?.[0];event.target.value="";
   if(!file)return;
   await run(async()=>{const data=await processAvatar(file);await setDoc(doc(db,"profiles",user.uid),{avatarDataUrl:data,updatedAt:serverTimestamp()});setAvatar(data);setMessage("Profile picture updated.");});
 }
 const account=user?{displayName:user.displayName,email:user.email,photoURL:user.photoURL,avatar}:null;
 if(user===undefined)return <BusyScreen/>;
 if(phase==="verify"&&user)return <Screen><Mail className="auth-feature-icon" size={35}/><h1>Verify your email</h1><p>Open the verification link sent to <strong>{user.email}</strong>, then return here.</p>{message&&<p role="status" className="auth-message">{message}</p>}<button className="auth-primary" disabled={busy} onClick={verify}>I've verified my email</button><button className="auth-secondary" disabled={busy} onClick={resend}>Resend verification email</button><button className="auth-link" disabled={busy} onClick={logout}>Sign out</button></Screen>;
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
   {mapMounted&&<div className={phase==="active"?"auth-map-host":"auth-map-host auth-map-suspended"} inert={phase!=="active"?true:undefined} aria-hidden={phase!=="active"||undefined}><Suspense fallback={<BusyScreen text="Opening FUTO Maps…"/>}><MapApp account={account} onOpenAccount={openAccount}/></Suspense></div>}
   {phase!=="active"&&<BusyScreen text="Checking your session…"><p>Connect to the internet to securely open your account.</p>{message&&<p role="status" className="auth-message">{message}</p>}<button className="auth-secondary" onClick={()=>{if(sessionRef.current?.verify)sessionRef.current.verify();else setAttempt(v=>v+1);}}>Try again</button><button className="auth-link" onClick={logout}>Sign out</button></BusyScreen>}
   {phase==="active"&&accountOpen&&<div className="account-overlay" onClick={()=>setAccountOpen(false)}><section className="account-card" role="dialog" aria-modal="true" aria-label="Your account" onClick={e=>e.stopPropagation()}><button className="account-close" aria-label="Close account" onClick={()=>{setAccountOpen(false);setMessage("");}}><X size={22}/></button><h2>Your account</h2><AccountAvatar account={account} className="account-avatar-large"/><strong>{account.displayName||account.email}</strong><p>{account.email}</p><label className="auth-secondary account-photo-change"><Camera size={17}/> {busy?"Please wait…":"Change profile picture"}<input type="file" accept="image/*" disabled={busy} onChange={changeAvatar}/></label>{message&&<p className="auth-message" role="status">{message}</p>}<div className="account-session"><ShieldCheck size={19}/> One active device or browser</div><button className="auth-primary" disabled={busy} onClick={logout}><LogOut size={17}/> Sign out</button></section></div>}
 </>;
}
