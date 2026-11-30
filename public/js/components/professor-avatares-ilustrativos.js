/* Representações locais para a visão do professor; não são fotos sincronizadas. */
const memory=new Map();
function hash(text){let value=2166136261;for(const char of text){value^=char.codePointAt(0);value=Math.imul(value,16777619);}return (value>>>0).toString(36);}
export function representativeIndex(name,ownerId){
 const normalized=String(name||'').normalize('NFKC').trim().replace(/\s+/g,' ').toLocaleLowerCase('pt-BR');
 const key='astrolearn:professor-avatar-ilustrativo:v1:'+ownerId+':'+hash(normalized);
 if(memory.has(key))return memory.get(key);
 let selected=null;
 try{const raw=localStorage.getItem(key);if(raw!==null&&/^[0-7]$/.test(raw))selected=Number(raw);}catch{/* Continua em memória se o armazenamento estiver bloqueado. */}
 if(selected===null){
  const random=new Uint32Array(1);
  if(globalThis.crypto?.getRandomValues){crypto.getRandomValues(random);selected=random[0]%8;}else selected=Math.floor(Math.random()*8);
  try{localStorage.setItem(key,String(selected));}catch{}
 }
 memory.set(key,selected);return selected;
}
export function initRepresentativeAvatars(ownerId){
 if(!location.pathname.includes('/professor/')||document.body.dataset.representativeAvatars==='true')return;
 document.body.dataset.representativeAvatars='true';
 const style=document.createElement('style');
 const real=new URL('../../assets/avatares/ets-perfil.png',import.meta.url).href;
 const pixel=new URL('../../assets/avatares/ets-perfil.pixel.png',import.meta.url).href;
 style.textContent=`
 :root{--representative-avatar-sheet:url("${real}")}
 html[data-astro-tema=pixel],html[data-visual-style=pixel]{--representative-avatar-sheet:url("${pixel}")}
 body .astro-representative-avatar{box-sizing:border-box;background-image:var(--representative-avatar-sheet)!important;background-size:400% 200%!important;background-position:var(--representative-avatar-position)!important;background-repeat:no-repeat!important;color:transparent!important;overflow:hidden;border-radius:50%}
 body .representative-member-name{display:inline-flex;align-items:center;gap:10px;min-width:0}
 body .representative-added-avatar{display:inline-block;flex:0 0 34px;width:34px;height:34px;background-color:#eadcf3}
 body .representative-student-title{display:flex;align-items:center;gap:12px}
 body .representative-student-title .representative-added-avatar{flex-basis:46px;width:46px;height:46px}
 `;document.head.append(style);
 function paint(node,name){
  name=String(name||'').trim();if(!name)return;
  const index=representativeIndex(name,ownerId),signature=hash(name)+'|'+index;
  if(node.dataset.representativeSignature===signature&&!node.textContent)return;
  node.dataset.representativeSignature=signature;node.classList.add('astro-representative-avatar');node.style.setProperty('--representative-avatar-position',`${index%4*100/3}% ${index<4?0:100}%`);
  if(node.textContent)node.textContent='';
  // Não anuncia a imagem como uma escolha real da conta do aluno.
  if(node.getAttribute('aria-hidden')!=='true'){node.setAttribute('role','img');node.setAttribute('aria-label','Avatar ilustrativo de '+name);}
 }
 function added(host,name){
  let photo=host.querySelector(':scope>.representative-added-avatar');
  if(!photo){photo=document.createElement('span');photo.className='representative-added-avatar';photo.setAttribute('aria-hidden','true');host.prepend(photo);}
  paint(photo,name);
 }
 function scan(){
  for(const photo of document.querySelectorAll('.room-portrait'))paint(photo,photo.closest('.room-student-link')?.querySelector('.room-student-name strong')?.textContent);
  for(const photo of document.querySelectorAll('.mesa-student-avatar'))paint(photo,photo.closest('.mesa-table-person')?.querySelector('.mesa-student-name')?.textContent||photo.closest('.mesa-identity')?.querySelector('.mesa-identity-name strong')?.textContent);
  for(const photo of document.querySelectorAll('.question-avatar'))paint(photo,photo.closest('.question-identity')?.querySelector('h2')?.textContent);
  for(const photo of document.querySelectorAll('.qr-avatar'))paint(photo,photo.closest('.qr-identity')?.querySelector('strong')?.textContent);
  if(document.body.dataset.page==='teams')for(const name of document.querySelectorAll('#dialogContent .member>span')){name.classList.add('representative-member-name');added(name,name.textContent);}
  if(document.body.dataset.page==='student'){
   const heading=document.getElementById('pageTitle');if(heading?.textContent.trim()){heading.classList.add('representative-student-title');added(heading,heading.textContent);}
  }
  for(const heading of document.querySelectorAll('.quiz-results-dialog:not(.qr-dashboard)>div>h3')){heading.classList.add('representative-member-name');added(heading,heading.textContent);}
 }
 let queued=false;
 const schedule=()=>{if(queued)return;queued=true;queueMicrotask(()=>{queued=false;scan();});};
 const observer=new MutationObserver(schedule);observer.observe(document.body,{childList:true,subtree:true});scan();
 window.addEventListener('pagehide',()=>observer.disconnect());
 window.addEventListener('pageshow',event=>{if(event.persisted){observer.observe(document.body,{childList:true,subtree:true});schedule();}});
}
