const headers={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"Content-Type","Access-Control-Allow-Methods":"GET, OPTIONS","Content-Type":"application/json","Cache-Control":"no-store"};
export async function onRequest({request,env}) {
 if(request.method==="OPTIONS")return new Response("",{status:204,headers});
 if(request.method!=="GET")return json({error:"GET only"},405);
 if(!env.AZLABS_API_KEY)return json({connected:false,error:"AZLABS_API_KEY is not configured in Cloudflare Pages Variables and Secrets."});
 try{
  const r=await fetch("https://azlabs.ai/api/v1/grocery/stores?country=us",{headers:{"Authorization":"Bearer "+env.AZLABS_API_KEY,"X-AZLabs-Client":"mothy-eats"}});
  const data=await r.json();
  if(!r.ok)return json({connected:false,error:data.error||data.message||"AZ Labs returned HTTP "+r.status});
  const stores=data.stores||data.retailers||[];
  const jewel=stores.some(s=>String(s.slug||s.id||s.name||"").toLowerCase().includes("jewel"));
  return json({connected:true,provider:"AZ Labs Grocery API",jewelOscoListed:jewel,storeCount:stores.length,message:jewel?"AZ Labs key accepted; Jewel-Osco appears in the retailer list.":"AZ Labs key accepted; store access depends on your API plan."});
 }catch{return json({connected:false,error:"Could not reach AZ Labs from Cloudflare."})}
}
function json(data,status=200){return new Response(JSON.stringify(data),{status,headers});}
