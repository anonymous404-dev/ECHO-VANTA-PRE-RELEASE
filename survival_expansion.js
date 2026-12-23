
// ECHO VANTA Survival Expansion — functional lightweight systems layered onto existing project
(()=>{
 const $=id=>document.getElementById(id);
 const css=document.createElement('style');css.textContent=`
 #survToggle{position:absolute;left:14px;top:88px;z-index:8;pointer-events:auto;background:#151b19;color:#d9e8d6;border:1px solid #8da78c;padding:9px;border-radius:14px;font-size:22px;width:48px;height:48px;box-shadow:0 0 12px #0008}
 #survPanel{position:absolute;z-index:9;left:10px;top:8px;bottom:8px;left:68px!important;width:min(330px,70%);overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;display:none;background:#101712ee;border:1px solid #788e76;border-radius:14px;padding:12px;color:#e1eadf;font:14px Georgia;pointer-events:auto}
 #survPanel,#survPanel *{touch-action:pan-y!important}
 #survPanel button{pointer-events:auto;touch-action:manipulation;background:#29372c;color:#e5f3e2;border:1px solid #829681;border-radius:8px;padding:8px;margin:3px}
 #survPanel .meter{height:8px;background:#2b302b;border-radius:8px;margin:4px 0 10px;overflow:hidden}
 #survPanel .fill{height:100%;background:#8fba7b;width:100%}
 #survPanel p{line-height:1.45;margin:6px 0}
 #survPanel h3{color:#c6d9bd;margin:8px 0}
 #survPanel .small{font-size:11px;color:#aab9a7}#survPanel .itemgrid{display:grid;grid-template-columns:1fr 1fr;gap:6px}#survPanel .item{padding:8px;background:#18231b;border:1px solid #3c503d;border-radius:8px}#survPanel .craftbtn{display:block;width:100%;text-align:left;font-size:13px}
 `;document.head.appendChild(css);
 const toggle=document.createElement('button');toggle.id='survToggle';toggle.textContent='🎒';toggle.title='Open backpack and crafting';toggle.setAttribute('aria-label','Open backpack and crafting');$('hud').appendChild(toggle);
 const panel=document.createElement('div');panel.id='survPanel';panel.innerHTML=`<h3>ECHO VANTA • FIELD KIT</h3>
 <p>Health <span id="evh">100</span><div class="meter"><div id="evhf" class="fill"></div></div>
 Hunger <span id="evhun">100</span><div class="meter"><div id="evhunf" class="fill"></div></div>
 Thirst <span id="evth">100</span><div class="meter"><div id="evthf" class="fill"></div></div>
 Stamina <span id="evst">100</span><div class="meter"><div id="evstf" class="fill"></div></div></p>
 <h3>🎒 Backpack</h3><div class="itemgrid" id="evitems"><div class="item">🪵 Wood: 0</div><div class="item">🔫 Ammo: 0</div><div class="item">🥩 Meat: 0</div><div class="item">🐟 Fish: 0</div><div class="item">🍲 Cooked: 0</div><div class="item">🧰 Tools: none</div><div class="item">🪢 Rope: 1</div><div class="item">💧 Water: 1</div></div>
 <h3>🛠️ Crafting & survival</h3><button class="craftbtn" id="evwater">💧 Drink water</button><button class="craftbtn" id="evfood">🍖 Eat provisions</button>
 <button class="craftbtn" id="evfire">🔥 Campfire — 3 wood</button><button class="craftbtn" id="evbed">🛏️ Bedroll — 6 wood + tools</button>
 <button class="craftbtn" id="evrod">🎣 Fishing rod — 2 wood + 1 rope</button><button class="craftbtn" id="evfish">🐟 Fish at shoreline</button>
 <button class="craftbtn" id="evcook">🍲 Cook food at campfire</button><button class="craftbtn" id="evjournal">📖 Read field journal</button>
 <p id="evstatus">Explore shelters for supplies and fragments.</p><p class="small">Core systems are connected to the current game inventory. Survival rates are deliberately slow.</p>`;
 $('hud').appendChild(panel);panel.addEventListener('pointerdown',e=>e.stopPropagation());$('book').addEventListener('pointerdown',e=>e.stopPropagation());toggle.addEventListener('click',()=>panel.style.display=panel.style.display==='block'?'none':'block');
 const saymsg=m=>{const e=$('evstatus');if(e)e.textContent=m; if(typeof say==='function')say(m)};
 const state=window.sv={hunger:100,thirst:100,stamina:100,health:100,rope:1,water:1,raw:0,rod:false,fire:false,bookPage:0,last:performance.now()};
 const getInv=()=>inv;
 function update(){const v=getInv();state.hunger=v.food;state.health=typeof S!=='undefined'&&S?Math.max(0,S.hp):100;const items=$('evitems');if(items)items.innerHTML=`<div class="item">🪵 Wood: ${v.wood||0}</div><div class="item">🎯 Ammo: ${v.ammo||0}</div><div class="item">🥩 Meat: ${v.meat||0}</div><div class="item">🐟 Fish: ${v.fish||0}</div><div class="item">🍲 Cooked: ${v.cooked||0}</div><div class="item">🧰 Tools: ${v.tools?'owned':'missing'}</div><div class="item">🪢 Rope: ${state.rope}</div><div class="item">💧 Water: ${state.water}</div>`;
 ['h','hun','th','st'].forEach((k,i)=>{const val=[state.health,state.hunger,state.thirst,state.stamina][i];$('ev'+k).textContent=Math.round(val);$('ev'+k+'f').style.width=val+'%';});
 }
 $('evwater').onclick=()=>{if(state.water>0){state.water--;state.thirst=Math.min(100,state.thirst+45);saymsg('You drink from your carried container.');}else saymsg('Find a clean water container at a shelter.');update()};
 $('evfood').onclick=()=>{if(inv.cooked>0){inv.cooked--;inv.food=Math.min(100,inv.food+40);saymsg('Cooked food eaten.')}else saymsg('No cooked food in your pack.');update()};
 $('evfire').onclick=$('evbed').onclick=()=>{craft();$('evstatus').textContent=$('msg').textContent;update()};
 $('evrod').onclick=()=>{const v=getInv();if((v.wood||0)>=2&&state.rope>=1){v.wood-=2;state.rope--;state.rod=true;saymsg('Fishing rod crafted. Head to the shoreline and press Fish.');}else saymsg('Need 2 wood and 1 rope. Rope is found in shelter kits.');update()};
 $('evfish').onclick=()=>{if(!state.rod){saymsg('Craft a fishing rod first.');return;}if(height(cam.position.x-Math.sin(S.yaw)*4,cam.position.z-Math.cos(S.yaw)*4)>-.3){saymsg('Find the shoreline and stand near the water.');return;}inv.fish++;saymsg('You cast, wait for a tug, and pull in a fish. Raw fish added.');update()};
 $('evcook').onclick=()=>{const n=inv.meat+inv.fish;if(!fire||Math.hypot(cam.position.x-fire.position.x,cam.position.z-fire.position.z)>3)saymsg('Stand beside your campfire.');else if(!n)saymsg('No raw fish or meat to cook.');else{inv.cooked+=n;inv.meat=inv.fish=0;saymsg('Food cooked.')}update()};
 const journal=['FIELD NOTE 01 — The employer gave me a sealed map and paid before I boarded. He insists the crystal is inside the palace.','FIELD NOTE 02 — The coastal shelters have been abandoned recently. A few supply crates remain.','FIELD NOTE 03 — VANTA was written on a shipping ledger. The smugglers avoid the old research path.','FIELD NOTE 04 — A researcher says the crystal is not a prize. It is a containment anchor.','FIELD NOTE 05 — The ECHO reacts to sound. The island has been quiet for years, until the shipments began.','FIELD NOTE 06 — My employer knew about the experiments. The palace may be the last seal.','BOOK FRAGMENT 07 — VANTA extracted a compound from the crystal. The first dose caused a human subject to mutate into an Echo.','BOOK FRAGMENT 08 — The compound is dangerously powerful. Echoes cannot survive for long without crystal-derived exposure. It is their source and their dependency.','BOOK FRAGMENT 09 — Do not call it a cure. It only keeps the transformed body alive while the crystal keeps changing it.','BOOK FRAGMENT 10 — The client ordered the crystal brought back intact. They wanted the compound, not the research.','BOOK FRAGMENT 11 — The first Echo was human. The crystal did not create a monster from nothing; it changed someone who thought they could control it.','BOOK FRAGMENT 12 — The Core is still active. If the compound enters a living body again, the transformation may be irreversible.'];
 $('evjournal').onclick=()=>{state.bookPage=(state.bookPage+1)%journal.length;saymsg(journal[state.bookPage]);};
 // Occasional distant audio cues begin on day one. These are ambience only: they never spawn or direct the creature. Missing files fail quietly.
 const distantAudio=['assets/audio/echo_distant_growl.mp3','assets/audio/echo_darkness_whisper.mp3'];
 let ambienceWait=24+Math.random()*36,ambienceLast=0;
 function distantCue(){const path=distantAudio[Math.random()*distantAudio.length|0];try{const a=new Audio(path);a.volume=.18+Math.random()*.12;a.play().catch(()=>{});a.onended=()=>a.src='';}catch(e){}}

 let active=false;let drawn=0;function tick(t){requestAnimationFrame(tick);if(typeof playing!=='undefined'&&playing&&t/1000>ambienceWait){distantCue();ambienceWait=t/1000+70+Math.random()*110;}if(!$('hud')||$('hud').style.display==='none')return;const dt=Math.min(.5,(t-state.last)/1000);state.last=t;if(typeof playing!=='undefined'&&playing){state.thirst=Math.max(0,state.thirst-dt*.04);state.stamina=Math.min(100,state.stamina+dt*.5);if(state.thirst<10&&S)S.hp-=dt*.1;}if(panel.style.display==='block'&&t-drawn>300){drawn=t;update()}}
 requestAnimationFrame(tick);update();
})();

