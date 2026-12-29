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
    const rating=Number(d.rating);
    const row={reviewer_name:clean(d.reviewer_name,120),company:clean(d.company,200),role:clean(d.role,120),service:clean(d.service,200),rating,review_text:clean(d.review_text,3000),permission_to_publish:!!d.permission_to_publish};
    if(!row.reviewer_name||!(rating>=1&&rating<=5)||row.review_text.length<10||!row.permission_to_publish) return json({error:"Please add your name, rating, review and permission to publish."},400);
    row.spam_score=spamScore(d);
    row.status=row.spam_score>=3?"pending":"published";
    const saved=await insert("reviews",row);
    return json({ok:true,id:saved.id,status:row.status});
  }catch(e){return json({error:"Could not save review. Please try again."},500)}
});
