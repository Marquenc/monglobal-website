const {el,lang}=MGPC;
const $=id=>document.getElementById(id);
let language=lang(),category='all',items=[],loading=true,error=false;
const original=new Map([...document.querySelectorAll('[data-en]')].map(e=>[e,e.textContent]));
const t=(mn,en)=>language==='en'?en:mn;
function formatDate(raw){if(!raw)return '';const d=new Date(raw);if(!Number.isFinite(d.getTime()))return '';return new Intl.DateTimeFormat(language==='en'?'en-GB':'mn-MN',{year:'numeric',month:'long',day:'numeric',timeZone:'Asia/Ulaanbaatar'}).format(d)}
function render(){
 const posts=$('posts'),status=$('status');posts.replaceChildren();$('retry-row').hidden=!error;
 if(loading){status.textContent=t('Мэдээлэл уншиж байна…','Loading announcements…');return}
 if(error){status.textContent=t('Мэдээллийн сантай холбогдож чадсангүй.','Could not connect to the announcements database.');return}
 const q=$('search').value.trim().toLocaleLowerCase(),filtered=items.filter(x=>(category==='all'||x.type===category)&&(!q||[x.title,x.body].some(v=>String(v??'').toLocaleLowerCase().includes(q))));
 status.textContent=t('Нийт: ','Total: ')+filtered.length;
 if(!filtered.length){posts.append(el('div',q?t('Хайлтад тохирох зар олдсонгүй.','No matching announcements.'):t('Одоогоор нийтэлсэн зар байхгүй.','No announcements published yet.'),'empty'));return}
 for(const x of filtered){const a=el('article',undefined,'news-post');a.dataset.type=x.type;const meta=el('div',undefined,'news-meta');meta.append(el('span',x.type==='training'?t('Сургалт','Training'):t('Мэдээ','News'),'news-type'));const date=formatDate(x.created_at);if(date){const d=el('time',date);d.dateTime=x.created_at;meta.append(d)}a.append(meta,el('h2',String(x.title??'')),el('p',String(x.body??'')));posts.append(a)}
}
async function fetchPosts(){
 loading=true;error=false;render();const all=[];
 try{for(let offset=0;;offset+=500){const u=new URL(MGPC_SUPABASE.url+'/rest/v1/mgpc_updates');u.searchParams.set('select','id,type,title,body,published,created_at');u.searchParams.set('published','eq.true');u.searchParams.set('order','created_at.desc,id.asc');u.searchParams.set('limit','500');u.searchParams.set('offset',String(offset));const res=await fetch(u,{cache:'no-store',headers:{apikey:MGPC_SUPABASE.key,Accept:'application/json'}});if(!res.ok)throw Error('Request failed');const rows=await res.json();if(!Array.isArray(rows))throw Error('Invalid response');all.push(...rows.filter(x=>x.published===true&&(x.type==='news'||x.type==='training')));if(rows.length<500)break}items=all}
 catch{items=[];error=true}finally{loading=false;render()}
}
function change(l){language=l;try{localStorage.setItem('mgpc-language',l)}catch{}document.documentElement.lang=l;document.title=t('Мэдээ, сургалт | MGPC','News & training | MGPC');for(const [e,mn]of original)e.textContent=l==='en'?e.dataset.en:mn;for(const k of ['mn','en']){$(k).classList.toggle('active',k===l);$(k).setAttribute('aria-pressed',String(k===l))}$('search').placeholder=t('Зар хайх…','Search announcements…');render()}
const filters=[...document.querySelectorAll('[data-filter]')];for(const b of filters)b.onclick=()=>{category=b.dataset.filter;for(const x of filters)x.setAttribute('aria-pressed',String(x===b));render()};
$('search').oninput=render;$('retry').onclick=fetchPosts;$('mn').onclick=()=>change('mn');$('en').onclick=()=>change('en');change(language);fetchPosts();
