(function(){
function state(r){if(r.status==='revoked'||r.status==='suspended')return r.status;const today=new Date();const t=today.getFullYear()+'-'+String(today.getMonth()+1).padStart(2,'0')+'-'+String(today.getDate()).padStart(2,'0');return r.expires<t?'expired':r.issued>t?'pending':'active'}
const labels={active:['Хүчинтэй','Valid'],expired:['Хугацаа дууссан','Expired'],suspended:['Түдгэлзсэн','Suspended'],revoked:['Хүчингүй','Revoked'],pending:['Хараахан эхлээгүй','Not yet valid']};
function lang(){try{return localStorage.getItem('mgpc-language')==='en'?'en':'mn'}catch{return 'mn'}}
function label(s){return labels[s]?.[lang()==='en'?1:0]||s}
function url(number){const u=new URL('../registry/',location.href);u.searchParams.set('certificate',number);return u.href}
function qr(container,text){container.replaceChildren();const q=new QRCode(-1,QRErrorCorrectLevel.M);q.addData(text);q.make();const n=q.getModuleCount(),pad=4,scale=5,c=document.createElement('canvas');c.width=c.height=(n+pad*2)*scale;const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#082a46';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))ctx.fillRect((x+pad)*scale,(y+pad)*scale,scale,scale);container.append(c);return c}
function el(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e}
window.MGPC={state,label,lang,url,qr,el,labels};
})();
