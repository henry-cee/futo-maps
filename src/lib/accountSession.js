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
