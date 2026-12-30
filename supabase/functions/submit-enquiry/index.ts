const cors = {"Access-Control-Allow-Origin":"https://freelankarx.com","Access-Control-Allow-Headers":"content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
function json(body,status=200){return new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json"}})}
function clean(v,max=2000){return String(v||"").trim().slice(0,max)}
function spamScore(data){let s=0;const text=Object.values(data).join(" ");if((text.match(/https?:\/\//g)||[]).length>2)s+=3;if(/casino|crypto giveaway|seo backlinks cheap/i.test(text))s+=5;if(data.website)s+=10;return s}
async function insert(table,row){
  const url=Deno.env.get("SUPABASE_URL"); const key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const res=await fetch(`${url}/rest/v1/${table}`,{method:"POST",headers:{apikey:key,Authorization:`Bearer ${key}`,"Content-Type":"application/json",Prefer:"return=representation"},body:JSON.stringify(row)});
  if(!res.ok) throw new Error(await res.text());
  return (await res.json())[0];
}
async function sendEmail(to,subject,html){
  const key=Deno.env.get("RESEND_API_KEY"); if(!key||!to) return;
  await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:`Bearer ${key}`,"Content-Type":"application/json"},body:JSON.stringify({from:"Freelankarx <hello@freelankarx.com>",to:[to],subject,html})});
}

Deno.serve(async(req)=>{
  if(req.method==="OPTIONS") return new Response("ok",{headers:cors});
  if(req.method!=="POST") return json({error:"Method not allowed"},405);
  try{
    const d=await req.json();
    const row={name:clean(d.name,120),email:clean(d.email,200),company:clean(d.company,200),country:clean(d.country,100),timezone:clean(d.timezone,100),service:clean(d.service,200),budget_range:clean(d.budget_range,100),timeframe:clean(d.timeframe,100),message:clean(d.message,5000),source:clean(d.source||"website",100),page_url:clean(d.page_url,500)};
    if(!row.name||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email)||row.message.length<10) return json({error:"Please add your name, a valid email and a short message."},400);
    row.spam_score=spamScore(d);
    if(row.spam_score>=10) return json({ok:true});
    const saved=await insert("enquiries",row);
    await sendEmail(row.email,"We received your enquiry",`<div style="font-family:Arial,sans-serif;line-height:1.6"><img src="https://freelankarx.com/logo.png" width="56" alt="Freelankarx"><h2>Thanks, ${row.name}.</h2><p>We received your enquiry and will reply with the next step after reviewing fit and scope.</p><p>Freelankarx<br>Ibadan, Oyo, Nigeria</p></div>`);
    await sendEmail("freelankarx@gmail.com","New Freelankarx enquiry",`<p><strong>${row.name}</strong> (${row.email})</p><p>${row.service}</p><p>${row.message}</p>`);
    return json({ok:true,id:saved.id});
  }catch(e){return json({error:"Could not save enquiry. Please email freelankarx@gmail.com."},500)}
});
