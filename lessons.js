/* ---------- UNIT 1: Aprendendo o alfabeto ---------- */
const LESSONS = [
  {title:"E, T, I", newLetters:["E","T","I"]},
  {title:"A, N, M", newLetters:["A","N","M"]},
  {title:"S, O, D", newLetters:["S","O","D"]},
  {title:"Revisão", newLetters:[], review:true},
  {title:"U, R, K", newLetters:["U","R","K"]},
  {title:"G, W, H", newLetters:["G","W","H"]},
  {title:"V, F, L", newLetters:["V","F","L"]},
  {title:"Revisão", newLetters:[], review:true},
  {title:"P, J, B, X", newLetters:["P","J","B","X"]},
  {title:"C, Y, Z, Q + Final", newLetters:["C","Y","Z","Q"], finalReview:true}
];

const LESSONS_STORAGE_KEY = "morse_lessons_state_v1";
function defaultLessonsState(){
  return { unlockedLesson: 1, completedLessons: {} };
}
function loadLessonsState(){
  try{
    const raw = localStorage.getItem(LESSONS_STORAGE_KEY);
    if(raw) return Object.assign(defaultLessonsState(), JSON.parse(raw));
  }catch(e){}
  return defaultLessonsState();
}
function saveLessonsState(){
  localStorage.setItem(LESSONS_STORAGE_KEY, JSON.stringify(lessonsState));
}
let lessonsState = loadLessonsState();

function cumulativePool(uptoLessonIndex){
  let pool = [];
  for(let i=0;i<uptoLessonIndex;i++) pool = pool.concat(LESSONS[i].newLetters);
  return pool;
}

/* ---------- Build the 6 activities for a lesson ---------- */
function buildActivities(lessonIndex){
  const lesson = LESSONS[lessonIndex];
  const priorPool = cumulativePool(lessonIndex);

  if(lesson.newLetters.length === 0){
    // pure review lesson: 6 mixed activities pulling from everything learned so far
    return Array.from({length:6}, () => ({type:"mixed", pool: priorPool}));
  }

  const nl = lesson.newLetters;
  const acts = [];
  acts.push({type:"teach", letters: nl});

  const kinds = ["l2m","m2l","listen"];
  let k = 0;
  while(acts.length < 5){
    const letter = nl[(acts.length-1) % nl.length];
    acts.push({type: kinds[k % kinds.length], letter});
    k++;
  }
  // last activity: mixed review combining new letters with everything before
  acts.push({type:"mixed", pool:[...nl, ...priorPool]});
  return acts.slice(0,6);
}

/* ---------- Runtime state for an active lesson ---------- */
let activeLessonIndex = null;
let activeActivities = [];
let activeActivityIdx = 0;

function letterFromPool(pool){
  const usable = pool && pool.length ? pool : ["E","T"];
  return typeof weightedPick === "function" ? weightedPick(usable) : usable[Math.floor(Math.random()*usable.length)];
}

function fourOptions(correctLetter){
  const distractors = shuffle(ALL_LETTERS.filter(l=>l!==correctLetter)).slice(0,3);
  return shuffle([correctLetter, ...distractors]);
}

/* ---------- Rendering: lesson map ---------- */
function renderLessonsApp(){
  const root = document.getElementById('lessonsRoot');
  if(activeLessonIndex !== null){
    renderActiveLesson();
    return;
  }
  root.innerHTML = `
    <div class="lessons-wrap">
      <div class="lessons-header">
        <h1>🎓 Lições</h1>
        <p>Unidade 1 — Aprendendo o alfabeto</p>
      </div>
      <div class="lesson-path" id="lessonPath"></div>
    </div>`;
  const path = document.getElementById('lessonPath');
  path.innerHTML = LESSONS.map((lesson, i)=>{
    const num = i+1;
    const done = !!lessonsState.completedLessons[num];
    const locked = num > lessonsState.unlockedLesson;
    const current = num === lessonsState.unlockedLesson && !done;
    let cls = "lesson-node";
    if(lesson.review || lesson.finalReview) cls += " review";
    if(done) cls += " done";
    else if(current) cls += " current";
    else if(locked) cls += " locked";
    const inner = done ? `<span class="num">✓</span>` : locked ? `<span class="lockic">🔒</span><span class="num">${num}</span>` : `<span class="num">${num}</span>`;
    return `<div class="lesson-node-row">
      <button class="${cls}" data-lesson="${i}" ${locked?'disabled':''}>${inner}</button>
      <div class="lesson-node-label">${lesson.title}${lesson.review?' (revisão)':''}</div>
    </div>`;
  }).join('');
  path.querySelectorAll('.lesson-node').forEach(btn=>{
    btn.onclick = ()=>{
      if(btn.disabled) return;
      startLesson(parseInt(btn.dataset.lesson,10));
    };
  });
}

function startLesson(lessonIndex){
  activeLessonIndex = lessonIndex;
  activeActivities = buildActivities(lessonIndex);
  activeActivityIdx = 0;
  renderActiveLesson();
}
function exitLesson(){
  activeLessonIndex = null;
  renderLessonsApp();
}

/* ---------- Rendering: active lesson (activity by activity) ---------- */
function renderActiveLesson(){
  const root = document.getElementById('lessonsRoot');
  const lesson = LESSONS[activeLessonIndex];

  if(activeActivityIdx >= activeActivities.length){
    const num = activeLessonIndex+1;
    lessonsState.completedLessons[num] = true;
    lessonsState.unlockedLesson = Math.max(lessonsState.unlockedLesson, num+1);
    saveLessonsState();
    root.innerHTML = `
      <div class="lessons-wrap">
        <div class="lesson-card lesson-complete">
          <div class="big-emoji">🎉</div>
          <h2>Lição concluída!</h2>
          <p>${lesson.title} — mandou bem.</p>
          <button class="btn-primary" onclick="exitLesson()">Voltar ao mapa</button>
        </div>
      </div>`;
    if(typeof playChime === "function") playChime(true);
    return;
  }

  const act = activeActivities[activeActivityIdx];
  const pct = Math.round(100*activeActivityIdx/activeActivities.length);

  root.innerHTML = `
    <div class="lesson-active">
      <div class="lesson-topbar">
        <button class="lesson-exit" onclick="exitLesson()" aria-label="Sair da lição">✕</button>
        <div class="lesson-progress-track"><div class="lesson-progress-fill" style="width:${pct}%;"></div></div>
      </div>
      <div class="lesson-card" id="lessonCard"></div>
      <div class="lesson-feedback" id="lessonFb"></div>
    </div>`;

  const card = document.getElementById('lessonCard');

  if(act.type === "teach"){
    card.innerHTML = `
      <div class="lesson-label">Novas letras</div>
      <div class="teach-grid">
        ${act.letters.map(l=>`
          <div class="teach-card" onclick="playLetterSound('${l}')">
            <div class="tl">${l}</div>
            <div class="tc">${MORSE[l]}</div>
            <div class="tp">toque pra ouvir</div>
          </div>`).join('')}
      </div>
      <button class="btn-primary" onclick="advanceActivity()">Continuar</button>`;
    return;
  }

  if(act.type === "l2m"){
    const letter = act.letter;
    const correct = MORSE[letter];
    const distractorLetters = shuffle(ALL_LETTERS.filter(l=>l!==letter)).slice(0,3);
    const opts = shuffle([correct, ...distractorLetters.map(l=>MORSE[l])]);
    card.innerHTML = `
      <div class="lesson-label">Qual é o código dessa letra?</div>
      <div class="lesson-big-letter">${letter}</div>
      <div class="lesson-options">${opts.map(o=>`<button onclick="answerLesson(this,'${o}','${correct}','${letter}')">${o}</button>`).join('')}</div>`;
    return;
  }

  if(act.type === "m2l"){
    const letter = act.letter;
    const opts = fourOptions(letter);
    card.innerHTML = `
      <div class="lesson-label">Que letra é essa?</div>
      <div class="lesson-big-code">${MORSE[letter]}</div>
      <div class="lesson-options">${opts.map(o=>`<button class="letter-opt" onclick="answerLesson(this,'${o}','${letter}','${letter}')">${o}</button>`).join('')}</div>`;
    return;
  }

  if(act.type === "listen"){
    const letter = act.letter;
    const opts = fourOptions(letter);
    card.innerHTML = `
      <div class="lesson-label">Ouça e escolha a letra</div>
      <button onclick="playLetterSound('${letter}')">♪ Tocar de novo</button>
      <div class="lesson-options">${opts.map(o=>`<button class="letter-opt" onclick="answerLesson(this,'${o}','${letter}','${letter}')">${o}</button>`).join('')}</div>`;
    playLetterSound(letter);
    return;
  }

  if(act.type === "mixed"){
    const letter = letterFromPool(act.pool);
    const kind = ["l2m","m2l","listen"][Math.floor(Math.random()*3)];
    if(kind === "l2m"){
      const correct = MORSE[letter];
      const distractorLetters = shuffle(ALL_LETTERS.filter(l=>l!==letter)).slice(0,3);
      const opts = shuffle([correct, ...distractorLetters.map(l=>MORSE[l])]);
      card.innerHTML = `
        <div class="lesson-label">Revisão — qual é o código?</div>
        <div class="lesson-big-letter">${letter}</div>
        <div class="lesson-options">${opts.map(o=>`<button onclick="answerLesson(this,'${o}','${correct}','${letter}')">${o}</button>`).join('')}</div>`;
    } else if(kind === "m2l"){
      const opts = fourOptions(letter);
      card.innerHTML = `
        <div class="lesson-label">Revisão — que letra é essa?</div>
        <div class="lesson-big-code">${MORSE[letter]}</div>
        <div class="lesson-options">${opts.map(o=>`<button class="letter-opt" onclick="answerLesson(this,'${o}','${letter}','${letter}')">${o}</button>`).join('')}</div>`;
    } else {
      const opts = fourOptions(letter);
      card.innerHTML = `
        <div class="lesson-label">Revisão — ouça e escolha</div>
        <button onclick="playLetterSound('${letter}')">♪ Tocar de novo</button>
        <div class="lesson-options">${opts.map(o=>`<button class="letter-opt" onclick="answerLesson(this,'${o}','${letter}','${letter}')">${o}</button>`).join('')}</div>`;
      playLetterSound(letter);
    }
    return;
  }
}

window.playLetterSound = function(letter){
  if(typeof beep !== "function") return;
  if(!actx) actx = new AudioCtx();
  const {dot,dash} = typeof speedTimings==="function" ? speedTimings() : {dot:220,dash:600};
  let t=0;
  for(const sym of MORSE[letter]){
    const d = sym==='.' ? dot : dash;
    setTimeout(()=>beep(d), t);
    t += d+150;
  }
};

window.answerLesson = function(btnEl, chosen, correct, letterForStats){
  const isCorrect = chosen === correct;
  if(typeof recordLetter === "function") recordLetter(letterForStats, isCorrect);
  const fb = document.getElementById('lessonFb');
  const allBtns = btnEl.parentElement.querySelectorAll('button');
  allBtns.forEach(b=>b.disabled=true);
  if(isCorrect){
    btnEl.classList.add('correct-flash');
    fb.className = "lesson-feedback ok";
    fb.textContent = "Boa!";
    if(typeof playChime==="function") playChime(true);
    setTimeout(()=>advanceActivity(), 650);
  } else {
    btnEl.classList.add('wrong-flash');
    fb.className = "lesson-feedback err";
    fb.textContent = `Era ${correct}`;
    if(typeof playChime==="function") playChime(false);
    setTimeout(()=>advanceActivity(), 1100);
  }
};

window.advanceActivity = function(){
  activeActivityIdx++;
  renderActiveLesson();
};
window.exitLesson = exitLesson;
window.startLesson = startLesson;
window.renderLessonsApp = renderLessonsApp;

renderLessonsApp();
