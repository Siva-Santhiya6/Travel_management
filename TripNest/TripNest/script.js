const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const inr=n=>'₹'+Math.round(n).toLocaleString('en-IN');
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem('tn_'+k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem('tn_'+k,JSON.stringify(v))}catch{toast('Your browser blocked saving')}};
const iso=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
const addDays=(s,n)=>{const d=new Date(s+'T00:00');d.setDate(d.getDate()+n);return iso(d)};
const today=iso(new Date());

// name, type, category, price, rating, photo id, description, highlights
const D=[
['Goa','Domestic','Beach',14999,4.6,'1512343879784-a960bf40e7f2','Golden beaches and Portuguese quarters.','North Goa beaches|Old Goa churches|Mandovi river cruise'],
['Kerala','Domestic','Beach',21999,4.8,'1602216056096-3b40cc0c9944','Backwaters, tea hills and spice gardens.','Munnar tea estates|Alleppey houseboat|Fort Kochi walk'],
['Jaipur','Domestic','Heritage',12999,4.5,'1477587458883-47145ed94245','Forts and bazaars of the Pink City.','Amber Fort|City Palace|Johari Bazaar'],
['Manali','Domestic','Mountain',17499,4.5,'1506905925346-21bda4d32df4','Snow peaks and pine valleys.','Solang Valley|Hadimba Temple|Old Manali'],
['Agra','Domestic','Heritage',9999,4.4,'1564507592333-c60657eea523','The Taj Mahal and Mughal history.','Taj Mahal|Agra Fort|Mehtab Bagh'],
['Varanasi','Domestic','Heritage',11499,4.6,'1561361513-2d000a50f0dc','Ancient ghats on the Ganga.','Dawn boat ride|Sarnath|Evening aarti'],
['Ladakh','Domestic','Mountain',32999,4.9,'1506905925346-21bda4d32df4','High passes, monasteries and blue lakes.','Leh monasteries|Nubra Valley|Pangong Lake'],
['Andaman','Domestic','Beach',28999,4.7,'1507525428034-b723cf961d3e','Clear water and coral reefs.','Cellular Jail|Havelock Island|Snorkelling'],
['Bali','International','Beach',48999,4.7,'1537996194471-e657df975ab4','Temples, rice terraces and surf.','Ubud terraces|Uluwatu Temple|Nusa Penida'],
['Dubai','International','City',56999,4.6,'1512453979798-5ea266f8880c','Skyline, desert and souks.','Burj Khalifa|Desert safari|Dubai Marina'],
['Paris','International','City',124999,4.7,'1502602898657-3e91760cbb34','Art, cafés and riverside walks.','Eiffel Tower|Louvre Museum|Seine cruise'],
['Singapore','International','City',62999,4.6,'1525625293386-3f8f99389edd','A garden city made for families.','Gardens by the Bay|Sentosa|Night Safari'],
['Tokyo','International','City',134999,4.9,'1540959733332-eab4deabeeaf','Neon streets and quiet shrines.','Asakusa|Shibuya|Hakone day trip'],
['Maldives','International','Beach',89999,4.9,'1514282401047-d79a71a590e8','Overwater villas and lagoons.','Lagoon snorkelling|Sandbank picnic|Sunset cruise'],
['Switzerland','International','Mountain',159999,4.8,'1530122037265-a5f1f91d3b99','Alpine railways and lake towns.','Lucerne|Jungfraujoch|Interlaken'],
['Bangkok','International','City',39999,4.3,'1508009603885-50cf7c579365','Temples and night markets.','Grand Palace|Floating market|Chatuchak']
].map(([name,type,cat,price,rating,img,desc,h],id)=>({id,name,type,cat,price,rating,desc,hi:h.split('|'),img:`https://images.unsplash.com/photo-${img}?w=700&q=70`}));
// 12 packages: destination index, days
const P=[[0,4],[1,6],[2,4],[3,5],[6,7],[7,6],[8,6],[9,5],[11,5],[13,5],[14,8],[12,7]].map(([d,days])=>{const x=D[d];return{...x,d,name:x.name+({Beach:' coast escape',Heritage:' heritage trail',Mountain:' mountain retreat',City:' city break'})[x.cat],place:x.name,days,price:x.price+(days-4)*2000,fac:['Hotel stay','Breakfast','Airport transfers',x.type==='Domestic'?'Local guide':'Visa guidance']}});

let wish=load('wish',[]),user=load('user',null),books=load('books',null),found=null,trip={};
if(!books){const p=P[2];books=[{id:'TN-SAMPLE01',pid:2,name:'Sample Traveller',email:'sample@example.com',mobile:'9000000000',from:'Chennai',date:addDays(today,-30),adults:1,children:0,sub:p.price,off:0,tax:p.price*.05,total:p.price*1.05,cancelled:false}];save('books',books)}

const pic=(x,alt)=>`<img src="${x.img}" alt="${alt}" loading="lazy" onerror="this.onerror=null;this.src='assets/images/fallback.svg'">`;
const btn=(a,id,t,c='')=>`<button class="btn ${c}" data-a="${a}" data-id="${id}">${t}</button>`;
const rating=x=>`<span><i class="fa-solid fa-star"></i> ${x.rating}</span>`;
const heart=i=>`<button class="heart ${wish.includes(i)?'on':''}" data-a="wish" data-id="${i}" aria-label="Save ${D[i].name}" aria-pressed="${wish.includes(i)}"><i class="fa-solid fa-heart"></i></button>`;
const sorter=v=>(a,b)=>v==='low'?a.price-b.price:v==='high'?b.price-a.price:v==='rate'?b.rating-a.rating:0;
const has=(x,q)=>(x.name+x.desc+x.cat+x.hi.join()).toLowerCase().includes(q.trim().toLowerCase());

function renderDest(){
 const q=$('#dQ').value,t=$('#dType').value,c=$('#dCat').value;
 $('#destGrid').innerHTML=D.filter(x=>has(x,q)&&(!t||x.type===t)&&(!c||x.cat===c)).sort(sorter($('#dSort').value)).map(x=>`<article class="card">${pic(x,x.name)}${heart(x.id)}<div class="body"><h3>${x.name}</h3><p class="muted">${x.desc}</p><div class="row"><span class="price">${inr(x.price)}</span>${rating(x)}</div>${btn('dest',x.id,'View details','alt')}</div></article>`).join('')||'<p>No destinations match. Change the search or filters.</p>';
}
function renderPacks(){
 const q=$('#pQ').value,c=$('#pCat').value;
 const list=P.map((p,i)=>({...p,i})).filter(p=>has(p,q)&&(!c||p.cat===c)&&(!found||((!found.to||p.place===found.to)&&p.days<=found.span))).sort(sorter($('#pSort').value));
 $('#packGrid').innerHTML=list.map(p=>`<article class="card">${pic(p,p.name)}${heart(p.d)}<div class="body"><h3>${p.name}</h3><p class="muted">${p.days} days, ${p.days-1} nights<br>${p.fac.join(', ')}</p><div class="row"><span><span class="price">${inr(p.price)}</span> per adult</span>${rating(p)}</div><div class="row">${btn('pack',p.i,'Itinerary','alt')}${btn('book',p.i,'Book now')}</div></div></article>`).join('')||'<p>No packages match. Try a longer trip, another destination or clear the filters.</p>';
 $('#result').textContent=found?`${list.length} packages match your search from ${found.from} for ${found.people} traveller(s).`:'';
}
const status=b=>b.cancelled?'Cancelled':addDays(b.date,P[b.pid].days-1)<today?'Completed':'Confirmed';
function renderBooks(){
 const q=$('#bQ').value.trim().toUpperCase();
 $('#bookList').innerHTML=books.filter(b=>b.id.includes(q)).map(b=>`<div class="booking"><div><h3>${P[b.pid].name}</h3><p>${b.id}, departs ${b.date}. <b class="${status(b)}">${status(b)}</b></p></div><div>${btn('view',b.id,'Details','alt')} ${btn('invoice',b.id,'Invoice','alt')} ${status(b)==='Confirmed'?btn('ask',b.id,'Cancel booking'):''}</div></div>`).join('')||'<p>No bookings found. Check the ID or book a package above.</p>';
}
const renderAll=()=>{renderDest();renderPacks();renderBooks();$('#wishCount').textContent=wish.length;$('#authBtn').textContent=user?'Log out':'Log in'};

let timer;
function toast(m){const t=$('#toast');t.textContent=m;t.hidePopover?.();t.showPopover?.();clearTimeout(timer);timer=setTimeout(()=>t.hidePopover?.(),2800)}
function open(html){$('#box').innerHTML=html;if(!$('#modal').open)$('#modal').showModal()}
const close=()=>$('#modal').close();
const line=(k,v)=>`<div class="line"><span>${k}</span><b>${esc(v)}</b></div>`;
const field=(label,name,type,value='',extra='')=>`<label>${label}<input name="${name}" type="${type}" value="${esc(value)}" ${extra}></label>`;
const validEmail=v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

function quote(f){
 const p=P[+f.pid.value],a=Math.max(1,+f.adults.value||1),c=Math.max(0,+f.children.value||0),sub=p.price*(a+c*.6),code=f.coupon.value.trim().toUpperCase();
 const off=code==='TRIP10'?sub*.1:code==='FLY2000'&&sub>=40000?2000:0,tax=(sub-off)*.05;
 return{a,c,sub,off,tax,total:sub-off+tax,code};
}
function showQuote(){const f=$('#bookForm'),q=quote(f);$('#quote').innerHTML=line('Package cost',inr(q.sub))+line('Discount',inr(q.off))+line('GST (5%)',inr(q.tax))+line('Total',inr(q.total))+(q.code&&!q.off?'<p class="Cancelled">Code not applied. Use TRIP10, or FLY2000 on ₹40,000 or more.</p>':'')}
function bookForm(i){
 const n=+trip.people||2;
 open(`<h2>Book your trip</h2><form id="bookForm" class="form" novalidate><label class="wide">Package<select name="pid">${P.map((p,j)=>`<option value="${j}" ${j==i?'selected':''}>${p.name} (${p.days} days)</option>`).join('')}</select></label>
 ${field('Full name','name','text',user?.name)}${field('Email','email','email',user?.email)}${field('Mobile (10 digits)','mobile','tel')}${field('Departure city','from','text',trip.from)}${field('Departure date','date','date',trip.depart,`min="${today}"`)}${field('Adults','adults','number',Math.min(n,12),'min="1" max="12"')}${field('Children (2–11, 60% fare)','children','number',0,'min="0" max="8"')}${field('Coupon: TRIP10 or FLY2000','coupon','text')}<div id="quote" class="wide"></div><p class="wide muted">Demo only. No payment is taken.</p><button class="btn wide">Confirm booking</button></form>`);
 showQuote();
}
function invoice(b){const p=P[b.pid];open(`<h2>TripNest invoice</h2>${line('Booking ID',b.id)}${line('Status',status(b))}${line('Customer',b.name)}${line('Email',b.email)}${line('Mobile',b.mobile)}${line('Package',p.name)}${line('Travel',`${b.from} to ${p.place}`)}${line('Dates',`${b.date} to ${addDays(b.date,p.days-1)}`)}${line('Travellers',`${b.adults} adults, ${b.children} children`)}${line('Package cost',inr(b.sub))}${line('Discount',inr(b.off))}${line('GST (5%)',inr(b.tax))}${line('Total amount',inr(b.total))}<p>Simulated invoice. Not a tax document or proof of payment.</p><button class="btn noprint" data-a="print">Print invoice</button>`)}

const actions={
 close,print:()=>window.print(),
 menu:()=>$('#menuBtn').setAttribute('aria-expanded',$('#nav').classList.toggle('open')),
 theme:()=>save('dark',document.body.classList.toggle('dark')),
 reset:()=>{found=null;trip={};$('#search').reset();$('#pQ').value=$('#pCat').value=$('#pSort').value='';renderPacks()},
 wish:id=>{id=+id;const on=wish.includes(id);wish=on?wish.filter(x=>x!==id):[...wish,id];save('wish',wish);renderAll();toast(on?'Removed from wishlist':'Saved to wishlist');if($('#modal').open)actions.wishlist()},
 wishlist:()=>open('<h2>Your wishlist</h2>'+(wish.map(i=>`<div class="booking"><b>${D[i].name}</b><div>${btn('dest',i,'View','alt')} ${btn('wish',i,'Remove','alt')}</div></div>`).join('')||'<p>Tap the heart on a destination to save it here.</p>')),
 dest:id=>{const x=D[id],i=P.findIndex(p=>p.d===x.id);open(`${pic(x,x.name)}<h2>${x.name}</h2><p>${x.desc}</p>${line('Starting price',inr(x.price))}${line('Rating',x.rating+' / 5')}${line('Region',x.type)}${line('Highlights',x.hi.join(', '))}${i<0?'<p class="muted">No package for this destination yet.</p>':btn('pack',i,'See package')}`)},
 pack:i=>{const p=P[i],plan=[`Arrive in ${p.place}, airport transfer and check-in`,...Array.from({length:p.days-2},(_,n)=>p.hi[n]?`Visit: ${p.hi[n]}`:'Free day for optional activities and shopping'),'Breakfast, check-out and departure transfer'];open(`${pic(p,p.name)}<h2>${p.name}</h2><p>${p.fac.join(', ')}. Flights are not included.</p>${plan.map((t,n)=>line('Day '+(n+1),t)).join('')}${btn('book',i,'Book now')}`)},
 book:bookForm,
 view:id=>{const b=books.find(x=>x.id===id);open(`<h2>Booking details</h2>${line('ID',b.id)}${line('Status',status(b))}${line('Package',P[b.pid].name)}${line('Name',b.name)}${line('Departure',`${b.date} from ${b.from}`)}${line('Total',inr(b.total))}${btn('invoice',b.id,'View invoice')}`)},
 invoice:id=>invoice(books.find(x=>x.id===id)),
 ask:id=>open(`<h2>Cancel booking ${esc(id)}?</h2><p>This cannot be undone.</p>${btn('cancel',id,'Yes, cancel booking')} ${btn('close','','Keep booking','alt')}`),
 cancel:id=>{books.find(x=>x.id===id).cancelled=true;save('books',books);renderBooks();close();toast('Booking cancelled')},
 auth:()=>{if(user){user=null;save('user',null);renderAll();return toast('Logged out')}authForm('login')},
 mode:m=>authForm(m)
};
function authForm(m){const r=m==='register';open(`<h2>${r?'Create account':'Log in'}</h2><p class="muted">Demo account stored in this browser. Do not use a real password.</p><form id="authForm" data-mode="${m}" class="form" novalidate>${r?field('Name','name','text'):''}${field('Email','email','email')}${field('Password (6+ characters)','pass','password')}<button class="btn wide">${r?'Register':'Log in'}</button></form>${btn('mode',r?'login':'register',r?'I have an account':'Create an account','alt')}`)}

const submit={
 search:f=>{const v=Object.fromEntries(new FormData(f));
  if(!v.from)return toast('Choose a departure city');
  if(!v.depart||v.depart<today)return toast('Choose a departure date from today onwards');
  if(!v.ret||v.ret<=v.depart)return toast('Return date must be after departure');
  if(!(v.people>=1&&v.people<=12))return toast('Travellers must be 1 to 12');
  trip=v;found={...v,span:Math.round((new Date(v.ret)-new Date(v.depart))/864e5)+1};$('#pCat').value=v.cat;$('#pQ').value='';renderPacks();$('#packages').scrollIntoView()},
 bookForm:f=>{const v=Object.fromEntries(new FormData(f)),a=+v.adults,c=+v.children;
  if(v.name.trim().length<2)return toast('Enter your full name');
  if(!validEmail(v.email))return toast('Enter a valid email address');
  if(!/^[6-9]\d{9}$/.test(v.mobile))return toast('Enter a 10-digit mobile number starting 6–9');
  if(!v.from.trim())return toast('Enter your departure city');
  if(!v.date||v.date<today)return toast('Choose a departure date from today onwards');
  if(!Number.isInteger(a)||a<1||a>12||!Number.isInteger(c)||c<0||c>8)return toast('Use 1–12 adults and 0–8 children');
  const q=quote(f),id='TN-'+Date.now().toString(36).toUpperCase()+Math.random().toString(36).slice(2,5).toUpperCase();
  books.unshift({id,pid:+v.pid,name:v.name.trim(),email:v.email,mobile:v.mobile,from:v.from.trim(),date:v.date,adults:a,children:c,sub:q.sub,off:q.off,tax:q.tax,total:q.total,cancelled:false});save('books',books);$('#bQ').value='';renderBooks();
  open(`<h2>Booking confirmed</h2><p>Your booking ID is <b>${id}</b>.</p>${btn('invoice',id,'View invoice')}`)},
 authForm:f=>{const v=Object.fromEntries(new FormData(f)),r=f.dataset.mode==='register',acc=load('accounts',{}),key=v.email.toLowerCase();
  if(!validEmail(v.email)||v.pass.length<6||(r&&!v.name.trim()))return toast('Fill every field with a valid email and 6+ character password');
  const code=btoa(encodeURIComponent(v.pass));
  if(r){if(acc[key])return toast('That email is already registered');acc[key]={name:v.name.trim(),code};save('accounts',acc)}
  else if(acc[key]?.code!==code)return toast('Email or password is incorrect');
  user={name:acc[key].name,email:key};save('user',user);close();renderAll();toast('Welcome, '+user.name)},
 news:f=>{const e=$('#email').value.trim().toLowerCase();if(!validEmail(e))return toast('Enter a valid email address');save('news',[...new Set([...load('news',[]),e])]);f.reset();toast('Subscribed (demo, no emails are sent)')}
};

document.addEventListener('click',e=>{const t=e.target.closest('[data-a]');if(t)actions[t.dataset.a](t.dataset.id);if(e.target.closest('nav a'))$('#nav').classList.remove('open')});
document.addEventListener('submit',e=>{e.preventDefault();submit[e.target.getAttribute('id')](e.target)});
document.addEventListener('input',e=>{const id=e.target.id;if(e.target.closest('#bookForm'))showQuote();else if(/^d/.test(id))renderDest();else if(/^p/.test(id))renderPacks();else if(id==='bQ')renderBooks()});

document.querySelectorAll('.cats').forEach(s=>s.innerHTML='<option value="">All categories</option>'+['Beach','Heritage','Mountain','City'].map(c=>`<option>${c}</option>`).join(''));
document.querySelectorAll('.sort').forEach(s=>s.innerHTML='<option value="">Recommended</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="rate">Highest rated</option>');
$('#toSelect').innerHTML+=P.map(p=>`<option>${p.place}</option>`).join('');
$('#search').depart.min=$('#search').ret.min=today;
if(load('dark',false))document.body.classList.add('dark');
renderAll();
