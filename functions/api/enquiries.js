// Cloudflare Pages Function: POST /api/enquiries. Bind D1 as DB in Pages settings.
const respond=(data,status=200,headers={})=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers}});
const validEmail=v=>typeof v==='string'&&v.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
export async function onRequestPost({request,env}) {
  if(!env.DB)return respond({error:'Enquiry service is not configured.'},503);
  const origin=request.headers.get('Origin');
  let sameOrigin=false;try{sameOrigin=Boolean(origin)&&new URL(origin).origin===new URL(request.url).origin;}catch{}
  if(!sameOrigin)return respond({error:'Cross-origin submissions are not allowed.'},403);
  if(request.headers.get('content-type')?.split(';')[0].trim()!=='application/json')return respond({error:'Expected JSON.'},415);
  const len=Number(request.headers.get('content-length')||0);if(len>8192)return respond({error:'Request too large.'},413);
  let body;try{const raw=await request.text();if(new TextEncoder().encode(raw).byteLength>8192)return respond({error:'Request too large.'},413);body=JSON.parse(raw);}catch{return respond({error:'Invalid request.'},400);}
  if(!body||typeof body!=='object'||Array.isArray(body))return respond({error:'Invalid request.'},400);
  if(body.website)return respond({ok:true,reference:'RECEIVED'}); // Honeypot: do not store bot submissions.
  const {name,email,phone='',service,message,consent}=body;
  const allowed=['infrastructure','cybersecurity','grc','staffing','cloud','other'];
  if(typeof name!=='string'||name.trim().length<2||name.length>120||!validEmail(email)||typeof phone!=='string'||phone.length>30||!allowed.includes(service)||typeof message!=='string'||message.trim().length<10||message.length>2000||consent!==true)return respond({error:'Check all required fields and consent.'},400);
  // Per-IP, hourly limit; hash IP before storage (no raw IP retained).
  if(!env.RATE_LIMIT_SALT || env.RATE_LIMIT_SALT.length < 24)return respond({error:'Enquiry service security configuration incomplete.'},503);
  const ip=request.headers.get('CF-Connecting-IP')||'unknown';
  const bytes=new TextEncoder().encode(ip+'|'+env.RATE_LIMIT_SALT);
  const digest=await crypto.subtle.digest('SHA-256',bytes);
  const ipHash=Array.from(new Uint8Array(digest)).map(x=>x.toString(16).padStart(2,'0')).join('');
  const hour=Math.floor(Date.now()/3600000);
  const id=crypto.randomUUID();const reference='DG-'+id.slice(0,8).toUpperCase();
  try {
    // Atomic quota increment: SQLite UPSERT serializes concurrent increments.
    // This is a fallback abuse control, not a substitute for Cloudflare edge rate limiting.
    const limit = await env.DB.prepare(`INSERT INTO request_limits (ip_hash,hour_bucket,count)
      VALUES (?,?,1) ON CONFLICT(ip_hash,hour_bucket) DO UPDATE SET count=count+1
      RETURNING count`).bind(ipHash,hour).first();
    if (!limit || limit.count > 5) return respond({error:'Too many enquiries. Please try again later.'},429,{'Retry-After':'3600'});
    await env.DB.prepare('INSERT INTO enquiries (id,reference,name,email,phone,service,message,consent_at,environment) VALUES (?,?,?,?,?,?,?,?,?)')
      .bind(id,reference,name.trim(),email.trim().toLowerCase(),phone.trim(),service,message.trim(),new Date().toISOString(),env.APP_ENV||'unspecified').run();
    return respond({ok:true,reference},201);
  }catch(e){console.error('D1 enquiry failure');return respond({error:'Unable to save enquiry at this time.'},503);}
}
export function onRequestGet(){return respond({error:'Method not allowed.'},405,{Allow:'POST'});}

export function onRequest({request}){return respond({error:'Method not allowed.'},405,{Allow:'POST'});}
