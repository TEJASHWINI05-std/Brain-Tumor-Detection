const $ = id => document.getElementById(id);
const state = { positive: [], negative: [], samples: [] };

async function request(url, payload) {
  const options = payload === undefined ? {} : {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)};
  const response = await fetch(url, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Request failed");
  return data;
}

function showChips(kind) {
  const box = $(kind + "List"); box.innerHTML = "";
  state[kind].forEach((term, index) => {
    const chip = document.createElement("span"); chip.className = "chip"; chip.textContent = term;
    const remove = document.createElement("button"); remove.textContent = "×"; remove.onclick = () => {state[kind].splice(index,1); showChips(kind);};
    chip.appendChild(remove); box.appendChild(chip);
  });
}

function addTerm(kind) {
  const input = $(kind + "Input"); const value = input.value.trim().toLowerCase();
  if (value && !state[kind].includes(value)) state[kind].push(value);
  input.value = ""; showChips(kind);
}
["positive","negative"].forEach(kind => $(kind+"Input").addEventListener("keydown", e => {if(e.key === "Enter"){e.preventDefault();addTerm(kind)}}));

function renderManualSamples(){
  const box = $("manualList"); box.innerHTML = "";
  if (!state.samples.length) {
    box.textContent = "No manual sentences added yet.";
    box.className = "manual-list board-empty";
    return;
  }
  box.className = "manual-list";
  state.samples.forEach((item, index) => {
    const card = document.createElement("article");
    card.className = "manual-item " + item.label;
    const text = document.createElement("p"); text.textContent = item.text;
    const label = document.createElement("span"); label.textContent = "Actual sentiment: " + item.label;
    const remove = document.createElement("button"); remove.textContent = "Remove";
    remove.onclick = () => { state.samples.splice(index, 1); renderManualSamples(); };
    card.append(text, label, remove); box.appendChild(card);
  });
}

$("addManual").onclick = () => {
  const text = $("manualText").value.trim();
  const label = $("manualLabel").value;
  if (!text) { $("manualMessage").textContent = "Please type a sentence first."; return; }
  if (text.length > 1000) { $("manualMessage").textContent = "Please keep each sentence under 1000 characters."; return; }
  state.samples.push({text, label});
  $("manualText").value = "";
  $("manualMessage").textContent = "Sentence added to your manual test list.";
  renderManualSamples();
};

$("predict").onclick = async () => {
  const text=$("sample").value.trim(); const out=$("prediction");
  if(!text){out.textContent="Write a review first.";return;}
  try{const r=await request("/api/classify",{text,positive:state.positive,negative:state.negative});out.className="prediction "+r.rules.label;out.textContent=`Prediction: ${r.result.label.toUpperCase()} | Confidence: ${r.result.confidence}% | Positive clues: ${r.result.positive_hits.join(", ") || "none"} | Negative clues: ${r.result.negative_hits.join(", ") || "none"} | Naive Bayes: ${r.naive_bayes}.`;}catch(e){out.textContent=e.message;}
};

$("run").onclick = async () => {
  $("message").textContent="";
  try{
    const r=await request("/api/score",{positive:state.positive,negative:state.negative,samples:state.samples,team:$("team").value});
    $("results").hidden=false;$("manualAcc").textContent=r.accuracy+"%";$("nbAcc").textContent=r.naive_bayes_accuracy+"%";
    $("learning").textContent=`Naive Bayes learned useful positive words such as ${r.naive_bayes_hint.positive.join(", ")} and negative words such as ${r.naive_bayes_hint.negative.join(", ")}.`;
    const body=$("resultRows");body.innerHTML="";r.rows.forEach(row=>{const tr=document.createElement("tr");tr.className=row.correct?"ok":"badrow";[row.text,row.truth,row.predicted,row.matched.join(", ")||"—"].forEach(value=>{const td=document.createElement("td");td.textContent=value;tr.appendChild(td)});body.appendChild(tr);});
    loadBoard();
  }catch(e){$("message").textContent=e.message;}
};

async function loadBoard(){
  const data=await request("/api/scoreboard");const box=$("board");
  if(!data.length){box.textContent="No teams have submitted yet.";return;}
  box.innerHTML="";data.forEach((item,index)=>{const row=document.createElement("div");row.className="board-item";row.innerHTML=`<span class="rank">#${index+1}</span><div><strong></strong><small>${item.terms} clues used</small></div><span class="score">${item.accuracy}%</span>`;row.querySelector("strong").textContent=item.team;box.appendChild(row);});
}
renderManualSamples();loadBoard();
