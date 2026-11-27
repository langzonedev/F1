// Presentation-only decisions. Simulation and saved championship schema stay unchanged.
export function fuelMargin(car, track) {
  const rate = track.length / 1000 * .285
    * (car.pace === 'push' ? 1.08 : car.pace === 'save' ? .92 : 1)
    * (car.energy === 'harvest' ? .97 : 1);
  return car.st.fuel - Math.max(0, track.laps - car.lap) * rate;
}
export function operatorAlerts(game, track, env) {
  const alerts = [];
  const add = (id, severity, title, text, pane, action) => alerts.push({id, severity, title, text, pane, action});
  const r = game.race, car = r?.cars[0];
  if (!r) {
    const need = track.laps * track.length / 1000 * .285;
    if (game.setup.fuel < need) add('fuel-load','critical','Starting fuel is below the estimate',`${game.setup.fuel.toFixed(1)}kg loaded; approximately ${need.toFixed(1)}kg needed at balanced pace.`, 'prep','Review fuel');
    if (game.qual) add('grid','info','Qualified. Ready to race.','The setup is locked. Your next step is to open the pit wall.','start','Start race');
    return alerts;
  }
  if (r.finished) return alerts;
  if (car.st.dnf) { add('retired','critical','Your car has retired','The field is still racing. You can watch the finish before the debrief.','live','Watch race'); return alerts; }
  if (car.finished) { add('finished','info','Your car has finished','Waiting for the remaining cars. The debrief opens when the field finishes.','live','Watch finish'); return alerts; }
  const margin = fuelMargin(car, track);
  if (margin < 0) add('fuel','critical','Fuel will not last at this pace',`Projected shortfall: ${Math.abs(margin).toFixed(1)}kg. Review pace and energy use.`, 'commands','Manage fuel');
  if (car.st.wear >= 70) add('wear',car.st.wear >= 85 ? 'critical' : 'warning','Tyres are losing grip',`${car.st.wear.toFixed(0)}% worn. Review the next tyre set and pit window.`, 'pit','Prepare stop');
  if (car.st.heat >= 112) add('heat',car.st.heat >= 120 ? 'critical' : 'warning','Engine temperature is high',`${car.st.heat.toFixed(0)}°C. A lower pace reduces thermal load.`, 'commands','Reduce load');
  if (car.st.health < 75) add('health','warning','Car health is falling',`${car.st.health.toFixed(0)}% remaining. Review load and monitor telemetry.`, 'telemetry','View car health');
  const wetTyre = ['I','W'].includes(car.st.compound);
  if (env.wet > .19 && !wetTyre) add('wet','critical','Slicks on a wet track',`${(env.wet*100).toFixed(0)}% surface water. Review intermediate or wet tyres.`, 'pit','Review tyres');
  else if (env.wet < .1 && wetTyre) add('dry','warning','Wet-weather tyres on dry asphalt','Wear will rise quickly. Review a switch to slicks.', 'pit','Review tyres');
  if (car.st.battery < 15 && car.energy === 'deploy') add('battery','warning','Battery nearly depleted',`${car.st.battery.toFixed(0)}% charge. Consider harvesting energy.`, 'commands','Manage energy');
  const slicks = new Set(car.st.used.filter(c => ['S','M','H'].includes(c)));
  if (track.laps-car.lap <= 4 && slicks.size < 2 && !car.st.used.some(c => ['I','W'].includes(c))) add('compound','warning','A second compound is still required','Use another slick compound before the finish to avoid the game penalty.', 'pit','Review strategy');
  const priority = {critical:0,warning:1,info:2};
  return alerts.sort((a,b)=>priority[a.severity]-priority[b.severity]);
}
