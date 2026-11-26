// Original, openly inspectable reduced-order model. See docs/PHYSICS.md.
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const TYRES={S:{name:'Soft',color:'#ff635f',mu:1.76,wear:6.0,temp:94},M:{name:'Medium',color:'#f2cf66',mu:1.69,wear:4.1,temp:100},H:{name:'Hard',color:'#e4e8eb',mu:1.62,wear:2.9,temp:105},I:{name:'Intermediate',color:'#64d89a',mu:1.52,wear:4.2,temp:75},W:{name:'Wet',color:'#69adff',mu:1.38,wear:4.4,temp:65}};
export const CONTROLS=[
 ['frontWing','Front wing',12,36,1,'°','More angle adds front grip and drag. Too much relative to the rear makes the car nervous.','AERODYNAMICS'],
 ['rearWing','Rear wing',12,38,1,'°','More rear downforce steadies fast corners; it costs speed on the straights.','AERODYNAMICS'],
 ['ride','Ride height',25,65,1,'mm','A lower floor makes downforce, until bumps and load cause bottoming.','AERODYNAMICS'],
 ['spring','Suspension stiffness',80,240,5,'N/mm','Stiff springs support the aero platform. Softer springs follow bumpy surfaces.','CHASSIS'],
 ['camber','Front camber',-3.5,-1,0.1,'°','More negative camber helps loaded corners but concentrates heat and tyre wear.','CHASSIS'],
 ['balance','Front weight distribution',46,49,0.1,'%','Move fixed ballast forward for front grip; rearward helps traction. Total chassis mass stays fixed.','CHASSIS'],
 ['brake','Front brake bias',52,61,0.5,'%','Too much front bias lengthens braking; too little destabilises the rear axle.','CHASSIS'],
 ['frontPressure','Front starting pressure',23,29,0.2,'psi','Lower pressures add compliance and heat. Higher pressures reduce rolling resistance but can cost grip. Game limits, not Pirelli prescriptions.','TYRES & COOLING'],
 ['rearPressure','Rear starting pressure',21,27,0.2,'psi','Affects rear grip, tyre temperature and wear. New-set pressures can change at a stop.','TYRES & COOLING'],
 ['cooling','Cooling aperture',20,100,5,'%','Open cooling reduces heat stress but adds drag. Hot weather demands more airflow.','TYRES & COOLING'],
 ['fuel','Starting fuel',24,52,0.5,'kg','Fuel adds mass every lap. Too little means fuel saving or retirement. No refuelling.','RACE LOAD']
];
export const DEFAULT={frontWing:25,rearWing:27,ride:42,spring:150,camber:-2.5,balance:47.5,brake:56,frontPressure:25,rearPressure:23,cooling:60,fuel:40};
const venue=(name,place,tag,length,laps,temp,rough,abrasion,pit,rain,points,brief)=>({name,place,tag,length,laps,temp,rough,abrasion,pit,rain,points,brief});
export const TRACKS=[
 venue('Sirocco','BAHRAIN · DESERT CIRCUIT','Traction & braking',5410,18,34,.45,1.05,21,0,[[.20,.85],[.25,.18],[.34,.12],[.44,.22],[.37,.38],[.58,.45],[.70,.25],[.83,.22],[.89,.40],[.76,.54],[.83,.75],[.66,.86],[.50,.65],[.37,.62],[.34,.88]],'Hot asphalt, slow exits and heavy braking. Protect the rear tyres and leave enough cooling for a long stint.'),
 venue('Port Azure','MONACO · STREET CIRCUIT','Mechanical grip',3340,22,27,.85,.72,19,0,[[.13,.74],[.16,.41],[.28,.35],[.33,.13],[.51,.16],[.61,.30],[.83,.23],[.88,.36],[.70,.42],[.85,.54],[.73,.65],[.53,.61],[.48,.82],[.30,.87]],'Low-speed corners and a bumpy surface. Track position matters: overtaking is difficult and pit timing is decisive.'),
 venue('Kingsfield','BRITAIN · AIRFIELD CIRCUIT','High-speed aero',5890,18,22,.35,.98,22,.55,[[.17,.73],[.27,.45],[.16,.29],[.22,.15],[.47,.13],[.57,.25],[.73,.16],[.89,.32],[.72,.42],[.82,.56],[.64,.70],[.50,.59],[.39,.85],[.21,.89]],'Fast direction changes reward a stable aero platform. Rain is expected mid-race; avoid committing too early to slicks.'),
 venue('Bosco','ITALY · FOREST CIRCUIT','Low drag',5790,18,30,.28,.85,24,0,[[.24,.86],[.22,.45],[.16,.40],[.26,.34],[.29,.12],[.42,.10],[.54,.25],[.68,.29],[.71,.47],[.59,.52],[.68,.65],[.84,.67],[.86,.82],[.67,.91],[.43,.91]],'Long full-throttle sections punish drag. Chicanes need enough ride height to keep the floor off the kerbs.'),
 venue('Ardenne','BELGIUM · HILLSIDE CIRCUIT','Mixed conditions',7000,16,19,.6,1.05,23,.8,[[.17,.77],[.13,.62],[.24,.53],[.34,.21],[.51,.13],[.64,.24],[.60,.42],[.80,.48],[.87,.63],[.73,.70],[.60,.61],[.46,.77],[.32,.86]],'A long, varied lap with rapid elevation changes. A wet spell is forecast; balance straight-line pace with confidence in fast corners.'),
 venue('Hinode','JAPAN · TECHNICAL CIRCUIT','Balance & tyre life',5810,18,25,.4,1.2,22,.25,[[.15,.73],[.18,.51],[.29,.38],[.38,.47],[.47,.30],[.58,.37],[.65,.20],[.84,.15],[.90,.32],[.75,.45],[.67,.61],[.47,.55],[.33,.65],[.34,.85],[.21,.89]],'Flowing corners load the tyres for a long time. A balanced car and temperature control matter more than a single fast lap.')
];
// Smooth schematic racing lines; all geometry is original, not circuit survey data.
export function geometry(track,n=180){const p=track.points,out=[];for(let i=0;i<n;i++){let u=i/n*p.length,j=Math.floor(u),t=u-j;const a=p[(j-1+p.length)%p.length],b=p[j],c=p[(j+1)%p.length],d=p[(j+2)%p.length];const f=k=>.5*((2*b[k])+(-a[k]+c[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(-a[k]+3*b[k]-3*c[k]+d[k])*t*t*t);out.push({x:f(0),y:f(1)});}let total=0;for(let i=0;i<n;i++){let a=out[i],b=out[(i+1)%n];a.raw=Math.hypot(a.x-b.x,a.y-b.y);total+=a.raw}const scale=track.length/total;for(let i=0;i<n;i++){let a=out[(i-1+n)%n],b=out[i],c=out[(i+1)%n];let ab=Math.hypot(a.x-b.x,a.y-b.y),bc=b.raw,ac=Math.hypot(a.x-c.x,a.y-c.y);let cross=Math.abs((b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x));b.curve=clamp(2*cross/(ab*bc*ac*scale||1),0,.07);b.ds=b.raw*scale;b.sector=Math.min(2,Math.floor(i/n*3));}return out;}
const geoCache=new Map();export function geo(t){if(!geoCache.has(t.name))geoCache.set(t.name,geometry(t));return geoCache.get(t.name)}
export function weather(track,lap){let rain=0;if(track.rain>.4){const start=track.name==='Ardenne'?4:7,end=track.name==='Ardenne'?12:13;rain=clamp(Math.min((lap-start)/2,(end-lap)/3),0,1)*track.rain;}else if(track.rain>0)rain=lap>10&&lap<15?.17:0;return {wet:rain,air:track.temp-7-rain*5,track:track.temp+10-rain*15,wind:12+Math.sin(lap*.4)*5};}
export function aero(s,env){const rho=1.225*288/(273+env.air);let bottom=clamp((38-s.ride)/20,0,.6);const cl=2.15+s.frontWing*.045+s.rearWing*.057+(.72-(s.ride-34)**2*.0007);const cd=.67+.00023*s.frontWing**2+.00030*s.rearWing**2+s.cooling*.0011;return {rho,cl:Math.max(1.5,cl),cd,bottom};}
export function tyreGrip(compound,wet){const c=TYRES[compound];if(compound==='I')return c.mu*(.82+.18*Math.exp(-(((wet-.4)/.35)**2)));if(compound==='W')return c.mu*(.64+.36*clamp(wet/.65,0,1));return c.mu*(1-.76*clamp(wet/.65,0,1));}
export function state(compound='M',fuel=40){return {compound,fuel,wear:0,temp:70,battery:65,heat:92,health:100,used:[compound],stops:0,dnf:false};}
export function lap(s,st,t,env,{pace='balanced',energy='balanced'}={}){
 const g=geo(t),a=aero(s,env),mass=770+st.fuel,tc=TYRES[st.compound],push=pace==='push'?1:pace==='save'?-1:0;
 const target=env.track+43+(s.frontWing+s.rearWing)*.22+(26-s.frontPressure)*2.2+(24-s.rearPressure)*2.2+Math.abs(s.camber)*2.4+push*7-env.wet*22;
 const temp=st.temp+(target-st.temp)*.55;
 const thermal=clamp(1-Math.abs(temp-tc.temp)*.0038,.65,1);
 const pressure=1-((s.frontPressure-24.7)**2+(s.rearPressure-22.7)**2)*.0022;
 const camber=1+.013*(-s.camber-2)-.008*(-s.camber-2.8)**2;
 const wearGrip=clamp(1-st.wear*.0014-Math.max(0,st.wear-65)*.007,.38,1);
 const balance=clamp(1-Math.abs((s.frontWing-s.rearWing)*.009+(s.balance-47.5)*.025)*.6,.75,1);
 const bumps=clamp(1-t.rough*(s.spring-80)*.00055-a.bottom*t.rough*.10,.7,1);
 const mu=tyreGrip(st.compound,env.wet)*thermal*pressure*camber*wearGrip*balance*bumps*(1+push*.016);
 const engineTarget=91+env.air*.65-(s.cooling*.28)+push*3;
 const heat=st.heat+(engineTarget-st.heat)*.3;
 let deployment=energy==='deploy'?clamp(st.battery/35,0,1):energy==='harvest'?.18:.58;
 const power=(480000+150000*deployment)*clamp(1-Math.max(0,heat-112)*.015,.6,1)*(1+push*.025);
 const v=g.map(p=>{let k=p.curve;if(k<.0006)return 103;const denom=mass*k-mu*.5*a.rho*a.cl;return denom<=0?103:Math.min(103,Math.sqrt(mu*mass*9.81/denom));});
 // Forward traction/power pass and backward brake pass around the closed lap.
 for(let pass=0;pass<5;pass++){
  for(let i=0;i<g.length;i++){let j=(i+1)%g.length,speed=Math.max(12,v[i]),straight=clamp(1-g[i].curve/.004,0,1);let drag=.5*a.rho*a.cd*(1-straight*.18)*speed*speed;let load=mass*9.81+.5*a.rho*a.cl*speed*speed;const lateral=mass*speed*speed*g[i].curve;let traction=Math.sqrt(Math.max(0,(mu*load)**2-lateral**2))*.65;let acc=(Math.min(power/speed,traction)-drag-mass*.015*9.81)/mass;v[j]=Math.min(v[j],Math.sqrt(Math.max(100,speed*speed+2*acc*g[i].ds)));}
  for(let i=g.length-1;i>=0;i--){let j=(i+1)%g.length,speed=v[j],load=mass*9.81+.5*a.rho*a.cl*speed*speed;let efficiency=clamp(1-Math.abs(s.brake-(56+env.wet*1.5))*.023,.75,1);let decel=mu*load/mass*efficiency;v[i]=Math.min(v[i],Math.sqrt(speed*speed+2*decel*g[i].ds));}
 }
 const times=g.map((p,i)=>2*p.ds/(v[i]+v[(i+1)%v.length]));const sectors=[0,0,0];times.forEach((x,i)=>sectors[g[i].sector]+=x);let time=times.reduce((a,b)=>a+b,0);
 const consumption=t.length/1000*.285*(1+push*.08)*(energy==='harvest'?.97:1);
 const wear=tc.wear*t.abrasion*(t.length/5400)*(1+push*.24)*(1+Math.max(0,temp-tc.temp)*.025+Math.abs(s.camber+2)*.12+(25-s.frontPressure)*.035)*(st.compound==='I'||st.compound==='W'?1+Math.max(0,.3-env.wet)*6:1);
 const bottomDamage=a.bottom*t.rough*1.4,heatDamage=Math.max(0,heat-115)*.12;
 const next={...st,temp,heat,wear:clamp(st.wear+wear,0,100),fuel:Math.max(0,st.fuel-consumption),battery:clamp(st.battery+(energy==='deploy'?-24:energy==='harvest'?20:1),0,100),health:Math.max(0,st.health-bottomDamage-heatDamage)};
 next.dnf=st.fuel<consumption||next.health<=0;
 if(next.dnf)time+=120;
 return {time,sectors,speeds:v.map(x=>x*3.6),times,top:Math.max(...v)*3.6,mu,downforce:.5*a.rho*a.cl*(200/3.6)**2/9.81,drag:a.cd,balance,consumption,wear,next};
}
export function pitCost(s,plan,t){const wing=Math.abs(plan.frontWing-s.frontWing);return {stationary:2.4+wing*.22,total:t.pit+2.4+wing*.22};}
export function applyPit(car,plan,t){const cost=pitCost(car.setup,plan,t);car.setup.frontWing=clamp(plan.frontWing,12,36);car.setup.frontPressure=clamp(plan.frontPressure,23,29);car.setup.rearPressure=clamp(plan.rearPressure,21,27);car.st.compound=plan.compound;car.st.wear=0;car.st.temp=70;car.st.stops++;if(!car.st.used.includes(plan.compound))car.st.used.push(plan.compound);return cost;}
export const NAMES=['LANG SYSTEMS','VECTOR GP','APEX WORKS','ORBIT RACING','ROSSO CORSA','NORTHSTAR','KOBALT','HELIX MOTOR','SOLARIS','KINETIC'];
export const COLORS=['#5ce1d2','#ff9566','#c0a0ff','#6da9ff','#ef626c','#dee5ec','#57b8d4','#d6b95e','#a5ce6f','#e1a4cd'];
export function rivalSetup(t,i){let straight=t.tag==='Low drag',slow=t.tag==='Mechanical grip';return {...DEFAULT,frontWing:(straight?17:slow?32:27)+(i%3-1)*2,rearWing:(straight?18:slow?35:29)+(i%4-2),ride:t.rough>.6?48:37,spring:t.rough>.6?110:180,cooling:t.temp>30?80:55,fuel:t.laps*t.length/1000*.285+1.5,frontPressure:24.6+(i%3)*.4,rearPressure:22.6+(i%2)*.6};}
export function dryRule(st){return st.used.includes('I')||st.used.includes('W')||new Set(st.used.filter(x=>'SMH'.includes(x))).size>=2;}
export function createRace(setup,t,qualifying){const cars=NAMES.map((name,i)=>{const s=i===0?{...setup}:rivalSetup(t,i);const comp=i===0?qualifying.compound:(i%3===0?'H':'M');return {id:i,name,color:COLORS[i],setup:s,st:state(comp,s.fuel),lap:0,elapsed:0,start:0,end:0,result:null,history:[],finished:false,penalty:0,pace:'balanced',energy:'balanced',pitLap:Math.round(t.laps*(.43+(i%3)*.05)),plan:null};});const order=[...cars].sort((a,b)=>(a.id===0?qualifying.time:lap(a.setup,state('S',5),t,weather(t,0)).time)-(b.id===0?qualifying.time:lap(b.setup,state('S',5),t,weather(t,0)).time));order.forEach((c,i)=>{c.elapsed=i*.62;c.grid=i+1;});return {clock:0,cars,finished:false,wetRace:false,log:[{lap:0,text:'Lights out. You have the pit wall.',kind:'info'}],plan:null,scored:false};}
export function logRace(r,text,kind='info',lapNum=null){r.log.unshift({lap:lapNum??r.cars[0].lap,text,kind});r.log=r.log.slice(0,60);}
export function prepareLap(r,c,t){if(c.finished)return;const env=weather(t,c.lap+1);if(env.wet>.05)r.wetRace=true;let stop=null;
 if(c.id===0&&r.plan&&c.lap>=r.plan.lap){stop=r.plan;r.plan=null;}
 if(c.id!==0){let desired=env.wet>.57?'W':env.wet>.19?'I':(c.st.used.includes('M')?'H':'M');let mismatch=env.wet>.19?!['I','W'].includes(c.st.compound):['I','W'].includes(c.st.compound);if(c.lap>0&&(mismatch||c.st.wear>64||c.lap===c.pitLap||(!dryRule(c.st)&&c.lap===t.laps-2))){stop={compound:desired,frontWing:c.setup.frontWing,frontPressure:c.setup.frontPressure,rearPressure:c.setup.rearPressure};}}
 let cost=0;if(stop){const service=applyPit(c,stop,t);cost=service.total;if(c.id===0)logRace(r,`Box complete: ${TYRES[stop.compound].name}. ${service.stationary.toFixed(1)}s service, ${cost.toFixed(1)}s total pit loss.`,'pit',c.lap);}
 const result=lap(c.setup,c.st,t,env,c);let traffic=0;if(c.id!==0)result.time*=1+(c.id%4-1.5)*.0008;
 const ahead=r.cars.filter(o=>o.id!==c.id&&!o.finished&&o.elapsed<c.elapsed).sort((a,b)=>b.elapsed-a.elapsed)[0];if(ahead&&c.elapsed-ahead.elapsed<1.5&&c.lap>0)traffic=t.tag==='Mechanical grip'?1.25:.22;
 const base=result.time;result.time+=traffic;result.times=result.times.map(x=>x*result.time/base);c.start=c.elapsed;c.end=c.start+result.time+cost;c.pitLoss=cost;c.result=result;c.env=env;
}
export function advance(r,t,seconds){if(r.finished)return;r.clock+=seconds;for(const c of r.cars){if(!c.result&&!c.finished)prepareLap(r,c,t);while(!c.finished&&r.clock>=c.end){c.elapsed=c.end;c.lap++;c.st=c.result.next;c.history.push({lap:c.lap,time:c.result.time+c.pitLoss,clean:c.result.time,wear:c.st.wear,temp:c.st.temp,compound:c.st.compound,fuel:c.st.fuel,sectors:c.result.sectors,wet:c.env.wet,pit:c.pitLoss});if(c.id===0){if(c.st.dnf)logRace(r,c.st.fuel<=0?'Car retired: fuel exhausted.':'Car retired: power-unit or floor damage.','alert');else if(c.st.wear>70)logRace(r,'Tyres are past their best. Prepare a fresh set.','alert');else if(c.lap%3===0)logRace(r,`Lap ${c.lap}: ${c.st.temp.toFixed(0)}°C tyres · ${c.st.wear.toFixed(0)}% worn · ${c.st.fuel.toFixed(1)}kg fuel.`);}
 if(c.lap>=t.laps||c.st.dnf){c.finished=true;if(!c.st.dnf&&!dryRule(c.st)){c.penalty=30;c.elapsed+=30;if(c.id===0)logRace(r,'30s game penalty: use two slick compounds, or a wet-weather tyre.','alert');}}else prepareLap(r,c,t);}}
 if(r.cars.every(c=>c.finished)){r.finished=true;logRace(r,'Chequered flag. Open the debrief to review your race.','finish');}}
export function progress(c,clock,t){if(c.finished)return c.lap;if(!c.result)return -c.elapsed/90;if(clock<c.start)return c.lap-(c.start-clock)/c.result.time;const dt=Math.max(0,clock-c.start);if(dt<c.pitLoss)return c.lap;let rem=dt-c.pitLoss,total=0;const g=geo(t);for(let i=0;i<c.result.times.length;i++){let ti=c.result.times[i];if(rem<=ti)return c.lap+(total+g[i].ds*rem/ti)/t.length;rem-=ti;total+=g[i].ds;}return c.lap+1;}
export function ranking(r,t){return [...r.cars].sort((a,b)=>{if(a.st.dnf!==b.st.dnf)return a.st.dnf?1:-1;if(a.finished&&b.finished)return a.elapsed-b.elapsed;return progress(b,r.clock,t)-progress(a,r.clock,t)||a.elapsed-b.elapsed;});}
export function raceFinishOrder(r){return [...r.cars].sort((a,b)=>a.st.dnf-b.st.dnf||b.lap-a.lap||a.elapsed-b.elapsed);}
