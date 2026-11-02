import {diagnose,treatment} from './clinical.mjs';
import {pathways,evaluateNhi} from './nhi.mjs';
import {CASES,QUIZ,MAPS} from './teach-content.mjs';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LETTER='ABCD';
const nhiLabel={pass:'符合所填條件',fail:'有未符合項目',unknown:'尚缺資料',manual:'需人工確認',invalid:'數值無效'};
const nhiTone={pass:'ok',fail:'danger',unknown:'warn',manual:'warn',invalid:'danger'};
export function stepResult(step){
 if(step.kind==='diagnose'){const d=diagnose(step.input);return {tool:'診斷判讀',tone:d.tone,title:d.title,items:[]};}
 if(step.kind==='treatment'){const t=treatment(step.input);return {tool:'治療規劃',tone:t.blocked?'warn':'ok',title:t.blocked?'未產生選藥建議':'工具提示',items:t.cards.map(c=>c.title)};}
 const r=evaluateNhi(step.key,step.values);return {tool:pathways[step.key].name,tone:nhiTone[r.state],title:nhiLabel[r.state],items:r.rows.filter(x=>x.status==='fail').map(x=>'未符合：'+x.label)};
}
function caseHtml(c,i){return `<details class="case-card" id="case-${c.id}" ${i===0?'open':''}><summary><span class="case-no">病例 ${i+1}</span><span class="case-title">${esc(c.title)}</span><span class="case-tag">${esc(c.tag)}</span></summary><div class="case-body"><p class="case-stem">${esc(c.stem)}</p><dl class="case-facts">${c.facts.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl><h3>逐步判讀</h3><ol class="case-steps">${c.steps.map(s=>{const r=stepResult(s);return `<li class="case-step ${r.tone}"><div class="step-head"><b>${esc(s.label)}</b><span>${esc(r.tool)}</span></div><div class="step-title">${esc(r.title)}</div>${r.items.length?`<ul>${r.items.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}<p>${esc(s.note)}</p></li>`}).join('')}</ol><h3>教學重點</h3><ul class="case-points">${c.points.map(p=>`<li>${esc(p)}</li>`).join('')}</ul><div class="case-foot"><span>${esc(c.refs)}</span><button class="outline-btn" data-load="${c.id}">帶入工具 →</button></div></div></details>`}
export function renderCases(root,onLoad){root.innerHTML=`<p class="sources-intro">6 個虛構病例，依序走過診斷、治療與健保核對。各步驟的結果由本站工具即時計算；按「帶入工具」可載入數值自行調整。</p>`+CASES.map(caseHtml).join('');root.querySelectorAll('[data-load]').forEach(b=>b.addEventListener('click',()=>onLoad(CASES.find(c=>c.id===b.dataset.load))));}

export function renderQuiz(root){
 const picked={};
 const item=(x,i)=>{const p=picked[i],done=p!==undefined;return `<article class="quiz-item card" id="q${i+1}"><div class="quiz-q"><span>${i+1}</span>${esc(x.q)}</div><div class="quiz-options" role="group" aria-label="第 ${i+1} 題選項">${x.options.map((o,j)=>`<button data-q="${i}" data-o="${j}" ${done?'disabled':''} class="${done&&j===x.ans?'right':done&&j===p?'wrong':''}"><b>${LETTER[j]}</b><span>${esc(o)}</span></button>`).join('')}</div>${done?`<div class="quiz-why ${p===x.ans?'ok':'danger'}" role="status"><b>${p===x.ans?'答對了':`答錯了，正解是 ${LETTER[x.ans]}`}</b>　${esc(x.why)}<small>${esc(x.ref)}</small></div>`:''}</article>`};
 const section=level=>`<h2 class="quiz-level">${level==='基礎'?'基礎題｜第 1–10 題':'高階題｜第 11–20 題'}</h2>`+QUIZ.map((x,i)=>x.level===level?item(x,i):'').join('');
 const draw=()=>{const n=Object.keys(picked).length,score=Object.entries(picked).filter(([i,p])=>QUIZ[i].ans===p).length;
  root.innerHTML=`<div class="quiz-bar"><span>已作答 <b>${n}</b> / ${QUIZ.length}</span><span>答對 <b>${score}</b> 題</span><button class="text-btn" id="quizReset">重新作答</button></div>${section('基礎')}${section('高階')}<p class="coverage-foot">作答紀錄只留在本頁，重新整理即清空。</p>`;
  root.querySelector('#quizReset').addEventListener('click',()=>{for(const k of Object.keys(picked))delete picked[k];draw();window.scrollTo({top:root.offsetTop-20});});
  root.querySelectorAll('[data-q]').forEach(b=>b.addEventListener('click',()=>{const y=window.scrollY,q=b.dataset.q;picked[q]=Number(b.dataset.o);draw();window.scrollTo({top:y});}));};
 draw();
}

export function renderMaps(root,goTab){
 root.innerHTML=`<p class="sources-intro">三張圖對應工具的三個步驟，點分支可收合或展開。圖上數值與工具、考題同一來源；指引或健保條文更新時需一併修改。</p>`+MAPS.map(m=>`<section class="card mm-card" id="map-${m.id}"><div class="card-heading"><h2>${esc(m.title)}</h2><div class="mm-actions"><button class="text-btn" data-all aria-controls="mm-${m.id}">全部收合</button><button class="text-btn" data-go="${m.tool}">開啟工具 →</button></div></div><div class="mm" id="mm-${m.id}"><div class="mm-root">${esc(m.root)}</div><ul class="mm-branches">${m.branches.map((b,i)=>`<li class="mm-branch ${b.tone}"><button class="mm-head" aria-expanded="true" aria-controls="mm-${m.id}-${i}"><span>${esc(b.title)}</span><i aria-hidden="true"></i></button><ul class="mm-leaves" id="mm-${m.id}-${i}">${b.leaves.map(l=>`<li>${esc(l)}</li>`).join('')}</ul></li>`).join('')}</ul></div><p class="coverage-foot">${esc(m.refs)}</p></section>`).join('');
 root.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>goTab(b.dataset.go)));
 const setOpen=(head,open)=>{head.setAttribute('aria-expanded',open);head.nextElementSibling.hidden=!open;};
 root.querySelectorAll('.mm-card').forEach(card=>{
  const heads=[...card.querySelectorAll('.mm-head')],all=card.querySelector('[data-all]');
  const anyOpen=()=>heads.some(h=>h.getAttribute('aria-expanded')==='true');
  const label=()=>{all.textContent=anyOpen()?'全部收合':'全部展開';};
  heads.forEach(h=>h.addEventListener('click',()=>{setOpen(h,h.getAttribute('aria-expanded')!=='true');label();}));
  all.addEventListener('click',()=>{const open=!anyOpen();heads.forEach(h=>setOpen(h,open));label();});
 });
}
