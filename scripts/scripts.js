const chatBox = document.getElementById('chat-box');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');

let qaData = {};

// Load Q&A JSON
fetch('data/qa.json')
  .then(response => response.json())
  .then(data => qaData = data)
  .catch(err => console.error('Error loading QA data:', err));

function addMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);

  if(sender === 'bot') {
    const img = document.createElement('img');
    img.src = "images/e62fed21-ffe9-4a9b-8678-cfa251d3a45c.png";
    img.alt = "Brighty";
    msg.appendChild(img);

    const span = document.createElement('span');
    span.innerText = text;
    msg.appendChild(span);
  } else {
    msg.innerText = text;
  }

  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
}

// --- Get Bot Reply ---
function getBotReply(question) {
  question = question.toLowerCase().trim();

  // --- Check Human Interaction first ---
  const humanKeys = Object.keys(qaData.human_interaction);
  for (let key of humanKeys) {
    const keyword = key.split(' ')[0]; // e.g., "hi phrase 1" -> "hi"
    if(question.includes(keyword)) {
      // get all matching phrases
      const options = humanKeys.filter(k => k.startsWith(keyword));
      const randomKey = options[Math.floor(Math.random() * options.length)];
      return qaData.human_interaction[randomKey];
    }
  }

  // --- Check CAPS curriculum (school Q&A) ---
  if(qaData.caps_curriculum) {
    for(const subject in qaData.caps_curriculum){
      const subjectQA = qaData.caps_curriculum[subject];
      if(subjectQA[question]) return subjectQA[question];
    }
  }

  // --- Fallback ---
  return "Hmm, I don't know this yet 😅. I can help with schoolwork!";
}

// --- Bot reply with loading animation ---
function botReplyWithLoading(question) {
  const loadingMsg = document.createElement('div');
  loadingMsg.classList.add('message', 'bot');

  const img = document.createElement('img');
  img.src = "images/e62fed21-ffe9-4a9b-8678-cfa251d3a45c.png";
  img.alt = "Brighty";
  loadingMsg.appendChild(img);

  const dots = document.createElement('span');
  dots.innerHTML = '<span class="loading-dot"></span><span class="loading-dot"></span><span class="loading-dot"></span>';
  loadingMsg.appendChild(dots);

  chatBox.appendChild(loadingMsg);
  chatBox.scrollTop = chatBox.scrollHeight;

  setTimeout(() => {
    chatBox.removeChild(loadingMsg);
    addMessage('bot', getBotReply(question));
  }, 1000 + Math.random() * 1000);
}

// --- Event Listeners ---
sendBtn.addEventListener('click', () => {
  const question = userInput.value.trim();
  if(!question) return;
  addMessage('user', question);
  botReplyWithLoading(question);
  userInput.value = '';
});

userInput.addEventListener('keypress', (e) => {
  if(e.key === 'Enter') sendBtn.click();
});
