const products=[
{id:1,name:"Tomato",cat:"Vegetables",emoji:"🍅",price:30,unit:"kg",tag:"Farm pick"},
{id:2,name:"Carrot",cat:"Vegetables",emoji:"🥕",price:50,unit:"kg",tag:"Fresh"},
{id:3,name:"Spinach",cat:"Vegetables",emoji:"🥬",price:20,unit:"bunch",tag:"Leafy greens"},
{id:4,name:"Potato",cat:"Vegetables",emoji:"🥔",price:35,unit:"kg",tag:"Daily essential"},
{id:5,name:"Onion",cat:"Vegetables",emoji:"🧅",price:40,unit:"kg",tag:"Daily essential"},
{id:6,name:"Cucumber",cat:"Vegetables",emoji:"🥒",price:30,unit:"kg",tag:"Fresh"},
{id:7,name:"Apple",cat:"Fruits",emoji:"🍎",price:120,unit:"kg",tag:"Fruit pick"},
{id:8,name:"Orange",cat:"Fruits",emoji:"🍊",price:70,unit:"kg",tag:"Citrus"},
{id:9,name:"Banana",cat:"Fruits",emoji:"🍌",price:50,unit:"dozen",tag:"Fresh"},
{id:10,name:"Mango",cat:"Fruits",emoji:"🥭",price:80,unit:"kg",tag:"Seasonal"},
{id:11,name:"Watermelon",cat:"Fruits",emoji:"🍉",price:35,unit:"each",tag:"Seasonal"},
{id:12,name:"Pomegranate",cat:"Fruits",emoji:"❤️",price:140,unit:"kg",tag:"Fruit pick"}];
const cart=new Map();let filter="All";const money=n=>"₹"+n.toLocaleString("en-IN");
const grid=document.querySelector("#products"),search=document.querySelector("#search"),drawer=document.querySelector("#drawer"),shade=document.querySelector("#shade"),toast=document.querySelector("#toast");
function render(){const term=search.value.trim().toLowerCase();const list=products.filter(p=>(filter==="All"||p.cat===filter)&&p.name.toLowerCase().includes(term));grid.innerHTML=list.map(p=>`<article class="card"><div class="picture"><span class="tag">${p.tag}</span>${p.emoji}</div><h3>${p.name}</h3><p class="sub">${p.cat}</p><div class="cardbottom"><span class="price">${money(p.price)} <small>/ ${p.unit}</small></span><button class="add" data-add="${p.id}">+ Add</button></div></article>`).join("");document.querySelector("#empty").hidden=!!list.length}
function update(){const count=[...cart.values()].reduce((s,x)=>s+x.qty,0),total=[...cart.values()].reduce((s,x)=>s+x.qty*x.p.price,0);document.querySelector("#count").textContent=count;document.querySelector("#total").textContent=money(total);document.querySelector("#items").innerHTML=cart.size?[...cart.values()].map(({p,qty})=>`<div class="line"><span class="emoji">${p.emoji}</span><div><b>${p.name}</b><small>${money(p.price)} / ${p.unit}</small></div><div class="qty"><button data-id="${p.id}" data-step="-1">−</button><b>${qty}</b><button data-id="${p.id}" data-step="1">+</button></div></div>`).join(""):'<p>Your basket is empty. Add some fresh picks!</p>'}
function message(t){toast.textContent=t;toast.classList.add("show");clearTimeout(message.timer);message.timer=setTimeout(()=>toast.classList.remove("show"),1700)}
function openCart(){drawer.classList.add("open");shade.classList.add("open")}function closeCart(){drawer.classList.remove("open");shade.classList.remove("open")}
grid.addEventListener("click",e=>{const b=e.target.closest("[data-add]");if(!b)return;const p=products.find(x=>x.id===+b.dataset.add),old=cart.get(p.id);cart.set(p.id,{p,qty:old?old.qty+1:1});update();message(p.name+" added to basket")});
document.querySelector("#items").addEventListener("click",e=>{const b=e.target.closest("[data-id]");if(!b)return;const id=+b.dataset.id,item=cart.get(id);item.qty+=+b.dataset.step;if(item.qty<=0)cart.delete(id);update()});
document.querySelectorAll("[data-filter]").forEach(b=>b.addEventListener("click",()=>{filter=b.dataset.filter;document.querySelectorAll("[data-filter]").forEach(x=>x.classList.toggle("active",x===b));render()}));
search.addEventListener("input",render);document.querySelector("#cart-open").addEventListener("click",openCart);document.querySelector("#close").addEventListener("click",closeCart);shade.addEventListener("click",closeCart);
document.querySelector("#menu").addEventListener("click",()=>document.querySelector("#nav").classList.toggle("show"));document.querySelectorAll("#nav a").forEach(a=>a.addEventListener("click",()=>document.querySelector("#nav").classList.remove("show")));
document.querySelector("#order").addEventListener("click",()=>{if(!cart.size){message("Your basket is empty");return}const lines=[...cart.values()].map(({p,qty})=>`${p.name}: ${qty} ${p.unit} × ${money(p.price)} = ${money(qty*p.price)}`);const total=[...cart.values()].reduce((s,x)=>s+x.qty*x.p.price,0);const text=`Hello Fresh Farm Market! I would like to order:\n\n${lines.join("\n")}\n\nEstimated total: ${money(total)}\nPlease confirm availability, final price and delivery details.`;window.open("https://wa.me/917904960995?text="+encodeURIComponent(text),"_blank","noopener")});
document.querySelector("#year").textContent=new Date().getFullYear();render();update();
