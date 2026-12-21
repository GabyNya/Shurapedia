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
    if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){chaosRunning=false;return;}

    const rect=chaosButton.getBoundingClientRect();
    const ox=rect.left+rect.width/2,oy=rect.top+rect.height/2;
    document.documentElement.style.setProperty("--blast-x",(ox/innerWidth*100)+"%");
    document.documentElement.style.setProperty("--blast-y",(oy/innerHeight*100)+"%");
    document.body.classList.add("chaos-active");
    chaosButton.disabled=true;chaosButton.textContent="СИСТЕМА РОЗВАЛЮЄТЬСЯ…";

    /* Real-time canvas physics: sparks, metal-like shards, smoke and shockwaves. */
    const canvas=document.createElement("canvas");
    canvas.className="chaos-canvas";canvas.setAttribute("aria-hidden","true");
    document.body.appendChild(canvas);
    const ctx=canvas.getContext("2d");
    const dpr=Math.min(window.devicePixelRatio||1,2);
    function resize(){canvas.width=Math.round(innerWidth*dpr);canvas.height=Math.round(innerHeight*dpr);canvas.style.width=innerWidth+"px";canvas.style.height=innerHeight+"px";ctx.setTransform(dpr,0,0,dpr,0,0);}
    resize();
    const palette=["#fff4f7","#ffd18a","#ff6f9f","#d94d7c","#9ed8ed","#f5a9c5"];
    const particles=[];
    for(let i=0;i<190;i++){
      const a=Math.random()*Math.PI*2;
      const speed=(i<55?5+Math.random()*17:2+Math.random()*11);
      const shard=i<95;
      particles.push({x:ox+(Math.random()-.5)*18,y:oy+(Math.random()-.5)*18,
        vx:Math.cos(a)*speed,vy:Math.sin(a)*speed-(Math.random()*3),
        gravity:shard?.13:.045,drag:shard?.986:.975,
        size:shard?4+Math.random()*13:1+Math.random()*3,
        angle:Math.random()*6.28,spin:(Math.random()-.5)*.34,
        life:1,decay:shard?.003+Math.random()*.004:.009+Math.random()*.012,
        color:palette[Math.floor(Math.random()*palette.length)],shard,
        sides:shard?3+Math.floor(Math.random()*4):0});
    }
    const smoke=Array.from({length:28},()=>({x:ox+(Math.random()-.5)*35,y:oy+(Math.random()-.5)*35,
      vx:(Math.random()-.5)*2.8,vy:-.5-Math.random()*2.8,r:12+Math.random()*25,life:.45+Math.random()*.3}));
    const waves=[{r:8,a:1,w:7,s:18},{r:4,a:.85,w:3,s:11,delay:150},{r:3,a:.7,w:2,s:7,delay:370}];
    let frame=0,raf=0,last=performance.now(),active=true;
    function draw(now){
      if(!active)return;
      const dt=Math.min(2,(now-last)/16.67||1);last=now;frame+=dt;
      ctx.clearRect(0,0,innerWidth,innerHeight);
      /* expanding pressure rings */
      waves.forEach(w=>{
        if(frame<w.delay/16.67)return;
        w.r+=w.s*dt;w.a*=Math.pow(.976,dt);
        ctx.beginPath();ctx.arc(ox,oy,w.r,0,Math.PI*2);
        ctx.strokeStyle="rgba(255,190,215,"+Math.max(0,w.a)+")";
        ctx.lineWidth=Math.max(1,w.w*(1-w.r/(Math.max(innerWidth,innerHeight)*1.3)));
        ctx.shadowBlur=22;ctx.shadowColor="#ff5b91";ctx.stroke();ctx.shadowBlur=0;
      });
      /* drifting smoke clouds */
      smoke.forEach(p=>{
        p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=.13*dt;p.life-=.0019*dt;
        if(p.life>0){ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle="rgba(55,24,43,"+(p.life*.26)+")";ctx.fill();}
      });
      /* physically falling and spinning fragments */
      particles.forEach(p=>{
        if(p.life<=0)return;
        p.vx*=Math.pow(p.drag,dt);p.vy=p.vy*p.drag+p.gravity*dt;
        p.x+=p.vx*dt;p.y+=p.vy*dt;p.angle+=p.spin*dt;p.life-=p.decay*dt;
        ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);ctx.globalAlpha=Math.max(0,p.life);
        if(p.shard){
          ctx.beginPath();
          for(let k=0;k<p.sides;k++){const a=k*Math.PI*2/p.sides;const rr=p.size*(k%2?.55:1);ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);}
          ctx.closePath();ctx.fillStyle=p.color;ctx.shadowBlur=12;ctx.shadowColor=p.color;ctx.fill();
          ctx.strokeStyle="rgba(255,255,255,.7)";ctx.lineWidth=1;ctx.stroke();
        }else{
          ctx.beginPath();ctx.arc(0,0,p.size,0,Math.PI*2);ctx.fillStyle=p.color;ctx.shadowBlur=15;ctx.shadowColor=p.color;ctx.fill();
        }
        ctx.restore();
      });
      /* hot core fades after the initial blast */
      const flash=Math.max(0,1-frame/23);
      if(flash){const g=ctx.createRadialGradient(ox,oy,0,ox,oy,90+frame*7);g.addColorStop(0,"rgba(255,255,255,"+(.9*flash)+")");g.addColorStop(.18,"rgba(255,160,195,"+(.55*flash)+")");g.addColorStop(1,"rgba(255,80,140,0)");ctx.fillStyle=g;ctx.fillRect(ox-700,oy-700,1400,1400);}
      if(frame<430)raf=requestAnimationFrame(draw);
    }
    raf=requestAnimationFrame(draw);

    /* Page panels fly outward, hang in the air, then snap back into place. */
    const targets=[...document.querySelectorAll(".hero-note,.article-card,.archive-feature,.archive-panel,.mini-oracle,.chaos-main,.section-heading,.about-box,.gallery-empty,.ticker,.brand-mark")].filter(el=>el.getBoundingClientRect().width>0);
    targets.forEach((el,i)=>{
      const r=el.getBoundingClientRect();
      const vx=(r.left+r.width/2-ox),vy=(r.top+r.height/2-oy);
      const len=Math.hypot(vx,vy)||1;
      const distance=260+Math.random()*420;
      const dx=vx/len*distance+(Math.random()-.5)*170;
      const dy=vy/len*distance+(Math.random()-.5)*190;
      const spin=(Math.random()-.5)*75;
      el.animate([
        {transform:"translate3d(0,0,0) rotate(0) scale(1)",opacity:1,filter:"blur(0)"},
        {transform:"translate3d("+(dx*.35)+"px,"+(dy*.35)+"px,0) rotate("+(spin*.35)+"deg) scale(.94)",opacity:.9,filter:"blur(1px)",offset:.13},
        {transform:"translate3d("+dx+"px,"+dy+"px,0) rotate("+spin+"deg) scale(.78)",opacity:.12,filter:"blur(4px)",offset:.43},
        {transform:"translate3d("+(dx*.88)+"px,"+(dy*.88)+"px,0) rotate("+(spin*.8)+"deg) scale(.82)",opacity:.2,filter:"blur(2px)",offset:.65},
        {transform:"translate3d("+(dx*.08)+"px,"+(dy*.08)+"px,0) rotate("+(spin*.08)+"deg) scale(1.03)",opacity:1,filter:"blur(0)",offset:.9},
        {transform:"translate3d(0,0,0) rotate(0) scale(1)",opacity:1,filter:"blur(0)"}
      ],{duration:5900+Math.random()*650,delay:Math.random()*180,easing:"cubic-bezier(.18,.72,.22,1)",fill:"none"});
    });
    const finish=()=>{
      if(!active)return;active=false;cancelAnimationFrame(raf);canvas.remove();
      document.body.classList.remove("chaos-active");
      document.documentElement.style.removeProperty("--blast-x");document.documentElement.style.removeProperty("--blast-y");
      chaosButton.disabled=false;chaosButton.textContent="ЗАПУСТИТИ ХАОС ↗";chaosRunning=false;
      notify("Систему відновлено. Рибка заперечує свою причетність.");
    };
    window.setTimeout(finish,7200);
  }
  chaosButton.addEventListener("click",launchChaos);
  const forecasts=["Місяць у холодильнику: не плануй серйозних розмов із продуктами.","Сприятливий день для пошуку пульта. Несприятливий — для пояснення, навіщо ти на кухні.","Зірки радять перевірити, чи рибка не стала старшою за тебе.","Сьогодні будь-яка кришка знайдеться лише після того, як купиш нову.","Увечері можливий контакт із загадковим бутербродом.","Фінансовий прогноз: гаманець просить не дивитися на доставку."];
  const fish=["Мовчання — золото. Особливо коли ти рибка і в тебе немає мікрофона.","Не пливи проти течії, якщо це просто хтось зливає воду.","Велика мудрість починається з маленької бульбашки.","Якщо акваріум здається замалим — можливо, це просто понеділок.","Не кожен, хто махає плавцем, голосує за тебе.","Ніколи не сперечайся з людиною, яка контролює корм."];
  function uniquePick(arr,el){let x;do{x=arr[Math.floor(Math.random()*arr.length)];}while(x===el.textContent&&arr.length>1);el.textContent=x;}
  $("#forecastButton").addEventListener("click",()=>uniquePick(forecasts,$("#forecastText")));
  $("#fishButton").addEventListener("click",()=>uniquePick(fish,$("#fishText")));

  const articleData=[{"id":"shura","title":"Шура","category":"ПЕРСОНАЖ / ЦЕНТРАЛЬНИЙ ОБРАЗ","lead":"Ім’я, навколо якого зібрано мемний всесвіт Шурапедії.","body":[["Хто така Шурапедія описує Шуру?","Шура — центральне ім’я та образ цього мемного простору. У наявних матеріалах сайту він пов’язаний насамперед із фразою «Шура, піва хачу!». Це головна точка входу до мемного всесвіту."],["Що можна вважати встановленим","Підтвердженим для цього архіву є сам мемний вислів і його зв’язок із назвою проєкту. Біографія, точний першоджерельний контекст, дата появи та інші подробиці тут поки не задокументовані."],["Чого ми не домислюємо","Шурапедія не вигадує Шурі професію, вік, місце проживання, характер чи історію походження. Такі деталі можна додати лише після появи надійного першоджерела або чіткого пояснення, що це фанатська інтерпретація."],["Роль у мемі","У межах сайту Шура є центром цитати, жартівливих варіацій і творчих фанатських матеріалів. Це опис ролі в самому проєкті, а не твердження про невідомий оригінальний сюжет."]]},{"id":"phrase","title":"«Шура, піва хачу!»","category":"МЕМНА ФРАЗА / ЗАПИС № 0001","lead":"Ключовий вислів, який дав назву й настрій Шурапедії.","body":[["Чому ця фраза важлива","«Шура, піва хачу!» — основний впізнаваний вислів, зафіксований у першому записі нашого архіву. Він поєднує звертання до Шури з простим, виразним бажанням і саме тому легко впізнається та відтворюється."],["Написання","На сайті використовується форма «Шура, піва хачу!». Варіанти пунктуації або транслітерації можуть траплятися в дописах і переказах, але без першоджерела ми не оголошуємо їх окремими оригінальними цитатами."],["Походження та контекст","Точне першоджерело, авторство й дата появи фрази в цьому архіві наразі не підтверджені. Ми не приписуємо її конкретному відео, людині чи події без доказів."],["Як цитує редакція","Оригінальний вислів подається окремо. Усі нові формулювання, які генерує сайт, позначаються як авторські жартівливі варіації."]]},{"id":"beer","title":"Пивна культура мему","category":"ТЕМА / СИМВОЛ","lead":"Пиво — центральний образ самої фрази та один із головних мотивів сайту.","body":[["Пиво як мотив","Пиво прямо згадується у фразі «Шура, піва хачу!», тому воно стало одним із ключових тематичних символів Шурапедії. Воно працює як короткий і зрозумілий мемний мотив."],["Місце в Шурапедії","Тема пива з’являється в оформленні архіву, жартівливих генераторах і назвах окремих інтерактивних блоків. Це редакційне оформлення фанатського сайту, а не додатковий сюжет оригінального мему."],["Межа між фактом і жартом","Фраза містить згадку про пиво — це факт тексту. Прогнози холодильника, кухонна логістика та інші абсурдні ситуації на сайті — вигадані жарти, а не історичні події."],["Принцип архіву","Ми зберігаємо відомий вислів без змін, а творчі переосмислення розміщуємо окремо, щоб не плутати першоджерело з фанатським гумором."]]},{"id":"fish","title":"Рибка","category":"ОБРАЗ / ТЕМА АРХІВУ","lead":"Окремий мотив Шурапедії, який заслуговує на власну сторінку — без вигаданих біографій.","body":[["Що зафіксовано","Рибка є однією з тем, яку автор сайту хоче зберегти в енциклопедії поряд із Шурою та пивом. У поточному архіві немає достатньо перевірених відомостей, щоб описати конкретну рибку як персонажа з біографією."],["Як її використовує сайт","Рибка присутня в тематичному оформленні та в окремому блоці «Риб’яча мудрість». Тексти цього блоку — авторські жарти, створені для сайту."],["Що ще потрібно задокументувати","Для повноцінної довідки потрібні першоджерела: звідки походить образ, у якому контексті він з’являється, чи має конкретне ім’я та які саме фрази з ним пов’язані."],["Редакційна примітка","Ми не вигадуємо рибці вид, ім’я, власника або сюжетну роль. Невідоме чесно залишається невідомим."]]},{"id":"archive","title":"Архів мемних фраз","category":"ДОВІДНИК / РЕДАКЦІЙНІ ПРАВИЛА","lead":"Як Шурапедія зберігає вислови й не перетворює фанатські жарти на фальшиву історію.","body":[["Оригінальні вислови","У цей розділ потрапляють фрази, які можна пов’язати з мемом і для яких є зрозумілий контекст. Наразі головний запис — «Шура, піва хачу!»."],["Авторські варіації","Нові жарти, пародії та випадкові фрази можуть бути частиною атмосфери сайту. Але вони позначаються як авторські варіації й не видаються за слова з першоджерела."],["Рівні достовірності","Підтверджено — є зрозуміле джерело. Контекст неповний — фраза відома, але її походження ще перевіряється. Авторський жарт — створений для Шурапедії."],["Як доповнювати архів","До нових записів варто додавати оригінальне посилання, дату або опис контексту. Це допоможе відрізнити справжній матеріал від переказів і вигадок."]]},{"id":"game","title":"Шура: Піва хачу","category":"ФАНАТСЬКИЙ ПРОЄКТ / ГРА","lead":"Ігрове переосмислення мемної тематики у форматі окремого фанатського проєкту.","body":[["Про що цей запис","«Шура: Піва хачу» — назва ігрового проєкту, який розробляється окремо від енциклопедії. Ця сторінка фіксує його як фанатське творче відгалуження мемної тематики."],["Зв’язок з енциклопедією","Шурапедія збирає довідкові матеріали, а гра використовує знайомі мотиви як основу для інтерактивного досвіду. Ігрові механіки та вигадані сцени не є доказом того, що вони існували в оригінальному мемі."],["Статус інформації","Опис механік, персонажів і локацій має оновлюватися за фактичним станом розробки. Ця стаття не обіцяє функцій, які ще не реалізовані."],["Примітка","Це фанатський проєкт, а не офіційне продовження чи першоджерело мему."]]}];
  const articleModalEl=$("#articleModal");
  const articleModal=articleModalEl&&window.bootstrap?new bootstrap.Modal(articleModalEl):null;
  document.querySelectorAll("[data-article]").forEach(button=>button.addEventListener("click",()=>{
    const article=articleData.find(item=>item.id===button.dataset.article);
    if(!article)return;
    $("#articleModalCategory").textContent=article.category;
    $("#articleModalTitle").textContent=article.title;
    $("#articleModalLead").textContent=article.lead;
    $("#articleModalBody").innerHTML=article.body.map(([heading,paragraph])=>'<section class="article-modal-section"><h3>'+heading+'</h3><p>'+paragraph+'</p></section>').join("");
    articleModal?.show();
  }));
  // Ripple feedback for Bootstrap controls and interactive links.
  document.addEventListener('pointerdown',event=>{
    const target=event.target.closest('.btn,.btn-pink,.btn-outline-pink,.card-link,.save-btn,.text-link');
    if(!target||target.disabled||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const rect=target.getBoundingClientRect(),ripple=document.createElement('span');
    ripple.className='btn-ripple';ripple.style.left=(event.clientX-rect.left)+'px';ripple.style.top=(event.clientY-rect.top)+'px';
    target.appendChild(ripple);ripple.addEventListener('animationend',()=>ripple.remove(),{once:true});
  });
  document.querySelectorAll('#mainNav .nav-link').forEach(link=>link.addEventListener('click',()=>{
    const nav=document.getElementById('mainNav');
    if(nav?.classList.contains('show')&&window.bootstrap)bootstrap.Collapse.getOrCreateInstance(nav).hide();
  }));
  syncSaved();
})();