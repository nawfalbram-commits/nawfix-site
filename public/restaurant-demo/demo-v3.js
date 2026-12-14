const $ = id => document.getElementById(id);

const products = [
 {name:'Burger Atlas',price:40},
 {name:'Pizza Royale',price:55},
 {name:"Jus d'orange",price:18}
];

let qty = [0,0,0];
let order = null;
let step = -1;
let history = [];

const money = n => Number(n).toLocaleString('fr-FR',{
 minimumFractionDigits:2,
 maximumFractionDigits:2
})+' DH';

const deliveryFee = () =>
 $('mode').value==='delivery' && qty.some(n=>n>0) ? 15 : 0;

function subtotal(){
 return products.reduce((sum,p,i)=>sum+p.price*qty[i],0);
}

function element(tag,text,cls){
 const node=document.createElement(tag);
 node.textContent=text;
 if(cls)node.className=cls;
 return node;
}

function change(index,amount){
 qty[index]=Math.max(0,Math.min(20,qty[index]+amount));
 renderCart();
}

function renderCart(){
 const cart=$('cart-items');
 cart.replaceChildren();

 if(!qty.some(n=>n>0)){
  cart.append(element('p','Votre panier est vide.','muted'));
 }

 products.forEach((p,i)=>{
  if(!qty[i])return;

  const row=element('div','','cart-row');
  const label=element('span',p.name);
  const control=element('div','','quantity');

  const minus=element('button','-');
  const plus=element('button','+');

  minus.type='button';
  plus.type='button';
  minus.setAttribute('aria-label','Retirer '+p.name);
  plus.setAttribute('aria-label','Ajouter '+p.name);

  minus.onclick=()=>change(i,-1);
  plus.onclick=()=>change(i,1);

  control.append(minus,element('span',String(qty[i])),plus);
  row.append(label,control);
  cart.append(row);
 });

 $('subtotal').textContent=money(subtotal());
 $('delivery').textContent=money(deliveryFee());
 $('total').textContent=money(subtotal()+deliveryFee());

 $('order').disabled=!qty.some(n=>n>0)||Boolean(order);
}

function stages(){
 const list=[
  'Commande recue',
  'Commande acceptee',
  'En preparation',
  'Commande prete'
 ];

 if(!order||order.mode==='delivery'){
  list.push('En livraison');
 }

 list.push('Commande terminee');
 return list;
}

function renderTracking(){
 const states=stages();
 const timeline=$('timeline');

 timeline.replaceChildren();

 states.forEach((name,i)=>{
  const type=i<step?'done':i===step?'current':'';
  const row=element('div','','step '+type);

  row.append(
   element('span',i<step?'✓':String(i+1),'step-icon'),
   element('span',name)
  );

  timeline.append(row);
 });

 if(order){
  $('order-ref').textContent=order.ref;
  $('status').textContent=states[step];
  $('notice').textContent=step===states.length-1
   ?'Commande terminee. Votre recu est disponible.'
   :'Notification demo : '+states[step];
 }else{
  $('order-ref').textContent='Aucune commande';
  $('status').textContent='En attente';
  $('notice').textContent='Ajoutez des produits au panier pour commencer.';
 }

 $('next').disabled=!order||step>=states.length-1;
 $('receipt').disabled=!order||step!==states.length-1;

 renderDashboard();
 renderCart();
}

function renderDashboard(){
 const revenue=2450+history.reduce((sum,o)=>sum+o.total,0);
 const completed=34+history.length;

 $('sales').textContent=money(revenue);
 $('completed').textContent=String(completed);
 $('average').textContent=money(revenue/completed);
 $('active').textContent=order&&step<stages().length-1?'1':'0';
}

document.querySelectorAll('[data-add]').forEach(button=>{
 button.onclick=()=>change(Number(button.dataset.add),1);
});

$('mode').onchange=renderCart;

$('order').onclick=()=>{
 if(!qty.some(n=>n>0)||order)return;

 order={
  ref:'DEMO-'+String(Date.now()).slice(-7),
  mode:$('mode').value,
  items:products.map((p,i)=>({...p,quantity:qty[i]}))
   .filter(p=>p.quantity>0),
  subtotal:subtotal(),
  delivery:deliveryFee(),
  total:subtotal()+deliveryFee(),
  date:new Date()
 };

 qty=[0,0,0];
 step=0;

 renderTracking();

 $('tracking').scrollIntoView({
  behavior:matchMedia('(prefers-reduced-motion:reduce)').matches
   ?'auto':'smooth'
 });
};

$('next').onclick=()=>{
 if(!order||step>=stages().length-1)return;

 step++;

 if(step===stages().length-1){
  history.push(order);
 }

 renderTracking();
};

$('reset').onclick=()=>{
 order=null;
 step=-1;
 qty=[0,0,0];
 history=[];
 $('mode').value='table';
 renderTracking();
};

$('receipt').onclick=()=>{
 if(!order||step!==stages().length-1)return;

 if(!window.jspdf){
  $('notice').textContent='Module PDF indisponible.';
  return;
 }

 const {jsPDF}=window.jspdf;
 const doc=new jsPDF({format:'a4'});

 doc.setFillColor(16,17,20);
 doc.rect(0,0,210,40,'F');

 doc.setTextColor(212,176,106);
 doc.setFontSize(29);
 doc.text('NAWFIX',15,19);

 doc.setFontSize(12);
 doc.text('RESTAURANT SOLUTIONS',15,29);

 doc.setTextColor(25,25,25);
 doc.setFontSize(22);
 doc.text('RECU DE DEMONSTRATION',15,55);

 doc.setFontSize(12);
 doc.text('Cafe Atlas',15,68);
 doc.text(order.ref,15,77);
 doc.text(order.date.toLocaleString('fr-FR'),15,86);

 doc.setFillColor(212,176,106);
 doc.rect(15,97,180,10,'F');

 doc.text('Produit',19,104);
 doc.text('Qte',122,104);
 doc.text('Total',190,104,{align:'right'});

 let y=118;

 order.items.forEach(item=>{
  doc.text(item.name,19,y);
  doc.text(String(item.quantity),125,y);
  doc.text(
   (item.price*item.quantity).toFixed(2)+' DH',
   190,y,{align:'right'}
  );

  y+=12;

  doc.setDrawColor(220,220,220);
  doc.line(15,y-5,195,y-5);
 });

 y+=8;

 doc.text(
  'Sous-total : '+order.subtotal.toFixed(2)+' DH',
  190,y,{align:'right'}
 );

 y+=9;

 doc.text(
  'Livraison : '+order.delivery.toFixed(2)+' DH',
  190,y,{align:'right'}
 );

 y+=10;

 doc.setFillColor(16,17,20);
 doc.rect(15,y,180,19,'F');

 doc.setTextColor(212,176,106);
 doc.setFontSize(16);
 doc.text('TOTAL',20,y+12);

 doc.text(
  order.total.toFixed(2)+' DH',
  190,y+12,{align:'right'}
 );

 doc.setTextColor(100,100,100);
 doc.setFontSize(10);
 doc.text('Document fictif - Aucun paiement reel',15,270);
 doc.text('www.nawfix.com',15,278);

 doc.save('NAWFIX-'+order.ref+'.pdf');
};

renderTracking();