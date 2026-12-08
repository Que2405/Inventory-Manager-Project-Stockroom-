const K="stockroom.v1";
const seed=()=>({products:[
{id:1,sku:"HDW-1001",name:"USB-C charging cable, 2 m",cat:"Accessories",qty:142,min:40,cost:3.2,price:9.99,loc:"A1-B2"},
{id:2,sku:"HDW-1002",name:"Wireless mouse",cat:"Peripherals",qty:18,min:25,cost:8.5,price:24.99,loc:"A2-C1"},
{id:3,sku:"HDW-1003",name:"Mechanical keyboard",cat:"Peripherals",qty:34,min:15,cost:32,price:79,loc:"A2-C3"},
{id:4,sku:"HDW-1004",name:"27-inch monitor",cat:"Displays",qty:0,min:6,cost:140,price:249,loc:"B1-D1"},
{id:5,sku:"HDW-1005",name:"Laptop stand, aluminum",cat:"Accessories",qty:57,min:20,cost:11,price:34.5,loc:"A1-B4"},
{id:6,sku:"HDW-1006",name:"Webcam 1080p",cat:"Peripherals",qty:9,min:12,cost:19,price:54,loc:"A3-A1"},
{id:7,sku:"HDW-1007",name:"Portable SSD 1 TB",cat:"Storage",qty:26,min:10,cost:62,price:119,loc:"C1-A2"},
{id:8,sku:"HDW-1008",name:"HDMI cable, 3 m",cat:"Accessories",qty:88,min:30,cost:2.9,price:12.5,loc:"A1-B3"}],
log:[],next:9});
let S;try{S=JSON.parse(localStorage.getItem(K))}catch(e){}
if(!S||!Array.isArray(S.log))S={log:[]};
S.products=[];
const save=()=>{try{localStorage.setItem(K,JSON.stringify({log:S.log}))}catch(e){}};
let view="dashboard",q="",fc="",fs="",sk="name",sd=1,editId=null,adjId=null;
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money=n=>n.toLocaleString(undefined,{style:"currency",currency:"USD"});
const st=p=>p.qty===0?"out":p.qty<=p.min?"low":"ok";
const lbl={ok:"In stock",low:"Low stock",out:"Out of stock"};
function gauge(p){const s=st(p),cap=Math.max(p.min*3,1),on=Math.min(5,Math.ceil(p.qty/cap*5));
return `<span class="gauge ${s}">${[1,2,3,4,5].map(i=>`<i class="${i<=on?"on":""}"></i>`).join("")}</span>`}
function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("show");clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove("show"),2200)}
function addLog(p,type,delta,note){S.log.unshift({t:Date.now(),sku:p.sku,name:p.name,type,delta,qty:p.qty,note:note||""});S.log=S.log.slice(0,300)}
const when=t=>new Date(t).toLocaleString(undefined,{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"});

function kpis(){const P=S.products,units=P.reduce((a,p)=>a+p.qty,0),val=P.reduce((a,p)=>a+p.qty*p.cost,0),low=P.filter(p=>st(p)!=="ok").length;
return `<div class="kpis"><div class="kpi"><small>Products</small><b class="mono">${P.length}</b></div>
<div class="kpi"><small>Units on hand</small><b class="mono">${units.toLocaleString()}</b></div>
<div class="kpi"><small>Inventory value (at cost)</small><b class="mono">${money(val)}</b></div>
<div class="kpi ${low?"warn":""}"><small>Need reordering</small><b class="mono">${low}</b></div></div>`}

function dash(){
const alerts=S.products.filter(p=>st(p)!=="ok").sort((a,b)=>a.qty/(a.min||1)-b.qty/(b.min||1));
const cats={};S.products.forEach(p=>cats[p.cat]=(cats[p.cat]||0)+p.qty*p.cost);
const ce=Object.entries(cats).sort((a,b)=>b[1]-a[1]),mx=ce.length?ce[0][1]||1:1;
return kpis()+`<div class="grid"><div>
<div class="panel"><h2>Reorder list</h2>${alerts.length?alerts.map(p=>`<div class="row"><div class="grow"><div>${esc(p.name)}</div><div class="muted mono">${esc(p.sku)} · reorder at ${p.min}</div></div>
<span class="mono">${p.qty}</span><span class="pill ${st(p)}">${lbl[st(p)]}</span><button class="btn sm" data-adj="${p.id}">Receive</button></div>`).join(""):`<div class="empty">Every product is above its reorder level.</div>`}</div>
<div class="panel"><h2>Value by category</h2>${ce.length?ce.map(([c,v])=>`<div class="hbar"><span>${esc(c)}</span><span class="t"><i style="width:${Math.max(2,v/mx*100)}%"></i></span><span class="mono" style="text-align:right">${money(v)}</span></div>`).join(""):`<div class="empty">Add a product to see category totals.</div>`}</div>
</div><div class="panel"><h2>Recent activity</h2>${actRows(S.log.slice(0,8))}</div></div>`}

function actRows(L){if(!L.length)return `<div class="empty">No stock movements yet. Receive or remove stock to start the log.</div>`;
return L.map(l=>`<div class="row"><div class="grow"><div>${esc(l.name)}</div><div class="muted">${when(l.t)}${l.note?" · "+esc(l.note):""}</div></div>
<span class="mono delta ${l.delta>0?"in":"outx"}">${l.delta>0?"+":""}${l.delta}</span><span class="muted mono" title="Quantity after">→ ${l.qty}</span></div>`).join("")}

function prods(){
const cats=[...new Set(S.products.map(p=>p.cat))].sort();
let L=S.products.filter(p=>(!q||(p.name+p.sku+p.loc).toLowerCase().includes(q))&&(!fc||p.cat===fc)&&(!fs||st(p)===fs));
L.sort((a,b)=>{const x=sk==="status"?st(a):a[sk],y=sk==="status"?st(b):b[sk];return (typeof x==="number"?x-y:String(x).localeCompare(String(y)))*sd});
const th=(k,t,c="")=>`<th class="${c}" data-sort="${k}" aria-sort="${sk===k?(sd>0?"ascending":"descending"):"none"}">${t}${sk===k?(sd>0?" ▲":" ▼"):""}</th>`;
return `<div class="tools"><input id="q" type="search" placeholder="Search name, SKU or location" value="${esc(q)}" aria-label="Search products">
<select id="fc" aria-label="Category"><option value="">All categories</option>${cats.map(c=>`<option ${c===fc?"selected":""}>${esc(c)}</option>`).join("")}</select>
<select id="fs" aria-label="Status"><option value="">All statuses</option>${Object.keys(lbl).map(k=>`<option value="${k}" ${k===fs?"selected":""}>${lbl[k]}</option>`).join("")}</select>
<button class="btn" id="csv">Export CSV</button></div>
<div class="tw"><table><thead><tr>${th("sku","SKU")}${th("name","Product")}${th("cat","Category")}${th("qty","On hand","num")}${th("status","Status")}${th("price","Price","num")}${th("loc","Location")}<th></th></tr></thead><tbody>
${L.map(p=>`<tr><td class="mono">${esc(p.sku)}</td><td>${esc(p.name)}</td><td>${esc(p.cat)}</td>
<td class="num mono">${gauge(p)}${p.qty}</td><td><span class="pill ${st(p)}">${lbl[st(p)]}</span></td><td class="num mono">${money(p.price)}</td><td class="mono">${esc(p.loc||"–")}</td>
<td style="text-align:right"><button class="btn sm" data-adj="${p.id}">Adjust</button> <button class="btn sm" data-edit="${p.id}">Edit</button> <button class="btn sm danger" data-del="${p.id}">Delete</button></td></tr>`).join("")}
</tbody></table>${L.length?"":`<div class="empty">${S.products.length?"No products match these filters.":"No products yet. Choose Add product to create your first one."}</div>`}</div>`}

function act(){return kpis()+`<div class="panel"><h2>Stock movements</h2>${actRows(S.log)}</div>`}

function render(){
document.querySelectorAll("#nav button").forEach(b=>b.setAttribute("aria-selected",b.dataset.v===view));
const keep=document.activeElement&&document.activeElement.id==="q";
$("#app").innerHTML=view==="dashboard"?dash():view==="products"?prods():act();
$("#cats").innerHTML=[...new Set(S.products.map(p=>p.cat))].map(c=>`<option value="${esc(c)}">`).join("");
if(keep){const i=$("#q");i.focus();i.setSelectionRange(i.value.length,i.value.length)}}

$("#nav").onclick=e=>{const b=e.target.closest("button");if(b){view=b.dataset.v;render()}};
$("#addBtn").onclick=()=>{editId=null;$("#pTitle").textContent="Add product";$("#pForm").reset();$("#pDlg").showModal()};
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>b.closest("dialog").close());
$("#app").addEventListener("input",e=>{if(e.target.id==="q"){q=e.target.value.toLowerCase();render()}});
$("#app").addEventListener("change",e=>{if(e.target.id==="fc"){fc=e.target.value;render()}if(e.target.id==="fs"){fs=e.target.value;render()}});
$("#app").addEventListener("click",async e=>{
const t=e.target,g=a=>t.closest(`[${a}]`);
let el;
if(el=g("data-sort")){const k=el.dataset.sort;sd=sk===k?-sd:1;sk=k;render()}
else if(el=g("data-adj")){adjId=+el.dataset.adj;const p=S.products.find(x=>x.id===adjId);$("#aTitle").textContent="Adjust stock: "+p.name;$("#aForm").reset();$("#aDlg").showModal()}
else if(el=g("data-edit")){editId=+el.dataset.edit;const p=S.products.find(x=>x.id===editId),f=$("#pForm");$("#pTitle").textContent="Edit product";
["sku","cat","name","qty","min","cost","price","loc"].forEach(k=>f.elements[k].value=p[k]);$("#pDlg").showModal()}
else if(el=g("data-del")){const p=S.products.find(x=>x.id===+el.dataset.del);
if(confirm(`Delete “${p.name}”? Its activity history stays in the log.`)){try{await api.deleteProduct(p.id);S.products=S.products.filter(x=>x!==p);save();render();toast("Product deleted")}catch(err){toast(err.message)}}}
else if(t.id==="csv"){const rows=[["SKU","Name","Category","Quantity","Reorder level","Unit cost","Unit price","Location"],...S.products.map(p=>[p.sku,p.name,p.cat,p.qty,p.min,p.cost,p.price,p.loc])];
const csv=rows.map(r=>r.map(v=>`"${String(v??"").replace(/"/g,'""')}"`).join(",")).join("\n");
const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="inventory.csv";a.click();toast("CSV exported")}
});
$("#pForm").onsubmit=async e=>{
e.preventDefault();
const f=e.target.elements;
const d={sku:f.sku.value.trim(),name:f.name.value.trim(),cat:f.cat.value.trim(),qty:Math.max(0,parseInt(f.qty.value)||0),min:Math.max(0,parseInt(f.min.value)||0),cost:+f.cost.value||0,price:+f.price.value||0,loc:f.loc.value.trim()};
try{
if(editId){const p=S.products.find(x=>x.id===editId),old=p.qty;await api.updateProduct(editId,d);Object.assign(p,d);if(old!==p.qty)addLog(p,"adjust",p.qty-old,"Edited product");toast("Product saved")}
else{const p=await api.createProduct(d);S.products.push(p);addLog(p,"in",p.qty,"Initial stock");toast("Product added")}
save();render();$("#pDlg").close()
}catch(err){toast(err.message)}};
$("#aForm").onsubmit=async e=>{
e.preventDefault();
const f=e.target.elements,p=S.products.find(x=>x.id===adjId),n=parseInt(f.n.value)||0,out=f.type.value==="out";
if(out&&n>p.qty){toast(`Only ${p.qty} on hand. Enter ${p.qty} or fewer.`);return}
try{
const note=f.note.value.trim(),r=await api.addMovement(p.id,{type:f.type.value,units:n,note});
p.qty=r.product.qty;addLog(p,f.type.value,out?-n:n,note);
save();render();$("#aDlg").close();toast(out?"Stock removed":"Stock received")
}catch(err){toast(err.message)}};
async function load(){
try{S.products=await api.listProducts()}catch(err){toast(err.message)}
render()}
render();load();
