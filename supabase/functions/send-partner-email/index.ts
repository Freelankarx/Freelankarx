const cors={"Access-Control-Allow-Origin":"https://freelankarx.com","Access-Control-Allow-Headers":"content-type,x-send-token","Access-Control-Allow-Methods":"POST, OPTIONS"};
function json(body:unknown,status=200){return new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json"}})}
function clean(v:unknown,max=8000){return String(v||"").trim().slice(0,max)}
function esc(s:string){return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}
Deno.serve(async(req)=>{
  if(req.method==="OPTIONS") return new Response("ok",{headers:cors});
  if(req.method!=="POST") return json({error:"Method not allowed"},405);
  const expected=Deno.env.get("PARTNER_SEND_TOKEN");
  if(!expected || req.headers.get("x-send-token")!==expected) return json({error:"Unauthorized"},401);
  try{
    const d=await req.json();
    const to=clean(d.to,200).toLowerCase();
    const subject=clean(d.subject,200);
    const text=clean(d.text,8000);
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)||!subject||text.length<20) return json({error:"Valid to, subject and text required"},400);
    const key=Deno.env.get("PARTNER_RESEND_API_KEY");
    const from=Deno.env.get("FROM_PARTNER_EMAIL")||"partner@mail.freelankarx.com";
    if(!key) return json({error:"PARTNER_RESEND_API_KEY secret missing"},500);
    const html=text.split(/\n{2,}/).map(p=>`<p>${esc(p).replace(/\n/g,"<br>")}</p>`).join("");
    const res=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:`Bearer ${key}`,"Content-Type":"application/json"},body:JSON.stringify({from:`Olamilekan, Freelankarx <${from}>`,to:[to],reply_to:"freelankarx@gmail.com",subject,text,html})});
    const body=await res.json().catch(()=>({}));
    if(!res.ok) return json({error:"Resend rejected send",status:res.status,detail:body},502);
    return json({ok:true,id:body.id||null,to,from,reply_to:"freelankarx@gmail.com"});
  }catch(e){return json({error:"Send failed"},500)}
});
