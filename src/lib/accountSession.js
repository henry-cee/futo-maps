export const DEVICE_KEY="futo-maps-auth-device-v1";
export function getDeviceId(storage=localStorage){
  const existing=storage.getItem(DEVICE_KEY);
  if(existing && /^[a-f0-9-]{36}$/.test(existing)) return existing;
  const id=crypto.randomUUID();
  storage.setItem(DEVICE_KEY,id);
  return id;
}
export function classifySession(snapshot,deviceId,authTime){
  if(snapshot.metadata.fromCache || snapshot.metadata.hasPendingWrites) return "checking";
  if(!snapshot.exists()) return "displaced";
  const session=snapshot.data();
  return session.deviceId===deviceId && session.authTime===authTime ? "active":"displaced";
}
export async function processAvatar(file){
  if(!file?.type?.startsWith("image/") || file.size>20*1024*1024) throw new Error("Choose an image smaller than 20 MB.");
  const url=URL.createObjectURL(file);
  try{
    const img=new Image();
    img.src=url;
    await img.decode();
    const size=Math.min(img.naturalWidth,img.naturalHeight);
    if(!size) throw new Error("Invalid image.");
    const canvas=document.createElement("canvas");
    canvas.width=canvas.height=256;
    const ctx=canvas.getContext("2d");
    ctx.fillStyle="#fff";ctx.fillRect(0,0,256,256);
    ctx.drawImage(img,(img.naturalWidth-size)/2,(img.naturalHeight-size)/2,size,size,0,0,256,256);
    for(const q of [.85,.7,.5]){
      const data=canvas.toDataURL("image/jpeg",q);
      if(data.length<150000) return data;
    }
    throw new Error("Unable to compress this photo. Choose another image.");
  }finally{URL.revokeObjectURL(url);}
}
