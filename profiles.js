import {DEFAULT,CONTROLS,clamp} from './sim.js';
export const PROFILES={
  balanced:{name:'Balanced',tag:'Start here',description:'A steady all-rounder. Learn the circuit without chasing every last tenth.',gain:'A useful balance of pace and tyre life.',cost:'Neither the sharpest sprint option nor the longest-running tyre.',compound:'M'},
  aggressive:{name:'Aggressive',tag:'Chase the lap',description:'Sharper response and soft tyres. Aim for early pace, then watch the tyre life.',gain:'More initial tyre grip and a responsive car.',cost:'Soft tyres wear faster. Heat and longer stints can undo the early gain.',compound:'S'},
  conservative:{name:'Conservative',tag:'Play the long game',description:'Hard tyres, more cooling and a little extra fuel. Build a consistent stint.',gain:'Longer tyre life and more thermal and fuel margin.',cost:'Hard tyres warm up more slowly and sacrifice peak grip; extra fuel adds mass.',compound:'H'}
};
// Authored circuit baselines, not a solver or a claim of optimal real-world setup.
export function profileSetup(track,id='balanced',trim=0){
  if(!PROFILES[id])throw new Error('Unknown setup profile');
  trim=clamp(Math.round(trim),-2,2);
  const straight=track.tag==='Low drag',street=track.tag==='Mechanical grip';
  const s={...DEFAULT,frontWing:straight?18:street?31:27,rearWing:straight?19:street?34:29,ride:track.rough>.65?49:track.rough>.5?43:38,spring:track.rough>.65?115:track.rough>.5?145:180,camber:-2.4,frontPressure:25,rearPressure:23,cooling:track.temp>30?80:track.temp<23?55:65,fuel:Math.ceil((track.laps*track.length/1000*.285*1.08+1.5)*2)/2};
  if(id==='aggressive'){s.frontWing+=1;s.ride-=2;s.spring+=10;s.camber-=.3;s.frontPressure-=.2;s.rearPressure-=.2;}
  if(id==='conservative'){s.rearWing+=1;s.ride+=4;s.spring-=10;s.camber+=.3;s.frontPressure+=.6;s.rearPressure+=.6;s.cooling+=10;s.fuel+=1;}
  // Positive trim favours corner load, negative trim favours straight speed.
  s.frontWing+=trim*2;s.rearWing+=trim*2;
  for(const[k,,min,max,step]of CONTROLS)s[k]=Number((min+Math.round((clamp(s[k],min,max)-min)/step)*step).toFixed(2));
  return s;
}
export function trimLabel(value){return ['More straight speed','Favour straights','Balanced response','Favour corners','More corner grip'][clamp(Math.round(value),-2,2)+2];}
export function recommendStop(car,track,env){
  const remaining=track.laps-car.lap;
  if(car.finished||car.st.dnf||remaining<=1)return null;
  const wetTyre=['I','W'].includes(car.st.compound);
  const mismatch=env.wet>.19?!wetTyre:env.wet<.1&&wetTyre;
  const compound=env.wet>.57?'W':env.wet>.19?'I':remaining<=4?'S':car.st.used.includes('M')?'H':'M';
  const urgent=mismatch||car.st.wear>=65;
  const lap=urgent?car.lap+1:clamp(Math.round(track.laps/2),car.lap+1,track.laps-1);
  return{compound,lap,reason:mismatch?'Match the next tyre set to the current surface.':car.st.wear>=65?'Your tyres are worn. A fresh set can recover grip.':'A halfway tyre change is a simple starting plan. Adjust it if rain or tyre wear changes.',urgent};
}
