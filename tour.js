const TOUR_KEY = "morse_tour_seen_v1";

const TOUR_STEPS = [
  {
    emoji: "👋",
    title: "Bem-vindo!",
    text: "Esse app te ensina código morse de vários jeitos. Vamos te mostrar rapidinho como funciona — 30 segundos, prometo."
  },
  {
    emoji: "🎓",
    title: "Lições",
    text: "Aqui é o caminho guiado, tipo Duolingo: começa do zero e vai liberando letra por letra, com revisão pelo caminho."
  },
  {
    emoji: "🛠",
    title: "Prática livre",
    text: "As outras abas (Blocos, Ouvir, Telégrafo, Tabela, Tradutor...) ficam ali do lado de Lições — use quando já souber o básico e quiser treinar do seu jeito."
  },
  {
    emoji: "🚀",
    title: "Bora começar?",
    text: "Recomendamos começar pela Lição 1. Você pode rever esse tour depois clicando no ícone \"?\" no topo."
  }
];

let tourStepIdx = 0;

function renderTour(){
  const root = document.getElementById('tourRoot');
  const step = TOUR_STEPS[tourStepIdx];
  const isLast = tourStepIdx === TOUR_STEPS.length - 1;

  root.innerHTML = `
    <div class="tour-backdrop">
      <div class="tour-card">
        <div class="tour-emoji">${step.emoji}</div>
        <h3>${step.title}</h3>
        <p>${step.text}</p>
        <div class="tour-dots">
          ${TOUR_STEPS.map((_,i)=>`<div class="d ${i===tourStepIdx?'on':''}"></div>`).join('')}
        </div>
        <div class="tour-actions">
          ${isLast ? '' : `<button class="btn-ghost" onclick="skipTour()">Pular</button>`}
          <button class="btn-primary" onclick="${isLast ? 'finishTour()' : 'nextTourStep()'}">${isLast ? 'Começar' : 'Próximo'}</button>
        </div>
      </div>
    </div>`;
}

window.nextTourStep = function(){
  tourStepIdx = Math.min(tourStepIdx+1, TOUR_STEPS.length-1);
  renderTour();
};
window.skipTour = function(){
  closeTour();
};
window.finishTour = function(){
  closeTour();
  if(typeof setTab === "function") setTab('licoes');
  if(typeof startLesson === "function"){
    const num = (typeof lessonsState !== "undefined") ? lessonsState.unlockedLesson : 1;
    startLesson(Math.max(0, num-1));
  }
};
function closeTour(){
  document.getElementById('tourRoot').innerHTML = "";
  localStorage.setItem(TOUR_KEY, "1");
}
window.reopenTour = function(){
  tourStepIdx = 0;
  renderTour();
};

/* Show automatically only on first visit */
if(!localStorage.getItem(TOUR_KEY)){
  renderTour();
} else {
  document.getElementById('tourRoot').innerHTML = "";
}

/* Small persistent "?" button to reopen the tour anytime */
(function addTourReopenButton(){
  const btn = document.createElement('button');
  btn.id = "tourReopenBtn";
  btn.setAttribute('aria-label','Rever tour de boas-vindas');
  btn.textContent = "?";
  btn.style.cssText = "position:fixed; bottom:16px; right:16px; width:34px; height:34px; border-radius:50%; padding:0; font-weight:700; z-index:500;";
  btn.onclick = reopenTour;
  document.body.appendChild(btn);
})();