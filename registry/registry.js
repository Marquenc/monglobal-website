const {el,state,label,lang}=MGPC;
const $=id=>document.getElementById(id);
let language=lang(), records=[],updates=[],loading=true,error=false,exactCertificate=new URLSearchParams(location.search).get('certificate');
const original=new Map([...document.querySelectorAll('[data-en]')].map(e=>[e,e.textContent]));
const t=(mn,en)=>language==='en'?en:mn;
async function fetchPublished(table){
 const cfg=MGPC_SUPABASE, all=[];let start=0;
 for(;;){const u=new URL(cfg.url+'/rest/v1/'+table);u.searchParams.set('select','*');u.searchParams.set('published','eq.true');u.searchParams.set('order','created_at.desc,id.asc');u.searchParams.set('limit','500');u.searchParams.set('offset',String(start));const response=await fetch(u,{headers:{apikey:cfg.key,Accept:'application/json'}});
 if(!response.ok)throw new Error('Database request failed');const rows=await response.json();if(!Array.isArray(rows))throw Error('Invalid response');all.push(...rows);if(rows.length<500)return all;start+=rows.length;}
}
function render(){const result=$('results'),news=$('news-list');result.replaceChildren();news.replaceChildren();
 if(loading){$('count').textContent=t('Бүртгэл уншиж байна…','Loading registry…');return}
 if(error){$('count').textContent='';result.append(el('div',t('Мэдээллийн сантай холбогдож чадсангүй. Дахин оролдоно уу.','Could not connect to the registry. Please try again.'),'empty'));return}
 const q=$('query').value.trim().toLowerCase();const rs=records.filter(r=>r.published&&(!q||(exactCertificate!==null?String(r.number).toLowerCase()===q:[r.number,r.organization,r.standard].some(v=>String(v).toLowerCase().includes(q)))));$('count').textContent=t('Илэрц: ','Results: ')+rs.length;
 if(!rs.length)result.append(el('div',t('Бүртгэл олдсонгүй. Дугаар эсвэл нэрээ шалгана уу.','No matching published records. Check the number or name.'),'empty'));
 rs.forEach(r=>{const a=el('article',undefined,'result'),h=el('div',undefined,'result-head'),left=el('div');left.append(el('span',r.number,'record-code'),el('h3',r.organization),el('p',r.standard));h.append(left,el('span',label(state(r)),'status '+state(r)));a.append(h);const d=el('div',undefined,'details');for(const [k,v] of [[t('Олгосон','Issued'),r.issued],[t('Хүчинтэй хүртэл','Expires'),r.expires],[t('Төрөл','Type'),r.standard]]){const x=el('div');x.append(el('small',k),el('b',v));d.append(x)}a.append(d,el('p',t('Хамрах хүрээ: ','Scope: ')+r.scope));result.append(a)});
 if(!updates.length)news.append(el('p',t('Одоогоор нийтэлсэн зар байхгүй.','No published announcements yet.'),'muted'));updates.filter(x=>x.published).forEach(x=>{const a=el('div',undefined,'update-item'),c=el('div');c.append(el('small',x.type==='training'?t('Сургалт','Training'):t('Мэдээ','News'),'record-code'),el('h3',x.title),el('p',x.body));a.append(c);news.append(a)})
}
async function reload(){loading=true;error=false;render();try{[records,updates]=await Promise.all([fetchPublished('mgpc_certificates'),fetchPublished('mgpc_updates')])}catch{records=[];updates=[];error=true}finally{loading=false;render()}}
function change(l){language=l;try{localStorage.setItem('mgpc-language',l)}catch{}document.documentElement.lang=l;for(const [e,mn]of original)e.textContent=l==='en'?e.dataset.en:mn;for(const k of ['mn','en']){$(k).classList.toggle('active',k===l);$(k).setAttribute('aria-pressed',String(k===l))}$('query').placeholder=t('Гэрчилгээний дугаар / байгууллагын нэр','Certificate number / organization');render()}
$('mn').onclick=()=>change('mn');$('en').onclick=()=>change('en');$('search').onsubmit=e=>{e.preventDefault();exactCertificate=null;if(error)reload();else render()};$('clear').onclick=()=>{exactCertificate=null;$('query').value='';if(error)reload();else render()};$('query').value=new URLSearchParams(location.search).get('certificate')||'';change(language);reload();
