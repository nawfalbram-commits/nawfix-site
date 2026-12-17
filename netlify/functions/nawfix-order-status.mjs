import {createHmac,timingSafeEqual} from 'node:crypto';

const reply=(data,status=200)=>Response.json(data,{
 status,headers:{'Cache-Control':'no-store'}
});

export default async function(request){
 try{
  if(request.method!=='GET')
   return reply({error:'Method not allowed'},405);

  const secret=process.env.NAWFIX_ORDER_SECRET;
  if(!secret)return reply({error:'Service indisponible'},503);

  const token=request.headers.get('x-tracking-token')||'';
  if(token.length>200)return reply({error:'Lien invalide'},403);

  const parts=token.split('.');
  const [id,exp,sig]=parts;

  if(parts.length!==3 ||
     !/^[a-f0-9-]{36}$/i.test(id) ||
     !/^\d{10}$/.test(exp) ||
     !/^[A-Za-z0-9_-]{43}$/.test(sig) ||
     Number(exp)<Date.now()/1000)
   return reply({error:'Lien invalide ou expire'},403);

  const expected=createHmac('sha256',secret)
   .update('nawfix-track-v1:'+id+'.'+exp)
   .digest('base64url');

  if(!timingSafeEqual(Buffer.from(sig),Buffer.from(expected)))
   return reply({error:'Lien invalide'},403);

  const query=new URLSearchParams({
   select:'status',
   id:'eq.'+id,
   restaurant_id:'in.(maison-safran,cafe-atlas)',
   limit:'1'
  });

  const r=await fetch(
   'https://jmhzwdgtibrbjzjcuaxa.supabase.co/rest/v1/smart_orders?'+query,
   {headers:{apikey:secret},signal:AbortSignal.timeout(10000)}
  );

  if(!r.ok)return reply({error:'Service indisponible'},502);

  const rows=await r.json();
  if(!rows.length)return reply({error:'Commande introuvable'},404);

  return reply({status:rows[0].status});

 }catch{
  return reply({error:'Service indisponible'},502);
 }
}

export const config={
 path:'/api/restaurant-order-status',
 rateLimit:{
  windowLimit:60,
  windowSize:60,
  aggregateBy:['ip','domain']
 }
};