const MORSE={A:".-",B:"-...",C:"-.-.",D:"-..",E:".",F:"..-.",G:"--.",H:"....",I:"..",J:".---",K:"-.-",L:".-..",M:"--",N:"-.",O:"---",P:".--.",Q:"--.-",R:".-.",S:"...",T:"-",U:"..-",V:"...-",W:".--",X:"-..-",Y:"-.--",Z:"--..",0:"-----",1:".----",2:"..---",3:"...--",4:"....-",5:".....",6:"-....",7:"--...",8:"---..",9:"----."};
const REV_MORSE={};
Object.keys(MORSE).forEach(k=>{REV_MORSE[MORSE[k]]=k;});
const ALL_LETTERS=Object.keys(MORSE).filter(k=>isNaN(k));

const WORD_BANK={
  geral:{
    facil:["SOL","MAR","LUA","OI","EU","SOS","PAZ","REI","VOZ","CEU","FE","LEI","MEL","SIM"],
    medio:["GATO","BOLA","CASA","VIDA","REDE","FESTA","LUZ","VOCE","AMOR","NOITE","LIVRO","PRAIA","MUSICA","VIAGEM","JANELA"],
    dificil:["BOM DIA","EU TE AMO","TUDO BEM","BOA NOITE","ATE LOGO","VAMOS LA","QUE SORTE","FORCA GUERREIRO","UM DIA DE CADA VEZ"]
  },
  animais:{
    facil:["CAO","BOI","URSO","LOBO","PATO","AVE","PEIXE","GATO","RATO"],
    medio:["CACHORRO","PASSARO","ELEFANTE","GIRAFA","MACACO","COELHO","TUCANO","JACARE","FORMIGA","TARTARUGA","CAVALO","LEAO"],
    dificil:["O GATO DORME MUITO","RATO CORRE RAPIDO","CACHORRO LATE ALTO","URSO E MUITO FORTE","LEAO E O REI"]
  },
  comida:{
    facil:["PAO","OVO","SAL","MEL","BOLO","SUCO","ARROZ","CAFE"],
    medio:["FEIJAO","TAPIOCA","COXINHA","PIZZA","ACAI","BRIGADEIRO","FEIJOADA","PAMONHA","CANJICA","PASTEL"],
    dificil:["BOLO DE CHOCOLATE","FEIJAO COM ARROZ","PIZZA DE CALABRESA","ACAI COM GRANOLA","PASTEL DE FEIRA"]
  },
  backrooms:{
    facil:["NIVEL","FUGA","PORTA","LUZ","ZUMBIDO","MOFO"],
    medio:["ENTIDADE","CORREDOR","PORTAL","REFUGIO","HUMILDADE","MEDULA","LABIRINTO","FACCAO","SOBREVIVENTE"],
    dificil:["NIVEL ZERO ESCAPE","ENTIDADE HOSTIL PERTO","CORREDOR AMARELO INFINITO","ACHEI UM PORTAL AGORA","MOFO NAS PAREDES TODAS"]
  },
  xadrez:{
    facil:["REI","DAMA","PEAO","TORRE","XEQUE"],
    medio:["CAVALO","BISPO","ROQUE","GAMBITO","ABERTURA","FINAL","TABULEIRO"],
    dificil:["XEQUE MATE RAPIDO","GAMBITO DA DAMA","ABERTURA ITALIANA","SACRIFICIO DE PECA","FINAL DE TORRES"]
  },
  girias:{
    facil:["EITA","MASSA","SUAVE","TOP","BORA","OXE"],
    medio:["PARCEIRO","TRANQUILO","FIRMEZA","VALEU","MANEIRO","DAORA","TREME"],
    dificil:["MUITO TOP DEMAIS","BORA LA GALERA","DE BOA TRANQUILO","EITA QUE MASSA","FIRMEZA TOTAL IRMAO"]
  }
};
const CATEGORY_LABELS={geral:"Geral", animais:"Animais", comida:"Comida", backrooms:"Backrooms", xadrez:"Xadrez", girias:"Gírias"};

const UNLOCK_NEEDED={medio:10, dificil:10};
let level="facil";
let category="geral";
function currentItems(){ return WORD_BANK[category][level]; }

const KOCH_ORDER=['K','M','R','S','U','A','P','T','L','O','W','I','N','J','E','F','Y','V','Q','Z','H','B','G','D','X','C'];
const CONFUSABLE_PAIRS=[['A','N'],['I','M'],['S','U'],['R','W'],['G','O'],['D','B'],['V','F'],['Q','Z'],['E','T']];

const ACHIEVEMENTS=[
  {id:"primeira", badge:"🥇", name:"Primeiro Passo", desc:"Resolveu sua primeira palavra", check:s=>s.solved>=1},
  {id:"dez", badge:"🔟", name:"Decifrador Iniciante", desc:"10 palavras resolvidas", check:s=>s.solved>=10},
  {id:"cinquenta", badge:"💪", name:"Pegando o Jeito", desc:"50 palavras resolvidas", check:s=>s.solved>=50},
  {id:"cem", badge:"💯", name:"Century", desc:"100 palavras resolvidas", check:s=>s.solved>=100},
  {id:"ouvido_aco", badge:"👂", name:"Ouvido de Aço", desc:"10 acertos no modo Ouvir", check:s=>(s.modeCounts.listen||0)>=10},
  {id:"telegrafista", badge:"📡", name:"Telegrafista", desc:"50 acertos no Telégrafo", check:s=>(s.modeCounts.telegraph||0)>=50},
  {id:"streak7", badge:"🔥", name:"Semana Cheia", desc:"7 dias seguidos praticando", check:s=>s.streak>=7},
  {id:"combo10", badge:"⚡", name:"Sequência Insana", desc:"10 acertos seguidos", check:s=>s.maxCombo>=10},
  {id:"koch_full", badge:"🎓", name:"Mestre Koch", desc:"Alfabeto completo no método Koch", check:s=>s.kochLevel>=26},
  {id:"explorador", badge:"🗺️", name:"Explorador", desc:"Praticou em 3 categorias diferentes", check:s=>Object.keys(s.categoriesUsed||{}).length>=3}
];

const STORAGE_KEY="morse_trainer_state_v4";

function defaultState(){
  return {
    notes:[], streak:0, lastDay:null, solved:0, dark:false,
    solvedByLevel:{facil:0,medio:0,dificil:0},
    dailyGoal:10, dailyCount:0, dailyDate:null,
    listenSpeed:"normal", listenAutoRepeat:false,
    telegraphThreshold:200,
    letterStats:{},
    kochLevel:2, kochHistory:[],
    modeCounts:{blocks:0,reverse:0,listen:0,telegraph:0,letras:0,confusao:0,koch:0},
    achievements:{}, maxCombo:0,
    categoriesUsed:{}, category:"geral"
  };
}
function loadState(){
  try{
    const raw=localStorage.getItem(STORAGE_KEY);
    if(raw){ return Object.assign(defaultState(), JSON.parse(raw)); }
  }catch(e){}
  return defaultState();
}
function saveState(){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  const tag=document.getElementById('savedTag');
  tag.classList.add('show');
  clearTimeout(saveState._t);
  saveState._t=setTimeout(()=>{tag.classList.remove('show');},1000);
}
let state=loadState();
category=state.category||"geral";
let combo=0;

/* ---- achievements ---- */
function checkAchievements(){
  ACHIEVEMENTS.forEach(a=>{
    if(!state.achievements[a.id] && a.check(state)){
      state.achievements[a.id]=true;
      showAchvToast(`${a.badge} Conquista: ${a.name}`);
    }
  });
  saveState();
}
function showAchvToast(msg){
  const t=document.getElementById('achvToast');
  t.textContent=msg;
  t.classList.add('show');
  clearTimeout(showAchvToast._t);
  showAchvToast._t=setTimeout(()=>t.classList.remove('show'),3200);
}
function renderAchievements(){
  const stage=document.getElementById('stage');
  stage.innerHTML=`<div class="achv-list" id="achvList"></div>`;
  const list=document.getElementById('achvList');
  list.innerHTML=ACHIEVEMENTS.map(a=>{
    const unlocked=!!state.achievements[a.id];
    return `<div class="achv-item ${unlocked?'':'locked'}">
      <div class="badge">${unlocked?a.badge:'🔒'}</div>
      <div>
        <div class="name">${a.name}</div>
        <div class="desc">${a.desc}</div>
      </div>
    </div>`;
  }).join('');
}

/* ---- letter stats (spaced-repetition-ish weighting) ---- */
function letterStat(l){
  if(!state.letterStats[l]) state.letterStats[l]={seen:0,wrong:0};
  return state.letterStats[l];
}
function recordLetter(l, correct){
  const s=letterStat(l);
  s.seen+=1;
  if(!correct) s.wrong+=1;
  saveState();
}
function weightedPick(pool){
  const weights=pool.map(l=>{
    const s=state.letterStats[l];
    if(!s || s.seen===0) return 3;
    return 1 + (s.wrong/s.seen)*6;
  });
  const total=weights.reduce((a,b)=>a+b,0);
  let r=Math.random()*total;
  for(let i=0;i<pool.length;i++){ r-=weights[i]; if(r<=0) return pool[i]; }
  return pool[pool.length-1];
}

function applyDarkMode(){
  document.body.classList.toggle('dark', !!state.dark);
  document.getElementById('darkToggle').textContent = state.dark ? "☀️" : "🌙";
}
function todayStr(){ return new Date().toISOString().slice(0,10); }
function touchStreak(){
  const today=todayStr();
  if(state.lastDay===today) return;
  const yest=new Date(Date.now()-86400000).toISOString().slice(0,10);
  state.streak = state.lastDay===yest ? state.streak+1 : 1;
  state.lastDay=today;
}
function touchDaily(){
  const today=todayStr();
  if(state.dailyDate!==today){ state.dailyDate=today; state.dailyCount=0; }
  state.dailyCount+=1;
}
function renderStreak(){
  const el=document.getElementById('streak');
  const parts=[];
  if(state.streak>0) parts.push(`<b>${state.streak}</b> dia${state.streak>1?'s':''} seguidos`);
  parts.push(`<b>${state.solved}</b> resolvidas`);
  el.innerHTML=parts.join('<span class="dot-sep">·</span>');
}
function renderDaily(){
  const today=todayStr();
  if(state.dailyDate!==today){ state.dailyDate=today; state.dailyCount=0; }
  const pct=Math.min(100, Math.round(100*state.dailyCount/state.dailyGoal));
  document.getElementById('dailyRow').innerHTML=`
    <span>Meta de hoje: ${state.dailyCount}/${state.dailyGoal}</span>
    <div class="daily-bar"><div class="daily-bar-fill" style="width:${pct}%;"></div></div>
  `;
}
function renderLevels(){
  const medioUnlocked = state.solvedByLevel.facil >= UNLOCK_NEEDED.medio;
  const dificilUnlocked = state.solvedByLevel.medio >= UNLOCK_NEEDED.dificil;
  const bMedio=document.querySelector('#levels button[data-lvl="medio"]');
  const bDificil=document.querySelector('#levels button[data-lvl="dificil"]');
  bMedio.disabled=!medioUnlocked;
  bDificil.disabled=!dificilUnlocked;
  document.getElementById('lockMedio').textContent = medioUnlocked ? "" : `🔒 ${state.solvedByLevel.facil}/${UNLOCK_NEEDED.medio}`;
  document.getElementById('lockDificil').textContent = dificilUnlocked ? "" : `🔒 ${state.solvedByLevel.medio}/${UNLOCK_NEEDED.dificil}`;
}
function renderCategories(){
  const row=document.getElementById('categories');
  row.innerHTML=Object.keys(WORD_BANK).map(c=>
    `<button data-cat="${c}" class="${c===category?'active':''}">${CATEGORY_LABELS[c]}</button>`).join('');
  row.querySelectorAll('button').forEach(b=>{
    b.onclick=()=>{
      category=b.dataset.cat;
      state.category=category;
      state.categoriesUsed[category]=true;
      saveState();
      row.querySelectorAll('button').forEach(x=>x.classList.toggle('active', x===b));
      idx=0;
      if(LEVELED_MODES.includes(mode)) next(true);
    };
  });
}

/* ---- session timer (5 min goal) ---- */
let sessionEndAt=null, sessionInterval=null;
function renderSessionRow(){
  const row=document.getElementById('sessionRow');
  if(!sessionEndAt){
    row.innerHTML=`<button class="btn-ghost" onclick="startSession()">▶ Iniciar sessão de 5 min</button>`;
    return;
  }
  const remaining=Math.max(0, sessionEndAt-Date.now());
  const mm=Math.floor(remaining/60000), ss=Math.floor((remaining%60000)/1000);
  if(remaining<=0){
    row.innerHTML=`<span class="session-timer">Sessão concluída! 🎉</span> <button class="btn-ghost" onclick="startSession()">Nova sessão</button>`;
    clearInterval(sessionInterval); sessionEndAt=null;
    return;
  }
  row.innerHTML=`<span>Sessão:</span> <span class="session-timer">${mm}:${String(ss).padStart(2,'0')}</span> <button class="btn-ghost" onclick="stopSession()">parar</button>`;
}
window.startSession=function(){
  sessionEndAt=Date.now()+5*60000;
  clearInterval(sessionInterval);
  sessionInterval=setInterval(renderSessionRow,1000);
  renderSessionRow();
};
window.stopSession=function(){
  sessionEndAt=null; clearInterval(sessionInterval); renderSessionRow();
};

let mode="blocks";
let idx=Math.floor(Math.random()*currentItems().length);
let chosen=[], typed="", taps=[];
let currentLetter=null, currentPair=null, kochAnswer=null;
let actx=null;
const AudioCtx=window.AudioContext||window.webkitAudioContext;

function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function fb(msg,ok){
  const f=document.getElementById('feedback');
  f.className="feedback "+(ok?"ok":"err");
  f.textContent=msg;
}
function clearFb(){document.getElementById('feedback').textContent="";document.getElementById('feedback').className="feedback";}
function renderCombo(){
  document.getElementById('combo').textContent = combo>=3 ? `🔥 ${combo} seguidas!` : "";
}
const LEVELED_MODES=["blocks","reverse","listen","telegraph"];
function progress(){
  const p=document.getElementById('progress');
  const lv=document.getElementById('levels');
  const cats=document.getElementById('categories');
  if(!LEVELED_MODES.includes(mode)){p.innerHTML="";lv.style.display="none";cats.style.display="none";return;}
  lv.style.display="flex"; cats.style.display="flex";
  renderLevels();
  p.innerHTML=Array.from({length:6}).map((_,i)=>
    `<div class="dot ${i===idx%6?'active':''}"></div>`).join('');
}

const ALL_TABS=["blocks","reverse","listen","telegraph","letras","confusao","koch","notes","ref","tr","achv"];
function setTab(m){
  mode=m;
  ALL_TABS.forEach(t=>{
    document.getElementById('tab-'+t).classList.toggle('active', t===m);
  });
  if(LEVELED_MODES.includes(m)){ next(true); }
  else { chosen=[]; typed=""; taps=[]; clearFb(); progress(); render(); }
}

function next(reset){
  if(!reset) idx=(idx+1)%currentItems().length; else idx=Math.floor(Math.random()*currentItems().length);
  chosen=[]; typed=""; taps=[];
  clearFb(); progress();
  render();
}

function onSolved(){
  state.solved+=1;
  state.modeCounts[mode]=(state.modeCounts[mode]||0)+1;
  if(LEVELED_MODES.includes(mode)){
    state.solvedByLevel[level]=(state.solvedByLevel[level]||0)+1;
    state.categoriesUsed[category]=true;
  }
  combo+=1;
  if(combo>state.maxCombo) state.maxCombo=combo;
  touchStreak();
  touchDaily();
  renderStreak();
  renderDaily();
  renderCombo();
  playChime(true);
  checkAchievements();
  saveState();
}
function onWrong(){
  combo=0;
  renderCombo();
  playChime(false);
}

function render(){
  const stage=document.getElementById('stage');

  if(mode==="blocks"){
    const item=currentItems()[idx];
    let needed=[...new Set([...item.replace(/ /g,'')])];
    let distractors=shuffle(ALL_LETTERS.filter(l=>!needed.includes(l))).slice(0,Math.max(0,7-needed.length));
    let options=shuffle([...needed,...distractors]);
    stage.innerHTML=`
      <div class="label">Monte em morse</div>
      <div class="prompt" id="promptEl">${item}</div>
      <div class="answer-box" id="answer">&nbsp;</div>
      <div class="options">${options.map(l=>`<button data-l="${l}" onclick="pickBlock('${l}',this)">${MORSE[l]}</button>`).join('')}</div>
      <button class="btn-ghost" onclick="chosen.pop();updAns();">← apagar última</button>`;
    updAns();

  } else if(mode==="reverse"){
    const item=currentItems()[idx];
    const code=[...item.replace(/ /g,'')].map(c=>MORSE[c]).join('  ');
    stage.innerHTML=`
      <div class="label">Que palavra é essa?</div>
      <div class="code-prompt">${code}</div>
      <input type="text" id="typed" placeholder="digite a palavra" autocomplete="off"/>
      <button class="btn-primary" onclick="checkTyped('typed')">Confirmar</button>`;
    document.getElementById('typed').addEventListener('keydown',e=>{if(e.key==='Enter')checkTyped('typed');});
    document.getElementById('typed').focus();

  } else if(mode==="listen"){
    stage.innerHTML=`
      <div class="label">Ouça e digite a palavra</div>
      <div class="speed-row" id="speedRow">
        <button data-sp="slow">Devagar</button>
        <button data-sp="normal">Normal</button>
        <button data-sp="fast">Rápido</button>
      </div>
      <button onclick="playItem()">♪ Tocar som</button>
      <div class="toggle-row"><input type="checkbox" id="autoRepeat"/><label for="autoRepeat">repetir automaticamente</label></div>
      <input type="text" id="typed2" placeholder="digite a palavra" autocomplete="off"/>
      <button class="btn-primary" onclick="checkTyped('typed2')">Confirmar</button>`;
    document.querySelectorAll('#speedRow button').forEach(b=>{
      b.classList.toggle('active', b.dataset.sp===state.listenSpeed);
      b.onclick=()=>{ state.listenSpeed=b.dataset.sp; saveState(); document.querySelectorAll('#speedRow button').forEach(x=>x.classList.toggle('active',x===b)); };
    });
    const ar=document.getElementById('autoRepeat');
    ar.checked=state.listenAutoRepeat;
    ar.onchange=()=>{ state.listenAutoRepeat=ar.checked; saveState(); if(ar.checked) scheduleAutoRepeat(); else clearTimeout(autoRepeatTimer); };
    document.getElementById('typed2').addEventListener('keydown',e=>{if(e.key==='Enter')checkTyped('typed2');});
    playItem();
    if(state.listenAutoRepeat) scheduleAutoRepeat();

  } else if(mode==="telegraph"){
    const item=currentItems()[idx];
    stage.innerHTML=`
      <div class="label">Bata em morse</div>
      <div class="prompt">${item.replace(/ /g,'')}</div>
      <div class="answer-box" id="tapAnswer">&nbsp;</div>
      <button id="tapBtn"><span class="fillbar" id="fillbar"></span><span style="position:relative;">Bater</span></button>
      <button class="btn-ghost" onclick="calibrateTelegraph()">Calibrar timing</button>
      <div class="hint">toque curto = ponto · segure = traço · solte e espere pra confirmar a letra</div>`;
    setupTelegraph();

  } else if(mode==="letras"){
    currentLetter=weightedPick(ALL_LETTERS);
    stage.innerHTML=`
      <div class="label">Que letra é essa?</div>
      <div class="code-prompt">${MORSE[currentLetter]}</div>
      <input type="text" id="letraInput" maxlength="1" placeholder="?" autocomplete="off" style="max-width:80px; font-size:26px;"/>
      <button class="btn-primary" onclick="checkLetra()">Confirmar</button>
      <div class="hint">letras que você mais erra aparecem com mais frequência</div>`;
    document.getElementById('letraInput').addEventListener('keydown',e=>{if(e.key==='Enter')checkLetra();});
    document.getElementById('letraInput').focus();

  } else if(mode==="confusao"){
    currentPair=CONFUSABLE_PAIRS[Math.floor(Math.random()*CONFUSABLE_PAIRS.length)];
    const showFirst=Math.random()<0.5;
    const target=showFirst?currentPair[0]:currentPair[1];
    const opts=shuffle([currentPair[0],currentPair[1]]);
    stage.innerHTML=`
      <div class="label">Qual letra é essa?</div>
      <div class="code-prompt">${MORSE[target]}</div>
      <div class="big-choice">
        ${opts.map(l=>`<button onclick="checkConfusao('${l}','${target}')">${l}</button>`).join('')}
      </div>
      <div class="hint">pares que a galera mais confunde — treino de contraste direto</div>`;

  } else if(mode==="koch"){
    const active=KOCH_ORDER.slice(0,state.kochLevel);
    kochAnswer=active[Math.floor(Math.random()*active.length)];
    stage.innerHTML=`
      <div class="label">Método Koch — só ouvido, sem visual</div>
      <div class="koch-letters">letras ativas: ${active.join(' ')}</div>
      <div class="koch-bar"><div class="koch-bar-fill" style="width:${Math.round(100*state.kochLevel/26)}%;"></div></div>
      <button onclick="playKoch()">♪ Tocar letra</button>
      <input type="text" id="kochInput" maxlength="1" placeholder="?" autocomplete="off" style="max-width:80px; font-size:26px;"/>
      <button class="btn-primary" onclick="checkKoch()">Confirmar</button>
      <div class="hint">acerte ~90% das últimas 10 pra desbloquear a próxima letra</div>`;
    document.getElementById('kochInput').addEventListener('keydown',e=>{if(e.key==='Enter')checkKoch();});
    document.getElementById('kochInput').focus();
    playKoch();

  } else if(mode==="notes"){
    stage.innerHTML=`
      <div class="notes-wrap">
        <div class="label">Seus macetes fonéticos</div>
        <div class="notes-row">
          <input type="text" id="noteLetter" placeholder="letra"/>
          <input type="text" id="noteCode" class="field-code" placeholder=".-"/>
          <input type="text" id="notePhrase" placeholder="a-MOR"/>
        </div>
        <button class="btn-primary" style="width:100%;" onclick="addNote()">+ Adicionar</button>
        <div class="notes-actions">
          <button class="btn-ghost" onclick="sortNotes()">A→Z ordenar</button>
          <button class="btn-ghost" onclick="exportNotes()">⬇ Exportar</button>
          <button class="btn-ghost" onclick="document.getElementById('importFile').click()">⬆ Importar</button>
        </div>
        <div class="notes-list" id="notesList"></div>
      </div>`;
    renderNotes();
    document.getElementById('noteLetter').addEventListener('keydown',e=>{if(e.key==='Enter')addNote();});
    document.getElementById('noteCode').addEventListener('keydown',e=>{if(e.key==='Enter')addNote();});
    document.getElementById('notePhrase').addEventListener('keydown',e=>{if(e.key==='Enter')addNote();});

  } else if(mode==="ref"){
    stage.innerHTML=`
      <div class="notes-wrap">
        <div class="label">Tabela de consulta</div>
        <input type="text" id="refSearch" class="ref-search" placeholder="buscar letra ou número..." autocomplete="off"/>
        <div id="refGrid"></div>
      </div>`;
    renderRef();
    document.getElementById('refSearch').addEventListener('input',renderRef);

  } else if(mode==="tr"){
    stage.innerHTML=`
      <div class="notes-wrap">
        <div class="label">Tradutor de código morse</div>
        <div class="tr-block">
          <div class="tr-label-row"><span class="label" style="margin:0;">Texto</span></div>
          <textarea class="tr-area" id="trText" placeholder="digite aqui...">SOS</textarea>
        </div>
        <button class="tr-swap" onclick="playTranslated()">♪ Tocar em morse</button>
        <div class="tr-block">
          <div class="tr-label-row"><span class="label" style="margin:0;">Morse</span></div>
          <textarea class="tr-area" id="trMorse" placeholder="... --- ..."></textarea>
        </div>
        <div class="hint">separe letras com espaço e palavras com "/" — os dois campos se atualizam sozinhos</div>
      </div>`;
    syncFromText();
    document.getElementById('trText').addEventListener('input',syncFromText);
    document.getElementById('trMorse').addEventListener('input',syncFromMorse);

  } else if(mode==="achv"){
    renderAchievements();
  }
}

/* ---------- BLOCKS ---------- */
window.pickBlock=function(letter, btnEl){
  chosen.push(letter);
  updAns();
  const target=[...currentItems()[idx].replace(/ /g,'')];
  const ok=chosen.every((l,i)=>l===target[i]);
  if(!ok){ fb("Ordem errada",false); onWrong(); setTimeout(()=>{chosen=[];updAns();clearFb();},700); return; }
  clearFb();
  if(btnEl){ btnEl.classList.add('flash-correct'); setTimeout(()=>btnEl.classList.remove('flash-correct'),400); }
  const answerBox=document.getElementById('answer');
  if(answerBox){ answerBox.classList.add('flash-correct'); setTimeout(()=>answerBox.classList.remove('flash-correct'),400); }
  if(chosen.length===target.length){
    fb("Boa! Próxima →",true);
    const p=document.getElementById('promptEl'); if(p){ p.classList.add('pop'); setTimeout(()=>p.classList.remove('pop'),400); }
    onSolved(); setTimeout(()=>next(),800);
  }
};
function updAns(){
  const a=document.getElementById('answer');
  if(a) a.textContent=chosen.map(l=>MORSE[l]).join(' / ')||'\u00A0';
}

/* ---------- TYPED (reverse / listen) ---------- */
window.checkTyped=function(inputId){
  const val=document.getElementById(inputId).value.trim().toUpperCase();
  if(val===currentItems()[idx]){ fb("Boa! Próxima →",true); onSolved(); clearTimeout(autoRepeatTimer); setTimeout(()=>next(),700); }
  else {
    fb("Não foi essa, tenta de novo",false); onWrong();
    if(mode==="listen"){ setTimeout(()=>playItem(),900); }
  }
};

/* ---------- LETRAS (single letter, spaced by weakness) ---------- */
window.checkLetra=function(){
  const val=document.getElementById('letraInput').value.trim().toUpperCase();
  const correct=val===currentLetter;
  recordLetter(currentLetter, correct);
  if(correct){ fb("Boa! Próxima →",true); onSolved(); setTimeout(()=>{clearFb();render();},700); }
  else { fb(`Era ${currentLetter}`,false); onWrong(); setTimeout(()=>{clearFb();render();},1100); }
};

/* ---------- CONFUSÃO ---------- */
window.checkConfusao=function(chosenLetter,target){
  const correct=chosenLetter===target;
  recordLetter(target, correct);
  if(correct){ fb("Boa! Próxima →",true); onSolved(); setTimeout(()=>{clearFb();render();},600); }
  else { fb(`Era ${target}`,false); onWrong(); setTimeout(()=>{clearFb();render();},1000); }
};

/* ---------- KOCH ---------- */
window.playKoch=function(){
  if(!actx) actx=new AudioCtx();
  const {dot,dash}=speedTimings();
  let t=0;
  for(const sym of MORSE[kochAnswer]){
    const d=sym==='.'?dot:dash;
    setTimeout(()=>beep(d), t);
    t+=d+150;
  }
};
window.checkKoch=function(){
  const val=document.getElementById('kochInput').value.trim().toUpperCase();
  const correct=val===kochAnswer;
  recordLetter(kochAnswer, correct);
  state.kochHistory.push(correct);
  if(state.kochHistory.length>10) state.kochHistory.shift();
  const acc = state.kochHistory.reduce((a,b)=>a+(b?1:0),0)/state.kochHistory.length;
  if(correct){ fb("Boa! Próxima →",true); onSolved(); }
  else { fb(`Era ${kochAnswer}`,false); onWrong(); }
  if(state.kochHistory.length>=10 && acc>=0.9 && state.kochLevel<26){
    state.kochLevel+=1;
    state.kochHistory=[];
    fb(`🎉 Nova letra desbloqueada: ${KOCH_ORDER[state.kochLevel-1]}`,true);
  }
  saveState();
  setTimeout(()=>{clearFb();render();}, correct?700:1100);
};

/* ---------- AUDIO ---------- */
function beep(dur, freq){
  if(!actx) actx=new AudioCtx();
  const o=actx.createOscillator(), g=actx.createGain();
  o.frequency.value=freq||600; o.type="sine"; o.connect(g); g.connect(actx.destination);
  g.gain.setValueAtTime(0.15,actx.currentTime);
  o.start(); o.stop(actx.currentTime+dur/1000);
}
function playChime(good){
  if(!actx) actx=new AudioCtx();
  if(good){
    [523,659,784].forEach((f,i)=>{ setTimeout(()=>beep(140,f), i*70); });
  } else {
    [300,220].forEach((f,i)=>{ setTimeout(()=>beep(160,f), i*90); });
  }
}
function speedTimings(){
  if(state.listenSpeed==="slow") return {dot:320,dash:800,gap:320,letterGap:650};
  if(state.listenSpeed==="fast") return {dot:110,dash:280,gap:110,letterGap:230};
  return {dot:220,dash:600,gap:220,letterGap:500};
}
window.playItem=function(){
  if(!actx) actx=new AudioCtx();
  const {dot,dash,gap,letterGap}=speedTimings();
  const word=currentItems()[idx].replace(/ /g,'');
  let t=0;
  for(const ch of word){
    const code=MORSE[ch];
    for(const sym of code){
      const d=sym==='.'?dot:dash;
      setTimeout(()=>beep(d), t);
      t+=d+gap;
    }
    t+=letterGap;
  }
};
let autoRepeatTimer=null;
function scheduleAutoRepeat(){
  clearTimeout(autoRepeatTimer);
  autoRepeatTimer=setTimeout(()=>{
    if(mode==="listen" && state.listenAutoRepeat){ playItem(); scheduleAutoRepeat(); }
  }, 3200);
}

/* ---------- TELEGRAPH ---------- */
let downTime=0, letterTimer=null, fillRaf=null;
function setupTelegraph(){
  const btn=document.getElementById('tapBtn');
  const fill=document.getElementById('fillbar');
  const start=(e)=>{
    e.preventDefault(); downTime=Date.now();
    const grow=()=>{
      const pct=Math.min(100, ((Date.now()-downTime)/(state.telegraphThreshold*2))*100);
      fill.style.height=pct+"%";
      fillRaf=requestAnimationFrame(grow);
    };
    grow();
  };
  const end=(e)=>{
    e.preventDefault();
    cancelAnimationFrame(fillRaf);
    fill.style.height="0%";
    const dur=Date.now()-downTime;
    taps.push(dur<state.telegraphThreshold?'.':'-');
    document.getElementById('tapAnswer').textContent=taps.join('');
    clearTimeout(letterTimer);
    letterTimer=setTimeout(checkTelegraphLetter,900);
  };
  btn.onmousedown=start; btn.onmouseup=end;
  btn.ontouchstart=start; btn.ontouchend=end;
}
function checkTelegraphLetter(){
  const word=currentItems()[idx].replace(/ /g,'');
  const target=MORSE[word[typed.length]];
  const code=taps.join('');
  if(code===target){
    typed+=word[typed.length];
    taps=[];
    const box=document.getElementById('tapAnswer');
    box.textContent='\u00A0';
    box.classList.add('flash-correct');
    setTimeout(()=>box.classList.remove('flash-correct'),400);
    clearFb();
    if(typed===word){ fb("Boa! Próxima →",true); onSolved(); setTimeout(()=>next(),800); }
  } else {
    fb("Ritmo errado, tenta de novo",false);
    onWrong();
    taps=[];
    document.getElementById('tapAnswer').textContent='\u00A0';
  }
}
window.calibrateTelegraph=function(){
  fb("Bata um PONTO curto agora...", true);
  let dotDur=null, dashDur=null;
  const btn=document.getElementById('tapBtn');
  function once(cb){
    const s=()=>{ btn._down=Date.now(); };
    const e=(ev)=>{ ev.preventDefault(); cb(Date.now()-btn._down); btn.onmousedown=null; btn.onmouseup=null; btn.ontouchstart=null; btn.ontouchend=null; };
    btn.onmousedown=s; btn.onmouseup=e; btn.ontouchstart=s; btn.ontouchend=e;
  }
  once((d)=>{
    dotDur=d;
    fb("Agora bata um TRAÇO (mais longo)...", true);
    once((d2)=>{
      dashDur=d2;
      state.telegraphThreshold=Math.max(120, Math.round((dotDur+dashDur)/2));
      saveState();
      fb(`Calibrado! Limite: ${state.telegraphThreshold}ms`, true);
      setupTelegraph();
    });
  });
};

/* ---------- NOTES ---------- */
window.addNote=function(){
  const letter=document.getElementById('noteLetter').value.trim().toUpperCase();
  const code=document.getElementById('noteCode').value.trim();
  const phrase=document.getElementById('notePhrase').value.trim();
  if(!letter || !phrase) return;
  state.notes.unshift({letter, code, phrase, mastered:false});
  saveState();
  document.getElementById('noteLetter').value="";
  document.getElementById('noteCode').value="";
  document.getElementById('notePhrase').value="";
  renderNotes();
  document.getElementById('noteLetter').focus();
};
window.removeNote=function(i){ state.notes.splice(i,1); saveState(); renderNotes(); };
window.toggleMastered=function(i){ state.notes[i].mastered=!state.notes[i].mastered; saveState(); renderNotes(); };
window.moveNote=function(i,dir){
  const j=i+dir;
  if(j<0||j>=state.notes.length) return;
  [state.notes[i],state.notes[j]]=[state.notes[j],state.notes[i]];
  saveState();
  renderNotes();
};
window.sortNotes=function(){
  state.notes.sort((a,b)=>a.letter.localeCompare(b.letter,'pt'));
  saveState();
  renderNotes();
};
let editingIndex=null;
window.startEdit=function(i){ editingIndex=i; renderNotes(); };
window.cancelEdit=function(){ editingIndex=null; renderNotes(); };
window.saveEdit=function(i){
  const letter=document.getElementById('editLetter'+i).value.trim().toUpperCase();
  const code=document.getElementById('editCode'+i).value.trim();
  const phrase=document.getElementById('editPhrase'+i).value.trim();
  if(letter && phrase){ state.notes[i]={...state.notes[i], letter, code, phrase}; saveState(); }
  editingIndex=null;
  renderNotes();
};
function renderNotes(){
  const list=document.getElementById('notesList');
  if(!list) return;
  if(state.notes.length===0){ list.innerHTML=`<div class="empty-notes">Nenhuma anotação ainda. Adicione a primeira acima.</div>`; return; }
  list.innerHTML=state.notes.map((n,i)=>{
    if(editingIndex===i){
      return `<div class="note-item">
        <div class="note-edit-row">
          <input type="text" id="editLetter${i}" value="${n.letter}"/>
          <input type="text" id="editCode${i}" value="${n.code||''}" class="field-code"/>
          <input type="text" id="editPhrase${i}" value="${n.phrase}"/>
          <button class="btn-primary" onclick="saveEdit(${i})">✓</button>
          <button class="btn-ghost" onclick="cancelEdit()">✕</button>
        </div>
      </div>`;
    }
    return `
    <div class="note-item ${n.mastered?'mastered':''}">
      <div class="note-order-btns">
        <button onclick="moveNote(${i},-1)" aria-label="Subir" ${i===0?'style="visibility:hidden;"':''}>▲</button>
        <button onclick="moveNote(${i},1)" aria-label="Descer" ${i===state.notes.length-1?'style="visibility:hidden;"':''}>▼</button>
      </div>
      <div class="info" onclick="startEdit(${i})">
        <span class="letter">${n.letter}</span>
        ${n.code?`<span class="code">${n.code}</span>`:''}
        <span class="phrase">${n.phrase}</span>
      </div>
      <div class="right-btns">
        <button class="star ${n.mastered?'on':''}" onclick="toggleMastered(${i})" aria-label="Marcar dominada">${n.mastered?'★':'☆'}</button>
        <button class="del" onclick="removeNote(${i})" aria-label="Remover">✕</button>
      </div>
    </div>`;
  }).join('');
}
window.exportNotes=function(){
  const blob=new Blob([JSON.stringify(state.notes,null,2)], {type:"application/json"});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url; a.download="morse_notas.json";
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  URL.revokeObjectURL(url);
};
document.getElementById('importFile').addEventListener('change', (e)=>{
  const file=e.target.files[0];
  if(!file) return;
  const reader=new FileReader();
  reader.onload=()=>{
    try{
      const imported=JSON.parse(reader.result);
      if(Array.isArray(imported)){
        state.notes=[...imported, ...state.notes];
        saveState();
        renderNotes();
      }
    }catch(err){ fb("Arquivo inválido", false); }
  };
  reader.readAsText(file);
  e.target.value="";
});

/* ---------- TRANSLATOR ---------- */
function textToMorse(str){
  return str.toUpperCase().split(' ').map(word=>
    [...word].map(ch=>MORSE[ch]||'').filter(Boolean).join(' ')
  ).join(' / ');
}
function morseToText(str){
  return str.trim().split('/').map(word=>
    word.trim().split(/\s+/).map(code=>REV_MORSE[code]||'').join('')
  ).join(' ');
}
let syncing=false;
function syncFromText(){
  if(syncing) return; syncing=true;
  const t=document.getElementById('trText').value;
  document.getElementById('trMorse').value=textToMorse(t);
  syncing=false;
}
function syncFromMorse(){
  if(syncing) return; syncing=true;
  const m=document.getElementById('trMorse').value;
  document.getElementById('trText').value=morseToText(m);
  syncing=false;
}
window.playTranslated=function(){
  if(!actx) actx=new AudioCtx();
  const {dot,dash,gap,letterGap}=speedTimings();
  const codes=document.getElementById('trMorse').value.replace(/\//g,' ').trim().split(/\s+/);
  let t=0;
  for(const code of codes){
    for(const sym of code){
      if(sym!=='.' && sym!=='-') continue;
      const d=sym==='.'?dot:dash;
      setTimeout(()=>beep(d), t);
      t+=d+gap;
    }
    t+=letterGap;
  }
};

/* ---------- REFERENCE TABLE ---------- */
function renderRef(){
  const wrap=document.getElementById('refGrid');
  if(!wrap) return;
  const q=(document.getElementById('refSearch').value||"").trim().toUpperCase();
  const letters=Object.keys(MORSE).filter(k=>isNaN(k)).filter(k=>!q||k.includes(q));
  const numbers=Object.keys(MORSE).filter(k=>!isNaN(k)).filter(k=>!q||k.includes(q));
  function twoColTable(keys){
    if(keys.length===0) return '';
    const half=Math.ceil(keys.length/2);
    const colA=keys.slice(0,half), colB=keys.slice(half);
    function rows(col){
      return col.map(k=>`<tr><td class="rl">${k}</td><td class="rc">${MORSE[k]}</td></tr>`).join('');
    }
    return `<div class="ref-cols">
      <table class="ref-table"><tbody>${rows(colA)}</tbody></table>
      <table class="ref-table"><tbody>${rows(colB)}</tbody></table>
    </div>`;
  }
  wrap.innerHTML=`
    ${letters.length?`<div class="ref-section">Letras</div>${twoColTable(letters)}`:''}
    ${numbers.length?`<div class="ref-section">Números</div>${twoColTable(numbers)}`:''}
    ${(!letters.length && !numbers.length)?`<div class="empty-notes">Nada encontrado.</div>`:''}
  `;
}

/* ---------- TABS & GLOBAL WIRING ---------- */
ALL_TABS.forEach(t=>{ document.getElementById('tab-'+t).onclick=()=>setTab(t); });

document.querySelectorAll('#levels button').forEach(b=>{
  b.onclick=()=>{
    if(b.disabled) return;
    level=b.dataset.lvl;
    document.querySelectorAll('#levels button').forEach(x=>x.classList.toggle('active', x===b));
    idx=0; combo=0; renderCombo();
    next(true);
  };
});
document.querySelector(`#levels button[data-lvl="${level}"]`).classList.add('active');

document.getElementById('darkToggle').onclick=()=>{
  state.dark=!state.dark;
  applyDarkMode();
  saveState();
};

applyDarkMode();
renderStreak();
renderDaily();
renderSessionRow();
renderCategories();
setTab('blocks');

/* ---------- APP MODE SWITCH (Lições / Livre) ---------- */
function showFreePanel(){
  document.getElementById('lessonsRoot').style.display='none';
  document.getElementById('freeRoot').style.display='block';
  document.getElementById('modeBtnLessons').classList.remove('active');
  document.getElementById('modeBtnFree').classList.add('active');
}
function showLessonsPanel(){
  document.getElementById('freeRoot').style.display='none';
  document.getElementById('lessonsRoot').style.display='block';
  document.getElementById('modeBtnFree').classList.remove('active');
  document.getElementById('modeBtnLessons').classList.add('active');
  if(window.renderLessonsApp) window.renderLessonsApp();
}
document.getElementById('modeBtnLessons').onclick=showLessonsPanel;
document.getElementById('modeBtnFree').onclick=showFreePanel;
window.showFreePanel=showFreePanel;
window.showLessonsPanel=showLessonsPanel;
