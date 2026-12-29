import { readFileSync, writeFileSync, renameSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { digest } from "./social";

const facebookPath="/var/lib/blackcode-inbox/page-token";
function credential(channel:string) {
  try {
    if(channel==="instagram" && process.env.CREDENTIALS_DIRECTORY){
      return readFileSync(process.env.CREDENTIALS_DIRECTORY+"/ig-inbox","utf8").trim().match(/^IG_INBOX_TOKEN=([\w.~\-]+)$/)?.[1]||"";
    }
    if(channel==="facebook")return readFileSync(facebookPath,"utf8").trim();
  } catch {}
  return "";
}
export function replyReady(channel:string){return Boolean(credential(channel))}
export async function savePageToken(value:unknown){
  if(typeof value!=="string"||!/^[\w.~-]{55,4096}$/.test(value)||!process.env.META_PAGE_ID)return false;
  const response=await fetch("https://graph.facebook.com/v27.0/me?fields=id",{headers:{Authorization:"Bearer "+value},redirect:"error",signal:AbortSignal.timeout(9000)});
  if(!response.ok||(await response.json()).id!==process.env.META_PAGE_ID)return false;
  const tmp=facebookPath+"-"+randomUUID();
  writeFileSync(tmp,value,{flag:"wx",mode:0o600});
  renameSync(tmp,facebookPath);
  return true;
}
type RecordForReply={id:string,src:string,to:string,got:{id:string,from:string,at:Date}[]};
export function target(m:RecordForReply) {
  const pair=/^(facebook|instagram):(\d{1,90})$/.exec(m.to);
  if(!pair||pair[1]!==m.src)return null;
  const account=(m.src==="facebook"?process.env.META_PAGE_ID:process.env.META_IG_ID)?.trim();
  if(!account||!/^\d+$/.test(account)||m.id!=="soc_"+digest(m.src,account,pair[2],"message","inbox").slice(0,40))return null;
  const last=m.got.filter(x=>x.from===m.to&&x.id.startsWith("evt_")).at(-1);
  if(!last)return null;
  return {account,actor:pair[2],until:last.at.getTime()+86400000};
}
export class DeliveryError extends Error {}
export async function sendMeta(channel:string,dest:NonNullable<ReturnType<typeof target>>,text:string,token=credential(channel)){
  if(!token)throw new DeliveryError("metaOff");
  if(Date.now()>=dest.until)throw new DeliveryError("window");
  const response=await fetch("https://graph.facebook.com/v27.0/"+dest.account+"/messages",{
    method:"POST",redirect:"error",signal:AbortSignal.timeout(12000),
    headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},
    body:JSON.stringify({recipient:{id:dest.actor},message:{text},...(channel==="facebook"?{messaging_type:"RESPONSE"}:{})})
  });
  const result=await response.json();
  if(!response.ok&&response.status<500&&result.error)throw new DeliveryError(result.error.code===190?"metaOff":"metaDenied");
  if(!response.ok||!result.message_id)throw new DeliveryError("unsure");
}
