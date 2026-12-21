(() => {
  const storageKey = "shurapedia-saved-v2";
  let saved = new Set();
  try { saved = new Set(JSON.parse(localStorage.getItem(storageKey) || "[]")); } catch {}
  const $ = (s) => document.querySelector(s);
  const toastEl = $("#savedToast");
  const toast = window.bootstrap && toastEl ? new bootstrap.Toast(toastEl,{delay:1900}) : null;
  function notify(message){ if(toastEl){toastEl.querySelector(".toast-body").textContent=message;toast?.show();} }
  function syncSaved(){
    $("#savedCount").textContent=saved.size;
    document.querySelectorAll("[data-save]").forEach(b=>{const on=saved.has(b.dataset.save);b.classList.toggle("active",on);b.textContent=on?"★":"☆";b.setAttribute("aria-pressed",String(on));});
    localStorage.setItem(storageKey,JSON.stringify([...saved]));
  }
  document.querySelectorAll("[data-save]").forEach(b=>b.addEventListener("click",()=>{const n=b.dataset.save;saved.has(n)?saved.delete(n):saved.add(n);syncSaved();notify(saved.has(n)?"До колекції додано: "+n:"З колекції прибрано: "+n);}));
  $("#savedToggle").addEventListener("click",()=>notify(saved.size?"Твоя колекція: "+[...saved].join(" · "):"Колекція порожня. Збережи зірочкою те, що сподобалось."));
  const search=$("#articleSearch"),cards=[...document.querySelectorAll(".article-item")],empty=$("#noResults");
  function filter(){const q=search.value.trim().toLocaleLowerCase("uk");let n=0;cards.forEach(card=>{const ok=!q||(card.dataset.search+" "+card.innerText).toLocaleLowerCase("uk").includes(q);card.classList.toggle("d-none",!ok);if(ok)n++;});empty.classList.toggle("d-none",n>0);}
  search.addEventListener("input",filter);
  document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();search.focus();}if(e.key==="Escape"){search.value="";filter();search.blur();}});
  const original="Шура, піва хачу!";
  const phrasePool=[
    "Шура, холодильник знову дивиться на мене підозріло.","Рибка скликала термінову нараду. Порядок денний — корм.",
    "Пиво охололо. Атмосфера теж.","Шура, це не безлад — це археологічний шар кухні.",
    "О 03:17 навіть чайник починає підозрювати сюжетний поворот.","Рибка сьогодні на режимі генерального директора.",
    "Холодильник відкрився. Бюджет заплакав.","Шура, у нас закінчився план. Залишився тільки план Б — перекус.",
    "Кухонний стілець бачив більше, ніж сімейний архів.","Рибка відмовилась коментувати ситуацію без адвоката.",
    "План на вечір: зайти на кухню і забути навіщо.","Шура, це стратегічний запас. Не питай, чому він у каструлі.",
    "У холодильнику прохолодно, зате в душі — протяг.","Рибка поставила лайк, але з іншого акваріума.",
    "Коли життя дає лимони, перевір чи це не декорація до борщу.","Шура, терміново потрібна комісія з питань бутерброда.",
    "Офіційно заявляю: ця ложка тут лежить за сюжетом.","Пиво не вирішує проблеми. Але іноді допомагає знайти холодильник.",
    "Рівень хаосу: кришка від банки знайшлася раніше за саму банку.","Рибка знає пароль від вайфаю. Просто не довіряє людям."
  ];
  const categories=["КУХОННА ФІЛОСОФІЯ","РИБ'ЯЧИЙ КОМІТЕТ","НІЧНА ЗМІНА","ПИВНА ЛОГІСТИКА","НЕПОЯСНЕННЕ"];
  let phraseBag=[],lastPhrase="",generated=0;
  function drawUnique(){if(!phraseBag.length)phraseBag=phrasePool.filter(x=>x!==lastPhrase).sort(()=>Math.random()-.5);const value=phraseBag.pop();lastPhrase=value;return value;}
  $("#generatePhrase").addEventListener("click",()=>{const out=$("#generatedPhrase");const options=[original,...phrasePool];let val;do{val=options[Math.floor(Math.random()*options.length)];}while(val===out.textContent&&options.length>1);out.textContent=val;});
  const chaosButton=$("#chaosButton");
  let chaosRunning=false;
  function launchChaos(){
    if(chaosRunning)return;
    chaosRunning=true;
    const result=$("#chaosResult");
    result.classList.remove("pop-in");void result.offsetWidth;
    result.textContent=drawUnique();result.classList.add("pop-in");
    $("#chaosCategory").textContent=categories[Math.floor(Math.random()*categories.length)];
    generated++;$("#chaosCounter").textContent=generated+" / ∞";
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if(reduced){chaosRunning=false;return;}
    const buttonRect=chaosButton.getBoundingClientRect();
    const cx=Math.max(0,Math.min(innerWidth,buttonRect.left+buttonRect.width/2));
    const cy=Math.max(0,Math.min(innerHeight,buttonRect.top+buttonRect.height/2));
    document.documentElement.style.setProperty("--blast-x",(cx/innerWidth*100)+"%");
    document.documentElement.style.setProperty("--blast-y",(cy/innerHeight*100)+"%");
    document.body.classList.add("chaos-active");
    const layer=document.createElement("div");layer.className="chaos-debris-layer";layer.setAttribute("aria-hidden","true");document.body.appendChild(layer);
    const ring=document.createElement("div");ring.className="chaos-burst-ring";ring.style.setProperty("--x",cx+"px");ring.style.setProperty("--y",cy+"px");layer.appendChild(ring);
    const glyphs=["🍺","🐟","💥","✦","★","🥫","?!","404","Ш.","▓","⚡","◈","🍞","🫧"];
    for(let i=0;i<34;i++){
      const bit=document.createElement("span");bit.className="chaos-debris";
      bit.textContent=glyphs[Math.floor(Math.random()*glyphs.length)];
      const angle=Math.random()*Math.PI*2,dist=130+Math.random()*Math.max(innerWidth,innerHeight)*.48;
      const dx=Math.cos(angle)*dist,dy=Math.sin(angle)*dist;
      bit.style.setProperty("--x",cx+"px");bit.style.setProperty("--y",cy+"px");
      bit.style.setProperty("--size",(13+Math.random()*30)+"px");
      bit.style.setProperty("--tint",["#ff82ad","#ffd68c","#a9d8e9","#fff0f5"][i%4]);
      layer.appendChild(bit);
      bit.animate([{transform:"translate(-50%,-50%) translateZ(0) scale(.05) rotate(0deg)",opacity:0},{transform:"translate(-50%,-50%) translateZ("+depth+"px) scale(1.55) rotate("+spin*.12+"deg)",opacity:1,offset:.13},{transform:"translate(calc(-50% + "+dx+"px),calc(-50% + "+dy+"px)) translateZ("+depth+"px) scale(.9) rotate("+spin+"deg)",opacity:1,offset:.62},{transform:"translate(calc(-50% + "+(dx*.88)+"px),calc(-50% + "+(dy*.88)+"px)) translateZ(0) scale(.55) rotate("+(spin*1.2)+"deg)",opacity:0}],{duration:2600+Math.random()*1500,delay:Math.random()*180,easing:"cubic-bezier(.12,.72,.22,1)",fill:"forwards"});
    }
    const targets=[...document.querySelectorAll(".hero-note,.article-card,.archive-feature,.archive-panel,.mini-oracle,.chaos-main,.section-heading,.about-box,.gallery-empty,.ticker,.brand-mark")].filter(el=>el.getBoundingClientRect().width>0);
    targets.forEach((el,index)=>{
      const rect=el.getBoundingClientRect();
      const dx=(Math.random()-.5)*Math.min(innerWidth*.9,680);
      const dy=(Math.random()-.5)*Math.min(innerHeight*.85,560);
      const rotate=(Math.random()-.5)*Math.min(100,35+index*2);
      const delay=Math.random()*90;
      el.animate([
        {transform:"translate3d(0,0,0) rotate(0deg) scale(1)",opacity:1,filter:"blur(0)"},
        {transform:"translate3d("+dx+"px,"+dy+"px,0) rotate("+rotate+"deg) scale(.82)",opacity:.28,filter:"blur(2px)",offset:.38},
        {transform:"translate3d("+(-dx*.08)+"px,"+(-dy*.08)+"px,0) rotate("+(-rotate*.12)+"deg) scale(1.02)",opacity:1,filter:"blur(0)",offset:.78},
        {transform:"translate3d(0,0,0) rotate(0deg) scale(1)",opacity:1,filter:"blur(0)"}
      ],{duration:2450+Math.random()*550,delay,easing:"cubic-bezier(.18,.72,.22,1)",fill:"none"});
    });
    chaosButton.disabled=true;chaosButton.textContent="ВІДНОВЛЕННЯ СИСТЕМИ…";
    window.setTimeout(()=>{
      document.body.classList.remove("chaos-active");layer.remove();
      document.documentElement.style.removeProperty("--blast-x");document.documentElement.style.removeProperty("--blast-y");
      chaosButton.disabled=false;chaosButton.textContent="ЗАПУСТИТИ ХАОС ↗";chaosRunning=false;
      notify("Систему відновлено. Рибка заперечує свою причетність.");
    },6500);
  }
  chaosButton.addEventListener("click",launchChaos);
  const forecasts=["Місяць у холодильнику: не плануй серйозних розмов із продуктами.","Сприятливий день для пошуку пульта. Несприятливий — для пояснення, навіщо ти на кухні.","Зірки радять перевірити, чи рибка не стала старшою за тебе.","Сьогодні будь-яка кришка знайдеться лише після того, як купиш нову.","Увечері можливий контакт із загадковим бутербродом.","Фінансовий прогноз: гаманець просить не дивитися на доставку."];
  const fish=["Мовчання — золото. Особливо коли ти рибка і в тебе немає мікрофона.","Не пливи проти течії, якщо це просто хтось зливає воду.","Велика мудрість починається з маленької бульбашки.","Якщо акваріум здається замалим — можливо, це просто понеділок.","Не кожен, хто махає плавцем, голосує за тебе.","Ніколи не сперечайся з людиною, яка контролює корм."];
  function uniquePick(arr,el){let x;do{x=arr[Math.floor(Math.random()*arr.length)];}while(x===el.textContent&&arr.length>1);el.textContent=x;}
  $("#forecastButton").addEventListener("click",()=>uniquePick(forecasts,$("#forecastText")));
  $("#fishButton").addEventListener("click",()=>uniquePick(fish,$("#fishText")));
  syncSaved();
})();