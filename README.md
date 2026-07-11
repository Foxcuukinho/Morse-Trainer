# 📡 Morse Trainer

Bem-vindo ao **Morse Trainer**, um aplicativo web desenvolvido para tornar o aprendizado de código morse mais simples, intuitivo e divertido.

Este projeto é pessoal e tem como objetivo ensinar código morse do zero através de uma trilha de lições guiada, além de oferecer múltiplos modos de prática livre para quem já tem alguma base.

## 🤖 Sobre a autoria

Todo o código deste projeto (HTML, CSS e JavaScript) foi **escrito por uma IA — Claude, da Anthropic** — a partir de instruções, decisões de design, estrutura de conteúdo e revisões fornecidas por mim ao longo de várias sessões de desenvolvimento conversacional.

As ideias de funcionalidades, a estrutura pedagógica das lições, as escolhas de UX e o escopo de cada parte foram guiados por mim. A implementação foi integralmente gerada pela IA, sem escrita manual de código e sem revisão de engenharia de software por um humano experiente linha a linha. Trate este repositório como um projeto de estudo/uso pessoal, não como software com o mesmo nível de escrutínio de um projeto revisado por um time de desenvolvimento.

## 🌟 Principais Funcionalidades

O Morse Trainer foi projetado com foco em manter a prática consistente e reduzir a curva de entrada para quem nunca teve contato com morse.

* 🎓 **Trilha de Lições**: Percurso guiado estilo Duolingo, começando com as letras mais simples e avançando progressivamente até o alfabeto completo, com revisão espaçada embutida.
* 🧩 **Modo Blocos**: Monta o código morse de uma palavra clicando nos blocos na ordem certa.
* 🔄 **Modo Reverso**: Vê o código morse e digita a palavra correspondente.
* 🎧 **Modo Ouvir**: Treina o reconhecimento auditivo, com velocidade ajustável e repetição automática.
* 🔘 **Modo Telégrafo**: Simula um telégrafo de verdade — você bate o ritmo de pontos e traços, com calibração de timing personalizada.
* 🔤 **Modo Letras**: Treino de letras soltas com repetição espaçada baseada nos seus erros mais frequentes.
* ⚡ **Modo Confusão**: Foca em pares de letras que costumam ser confundidos (como A/N ou S/U).
* 📻 **Método Koch**: Modo avançado só de áudio, baseado no método clássico usado por operadores de rádio.
* 📝 **Notas Pessoais**: Espaço para anotar seus próprios macetes fonéticos, com edição, reordenação e exportação/importação.
* 📊 **Progressão**: Streak diário, metas, combos, desbloqueio de dificuldade, conquistas e timer de sessão.
* 🌗 **Modo Escuro** e categorias temáticas de palavras (Geral, Animais, Comida, Backrooms, Xadrez, Gírias).
* 💾 **Progresso salvo localmente** no navegador via `localStorage` — sem backend, sem conta, sem coleta de dados.

## 🛠️ Tecnologias Utilizadas

Este projeto é intencionalmente simples: sem frameworks, sem build step, sem dependências externas.

**Frontend (Web)**

* **HTML5**: Estrutura das páginas.
* **CSS3** (Custom Properties / variáveis nativas): Estilo, temas claro/escuro e responsividade.
* **JavaScript (Vanilla ES6+)**: Toda a lógica da aplicação, sem frameworks ou bibliotecas externas.
* **Web Audio API**: Geração dos sinais sonoros de morse e dos efeitos de acerto/erro.
* **localStorage**: Persistência de progresso, notas e conquistas no próprio navegador.

Não há backend, banco de dados ou etapa de build — é um site estático puro.

## 🚀 Como Executar o Projeto

**Pré-requisitos**

* Qualquer navegador moderno (Chrome, Firefox, Safari, Edge).
* Nenhuma instalação de dependências é necessária.

**Passos para rodar**

1. Clone o repositório:

```
git clone [url-do-repositorio]
cd morse_trainer
```

2. Abra o arquivo `index.html` diretamente no navegador — ou sirva a pasta com um servidor estático simples, se preferir:

```
npx serve .
```

3. Pronto. Não há passo de build, instalação de pacotes ou variáveis de ambiente.

## 📁 Estrutura de Pastas

```
morse_trainer/
├── index.html       # estrutura da página e alternância entre Lições e modo Livre
├── style.css         # estilos do modo Livre (modos de prática e ferramentas)
├── app.js             # lógica do modo Livre (prática, notas, tabela, tradutor, conquistas)
├── lessons.css         # estilos da trilha de lições guiadas
├── lessons.js           # dados e lógica das lições (Unidade 1: alfabeto)
├── tour.css               # estilos do tour de boas-vindas
├── tour.js                 # lógica do tour de boas-vindas (primeira visita)
└── README.md
```

## 📜 Licença

Sem licença formal definida ainda — trate como código de estudo/uso pessoal até que isso seja decidido.# Morse-Trainer
