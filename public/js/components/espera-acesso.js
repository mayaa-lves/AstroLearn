/* Cena de passagem da landing para o acesso. Não consulta autenticação. */
const stages={
 login:['Sua próxima descoberta começa aqui','Preparando a tela de login…'],
 cadastro:['Seu universo está começando','Preparando a tela de cadastro…'],
};
const assets=new URL('../../assets/',import.meta.url);
let dialog,image,title,status,pause,slowTimer,opener,manualPause=false;
const tasks=new Map();
const motion=matchMedia('(prefers-reduced-motion: reduce)');
function updateMotion(){
 if(!dialog?.open)return;
 const stopped=manualPause||motion.matches||document.hidden||document.body.classList.contains('motion-off')||document.body.classList.contains('motion-paused');
 dialog.classList.toggle('is-paused',stopped);
 const src=new URL('animacoes/chat/et-lilas'+(stopped?'-parado.png':'.gif'),assets).href;
 if(image.getAttribute('src')!==src)image.src=src;
 pause.setAttribute('aria-pressed',String(manualPause));pause.textContent=manualPause?'Retomar animação':'Pausar animação';pause.hidden=motion.matches;
}
function current(){const value=[...tasks.values()].at(-1);if(!value)return;title.textContent=value.title;status.textContent=value.message;updateMotion();}
function build(){
 if(dialog)return;
 dialog=document.createElement('dialog');dialog.id='astroAuthWait';dialog.className='auth-wait';dialog.setAttribute('aria-labelledby','authWaitTitle');dialog.setAttribute('aria-describedby','authWaitStatus');dialog.tabIndex=-1;
 dialog.innerHTML=`<div class="auth-wait-scene"><img class="auth-wait-brand" src="${new URL('imagens/marca/astrolearn-livro-completa.svg',assets).href}" alt="AstroLearn" width="174" height="40"><div class="auth-wait-copy"><p class="auth-wait-eyebrow">UMA DESCOBERTA DE CADA VEZ</p><h1 id="authWaitTitle"></h1><p id="authWaitStatus" role="status" aria-live="polite" aria-atomic="true"></p></div><div class="auth-wait-sky"><span class="auth-wait-planet" aria-hidden="true"></span><span class="auth-wait-ring" aria-hidden="true"></span><span class="auth-wait-star star-one" aria-hidden="true">✦</span><span class="auth-wait-star star-two" aria-hidden="true">✧</span><span class="auth-wait-star star-three" aria-hidden="true">✦</span><div class="auth-wait-track" aria-hidden="true"><span class="auth-wait-walker"><img alt="" width="220" height="220" draggable="false"></span></div><div class="auth-wait-path" aria-hidden="true"></div></div><div class="auth-wait-bottom"><span class="auth-wait-dots" aria-hidden="true"><i></i><i></i><i></i></span><p>Logo você poderá continuar sua aventura.</p><button type="button" class="auth-wait-pause" aria-pressed="false">Pausar animação</button></div></div>`;
 document.body.append(dialog);image=dialog.querySelector('.auth-wait-walker img');title=dialog.querySelector('#authWaitTitle');status=dialog.querySelector('#authWaitStatus');pause=dialog.querySelector('.auth-wait-pause');
 pause.onclick=()=>{manualPause=!manualPause;updateMotion();};
 // A cena acompanha a navegação entre páginas.
 dialog.addEventListener('cancel',e=>{if(tasks.size)e.preventDefault();});
 motion.addEventListener('change',updateMotion);document.addEventListener('visibilitychange',updateMotion);
 new MutationObserver(updateMotion).observe(document.body,{attributes:true,attributeFilter:['class']});
}
function dismiss(){
 clearTimeout(slowTimer);slowTimer=0;
 if(dialog?.open)dialog.close();document.documentElement.classList.remove('auth-wait-open');image?.removeAttribute('src');
}
export function iniciarEsperaAcesso(stage='login'){
 build();const [heading,message]=stages[stage]||stages.login,key=Symbol(stage);tasks.set(key,{title:heading,message});
 if(!dialog.open){
  opener=document.activeElement;manualPause=false;title.textContent=heading;status.textContent=message;pause.hidden=motion.matches;document.documentElement.classList.add('auth-wait-open');
  try{dialog.showModal();}catch{tasks.delete(key);document.documentElement.classList.remove('auth-wait-open');return {atualizar(){},encerrar(){}};}
  slowTimer=setTimeout(()=>{if(tasks.size){const value=[...tasks.values()].at(-1);value.message='A página está demorando um pouco para carregar. Estamos preparando sua entrada.';current();}},9000);
 }
 current();dialog.focus();
 return {atualizar(message){const value=tasks.get(key);if(value){clearTimeout(slowTimer);slowTimer=0;value.message=message;current();}},encerrar(){if(!tasks.delete(key))return;if(tasks.size)current();else{dismiss();if(opener?.isConnected&&!opener.disabled)opener.focus();opener=null;}}};
}
function reset(){tasks.clear();dismiss();opener=null;}
window.addEventListener('pagehide',reset);window.addEventListener('pageshow',e=>{if(e.persisted)reset();});
