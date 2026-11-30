/* Progresso indeterminado: acompanha a espera real, sem inventar porcentagens. */
export function showQuizGenerationProgress(){
 const make=(tag,text='',cls='')=>{const n=document.createElement(tag);n.textContent=text;n.className=cls;return n;};
 const previous=document.activeElement,dialog=make('dialog','','quiz-generation-dialog');
 const art=make('div','','qg-orbit');art.setAttribute('aria-hidden','true');art.append(make('span','✦','qg-star'),make('i'),make('i'));
 const label=make('p','ASSISTENTE DE QUESTÕES','qg-eyebrow'),title=make('h2','Criando suas questões'),status=make('p','A IA está preparando o conteúdo. Isso pode levar um pouco.','qg-status'),elapsed=make('span','0 s de espera','qg-elapsed'),track=make('div','','qg-track');track.setAttribute('aria-hidden','true');track.append(make('i'));
 title.id='quizGenerationTitle';dialog.setAttribute('aria-labelledby',title.id);dialog.setAttribute('aria-describedby','quizGenerationStatus');status.id='quizGenerationStatus';status.setAttribute('role','status');status.setAttribute('aria-live','polite');dialog.setAttribute('aria-busy','true');dialog.tabIndex=-1;
 dialog.append(art,label,title,status,track,elapsed,make('p','Seu tema e seu rascunho estão preservados.','qg-footnote'));document.body.append(dialog);dialog.addEventListener('cancel',event=>event.preventDefault());dialog.showModal();dialog.focus();
 const start=Date.now();let stopped=false;
 const timer=setInterval(()=>{const seconds=Math.floor((Date.now()-start)/1000);elapsed.textContent=seconds+' s de espera';if(seconds>=45)status.textContent='Ainda estamos aguardando a IA. Se ela estiver ocupada, avisaremos aqui.';else if(seconds>=20)status.textContent='A geração continua em andamento. Aguarde mais um pouco.';},1000);
 return ()=>{if(stopped)return;stopped=true;clearInterval(timer);dialog.removeAttribute('aria-busy');dialog.close();dialog.remove();requestAnimationFrame(()=>{if(previous?.isConnected&&!previous.disabled)previous.focus();});};
}
