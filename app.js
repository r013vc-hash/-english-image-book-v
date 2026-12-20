'use strict';
const $=id=>document.getElementById(id),groups={all:'すべて',morning:'朝の準備',bus:'バス・移動',school:'学校到着・研究室',hr:'朝のホームルーム',class:'授業中',lunch:'昼休み・食事',after:'放課後・部活動',walk:'帰宅途中',home:'帰宅後・就寝前',daily:'初対面・日常会話'};
for(const [key,name] of Object.entries(groups))$('scene').add(new Option(name+' ('+data.filter(x=>key==='all'||x.group===key).length+')',key));
let learned={},limit=24,token=0,current=null;
const key='eib-learned',warn=()=>$('warning').textContent='このブラウザでは習得記録を保存できません。';
try{
 learned=JSON.parse(localStorage.getItem(key)||'{}')||{};
 if(!localStorage.getItem('eib-v4-imported')){
  for(let i=828;i<=831;i++)delete learned[i];
  localStorage.setItem(key,JSON.stringify(learned));localStorage.setItem('eib-v4-imported','1')
 }
}catch(e){warn()}
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[’‘']/g,'').replace(/\s+/g,' ').trim();
const searchData=data.map(x=>norm([x.en,x.ja,x.b,x.bj,x.note].join(' ')));
function selected(){
 const q=norm($('search').value),s=$('scene').value,f=$('filter').value;
 return data.filter((x,i)=>(s==='all'||s===x.group)&&(f==='all'||!!learned[x.id]===(f==='done'))&&(!q||(/^#?\d+$/.test(q)?x.id===Number(q.replace('#','')):searchData[i].includes(q))))
}
function stop(){token++;if(window.speechSynthesis)speechSynthesis.cancel();current=null;$('status').textContent=''}
function play(items){
 stop();if(!items.length)return;
 if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){$('status').textContent='このブラウザは読み上げに対応していません。';return}
 const t=token;let n=0;
 function next(){
 if(t!==token)return;
 if(n>=items.length){if(!$('repeat').checked){current=null;$('status').textContent='再生終了';return}n=0}
 const [id,s]=items[n++],u=current=new SpeechSynthesisUtterance(s);
 u.lang='en-US';u.rate=Number($('rate').value);
 const voices=speechSynthesis.getVoices().filter(v=>/^en[-_]/i.test(v.lang)&& (navigator.onLine||v.localService)).sort((a,b)=>score(b)-score(a));
 function score(v){return Number(v.localService)*2+Number(/^en[-_]US/i.test(v.lang))}
 if(voices.length)u.voice=voices[0];
 $('status').textContent='再生中　No. '+id+'　'+n+' / '+items.length+($('quiz').checked?'':'　'+s);
 u.onend=()=>{if(t===token)setTimeout(next,250)};
 u.onerror=()=>{if(t===token)$('status').textContent='読み上げに失敗しました。端末の英語音声と通信状態をご確認ください。'};
 if(speechSynthesis.paused)speechSynthesis.resume();speechSynthesis.speak(u)
 }next()
}
const lines=(x,dialog=$('dialog').checked)=>dialog?(x.second?[[x.id,x.b],[x.id,x.en]]:[[x.id,x.en],[x.id,x.b]]):[[x.id,x.en]];
const stars=(label,n)=>'<span>'+label+' <b aria-label="5段階で'+n+'">'+'★'.repeat(n)+'☆'.repeat(5-n)+'</b></span>';
function updateCount(){
 const num=data.filter(x=>learned[x.id]).length;
 $('count').textContent=selected().length+' 件　｜　習得済み '+num+' / 831';document.querySelector('progress').value=num
}
function addCard(x){
 const el=document.createElement('article'),quiz=$('quiz').checked;
 el.dataset.id=x.id;const [sheet,w,h,left,top]=art[x.id]||[0,400,400,0,0];
 const answer='<h2 lang="en">'+x.en+'</h2>',note='<p class="note"><b>ニュアンス</b>'+x.note+'</p>';
 const pair=x.second?[[x.b,x.bj],[x.en,x.ja]]:[[x.en,x.ja],[x.b,x.bj]];const conversation=pair.map(([en,ja],i)=>'<div class="line"><strong lang="en">'+(i?'B':'A')+'　'+en+'</strong><span>'+ja+'</span></div>').join('');
 el.innerHTML='<button class="picture" aria-label="番号'+x.id+'を再生"><img loading="lazy" style="width:'+w+'%;height:'+h+'%;left:'+left+'%;top:'+top+'%" src="art/'+sheet+'.webp" alt=""><span class="badge">'+String(x.id).padStart(3,'0')+'　'+groups[x.group]+'</span></button><div class="inner">'+(quiz?'':answer)+'<div class="tag">'+x.ja+'</div><div class="row ctrl"><button class="primary speak">▶ 英文</button><button class="conversation">▶ 会話</button><button class="learn"></button></div><div class="stars">'+stars('使用頻度',x.freq)+stars('優先度',x.prio)+'</div>'+(quiz?'<details><summary>答えと会話例を見る</summary>'+answer+note+conversation+'</details>':note+'<details><summary>会話例と和訳</summary>'+conversation+'</details>')+'</div>';
 const get=c=>el.querySelector('.'+c);
 get('picture').onclick=()=>play(lines(x));get('speak').onclick=()=>play(lines(x,false));get('conversation').onclick=()=>play(lines(x,true));
 const learn=get('learn');function mark(){learn.textContent=learned[x.id]?'✓ 習得済み':'未習得';learn.setAttribute('aria-pressed',String(!!learned[x.id]))}mark();
 learn.onclick=()=>{learned[x.id]=!learned[x.id];try{localStorage.setItem(key,JSON.stringify(learned))}catch(e){warn()}
 if($('filter').value!=='all'){stop();render()}else{mark();updateCount()}};
 $('cards').append(el)
}
function render(from=0){
 const r=selected();if(!from)$('cards').textContent='';
 if(!r.length)$('cards').textContent='該当するカードがありません。場面や検索条件を変更してください。';
 r.slice(from,limit).forEach(addCard);updateCount();$('more').hidden=r.length<=limit;$('all').disabled=!r.length
}
function reset(){stop();limit=24;render()}
$('scene').onchange=$('filter').onchange=$('search').oninput=reset;
$('quiz').onchange=()=>{stop();render()};
$('more').onclick=()=>{limit+=24;render(limit-24)};
$('all').onclick=()=>play(selected().flatMap(x=>lines(x)));$('stop').onclick=stop;$('up').onclick=()=>scrollTo(0,0);
render();
const state=s=>$('offline').textContent=s;
if('serviceWorker'in navigator&&window.isSecureContext&&location.protocol!=='file:'){
 navigator.serviceWorker.register('./sw.js').then(r=>{
 const ready=()=>state('✓ オフライン利用可');
 if(r.installing){state('教材を端末に保存中…');const w=r.installing;w.addEventListener('statechange',()=>{if(w.state==='redundant')state('保存に失敗しました。オンラインで再読み込みしてください');if(w.state==='activated')ready()})}
 navigator.serviceWorker.ready.then(ready);
 }).catch(()=>state('保存できませんでした。オンラインで再読み込みしてください'))
}else state('オフライン保存には HTTPS で開いてください');
