const $=q=>document.querySelector(q), all=q=>document.querySelectorAll(q);
const menu=$('#links'),burger=$('#burger');
function toggle(v){menu.classList.toggle('open',v);burger.setAttribute('aria-expanded',v);burger.textContent=v?'×':'☰'}
burger.onclick=()=>toggle(!menu.classList.contains('open'));menu.onclick=()=>toggle(false);
const dialog=$('#download'),start=$('#get'),statusText=$('#status'),progress=$('progress'),save=$('#saveAs');
const releaseURL='https://github.com/eyakat/law-tip/releases/download/v1.1.0-beta/LAW-TIP-1.1-Premium-Windows-x64.zip';
all('.down').forEach(b=>b.onclick=()=>{toggle(false);dialog.showModal()});
save.href=releaseURL;
start.onclick=()=>{
 statusText.textContent='Загрузка с GitHub. Если она не началась, нажмите «Сохранить ZIP».';
 save.hidden=false;
 window.location.assign(releaseURL);
};
let laws=[];const input=$('#query'),out=$('#result');
function render(){
 const normalize=t=>t.toLowerCase().replaceAll('ё','е').replaceAll(',','.');
 const words=normalize(input.value).match(/[а-я]+|\d+(?:[.-]\d+)*/g)||[];
 out.replaceChildren();
 const filtered=laws.filter(l=>words.every(w=>/^\d/.test(w)?l.Num===w:['ук','коап','пк','упк','фз','пдд'].includes(w)?normalize(l.Cat)===w:normalize(l.Title+' '+l.Doc+' '+l.Note).includes(w)));
 if(!filtered.length){out.textContent='В демо нет такой статьи. Попробуйте другое слово или откройте форум RMRP.';return}
 for(const l of filtered){
 const card=document.createElement('section'),h=document.createElement('h3'),p=document.createElement('p'),a=document.createElement('a');
 h.textContent=l.Cat+' '+l.Num+' · '+l.Title;p.textContent=l.Note.split('|').at(-1);a.href=l.Url;a.target='_blank';a.rel='noopener';a.textContent='Открыть на форуме RMRP';card.append(h,p,a);out.append(card)}
 out.scrollTop=0
}
fetch('./laws.json').then(r=>r.json()).then(data=>{laws=data;render();input.oninput=render;all('.examples button').forEach(b=>b.onclick=()=>{input.value=b.textContent;render()})}).catch(()=>out.textContent='Не удалось открыть карточки. Обновите страницу.');
$('#share').onclick=async()=>{const url=location.href.split('#')[0];try{await navigator.clipboard.writeText(url);$('#share').textContent='Ссылка скопирована';setTimeout(()=>$('#share').textContent='Скопировать ссылку',2300)}catch{prompt('Ссылка на LAW TIP',url)}};
const mdl=$('#model');let stage;
$('#explore').onclick=async()=>{mdl.showModal();try{if(!stage){try{stage=(await import('./scales.js')).create($('#scene'),$('#motion'))}catch{stage=(await import('./balance.js')).create($('#scene'),$('#motion'))}};stage.play()}catch{ $('#scene').style.background='url(hero.webp) 84% center/cover';$('#tips').textContent='Для вращения модели нужен WebGL.';$('#motion').hidden=true}};
mdl.onclose=()=>stage?.stop();for(const d of [mdl,dialog])d.addEventListener('click',e=>{if(e.target===d&&e.clientX<d.getBoundingClientRect().left||e.target===d&&e.clientX>d.getBoundingClientRect().right)d.close()});
const art=$('.art'),modelBtn=$('#explore'),caps=$('#caps');
let liveStage;
modelBtn.onclick=async()=>{
 if(!liveStage){try{liveStage=(await import('./scales.js')).create($('#live'),$('#motion'))}catch{liveStage=(await import('./balance.js')).create($('#live'),$('#motion'))}}
 const active=art.classList.toggle('show3d');modelBtn.lastChild.textContent=active?' Вернуть фото':' Вращать в 3D';
 if(active)liveStage.play();else liveStage.stop();
};
caps.onclick=()=>{let on=caps.classList.toggle('pressed');$('#sample').textContent=on?'УК 44 · Кража — '+(laws.find(l=>l.Id==='58209:44')?.Note||'Открыть статью'):'Показать пример памятки'};
