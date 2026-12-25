import {useState} from "react";
export default function AccountAvatar({account,className=""}){
  const [failed,setFailed]=useState("");
  const src=account?.avatar || account?.photoURL || "";
  const initial=(account?.displayName||account?.email||"F").trim().charAt(0).toUpperCase();
  return <span className={"account-avatar "+className}>{src&&failed!==src?
    <img src={src} alt="" referrerPolicy="no-referrer" onError={()=>setFailed(src)}/>:initial}</span>;
}
export function AccountButton({account,onClick,className=""}){
  return <button type="button" className={"account-button "+className} onClick={onClick} aria-label="Open your account" title="Your account"><AccountAvatar account={account}/></button>;
}
