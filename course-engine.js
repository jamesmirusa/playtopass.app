/* Play to Pass Academy — full course engine (client-side).
   Modes: Practice, FSRS Review, Timed Exam, Duel vs Bot, Weak Areas, Bookmarks.
   Progress: localStorage per course (rating, XP, streak, league, FSRS cards, bookmarks, module stats). */
(function(){
const C=window.COURSE,$=id=>document.getElementById(id),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const DAY=864e5,now=()=>Date.now(),today=()=>new Date().toISOString().slice(0,10);
let ALL=[],Q=[],i=0,mode='practice',filter='all',sel=new Set(),matrixSel={},bowSel={a:new Set(),p:new Set(),c:null},checked=false;
let session={answered:0,correct:0},exam=null,duel=null,timerInt=null,startedAt=0;
const KEY='ptp-course-'+C.id+'-v2';
let S=load();
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}}
function save(){localStorage.setItem(KEY,JSON.stringify(S))}
S=Object.assign({rating:1000,xp:0,weekXp:0,weekStart:today(),streak:0,lastDay:'',answered:0,correct:0,cards:{},bookmarks:[],mods:{},duels:{w:0,l:0}},S);
if((now()-new Date(S.weekStart))/DAY>=7){S.weekXp=0;S.weekStart=today()}
function touchDay(){const t=today();if(S.lastDay!==t){const y=new Date(now()-DAY).toISOString().slice(0,10);S.streak=(S.lastDay===y)?S.streak+1:1;S.lastDay=t;save()}}
function title(r){const T=C.titles;return r>=1450?T[5]:r>=1300?T[4]:r>=1180?T[3]:r>=1080?T[2]:r>=1020?T[1]:T[0]}
function league(){const base=[['Aigerim',420],['Marcus',365],['Sofia',310],['Kenji',255],['Priya',205],['Omar',160],['Lena',120],['Diego',85],['Nia',50]];
 const rows=base.map(([n,x])=>({n,x,you:false}));rows.push({n:'You',x:S.weekXp,you:true});return rows.sort((a,b)=>b.x-a.x)}
function leagueName(){const r=S.rating;return r>=1350?'Diamond League':r>=1220?'Platinum League':r>=1120?'Gold League':r>=1040?'Silver League':'Bronze League'}
function dueCards(){return ALL.filter(q=>{const c=S.cards[q.uid];return c&&c.due<=now()})}
function statsHTML(){
 const acc=S.answered?Math.round(100*S.correct/S.answered):0;
 return `<span class="stat">⭐ Rating <b>${S.rating}</b> · ${esc(title(S.rating))}</span>
 <span class="stat">🏆 ${leagueName()}</span><span class="stat">⚡ XP <b>${S.xp}</b> (week ${S.weekXp})</span>
 <span class="stat">🔥 Streak <b>${S.streak}</b> day${S.streak===1?'':'s'}</span>
 <span class="stat">🎯 Accuracy <b>${acc}%</b> · ${S.correct}/${S.answered}</span>
 <span class="stat">🧠 FSRS due <b>${dueCards().length}</b></span>
 <span class="stat">🔖 Bookmarks <b>${S.bookmarks.length}</b></span>
 <span class="stat">⚔️ Duels <b>${S.duels.w}W–${S.duels.l}L</b></span>`}
function modulesHTML(mods){
 return Object.entries(mods).map(([m,c])=>{const st=S.mods[m]||{a:0,c:0};const acc=st.a?Math.round(100*st.c/st.a):null;
  return `<div class="mod"><b>${esc(m)}</b>${c} questions${acc===null?'':` · <span class="${acc<60?'weak':acc>=80?'strong':''}">${acc}% (${st.c}/${st.a})</span><div class="meter"><i style="width:${acc}%"></i></div>`}</div>`}).join('')}
function weakModules(){return Object.entries(S.mods).filter(([,v])=>v.a>=3).sort((a,b)=>(a[1].c/a[1].a)-(b[1].c/b[1].a)).map(([m])=>m)}
function shuffle(a){a=[...a];for(let j=a.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]]}return a}
function normalizeClassic(q,idx){return Object.assign({},q,{type:'classic',uid:q.id||(C.id+'-c'+idx),correct:[q.correct],rationale:q.explanation})}
async function boot(){
 const parts=await Promise.all(C.sources.map(async s=>{const d=await fetch(s.url).then(r=>r.json());
   const items=(d.questions||d.items||[]).map((q,idx)=>s.kind==='classic'?normalizeClassic(q,idx):Object.assign({},q,{uid:C.id+'-'+q.type+'-'+idx}));
   return {d,items}}));
 ALL=parts.flatMap(p=>p.items);
 const mods={};ALL.forEach(q=>{mods[q.module]=(mods[q.module]||0)+1});
 $('mods').innerHTML=modulesHTML(mods);$('stats').innerHTML=statsHTML();
 const kinds=C.kinds||[['all','All']];
 $('filters').innerHTML=kinds.map(([k,l])=>`<button class="fbtn${k==='all'?' on':''}" data-k="${k}">${l}</button>`).join('');
 document.querySelectorAll('#filters .fbtn').forEach(b=>b.onclick=()=>{filter=b.dataset.k;document.querySelectorAll('#filters .fbtn').forEach(x=>x.classList.remove('on'));b.classList.add('on');startMode(mode)});
 document.querySelectorAll('.mode').forEach(b=>b.onclick=()=>startMode(b.dataset.mode));
 startMode('practice');
}
function pool(){let p=ALL.filter(q=>filter==='all'||q.type===filter||q.module===filter);
 if(mode==='review'){const due=dueCards().filter(q=>p.includes(q));const fresh=p.filter(q=>!S.cards[q.uid]);p=[...due,...shuffle(fresh).slice(0,Math.max(0,20-due.length))]}
 else if(mode==='weak'){const w=weakModules();p=w.length?p.filter(q=>w.slice(0,3).includes(q.module)):p;p=shuffle(p)}
 else if(mode==='bookmarks'){p=p.filter(q=>S.bookmarks.includes(q.uid))}
 else if(mode==='exam'){p=shuffle(p).slice(0,C.examCount)}
 else if(mode==='duel'){p=shuffle(p.filter(q=>q.options)).slice(0,10)}
 else if(filter!=='case')p=shuffle(p);
 return p}
function startMode(m){mode=m;clearInterval(timerInt);exam=null;duel=null;session={answered:0,correct:0};
 document.querySelectorAll('.mode').forEach(b=>b.classList.toggle('on',b.dataset.mode===m));
 Q=pool();i=0;
 if(mode==='exam'){exam={ends:now()+C.examMinutes*60e3,answers:[]};timerInt=setInterval(tick,500)}
 if(mode==='duel'){duel={you:0,bot:0,round:0,botName:C.botName||'Academy Bot',skill:.62};timerInt=setInterval(tick,250)}
 if(!Q.length){$('body').innerHTML=emptyHTML();$('exp').innerHTML='';$('check').hidden=true;$('next').hidden=true;$('hud2').textContent='';return}
 show()}
function emptyHTML(){
 if(mode==='bookmarks')return '<h2>No bookmarks yet 🔖</h2><p class="exp">Tap “Bookmark” on any question and it will wait for you here.</p>';
 if(mode==='review')return '<h2>Nothing due 🧠</h2><p class="exp">FSRS has scheduled everything. Come back when cards are due, or practice new questions.</p>';
 return '<h2>No questions in this filter</h2><p class="exp">Pick another filter or mode.</p>'}
function tick(){const el=$('timer');if(!el)return;
 if(exam){const s=Math.max(0,Math.round((exam.ends-now())/1000));el.textContent='⏱ '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0');if(s<=0)finishExam()}
 if(duel&&!checked){const s=Math.max(0,30-Math.floor((now()-startedAt)/1000));el.textContent='⏱ '+s+'s';if(s<=0)check(true)}}
function hud(q){$('kind').textContent={practice:'Practice',review:'FSRS Review',exam:'Timed Exam',duel:'Duel',weak:'Weak Areas',bookmarks:'Bookmarks'}[mode]+' · '+(q.module||'');
 $('prog').textContent=`${i+1} / ${Q.length}`;$('score').innerHTML=`Rating ${S.rating} · ${esc(title(S.rating))} · session ${session.correct}/${session.answered} <span class="timer" id="timer"></span>`;
 $('barfill').style.width=(Q.length?100*i/Q.length:0)+'%';$('stats').innerHTML=statsHTML()}
function optsHTML(options,multi,cls=''){return options.map((o,j)=>`<button class="opt ${cls}" data-j="${j}">${multi?'☐':'○'} ${esc(o)}</button>`).join('')}
function show(){const q=Q[i];if(!q)return;sel=new Set();matrixSel={};bowSel={a:new Set(),p:new Set(),c:null};checked=false;startedAt=now();
 $('exp').innerHTML='';$('next').hidden=true;$('check').hidden=false;hud(q);
 let h='';
 if(duel)h+=`<div class="duel"><div class="fighter">You<b>${duel.you}</b></div><div class="vs">VS<br>Round ${duel.round+1}/10</div><div class="fighter">${esc(duel.botName)}<b>${duel.bot}</b></div></div>`;
 if(q.case_title)h+=`<h2>${esc(q.case_title)}</h2>`;
 if(q.scenario)h+=`<div class="scen">${esc(q.scenario)}</div>`;
 if(q.type==='bowtie'){h+=`<div class="bow"><div><h3>Actions to take (choose 2)</h3>${optsHTML(q.actions_options,true,'bow-a')}</div><div class="center">Most likely condition${q.condition_options.map((o,j)=>`<button class="opt bow-c" data-j="${j}">${esc(o)}</button>`).join('')}</div><div><h3>Parameters to monitor (choose 2)</h3>${optsHTML(q.parameters_options,true,'bow-p')}</div></div>`}
 else if(q.type==='matrix'){h+=`<h2>${esc(q.question||'Classify each row')}</h2><table><tr><th>Finding / intervention</th>${q.columns.map(c=>`<th>${esc(c)}</th>`).join('')}</tr>`+q.rows.map((r,ri)=>`<tr><td>${esc(r.text)}</td>${q.columns.map((c,ci)=>`<td><button data-r="${ri}" data-c="${ci}">${esc(c)}</button></td>`).join('')}</tr>`).join('')+'</table>'}
 else{h+=`<h2>${esc(q.question)}</h2>`+((q.correct||[]).length>1?'<p class="exp">Select all that apply.</p>':'')+optsHTML(q.options,(q.correct||[]).length>1)}
 h+=`<button class="btn ghost" id="bm">${S.bookmarks.includes(q.uid)?'🔖 Bookmarked':'🔖 Bookmark'}</button>`;
 $('body').innerHTML=h;
 $('bm').onclick=()=>{const k=S.bookmarks.indexOf(q.uid);k>=0?S.bookmarks.splice(k,1):S.bookmarks.push(q.uid);save();$('bm').textContent=S.bookmarks.includes(q.uid)?'🔖 Bookmarked':'🔖 Bookmark';$('stats').innerHTML=statsHTML()};
 document.querySelectorAll('.opt:not(.bow-a):not(.bow-p):not(.bow-c)').forEach(b=>b.onclick=()=>{const j=+b.dataset.j;if((q.correct||[]).length>1){sel.has(j)?sel.delete(j):sel.add(j)}else sel=new Set([j]);paint()});
 document.querySelectorAll('.bow-a').forEach(b=>b.onclick=()=>{const j=+b.dataset.j;bowSel.a.has(j)?bowSel.a.delete(j):bowSel.a.size<2&&bowSel.a.add(j);paint()});
 document.querySelectorAll('.bow-p').forEach(b=>b.onclick=()=>{const j=+b.dataset.j;bowSel.p.has(j)?bowSel.p.delete(j):bowSel.p.size<2&&bowSel.p.add(j);paint()});
 document.querySelectorAll('.bow-c').forEach(b=>b.onclick=()=>{bowSel.c=+b.dataset.j;paint()});
 document.querySelectorAll('td button').forEach(b=>b.onclick=()=>{matrixSel[b.dataset.r]=+b.dataset.c;paint()});
 tick()}
function paint(){document.querySelectorAll('.opt:not(.bow-a):not(.bow-p):not(.bow-c)').forEach(b=>b.classList.toggle('sel',sel.has(+b.dataset.j)));
 document.querySelectorAll('.bow-a').forEach(b=>b.classList.toggle('sel',bowSel.a.has(+b.dataset.j)));
 document.querySelectorAll('.bow-p').forEach(b=>b.classList.toggle('sel',bowSel.p.has(+b.dataset.j)));
 document.querySelectorAll('.bow-c').forEach(b=>b.classList.toggle('sel',bowSel.c===+b.dataset.j));
 document.querySelectorAll('td button').forEach(b=>b.classList.toggle('sel',matrixSel[b.dataset.r]===+b.dataset.c))}
const eq=(a,b)=>a.length===b.length&&a.every(x=>b.includes(x));
/* FSRS-style scheduling: stability S (days), difficulty D 1..10.
   Grade: 1 Again, 2 Hard, 3 Good, 4 Easy. Interval from target retention 90%. */
function fsrs(q,grade){let c=S.cards[q.uid]||{s:0,d:5,reps:0,lapses:0};
 const initS=[0,.4,1.2,3.2,15.7][grade];
 if(!c.reps){c.s=initS;c.d=Math.min(10,Math.max(1,7-grade))}
 else if(grade===1){c.lapses++;c.s=Math.max(.3,c.s*.35);c.d=Math.min(10,c.d+.8)}
 else{const bonus=[0,0,.7,1,1.6][grade];c.s=c.s*(1+bonus*(11-c.d)/5);c.d=Math.max(1,c.d-(grade-3)*.35)}
 c.reps++;const interval=grade===1?10/1440:Math.max(1,Math.round(c.s));
 c.due=now()+interval*DAY;c.interval=interval;S.cards[q.uid]=c;return c}
function gradeButtons(q,ok){return `<p class="exp">How well did you recall it? FSRS will schedule the next review.</p>`+
 [[1,'Again'],[2,'Hard'],[3,'Good'],[4,'Easy']].map(([g,l])=>`<button class="btn ghost grade" data-g="${g}">${l}</button>`).join('')}
function record(q,ok){touchDay();session.answered++;S.answered++;if(ok){session.correct++;S.correct++}
 const st=S.mods[q.module]=S.mods[q.module]||{a:0,c:0};st.a++;if(ok)st.c++;
 const xp=ok?10:3;S.xp+=xp;S.weekXp+=xp;S.rating=Math.max(600,S.rating+(ok?12:-7));save()}
function check(timeout){if(checked)return;const q=Q[i];let ok=false,detail='';
 if(q.type==='bowtie'){ok=bowSel.c===q.condition_correct&&eq([...bowSel.a],q.actions_correct)&&eq([...bowSel.p],q.parameters_correct);
  document.querySelectorAll('.bow-c').forEach(b=>{if(+b.dataset.j===q.condition_correct)b.classList.add('ok');else if(bowSel.c===+b.dataset.j)b.classList.add('bad')});
  document.querySelectorAll('.bow-a').forEach(b=>{if(q.actions_correct.includes(+b.dataset.j))b.classList.add('ok');else if(bowSel.a.has(+b.dataset.j))b.classList.add('bad')});
  document.querySelectorAll('.bow-p').forEach(b=>{if(q.parameters_correct.includes(+b.dataset.j))b.classList.add('ok');else if(bowSel.p.has(+b.dataset.j))b.classList.add('bad')})}
 else if(q.type==='matrix'){ok=q.rows.every((r,ri)=>matrixSel[ri]===r.correct);
  document.querySelectorAll('td button').forEach(b=>{const r=q.rows[+b.dataset.r];if(+b.dataset.c===r.correct)b.classList.add('ok');else if(matrixSel[b.dataset.r]===+b.dataset.c)b.classList.add('bad')});
  detail='<ul>'+q.rows.map(r=>`<li><b>${esc(r.text)}</b> → ${esc(q.columns[r.correct])}. ${esc(r.rationale||'')}</li>`).join('')+'</ul>'}
 else{ok=eq([...sel],q.correct||[]);
  document.querySelectorAll('.opt').forEach(b=>{const j=+b.dataset.j;if((q.correct||[]).includes(j))b.classList.add('ok');else if(sel.has(j))b.classList.add('bad')});
  if(q.option_rationales)detail='<ul>'+q.options.map((o,j)=>`<li>${q.correct.includes(j)?'✓':'✗'} <b>${esc(o)}</b> — ${esc(q.option_rationales[j]||'')}</li>`).join('')+'</ul>'}
 checked=true;record(q,ok);
 let extra='';
 if(duel){const secs=(now()-startedAt)/1000;const botOk=Math.random()<duel.skill;const botSecs=6+Math.random()*18;
  if(ok)duel.you+=Math.max(50,150-Math.round(secs*3));if(botOk)duel.bot+=Math.max(50,150-Math.round(botSecs*3));
  extra=`<p><b>Duel:</b> you ${ok?'scored':'missed'} (${Math.round(secs)}s) · ${esc(duel.botName)} ${botOk?'answered correctly':'missed'} (${Math.round(botSecs)}s). Score ${duel.you} : ${duel.bot}</p>`}
 if(exam)exam.answers.push({uid:q.uid,module:q.module,ok});
 $('exp').innerHTML=`<p><b>${timeout?'Time! ':''}${ok?'Correct.':'Not quite — study the rationale.'}</b> ${esc(q.rationale||q.explanation||'')}</p>${detail}${extra}`+(mode==='review'||mode==='practice'?gradeButtons(q,ok):'');
 document.querySelectorAll('.grade').forEach(b=>b.onclick=()=>{const c=fsrs(q,+b.dataset.g);save();
  $('exp').innerHTML+=`<p class="exp">🧠 Next review in ${c.interval<1?'10 minutes':c.interval+' day'+(c.interval===1?'':'s')} (stability ${c.s.toFixed(1)}d, difficulty ${c.d.toFixed(1)}).</p>`;
  document.querySelectorAll('.grade').forEach(x=>x.disabled=true);$('stats').innerHTML=statsHTML()});
 if(mode!=='review'&&mode!=='practice')fsrs(q,ok?3:1),save();
 hud(q);$('check').hidden=true;$('next').hidden=false;
 $('next').textContent=(i+1>=Q.length)?(exam?'Finish exam →':duel?'Finish duel →':'Restart →'):'Next →'}
function finishExam(){clearInterval(timerInt);const a=exam?exam.answers:[];const ok=a.filter(x=>x.ok).length;
 const byMod={};a.forEach(x=>{byMod[x.module]=byMod[x.module]||{a:0,c:0};byMod[x.module].a++;if(x.ok)byMod[x.module].c++});
 $('body').innerHTML=`<h2>Exam result: ${ok}/${a.length} (${a.length?Math.round(100*ok/a.length):0}%)</h2>
 <table><tr><th>Module</th><th>Score</th></tr>${Object.entries(byMod).map(([m,v])=>`<tr><td>${esc(m)}</td><td class="${v.c/v.a<.6?'weak':'strong'}">${v.c}/${v.a}</td></tr>`).join('')}</table>
 <p class="exp">Weak modules feed the Weak Areas mode and FSRS review automatically.</p>`;
 $('exp').innerHTML='';$('check').hidden=true;$('next').hidden=false;$('next').textContent='Back to practice →';exam=null;mode='practice'}
function finishDuel(){clearInterval(timerInt);const win=duel.you>duel.bot,tie=duel.you===duel.bot;
 if(win){S.duels.w++;S.xp+=50;S.weekXp+=50;S.rating+=20}else if(!tie){S.duels.l++;S.rating=Math.max(600,S.rating-10)}save();
 $('body').innerHTML=`<h2>${tie?'Draw 🤝':win?'Victory! 🏆':'Defeat — rematch?'}</h2><div class="duel"><div class="fighter">You<b>${duel.you}</b></div><div class="vs">VS</div><div class="fighter">${esc(duel.botName)}<b>${duel.bot}</b></div></div>
 <p class="exp">${win?'+50 XP bonus.':''} Duel record: ${S.duels.w}W–${S.duels.l}L. Live duels vs real opponents need accounts — bot duels work now, online matchmaking is the next step.</p>
 ${leagueHTML()}`;
 $('exp').innerHTML='';$('check').hidden=true;$('next').hidden=false;$('next').textContent='Rematch →';duel=null}
function leagueHTML(){return `<h3>🏆 ${leagueName()} — this week</h3><table class="league"><tr><th>#</th><th>Player</th><th>XP</th></tr>`+
 league().map((r,j)=>`<tr class="${r.you?'you':''}"><td>${j+1}</td><td>${esc(r.n)}</td><td>${r.x}</td></tr>`).join('')+'</table>'}
function analytics(){const w=weakModules();
 $('body').innerHTML=`<h2>Your analytics</h2>${leagueHTML()}
 <h3>Modules by accuracy</h3><table><tr><th>Module</th><th>Accuracy</th><th>Answered</th></tr>
 ${Object.entries(S.mods).sort((a,b)=>(a[1].c/a[1].a)-(b[1].c/b[1].a)).map(([m,v])=>`<tr><td>${esc(m)}</td><td class="${v.c/v.a<.6?'weak':v.c/v.a>=.8?'strong':''}">${Math.round(100*v.c/v.a)}%</td><td>${v.c}/${v.a}</td></tr>`).join('')||'<tr><td colspan="3">Answer some questions first.</td></tr>'}</table>
 <p class="exp">${w.length?'Weakest: <b>'+esc(w[0])+'</b> — Weak Areas mode targets your 3 weakest modules.':'Weak areas appear after 3+ answers per module.'} FSRS cards: ${Object.keys(S.cards).length}, due now: ${dueCards().length}.</p>`;
 $('exp').innerHTML='';$('check').hidden=true;$('next').hidden=false;$('next').textContent='Back to practice →'}
document.addEventListener('DOMContentLoaded',()=>{
 $('check').onclick=()=>check(false);
 $('next').onclick=()=>{if(exam&&i+1>=Q.length)return finishExam();
   if(duel){duel.round++;if(i+1>=Q.length)return finishDuel()}
   if($('next').textContent.includes('Back to practice')||$('next').textContent.includes('Rematch')||$('next').textContent.includes('Restart'))return startMode(duel?'duel':'practice');
   i=(i+1)%Q.length;show()};
 const an=$('analytics');if(an)an.onclick=analytics;
 boot().catch(e=>{$('body').innerHTML='<h2>Could not load questions</h2><p class="exp">'+esc(e.message)+'</p>'})});
})();
