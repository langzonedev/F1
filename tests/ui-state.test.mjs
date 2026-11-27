import test from 'node:test';
import assert from 'node:assert/strict';
import {operatorAlerts,fuelMargin} from '../ui-state.js';
import {DEFAULT,TRACKS,createRace,weather} from '../sim.js';
const t=TRACKS[0],dry=weather(t,0);
function fixture(){const game={setup:{...DEFAULT},qual:{time:80,compound:'M'}};game.race=createRace(game.setup,t,game.qual);return game;}
test('a normal car has no warning; routine radio does not become an alarm',()=>{const g=fixture();g.race.log.push({text:'Routine lap report',kind:'info'});assert.deepEqual(operatorAlerts(g,t,dry),[]);});
test('fuel shortage takes priority over tyre warnings and opens resource controls',()=>{const g=fixture(),c=g.race.cars[0];c.st.fuel=3;c.st.wear=75;const a=operatorAlerts(g,t,dry);assert.equal(a[0].id,'fuel');assert.equal(a[0].severity,'critical');assert.equal(a[0].pane,'commands');assert.ok(a.some(x=>x.id==='wear'&&x.pane==='pit'));});
test('wet slicks, high temperature and battery depletion each lead to an actionable task',()=>{const g=fixture(),c=g.race.cars[0];c.st.heat=122;c.st.battery=5;c.energy='deploy';const alerts=operatorAlerts(g,t,{...dry,wet:.6});assert.ok(alerts.some(a=>a.id==='wet'&&a.pane==='pit'&&a.severity==='critical'));assert.ok(alerts.some(a=>a.id==='heat'&&a.pane==='commands'));assert.ok(alerts.some(a=>a.id==='battery'&&a.pane==='commands'));});
test('warnings clear when the underlying condition resolves',()=>{const g=fixture(),c=g.race.cars[0];c.st.wear=90;assert.equal(operatorAlerts(g,t,dry)[0].id,'wear');c.st.wear=0;assert.deepEqual(operatorAlerts(g,t,dry),[]);});
test('completed or retired cars do not show irrelevant resource alarms',()=>{const g=fixture(),c=g.race.cars[0];c.st.fuel=0;c.st.wear=100;c.st.dnf=true;assert.deepEqual(operatorAlerts(g,t,dry).map(a=>a.id),['retired']);g.race.finished=true;assert.deepEqual(operatorAlerts(g,t,dry),[]);});
test('pre-race underfuel warning precedes qualifying status and routes to preparation',()=>{const g={setup:{...DEFAULT,fuel:24},qual:{time:80}};const a=operatorAlerts(g,t,dry);assert.deepEqual(a.map(x=>x.id),['fuel-load','grid']);assert.equal(a[0].pane,'prep');});
test('finish projection accounts for both pace and harvest consumption',()=>{const c=fixture().race.cars[0];const base=fuelMargin(c,t);c.pace='save';assert.ok(fuelMargin(c,t)>base);const save=fuelMargin(c,t);c.energy='harvest';assert.ok(fuelMargin(c,t)>save);});
test('compound deadline is visible before the service window closes',()=>{const g=fixture(),c=g.race.cars[0];c.lap=t.laps-4;assert.ok(operatorAlerts(g,t,dry).some(a=>a.id==='compound'&&a.pane==='pit'));c.st.used.push('H');assert.ok(!operatorAlerts(g,t,dry).some(a=>a.id==='compound'));});
