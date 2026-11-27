import {fuelMargin,operatorAlerts} from './ui-state.js';
import {TRACKS,CONTROLS,DEFAULT,TYRES,NAMES,COLORS,clamp,geo,weather,aero,state,lap,pitCost,createRace,advance,progress,ranking,raceFinishOrder} from './sim.js';
const $=s=>document.querySelector(s),key='lang-pitwall-v1',pts=[25,18,15,12,10,8,6,4,2,1];
let saved;try{saved=JSON.parse(localStorage.getItem(key));if(saved?.version!==1||!Number.isInteger(saved.round)||saved.round<0||saved.round>5||!Array.isArray(saved.scores)||saved.scores.length!==10)saved=null;}catch{}
let game=saved||{version:1,round:0,setup:{...DEFAULT},practice:[],qual:null,race:null,scores:Array(10).fill(0),results:[],complete:false};
for(const [k,,min,max] of CONTROLS)game.setup[k]=clamp(Number(game.setup[k])||DEFAULT[k],min,max);
let view=game.race?(game.race.finished?'debrief':'race'):'garage',setupTab=0,raceTab='pit',garagePane='circuit',racePane='live',debriefPane='summary',speed=8,paused=true,saveWarning=false,practiceBusy=false;
let t=TRACKS[game.round],startCompound=game.qual?.compound||'M',draft={compound:'H',frontWing:game.setup.frontWing,frontPressure:game.setup.frontPressure,rearPressure:game.setup.rearPressure,lap:Math.round(t.laps/2)};
if(game.race?.plan)draft={...game.race.plan};
let toastTimer,dirty=false,lastTick=performance.now(),uiTick=0,saveTick=0,canvas=null,ctx=null,chart=null,chartCtx=null;
const fmt=n=>{if(!Number.isFinite(n))return '—';return `${Math.floor(n/60)}:${(n%60).toFixed(3).padStart(6,'0')}`;};
const compound=c=>`<span class="compound" style="--tyre:${TYRES[c].color}">${c}</span>`;
function toast(msg){$('#toast').textContent=msg;$('#toast').style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').style.display='none',4000)}
function save(){try{localStorage.setItem(key,JSON.stringify(game));dirty=false;}catch{if(!saveWarning){toast('Device storage is unavailable. Keep this page open to retain your session.');saveWarning=true;}}}
function carSVG(){return `<svg viewBox="0 0 240 110" aria-label="LS-01 open-wheel car" role="img"><g fill="#203f45" stroke="#62daca" stroke-width="1.4"><path d="M43 36L73 39 97 31 149 31 178 40 206 43 206 67 178 70 149 79 97 79 73 71 43 74Z"/><path d="M45 52L204 50 218 55 204 60 45 58Z" fill="#5ce1d2"/><path d="M85 37L142 39 159 47 159 63 142 71 85 73Z" fill="#2e7675"/><ellipse cx="139" cy="55" rx="15" ry="9" fill="#081a21"/><rect x="37" y="29" width="10" height="52" fill="#6bdcca"/><rect x="202" y="30" width="9" height="50" fill="#6bdcca"/></g><g fill="#0a1013" stroke="#4d5c64"><rect x="60" y="19" width="28" height="17" rx="3"/><rect x="60" y="74" width="28" height="17" rx="3"/><rect x="170" y="21" width="22" height="16" rx="3"/><rect x="170" y="73" width="22" height="16" rx="3"/></g><path d="M98 39L116 41M98 71L116 69" stroke="#ff996b" stroke-width="4"/><text x="95" y="59" fill="#eafff7" font-size="10" font-family="sans-serif">LS</text></svg>`;}
function shell() {
  const racing = !!game.race && !game.race.finished;
  return `<div class="shell">
    <header class="topbar"><div class="brand"><div class="brandmark" aria-hidden="true"></div><div><h1>PITWALL <span>ENGINEERING</span></h1><small>LANG SYSTEMS / V1.1</small></div></div>
      <div class="top-actions"><button id="updateBtn" hidden class="small update">Update available</button><button id="helpBtn" class="ghost small">Help</button><button id="menuBtn" class="ghost small" aria-label="Open game menu">Menu</button></div></header>
    <div class="contextbar"><span><b>${t.name}</b><span class="context-place"> / ${t.place}</span></span><button class="text-button" id="seasonBtn">Round ${game.round+1} / 6 <span>· ${game.scores[0]} pts</span></button></div>
    <nav class="view-tabs" aria-label="Session">${[['garage','Garage'],['race','Pit wall'],['debrief','Debrief']].map(([id,label],i)=>`<button data-view="${id}" aria-current="${view===id?'page':'false'}" class="${view===id?'active':''}" ${(id==='race'&&!game.race)||(id==='debrief'&&!game.race?.finished)?'disabled':''}><span>0${i+1}</span> ${label}</button>`).join('')}</nav>
    <section id="alertBar" class="alert-region" aria-label="Priority alerts" aria-live="polite" aria-atomic="true"></section>
    ${racing&&view==='race'?`<div class="race-toolbar"><div class="race-clock"><strong id="lapCounter"></strong><span class="chip" id="raceStatus"></span><span id="positionReadout"></span></div><div class="race-buttons"><button id="pauseBtn" class="primary">${paused?'Resume':'Pause'}</button><label class="speed-label">Speed<select id="raceSpeed" aria-label="Race speed">${[1,8,32].map(n=>`<option value="${n}" ${n===speed?'selected':''}>${n}×</option>`).join('')}</select></label></div></div>`:''}
    <main id="main">${view==='garage'?garage():view==='race'?raceView():debrief()}</main>
    <footer class="statusbar"><span><span class="dot"></span> ${racing?(paused?'Race paused':'Race running'):'Progress saves on this device'}</span><span>LS–01 <span class="status-note">/ Original engineering sim</span></span></footer>
  </div>`;
}
function taskTabs(items, current, kind) {
  return `<nav class="task-tabs" aria-label="${kind==='garage'?'Garage tasks':kind==='race'?'Race tasks':'Debrief sections'}">${items.map(([id,label])=>`<button data-pane="${id}" data-kind="${kind}" aria-pressed="${current===id}" class="${current===id?'active':''}">${label}</button>`).join('')}</nav>`;
}
function pane(title, subtitle, body, actions='') {
  return `<section class="focus-panel panel"><header class="pane-heading"><div><h2 tabindex="-1" id="paneTitle">${title}</h2><p>${subtitle}</p></div></header><div class="pane-body">${body}</div>${actions?`<div class="pane-actions">${actions}</div>`:''}</section>`;
}
function goPane(kind, target) {
  if(kind==='garage'){view='garage';garagePane=target;paused=true;}
  if(kind==='race'){view='race';racePane=target;if(['pit','commands'].includes(target))raceTab=target;}
  if(kind==='debrief'){view='debrief';debriefPane=target;paused=true;}
  render(); $('#paneTitle')?.focus({preventScroll:true});
}
function compactMap() {
  return `<div class="canvas-wrap"><canvas id="track" aria-label="${t.name} schematic circuit map"></canvas><div class="map-key"><span><i class="s1"></i>S1</span><span><i class="s2"></i>S2</span><span><i class="s3"></i>S3</span></div></div>`;
}

function control(k,context='setup') {
  const c=CONTROLS.find(x=>x[0]===k),[id,name,min,max,step,unit,desc]=c;
  const val=context==='setup'?game.setup[id]:draft[id],locked=(context==='setup'&&!!game.qual)||(context==='pit'&&game.race?.cars[0].finished);
  return `<div class="control"><div class="control-title"><label for="${context}-${id}">${name}</label><output id="out-${context}-${id}">${Number(val).toFixed(step<1?1:0)}<small> ${unit}</small></output></div><input type="range" id="${context}-${id}" data-control="${id}" data-context="${context}" min="${min}" max="${max}" step="${step}" value="${val}" ${locked?'disabled':''}><div class="range-ends"><span>${min}${unit}</span><span>${max}${unit}</span></div><details class="explain"><summary>What does this change?</summary><p>${desc}</p></details></div>`;
}

function metric(label,value,unit=''){return `<div class="metric"><label>${label}</label><b>${value}</b><small>${unit}</small></div>`;}
function forecast(){const blocks=Array.from({length:9},(_,i)=>{const l=Math.round(i/8*(t.laps-1))+1,w=weather(t,l);return `<div class="forecast-col"><div class="rainbar"><i style="height:${w.wet*100}%"></i></div>L${l}</div>`;}).join('');return `<section class="panel"><div class="section-title"><h3>Weather window</h3><small>SURFACE WATER / FORECAST</small></div><div class="forecast">${blocks}</div><p class="weather-brief">${t.rain>.4?'Rain expected mid-race. Intermediates suit damp asphalt; full wets suit standing water. The surface dries gradually.':'Mostly dry running expected. Tyre warm-up and heat management are your main weather challenges.'} ${t.temp+10}°C starting track.</p></section>`;}
function garage() {
  const tabs=taskTabs([['circuit','Circuit'],['setup','Car setup'],['practice','Practice'],['prep','Race prep']],garagePane,'garage');
  let content='';
  if(garagePane==='circuit')content=pane('Know the circuit','Read the challenge before making changes.',`<div class="circuit-overview"><div class="circuit-map">${compactMap()}</div><div class="circuit-summary"><span class="eyebrow">ROUND ${game.round+1} / ${t.tag.toUpperCase()}</span><h3>${t.name}</h3><p class="lead">${t.brief}</p><div class="facts">${metric('LAP LENGTH',(t.length/1000).toFixed(2),'km')}${metric('RACE',t.laps,'laps')}${metric('TRACK',t.temp+10,'°C')}${metric('PIT TRANSIT',t.pit,'s')}</div><p class="small-note">Original schematic circuit, inspired by Grand Prix engineering challenges.</p></div></div>`,`<button class="ghost" data-pane="weather" data-kind="garage">View forecast</button><button class="primary" data-pane="setup" data-kind="garage">Configure car →</button>`);
  if(garagePane==='weather')content=pane('Weather forecast','Plan your tyre choices around the surface, not just the sky.',forecast(),`<button class="ghost" data-pane="circuit" data-kind="garage">Back to circuit</button><button class="primary" data-pane="setup" data-kind="garage">Configure car →</button>`);
  if(garagePane==='setup')content=pane('Car setup',game.qual?'Setup committed after qualifying. You can review each setting.':'Choose a system. Change one thing, then test it.',`<div class="setup-workbench"><nav class="setup-tabs" aria-label="Car systems">${['Aerodynamics','Chassis','Tyres & cooling','Fuel load'].map((name,i)=>`<button aria-pressed="${i===setupTab}" class="${i===setupTab?'active':''}" data-setup-tab="${i}">${name}</button>`).join('')}</nav><div class="controls" id="setupControls">${setupControls()}</div><aside class="setup-aside">${carSVG()}<span class="eyebrow">LS–01 / HYBRID</span><h3>${game.qual?'Setup locked':'Build a hypothesis.'}</h3><p>${game.qual?'Rear wing, chassis, cooling and fuel stay committed for this race.':'More is not always faster. Watch the sector times and tyre life when you test a change.'}</p><button class="ghost small" id="resetSetup" ${game.qual?'disabled':''}>Reset baseline</button></aside></div>`,`<span class="action-note">${game.qual?'Qualifying complete':'Settings retained when you switch tasks'}</span><button class="primary" data-pane="${game.qual?'prep':'practice'}" data-kind="garage">${game.qual?'Race preparation':'Open practice'} →</button>`);
  if(garagePane==='practice')content=pane('Practice notebook','Test under identical conditions. Compare with your first run.',`<div class="practice-meta"><span>3 laps</span><span>12kg fuel</span><span>Fresh medium tyres</span><b>${game.practice.length} / 8 stints</b></div>${practiceResults()}`,`<button class="ghost" data-pane="setup" data-kind="garage">Adjust setup</button><div class="button-row"><button class="primary" id="practiceBtn" ${game.qual||practiceBusy||game.practice.length>=8?'disabled':''}>${practiceBusy?'Running stint…':'Run practice stint'}</button><button class="ghost" data-pane="prep" data-kind="garage">Race prep →</button></div>`);
  if(garagePane==='prep'){
    const need=t.laps*t.length/1000*.285;
    content=pane(game.qual?'Ready for lights out':'Race preparation',game.qual?'Qualifying has committed your car setup.':'Choose your starting tyres and fuel, then commit to qualifying.',game.qual?`<div class="ready-card"><span class="eyebrow">QUALIFYING COMPLETE</span><strong>P${gridPosition()}</strong><h3>${fmt(game.qual.time)}</h3><p>Starting on ${TYRES[game.qual.compound].name.toLowerCase()} tyres · ${game.setup.fuel.toFixed(1)}kg fuel</p><p class="small-note">In-race tyre changes, front-wing trim and driver commands remain available.</p></div>`:`<div class="prep-grid"><section><label class="field-label" for="startTyre">RACE-START TYRE</label><select id="startTyre">${Object.keys(TYRES).map(c=>`<option value="${c}" ${c===startCompound?'selected':''}>${c} · ${TYRES[c].name}</option>`).join('')}</select><p class="small-note">Qualifying uses a separate soft set. This choice is for the race start.</p>${control('fuel')}</section><aside class="decision-card"><span class="eyebrow">FUEL PLANNING</span><h3>${need.toFixed(1)} <small>kg estimated</small></h3><p>At balanced pace over ${t.laps} laps. Add a margin if you plan to push. No refuelling.</p><div class="notice">Qualifying locks the setup. You can keep testing before you commit.</div></aside></div>`,`<button class="ghost" data-pane="${game.qual?'setup':'practice'}" data-kind="garage">${game.qual?'Review setup':'Back to practice'}</button><button class="orange" id="${game.qual?'goRace':'qualifyBtn'}">${game.qual?(game.race?'Return to pit wall':'Start race →'):'Commit & qualify →'}</button>`);
  }
  return `<div class="task-workspace">${tabs}${content}</div>`;
}

function setupControls(){const groups=[['frontWing','rearWing','ride'],['spring','camber','balance','brake'],['frontPressure','rearPressure','cooling'],['fuel']];return groups[setupTab].map(k=>control(k)).join('')+(setupTab===3?`<p class="command-note">Your chassis mass is fixed at 770kg. Adjust fuel and ballast distribution instead of making the car magically lighter.<br><br>Race fuel estimate at balanced pace: <b class="good">${(t.laps*t.length/1000*.285).toFixed(1)}kg</b>. Add a margin if you plan to push. No refuelling is permitted.</p>`:'');}
function practiceResults(){if(!game.practice.length)return `<div class="practice-empty"><span class="big-num">01</span><p><b>Start with a baseline.</b><br>Your first stint gives you sector times, top speed and tyre feedback. Then make a change you can explain.</p></div>`;const runs=game.practice,base=runs[0],best=Math.min(...runs.map(x=>x.time));return `<div class="table-wrap"><table><thead><tr><th>RUN</th><th>BEST LAP</th><th>VS BASE</th><th>TOP SPEED</th><th>RESTORE</th></tr></thead><tbody>${[...runs].reverse().map((p,rev)=>{let i=runs.length-1-rev;return `<tr><td>${i+1===runs.length?'● ':''}0${i+1}</td><td class="${p.time===best?'good':''}">${fmt(p.time)}</td><td class="${p.time<base.time?'good':p.time>base.time?'bad':'neutral'}">${i===0?'BASE':(p.time-base.time>0?'+':'')+(p.time-base.time).toFixed(3)+'s'}</td><td>${p.top.toFixed(0)} km/h</td><td><button class="ghost small" data-restore="${i}" ${game.qual?'disabled':''}>Load</button></td></tr>`;}).join('')}</tbody></table></div><div class="run-feedback">${practiceFeedback(runs.at(-1))}</div><div class="table-wrap"><table><thead><tr><th>LATEST STINT</th><th>S1</th><th>S2</th><th>S3</th></tr></thead><tbody><tr><td>Sector time</td>${runs.at(-1).sectors.map(x=>`<td>${x.toFixed(3)}</td>`).join('')}</tr>${runs.length>1?`<tr><td>Vs baseline</td>${runs.at(-1).sectors.map((x,i)=>`<td class="${x<base.sectors[i]?'good':'bad'}">${x-base.sectors[i]>0?'+':''}${(x-base.sectors[i]).toFixed(3)}</td>`).join('')}</tr>`:''}</tbody></table></div><p class="compare-note">Best lap of each 3-lap stint. Identical weather, fuel and starting tyre state.</p>`;}
function practiceFeedback(p){let notes=[];if(p.temp>108)notes.push('Tyres are overheating. Review pressure, camber and aero load.');else if(p.temp<83)notes.push('Tyres are cool. More heat could unlock grip.');else notes.push('Tyres are working in a useful temperature range.');if(p.balance<.94)notes.push('Aero and weight balance are costing grip.');if(p.setup.ride<38&&t.rough>.4)notes.push('The floor is at risk of bottoming on this surface.');return `<strong>${p.temp.toFixed(0)}°C</strong> tyre temperature · <strong>${p.wear.toFixed(1)}%</strong> worn over 3 laps.<br>${notes.join(' ')}${p.downforce?`<br><span class="neutral">Aero load @ 200km/h: ${p.downforce.toFixed(0)}kgf · Effective drag area: ${p.drag.toFixed(3)}m²</span>`:''}`;}
function gridPosition(){const q=game.qual;if(!q)return '—';return 1+NAMES.slice(1).filter((_,i)=>{const c=createRace(game.setup,t,q).cars[i+1];return lap(c.setup,state('S',5),t,weather(t,0)).time<q.time;}).length;}
function raceView() {
  if(!game.race)return '';
  const tabs=taskTabs([['live','Live race'],['pit','Pit stop'],['commands','Driver'],['weather','Weather'],['telemetry','Telemetry'],['radio','Radio']],racePane,'race');
  let content='';
  if(racePane==='live')content=`<section class="focus-panel panel live-panel"><div class="live-layout"><div class="tower" id="tower"></div>${compactMap()}</div><div class="live-telemetry" id="telemetry"></div><div class="live-caption" id="liveWeather"></div></section>`;
  if(racePane==='pit') {raceTab='pit';content=pane('Pit preparation','Prepare the next service. Changes only apply after you confirm a stop.',raceControls(),`<span class="action-note" id="draftStatus">${draftStatusText()}</span><div class="pit-actions"><button class="ghost" id="schedulePit">Schedule stop</button><button class="orange" id="boxNow">Box this lap</button></div>`);}
  if(racePane==='commands'){raceTab='commands';content=pane('Driver commands','Manage your resources. Orders apply on the next lap.',raceControls());}
  if(racePane==='weather')content=pane('Race weather','Check the current surface and the laps ahead.',`<div id="liveWeather" class="weather-current"></div>${forecast()}`,`<span class="action-note">Weather changes at lap boundaries</span><button class="primary" data-pane="pit" data-kind="race">Prepare tyres →</button>`);
  if(racePane==='telemetry')content=pane('Car telemetry','Watch the trend before deciding to change strategy.',`<div class="live-telemetry" id="telemetry"></div><div id="carHealth" class="health-readout"></div><h3>Lap-time trace</h3><div class="chart"><canvas id="chart" aria-label="Lap time history"></canvas></div><details class="disclosure"><summary>Lap-by-lap data</summary><div id="lapData">${lapNotebook()}</div></details>`,`<button class="ghost" data-pane="live" data-kind="race">Live race</button><button class="primary" data-pane="commands" data-kind="race">Driver commands →</button>`);
  if(racePane==='radio')content=pane('Engineer’s radio','Routine messages stay here. Actionable alerts stay at the top.',`<div class="radio" id="radio"></div>`,`<button class="primary" data-pane="live" data-kind="race">Back to live race →</button>`);
  return `<div class="task-workspace">${tabs}${content}</div>`;
}

function raceControls() {
  const c=game.race.cars[0],done=c.finished;draft.lap=Math.min(t.laps-1,Math.max(c.lap+1,draft.lap));
  if(raceTab==='commands')return `<div class="driver-workbench"><section><div class="command-set"><h3>Pace</h3><div class="segmented" role="group" aria-label="Driver pace">${['save','balanced','push'].map(p=>`<button data-pace="${p}" aria-pressed="${c.pace===p}" class="${c.pace===p?'active':''}" ${done?'disabled':''}>${p[0].toUpperCase()+p.slice(1)}</button>`).join('')}</div><p class="small-note">Save extends fuel and tyres. Push trades those resources for pace.</p></div><div class="command-set"><h3>Battery use</h3><div class="segmented" role="group" aria-label="Battery use">${['harvest','balanced','deploy'].map(p=>`<button data-energy="${p}" aria-pressed="${c.energy===p}" class="${c.energy===p?'active':''}" ${done?'disabled':''}>${p[0].toUpperCase()+p.slice(1)}</button>`).join('')}</div><p class="small-note">Harvest restores charge. Deploy spends it for more power.</p></div></section><aside class="decision-card"><span class="eyebrow">FINISH PROJECTION</span><div id="fuelProjection"></div><div id="commandResources"></div></aside></div>`;
  return `<div class="pit-workbench"><section><label class="field-label">NEXT TYRE SET</label><div class="tyre-select" role="group" aria-label="Next tyre compound">${Object.keys(TYRES).map(k=>`<button data-tyre="${k}" aria-label="${TYRES[k].name}" aria-pressed="${draft.compound===k}" class="${k===draft.compound?'selected':''}" style="--tyre:${TYRES[k].color}" ${done?'disabled':''}><b>${k}</b><span>${TYRES[k].name}</span></button>`).join('')}</div>${control('frontWing','pit')}<details class="disclosure"><summary>New tyre-set pressures</summary>${['frontPressure','rearPressure'].map(k=>control(k,'pit')).join('')}</details></section><aside class="decision-card"><span class="eyebrow">SERVICE PLAN</span><p class="pit-status" id="pitStatus"></p><button class="ghost small" id="cancelPit" ${!game.race.plan?'hidden':''}>Cancel scheduled stop</button><div class="pit-estimate"><span>Total pit loss<br><small>${t.pit}s transit + service</small></span><b id="pitCost">${pitCost(c.setup,draft,t).total.toFixed(1)}s</b></div><label class="field-label" for="pitLap">SCHEDULE AFTER LAP</label><select id="pitLap" ${done?'disabled':''}>${Array.from({length:t.laps-1},(_,i)=>i+1).map(l=>`<option value="${l}" ${l===draft.lap?'selected':''} ${l<=c.lap?'disabled':''}>Lap ${l}</option>`).join('')}</select><p class="small-note">A call replaces your existing plan. Service is at the next selected start/finish crossing.</p></aside></div>`;
}

function lapNotebook() {
  const history=game.race?.cars[0].history||[];
  if(!history.length)return `<p class="empty-state">Lap data appears after your first crossing.</p>`;
  return `<div class="table-wrap"><table><thead><tr><th>LAP</th><th>TIME</th><th>TYRE</th><th>WEAR</th><th>TEMP</th><th>PIT LOSS</th></tr></thead><tbody>${history.map(x=>`<tr><td>${x.lap}</td><td>${fmt(x.time)}</td><td>${compound(x.compound)}</td><td>${x.wear.toFixed(0)}%</td><td>${x.temp.toFixed(0)}°C</td><td>${x.pit?x.pit.toFixed(1)+'s':'—'}</td></tr>`).join('')}</tbody></table></div>`;
}
function debrief() {
  const r=game.race;if(!r?.finished)return '';
  const order=raceFinishOrder(r),c=r.cars[0],pos=order.findIndex(x=>x.id===0)+1;
  const tabs=taskTabs([['summary','Summary'],['laps','Lap notebook'],['results','Classification'],['standings','Championship']],debriefPane,'debrief');
  let body='';
  if(debriefPane==='summary')body=`<div class="debrief-summary"><div class="result-hero"><span class="result-pos">${c.st.dnf?'DNF':'P'+pos}</span><div><span class="eyebrow">${t.name.toUpperCase()} / COMPLETE</span><h3>${c.st.dnf?'Review, learn, reset.':pos<=3?'A place on the podium.':'Find your next tenth.'}</h3><p>${c.st.dnf?'No points awarded':pts[pos-1]+' championship points'} · ${c.st.stops} pit stops</p></div></div><div class="facts">${metric('GRID',c.grid)}${metric('FUEL LEFT',c.st.fuel.toFixed(1),'kg')}${metric('TYRE WEAR',c.st.wear.toFixed(0),'%')}${metric('PENALTIES',c.penalty,'s')}</div><div class="debrief-notes"><h3>Your next experiment</h3><p>${c.st.fuel<1?'Review your fuel load and pace: the finish margin was very small.':`You finished with ${c.st.fuel.toFixed(1)}kg of fuel. Consider whether carrying less would have helped.`}</p><p>${c.st.wear>70?'Your final tyres were heavily worn. Compare the lap curve around your stop window.':`Final tyre wear was ${c.st.wear.toFixed(0)}%. Review the lap notebook to see when pace started falling.`}</p>${c.penalty?'<p class="bad">A 30-second game penalty was applied for missing the compound requirement.</p>':''}</div></div>`;
  if(debriefPane==='laps')body=lapNotebook();
  if(debriefPane==='results')body=`<div class="table-wrap"><table><thead><tr><th>POS</th><th>CONSTRUCTOR</th><th>GAP</th><th>PTS</th></tr></thead><tbody>${order.map((o,i)=>`<tr class="${o.id===0?'good':''}"><td>${i+1}</td><td>${o.name}</td><td>${o.st.dnf?'DNF':i===0?fmt(o.elapsed):'+'+(o.elapsed-order[0].elapsed).toFixed(2)}</td><td>${o.st.dnf?0:pts[i]}</td></tr>`).join('')}</tbody></table></div>`;
  if(debriefPane==='standings')body=standings();
  return `<div class="task-workspace">${tabs}${pane({summary:'Race debrief',laps:'Lap notebook',results:'Race classification',standings:'Championship'}[debriefPane],'Review one part of the race at a time.',body,`<button class="ghost" id="raceReview">Review telemetry</button><button class="primary" id="nextRound" ${game.complete?'disabled':''}>${game.complete?'Championship complete ✓':game.round===5?'Finish championship →':'Next round →'}</button>`)}</div>`;
}

function standings(){const sorted=NAMES.map((n,i)=>({n,i,p:game.scores[i]})).sort((a,b)=>b.p-a.p);return `<section class="panel" style="margin-top:16px"><div class="section-title"><h3>Championship</h3><small>AFTER ROUND 0${game.round+1}</small></div><table class="standings"><thead><tr><th>POS</th><th>CONSTRUCTOR</th><th>POINTS</th></tr></thead><tbody>${sorted.map((c,i)=>`<tr class="${c.i===0?'good':''}"><td>${i+1}</td><td>${c.n}</td><td>${c.p}</td></tr>`).join('')}</tbody></table></section>`;}
function render() {
  canvas=null;chart=null;$('#app').innerHTML=shell();canvas=$('#track');ctx=canvas?.getContext('2d');chart=$('#chart');chartCtx=chart?.getContext('2d');
  bind();resize();updateAlerts();if(view==='race')updateLive();
}
function setContent(selector, html) { const el=$(selector); if(el && el.innerHTML!==html)el.innerHTML=html; }
function activeAlerts() { return operatorAlerts(game,t,weather(t,game.race?.cars[0].lap+1||0)); }
function followAlert(target) {
  $('#alertsDialog')?.close();
  if(target==='start'){startRace();return;}
  goPane(game.race?'race':'garage',target);
}
function updateAlerts() {
  const alerts=activeAlerts(), top=alerts[0];
  const markup=top?`<div class="priority-alert ${top.severity}"><span class="alert-icon" aria-hidden="true">${top.severity==='critical'?'!':top.severity==='warning'?'!':'i'}</span><div><strong>${top.title}</strong><p>${top.text}</p></div><div class="alert-actions"><button class="small" data-alert-target="${top.pane}">${top.action}</button>${alerts.length>1?`<button class="ghost small" id="allAlerts">${alerts.length} alerts</button>`:''}</div></div>`:`<div class="calm-status"><span class="dot"></span>${game.race?.finished?'Race complete · Review your result below':game.race?'No active warnings · Key alerts will appear here':'Garage open · Choose a task below'}</div>`;
  const el=$('#alertBar');if(!el||el.innerHTML===markup)return;el.innerHTML=markup;
  el.querySelector('[data-alert-target]')?.addEventListener('click',e=>followAlert(e.currentTarget.dataset.alertTarget));
  $('#allAlerts')?.addEventListener('click',()=>{paused=true;showAlertList();if(view==='race')updateLive();});
}
function showAlertList() {
  $('#alertList').innerHTML=activeAlerts().map(a=>`<article class="priority-alert ${a.severity}"><div><strong>${a.title}</strong><p>${a.text}</p></div><button data-alert-target="${a.pane}">${a.action}</button></article>`).join('')||'<p>No active warnings.</p>';
  $('#alertList').querySelectorAll('[data-alert-target]').forEach(b=>b.onclick=()=>followAlert(b.dataset.alertTarget));
  $('#alertsDialog').showModal();
}
function menuContent() {
  return `<span class="eyebrow">LANG SYSTEMS / PITWALL 1.1</span><h2>Game menu</h2><p>Progress saves on this device. A new season replaces your current championship.</p><div class="menu-actions"><button id="exportBtn">Export race data</button><button id="newBtn" class="ghost">Start a new season</button></div><details class="disclosure"><summary>About this simulation</summary><p>Original cars, circuits and game calibrations. Physics-informed; not an official or validated F1 simulator.</p></details>`;
}

function bind() {
  const on=(q,fn)=>$(q)?.addEventListener('click',fn);
  const showHelp=()=>{paused=true;$('#help').showModal();if(view==='race')updateLive();};on('#helpBtn',showHelp);
  on('#menuBtn',()=>{paused=true;$('#menuContent').innerHTML=menuContent();bindMenu();$('#menuDialog').showModal();if(view==='race')updateLive();});
  on('#seasonBtn',()=>{paused=true;$('#seasonContent').innerHTML=`<h2>Season 01</h2><div class="season-rounds">${TRACKS.map((tr,i)=>`<div class="${i===game.round?'current':''}"><span>${i<game.round?'✓':'0'+(i+1)}</span><b>${tr.name}</b><small>${i<game.round?'Complete':i===game.round?'Current':'Upcoming'}</small></div>`).join('')}</div>${standings()}`;$('#seasonDialog').showModal();if(view==='race')updateLive();});
  document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{view=b.dataset.view;if(view!=='race')paused=true;render();});
  document.querySelectorAll('[data-pane]').forEach(b=>b.onclick=()=>goPane(b.dataset.kind,b.dataset.pane));
  document.querySelectorAll('[data-setup-tab]').forEach(b=>b.onclick=()=>{setupTab=+b.dataset.setupTab;render();});
  bindRanges();on('#resetSetup',()=>{if(game.qual)return;game.setup={...DEFAULT};save();render();toast('Configuration reset to the neutral baseline.');});
  on('#practiceBtn',runPractice);on('#qualifyBtn',qualify);on('#goRace',startRace);
  $('#startTyre')?.addEventListener('change',e=>startCompound=e.target.value);
  document.querySelectorAll('[data-restore]').forEach(b=>b.onclick=()=>{if(game.qual)return;game.setup={...game.practice[+b.dataset.restore].setup};save();goPane('garage','setup');toast(`Run ${+b.dataset.restore+1} setup loaded.`);});
  on('#pauseBtn',()=>{if(game.race.finished){goPane('debrief','summary');return;}paused=!paused;lastTick=performance.now();updateLive();});
  $('#raceSpeed')?.addEventListener('change',e=>{speed=+e.target.value;toast(`Race speed ${speed}×`);});
  document.querySelectorAll('[data-tyre]').forEach(b=>b.onclick=()=>{draft.compound=b.dataset.tyre;document.querySelectorAll('[data-tyre]').forEach(x=>{x.classList.toggle('selected',x.dataset.tyre===draft.compound);x.setAttribute('aria-pressed',x.dataset.tyre===draft.compound);});markDraft();});
  $('#pitLap')?.addEventListener('change',e=>{draft.lap=+e.target.value;markDraft();});
  on('#schedulePit',()=>schedule(false));on('#boxNow',()=>schedule(true));on('#cancelPit',()=>{game.race.plan=null;save();updateLive();markDraft();toast('Pit call cancelled.');});
  for(const type of ['pace','energy'])document.querySelectorAll(`[data-${type}]`).forEach(b=>b.onclick=()=>{const c=game.race.cars[0];if(c.finished)return;c[type]=b.dataset[type];save();document.querySelectorAll(`[data-${type}]`).forEach(x=>{x.classList.toggle('active',x.dataset[type]===c[type]);x.setAttribute('aria-pressed',x.dataset[type]===c[type]);});updateLive();toast(`${type==='pace'?'Pace':'Energy'}: ${c[type]}. Applies next lap.`);});
  on('#nextRound',nextRound);on('#raceReview',()=>{racePane='telemetry';view='race';render();});
  on('#updateBtn',()=>{if(waitingWorker){save();waitingWorker.postMessage('SKIP_WAITING');}});if(waitingWorker)$('#updateBtn').hidden=false;
}
function bindMenu() {
  $('#newBtn').onclick=()=>{if(confirm('Start a new season? This replaces your saved championship.'))newSeason();};
  $('#exportBtn').onclick=()=>{const blob=new Blob([JSON.stringify(game,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='pitwall-season.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Race data exported.');};
}
function draftStatusText(){
  const plan=game.race?.plan,matches=plan&&['compound','frontWing','frontPressure','rearPressure','lap'].every(k=>draft[k]===plan[k]);
  return `${matches?'Confirmed':'Draft'} · ${TYRES[draft.compound].name} · ${draft.frontWing}° wing · ${pitCost(game.race.cars[0].setup,draft,t).total.toFixed(1)}s loss · After L${draft.lap}`;
}
function markDraft(){if($('#draftStatus'))$('#draftStatus').textContent=draftStatusText();}

function bindRanges(){document.querySelectorAll('[data-control]').forEach(input=>input.oninput=()=>{const k=input.dataset.control,context=input.dataset.context,c=CONTROLS.find(x=>x[0]===k),value=+input.value;if(context==='setup'){if(game.qual)return;game.setup[k]=value;dirty=true;if(k==='fuel'&&$('#fuelReadout'))$('#fuelReadout').textContent=value.toFixed(1)+'kg';}else{draft[k]=value;$('#pitCost').textContent=pitCost(game.race.cars[0].setup,draft,t).total.toFixed(1)+'s';markDraft();}updateAlerts();$('#out-'+context+'-'+k).innerHTML=`${value.toFixed(c[4]<1?1:0)}<small> ${c[5]}</small>`;});}
function runPractice(){
  if(game.qual||practiceBusy||game.practice.length>=8)return;
  practiceBusy=true;const setup={...game.setup},testTrack=t;render();
  setTimeout(()=>{
    let st=state('M',12),runs=[];
    for(let i=0;i<3;i++){const x=lap(setup,st,testTrack,weather(testTrack,0));runs.push(x);st=x.next;}
    const best=runs.reduce((a,b)=>a.time<b.time?a:b);
    game.practice.push({setup,time:best.time,sectors:best.sectors,top:best.top,temp:st.temp,wear:st.wear,balance:best.balance,downforce:best.downforce,drag:best.drag});
    practiceBusy=false;save();render();toast(`Stint complete. Best lap ${fmt(best.time)}.`);
  },450);
}

function qualify(){if(game.qual||practiceBusy)return;const estimate=t.laps*t.length/1000*.285;if(game.setup.fuel<estimate&&!confirm(`Your ${game.setup.fuel.toFixed(1)}kg fuel load is below the balanced estimate of ${estimate.toFixed(1)}kg. You will need to save fuel and may retire. Commit anyway?`))return;const x=lap(game.setup,state('S',5),t,weather(t,0));game.qual={time:x.time,compound:startCompound};garagePane='prep';save();render();toast(`Qualified P${gridPosition()}. Setup is now locked.`);}
function startRace(){if(!game.qual)return;if(!game.race){game.race=createRace(game.setup,t,game.qual);draft={compound:'H',frontWing:game.setup.frontWing,frontPressure:game.setup.frontPressure,rearPressure:game.setup.rearPressure,lap:Math.round(t.laps/2)};save();paused=true;}racePane='live';view='race';render();toast('Race ready. Press Resume for lights out.');}
function schedule(now){const c=game.race.cars[0];if(c.finished||c.lap>=t.laps-1){toast('No service window remains before the finish.');return;}const at=now?c.lap+1:Math.max(c.lap+1,draft.lap);draft.lap=at;game.race.plan={...draft,lap:at};save();updateLive();markDraft();toast(`Pit call confirmed: after lap ${at}, ${TYRES[draft.compound].name} tyres.`);}
function scoreRace(){const r=game.race;if(r.scored)return;const order=raceFinishOrder(r);order.forEach((c,i)=>{if(!c.st.dnf)game.scores[c.id]+=pts[i];});r.scored=true;game.results.push({round:game.round,position:order.findIndex(c=>c.id===0)+1,dnf:r.cars[0].st.dnf});save();}
function nextRound(){if(game.round===5){game.complete=true;save();const order=[...game.scores].sort((a,b)=>b-a),pos=order.indexOf(game.scores[0])+1;toast(`Championship complete! P${pos}, ${game.scores[0]} points. Export your race data or start a new season.`);$('#nextRound').textContent='Championship complete ✓';$('#nextRound').disabled=true;return;}game.round++;t=TRACKS[game.round];game.setup={...game.setup,fuel:Math.ceil(t.laps*t.length/1000*.285+2)};game.practice=[];game.qual=null;game.race=null;startCompound='M';draft={compound:'H',frontWing:game.setup.frontWing,frontPressure:game.setup.frontPressure,rearPressure:game.setup.rearPressure,lap:Math.round(t.laps/2)};view='garage';garagePane='circuit';paused=true;save();render();window.scrollTo({top:0,behavior:'smooth'});}
function newSeason(){localStorage.removeItem(key);location.reload()}
function updateLive() {
  if(view!=='race'||!game.race)return;
  const r=game.race,c=r.cars[0],order=r.finished?raceFinishOrder(r):ranking(r,t),env=weather(t,c.lap+1),margin=fuelMargin(c,t);
  if($('#lapCounter'))$('#lapCounter').textContent=`LAP ${Math.min(t.laps,c.lap+1)} / ${t.laps}`;
  if($('#raceStatus'))$('#raceStatus').textContent=r.finished?'FINISHED':paused?'PAUSED':'LIVE';
  if($('#positionReadout'))$('#positionReadout').textContent=c.st.dnf?'DNF':'P'+(order.findIndex(o=>o.id===0)+1);
  if($('#pauseBtn'))$('#pauseBtn').textContent=r.finished?'Debrief':paused?'Resume':'Pause';
  setContent('#tower',`<div class="tower-heading">POSITION / TYRE</div>${order.map((o,i)=>`<div class="tower-row ${o.id===0?'player':''}" style="--team:${o.color}"><b>${i+1}</b><span class="team-name">${o.name}</span><small>${o.st.dnf?'DNF':compound(o.st.compound)}</small></div>`).join('')}`);
  const items=[['TYRE WEAR',c.st.wear.toFixed(0)+'%',c.st.wear,c.st.wear>65],['TYRE TEMP',c.st.temp.toFixed(0)+'°C',c.st.temp/130*100,c.st.temp>110],['FUEL MARGIN',(margin>=0?'+':'')+margin.toFixed(1)+'kg',Math.max(0,c.st.fuel/game.setup.fuel*100),margin<0],['BATTERY',c.st.battery.toFixed(0)+'%',c.st.battery,c.st.battery<15]];
  setContent('#telemetry',items.map(([label,v,p,bad])=>`<div class="telemetry-item"><label>${label}</label><b class="${bad?'bad':''}">${v}</b><div class="meter"><i style="width:${p}%;background:${bad?'var(--orange)':'var(--accent)'}"></i></div></div>`).join(''));
  setContent('#liveWeather',`<b>${env.wet>.5?'Wet track':env.wet>.15?'Damp track':'Dry track'}</b> · ${env.track.toFixed(0)}°C · ${(env.wet*100).toFixed(0)}% surface water <span>Last lap ${c.history.length?fmt(c.history.at(-1).time):'—'}</span>`);
  setContent('#lapData',lapNotebook());
  setContent('#radio',r.log.map(x=>`<div class="radio-item ${x.kind}"><b>L${String(x.lap).padStart(2,'0')} / ${x.kind==='pit'?'PIT CREW':x.kind==='alert'?'ENGINEER':'RACE CONTROL'}</b><p>${x.text}</p></div>`).join(''));
  if($('#pitStatus')) {
    $('#pitStatus').textContent=r.plan?`Confirmed: after lap ${r.plan.lap} · ${TYRES[r.plan.compound].name} · ${r.plan.frontWing}° front wing`:'No stop scheduled.';
    $('#cancelPit').hidden=!r.plan;
    for(const id of ['schedulePit','boxNow'])$('#'+id).disabled=c.finished||c.lap>=t.laps-1;
    $('#pitLap').disabled=c.finished;$('#pitLap').querySelectorAll('option').forEach(o=>o.disabled=+o.value<=c.lap);
    document.querySelectorAll('[data-context="pit"],[data-tyre]').forEach(x=>x.disabled=c.finished);
  }
  setContent('#fuelProjection',`<h3 class="${margin<0?'bad':'good'}">${margin>=0?'+':''}${margin.toFixed(1)} <small>kg fuel margin</small></h3><p>${margin<0?'Fuel will not last. Review pace and energy use.':'Estimated surplus at the finish at your selected pace.'}</p>`);
  setContent('#commandResources',`<div class="resource-row"><span>Fuel remaining</span><b>${c.st.fuel.toFixed(1)}kg</b></div><div class="resource-row"><span>Battery</span><b>${c.st.battery.toFixed(0)}%</b></div><div class="resource-row"><span>Tyre wear</span><b>${c.st.wear.toFixed(0)}%</b></div>`);
  setContent('#carHealth',`<div class="resource-row"><span>Engine temperature</span><b>${c.st.heat.toFixed(0)}°C</b></div><div class="resource-row"><span>Car health</span><b>${c.st.health.toFixed(0)}%</b></div><div class="resource-row"><span>Fuel remaining</span><b>${c.st.fuel.toFixed(1)}kg</b></div>`);
  const status=$('.statusbar > span');if(status)status.innerHTML=`<span class="dot"></span>${r.finished?'Race complete':paused?'Race paused':'Race running'}`;
  updateAlerts();drawChart();
}

function resize(){for(const c of [canvas,chart])if(c){const r=c.getBoundingClientRect();c.width=Math.round(r.width*devicePixelRatio);c.height=Math.round(r.height*devicePixelRatio);}drawTrack();drawChart();}
window.addEventListener('resize',resize);
function trackTransform(){const w=canvas.width/devicePixelRatio,h=canvas.height/devicePixelRatio,g=geo(t),xs=g.map(x=>x.x),ys=g.map(x=>x.y),xmin=Math.min(...xs),xmax=Math.max(...xs),ymin=Math.min(...ys),ymax=Math.max(...ys);const extra=view==='garage'?10:0,scale=Math.max(5,Math.min((w-45)/(xmax-xmin),(h-42-extra)/(ymax-ymin)));return {w,h,scale,x:w/2-(xmin+xmax)/2*scale,y:h/2-(ymin+ymax)/2*scale};}
function drawTrack(){if(!ctx||!canvas)return;const {w,h,scale,x,y}=trackTransform(),g=geo(t),dpr=devicePixelRatio;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);ctx.strokeStyle='#4c727810';ctx.lineWidth=1;for(let i=0;i<w;i+=30){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,h);ctx.stroke()}for(let i=0;i<h;i+=30){ctx.beginPath();ctx.moveTo(0,i);ctx.lineTo(w,i);ctx.stroke()}const xy=p=>[p.x*scale+x,p.y*scale+y];const path=()=>{ctx.beginPath();g.forEach((p,i)=>{const [a,b]=xy(p);i?ctx.lineTo(a,b):ctx.moveTo(a,b)});ctx.closePath()};ctx.lineJoin='round';ctx.lineCap='round';path();ctx.strokeStyle='#355048';ctx.lineWidth=34;ctx.stroke();path();ctx.strokeStyle='#28424b';ctx.lineWidth=24;ctx.stroke();path();ctx.strokeStyle='#0b1419';ctx.lineWidth=18;ctx.stroke();
 const sc=['#5ce1d2','#ff996b','#b49de6'];for(let s=0;s<3;s++){ctx.beginPath();for(let i=Math.floor(s*g.length/3);i<=Math.floor((s+1)*g.length/3);i++){const p=g[i%g.length],z=xy(p);i===Math.floor(s*g.length/3)?ctx.moveTo(...z):ctx.lineTo(...z);}ctx.strokeStyle=sc[s];ctx.globalAlpha=.65;ctx.lineWidth=2.2;ctx.stroke();ctx.globalAlpha=1;}
 // Parallel pit lane beside start/finish, connected to the racing line.
 const p0=xy(g[0]),p1=xy(g[8]),p2=xy(g[16]);ctx.beginPath();ctx.moveTo(...p0);ctx.lineTo(p1[0]-19,p1[1]);ctx.lineTo(p2[0]-17,p2[1]);ctx.lineTo(...xy(g[23]));ctx.strokeStyle='#6c8793';ctx.lineWidth=3;ctx.stroke();ctx.font='9px sans-serif';ctx.fillStyle='#87a2ad';ctx.fillText('PIT',p1[0]-43,p1[1]);
 const tang=Math.atan2(g[1].y-g[0].y,g[1].x-g[0].x);ctx.save();ctx.translate(...p0);ctx.rotate(tang);for(let i=0;i<2;i++)for(let j=0;j<6;j++){ctx.fillStyle=(i+j)%2?'#24353e':'#d5e5e7';ctx.fillRect(i*3-3,j*3-9,3,3)}ctx.restore();
 for(let i=0;i<g.length;i+=60){let p=g[i],z=xy(p);ctx.font='600 11px sans-serif';ctx.fillStyle=sc[Math.floor(i/60)];ctx.fillText('S'+(Math.floor(i/60)+1),z[0]+13,z[1]-13);}
 if(view==='race'&&game.race){const r=game.race;for(const c of [...r.cars].reverse()){if(c.st.dnf)continue;let prog=progress(c,r.clock,t),dist=(((prog%1)+1)%1)*t.length,j=0;while(j<g.length-1&&dist>g[j].ds){dist-=g[j].ds;j++;}let next=g[(j+1)%g.length],f=clamp(dist/g[j].ds,0,1),px=(g[j].x+(next.x-g[j].x)*f)*scale+x,py=(g[j].y+(next.y-g[j].y)*f)*scale+y,angle=Math.atan2(next.y-g[j].y,next.x-g[j].x);if(c.pitLoss&&r.clock-c.start<c.pitLoss&&!c.finished){px-=17;py+=2;}ctx.save();ctx.translate(px,py);ctx.rotate(angle);if(c.id===0){ctx.shadowColor=c.color;ctx.shadowBlur=12;ctx.fillStyle='#5ce1d225';ctx.beginPath();ctx.arc(0,0,12,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;}ctx.fillStyle='#061016';ctx.fillRect(-4,-5,8,10);ctx.fillStyle=c.color;ctx.fillRect(-6,-3,12,6);ctx.fillRect(-6,-5,2,10);ctx.fillRect(4,-4,2,8);ctx.restore();if(c.id===0){ctx.font='bold 10px sans-serif';ctx.fillStyle=c.color;ctx.fillText('LS–01',px+10,py-12);}}}else{const z=xy(g[20]);ctx.save();ctx.translate(...z);ctx.rotate(Math.atan2(g[21].y-g[20].y,g[21].x-g[20].x));ctx.fillStyle='#5ce1d2';ctx.fillRect(-7,-3,14,6);ctx.fillRect(-6,-5,2,10);ctx.restore();}
}
function drawChart(){if(!chartCtx||!chart||!game.race)return;const c=chartCtx,w=chart.width/devicePixelRatio,h=chart.height/devicePixelRatio,history=game.race.cars[0].history;c.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);c.clearRect(0,0,w,h);if(!history.length){c.fillStyle='#91a5ae';c.font='11px sans-serif';c.fillText('Your lap trace will appear after the first crossing.',0,h/2);return;}const times=history.map(x=>x.time),low=Math.floor(Math.min(...times)-1),high=Math.ceil(Math.max(...times)+1),left=42,dx=(w-left-10)/Math.max(t.laps-1,1),py=v=>h-20-(v-low)/(high-low)*(h-30);c.font='9px sans-serif';for(let i=0;i<3;i++){let v=low+(high-low)*i/2,y=py(v);c.strokeStyle='#2b4049';c.beginPath();c.moveTo(left,y);c.lineTo(w,y);c.stroke();c.fillStyle='#8aa2ac';c.fillText(v.toFixed(0)+'s',0,y+3);}c.beginPath();history.forEach((x,i)=>{let xx=left+i*dx,yy=py(x.time);i?c.lineTo(xx,yy):c.moveTo(xx,yy)});c.strokeStyle='#5ce1d2';c.lineWidth=2;c.stroke();history.forEach((x,i)=>{c.fillStyle=TYRES[x.compound].color;c.beginPath();c.arc(left+i*dx,py(x.time),3,0,Math.PI*2);c.fill();if(x.pit){c.fillStyle='#ff996b';c.fillText('P',left+i*dx-3,py(x.time)-8)}});c.fillStyle='#8aa2ac';c.fillText('L1',left,h-2);c.fillText('L'+t.laps,w-22,h-2);}
let waitingWorker=null;
if('serviceWorker' in navigator){navigator.serviceWorker.register('./sw.js').then(reg=>{if(reg.waiting){waitingWorker=reg.waiting;if($('#updateBtn'))$('#updateBtn').hidden=false;}reg.addEventListener('updatefound',()=>{const worker=reg.installing;worker.addEventListener('statechange',()=>{if(worker.state==='installed'&&navigator.serviceWorker.controller){waitingWorker=reg.waiting;if($('#updateBtn'))$('#updateBtn').hidden=false;}});});}).catch(()=>{});let refreshing=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(navigator.serviceWorker.controller&&waitingWorker&&!refreshing){refreshing=true;save();location.reload();}});}
document.querySelectorAll('[data-close-dialog]').forEach(b=>b.onclick=()=>$('#'+b.dataset.closeDialog).close());
$('#closeHelp').onclick=()=>$('#help').close();$('#help').addEventListener('click',e=>{if(e.target===$('#help')){const r=$('#help').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('#help').close()}});
function frame(now){const dt=Math.min((now-lastTick)/1000,.2);lastTick=now;if(game.race&&!game.race.finished&&!paused&&document.visibilityState==='visible'){advance(game.race,t,dt*speed);dirty=true;if(game.race.finished){paused=true;scoreRace();view='debrief';debriefPane='summary';render();toast('Chequered flag. Your debrief is ready.');}}
 if(now-uiTick>350){if(view==='race')updateLive();else updateAlerts();uiTick=now;}if(dirty&&now-saveTick>2500){save();saveTick=now;}drawTrack();requestAnimationFrame(frame);}
document.addEventListener('visibilitychange',()=>{if(document.hidden){paused=true;save();}else{lastTick=performance.now();if(view==='race')updateLive();}});window.addEventListener('pagehide',save);
render();requestAnimationFrame(frame);
