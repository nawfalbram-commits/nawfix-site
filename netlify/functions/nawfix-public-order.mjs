import {createHmac} from 'node:crypto';


const cloud =
'https://jmhzwdgtibrbjzjcuaxa.supabase.co';

const pub = 'sb_publishable_a-NzNU-I_rMOH7pkN-nCgQ_Oeb3wId0';

const allowed = new Set([
'maison-safran','cafe-atlas'
]);

const reply = (statusCode,data) => ({
 statusCode,
 headers:{
  'Content-Type':'application/json',
  'Cache-Control':'no-store'
 },
 body:JSON.stringify(data)
});

const handler = async event => {
 try {

  const method=event.httpMethod;

  if(method==='GET'){

   const id=event.queryStringParameters?.restaurant;

   if(!allowed.has(id)){
    return reply(400,{error:'Restaurant invalide'});
   }

   const params=new URLSearchParams({
    select:'slug',
    slug:'eq.'+id,
    published:'eq.true'
   });

   const meta=await fetch(
    cloud+'/rest/v1/smart_restaurants?'+params,
    {headers:{apikey:pub},
     signal:AbortSignal.timeout(10000)}
   );

   if(!meta.ok || !(await meta.json()).length){
    return reply(404,{error:'Menu indisponible'});
   }

   const query=new URLSearchParams({
    select:'item_id,name_fr,price,photo',
    restaurant_id:'eq.'+id,
    available:'eq.true',
    order:'name_fr.asc',
    limit:'100'
   });

   const r=await fetch(
    cloud+'/rest/v1/smart_menu_items?'+query,
    {headers:{apikey:pub},
     signal:AbortSignal.timeout(10000)}
   );

   if(!r.ok){
    return reply(502,{error:'Menu indisponible'});
   }

   return reply(200,await r.json());
  }

  if(method!=='POST'){
   return reply(405,{error:'Method not allowed'});
  }

  const secret=process.env.NAWFIX_ORDER_SECRET;
  if(!secret){return reply(503,{error:'Service indisponible'});}

  if(Buffer.byteLength(event.body||'')>8192){
   return reply(413,{error:'Commande trop grande'});
  }

  let o;
  try{o=JSON.parse(event.body);}
  catch{return reply(400,{error:'JSON invalide'});}

  if(!o || !allowed.has(o.restaurant) ||
    !['table','delivery','takeaway'].includes(o.type) ||
    !Array.isArray(o.items) ||
    !o.items.length || o.items.length>30 ||
    !o.items.every(i=>i &&
      Number.isInteger(i.item_id) &&
      Number.isInteger(i.quantity) &&
      i.quantity>=1 && i.quantity<=20) ||
    new Set(o.items.map(i=>i.item_id)).size!==o.items.length){

   return reply(400,{error:'Commande invalide'});
  }

  const d=o.details||{};

  if(o.type==='table' &&
     !/^[0-9]{1,4}$/.test(String(d.table||''))){
   return reply(400,{error:'Table invalide'});
  }

  const details=o.type==='table'
   ? {table:String(d.table)}
   : {
      name:'Client Demo',
      phone:'0600000000',
      address:o.type==='delivery'?'Adresse de test':''
     };

  const r=await fetch(
   cloud+'/rest/v1/rpc/smart_create_order_v2',
   {
    method:'POST',
    headers:{
     apikey:secret,
     'Content-Type':'application/json'
    },
    body:JSON.stringify({
     p_restaurant:o.restaurant,
     p_order_type:o.type,
     p_items:o.items.map(i=>({
      item_id:i.item_id,
      quantity:i.quantity
     })),
     p_details:details
    }),
    signal:AbortSignal.timeout(15000)
   }
  );

  if(!r.ok){
   return reply(422,{error:'Commande non confirmee'});
  }

  const raw=await r.json();
  const result=Array.isArray(raw)?raw[0]:raw;

  if(!result?.order_id){
   return reply(502,{
    error:'Verifier le dashboard avant de renvoyer'
   });
  }

  return reply(200,{
   order_id:result.order_id,
total:result.total,
tracking_url:trackingLink(result.order_id,secret)
  });

 }catch{
  return reply(502,{
   error:'Service indisponible. Verifier avant de renvoyer.'
  });
 }
};
export default async function(request) {
  if(request.method !== 'POST'){
    return new Response('Method not allowed',{status:405});
  }

  const body = await request.text();
  const result = await handler({
    httpMethod: 'POST',
    body
  });

  return new Response(result.body,{
    status: result.statusCode,
    headers: result.headers
  });
}

export const config = {
  path: "/api/restaurant-order-demo",
  rateLimit: {
    windowLimit: 5,
    windowSize: 60,
    aggregateBy: ["ip","domain"]
  }
};
function trackingLink(id,secret){
 const exp=Math.floor(Date.now()/1000)+604800;
 const data=String(id)+'.'+exp;
 const sig=createHmac('sha256',secret)
 .update('nawfix-track-v1:'+data)
 .digest('base64url');
 return '/restaurant-tracking/#'+data+'.'+sig;
}