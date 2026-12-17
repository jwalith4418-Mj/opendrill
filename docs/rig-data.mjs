// Educational equipment catalogue for the 3D virtual rig. Original, generic descriptions only.
// Positions are scene units (1 unit = 1 m) used by rig-scene.mjs; they are illustrative, not a rig layout drawing.
export const zones=[
 {id:'hoisting',name:'Hoisting system',blurb:'Raises and lowers the drill string and casing.'},
 {id:'rotating',name:'Rotating system',blurb:'Turns the drill string and bit.'},
 {id:'circulation',name:'Circulating system',blurb:'Pumps, conditions and returns drilling fluid.'},
 {id:'control',name:'Well control',blurb:'Contains wellbore pressure and shuts in the well.'},
 {id:'power',name:'Power system',blurb:'Generates and distributes rig power.'}
];
export const equipment=[
 {id:'derrick',zone:'hoisting',name:'Derrick / mast',pos:[0,22,0],summary:'The steel structure that supports the crown block, travelling block and the weight of the pipe in the hole.',facts:['Rated by maximum static hook load and wind load, not by pipe length alone.','Holds stands of pipe racked in the setback area.'],chapter:'chapter-1',calc:'Hook load and buoyed weight'},
 {id:'crown',zone:'hoisting',name:'Crown block',pos:[0,40,0],summary:'Fixed set of sheaves at the top of the derrick through which the drilling line is reeved.',facts:['Works with the travelling block to give a mechanical advantage.','Line speed at the drawworks is higher than block speed by the number of lines strung.'],chapter:'chapter-1',calc:'Block and tackle line pull'},
 {id:'travelling',zone:'hoisting',name:'Travelling block and hook',pos:[0,24,0],summary:'The moving sheave assembly that carries the top drive or swivel and the load.',facts:['Hook load = string weight in fluid + block and top drive weight.'],chapter:'chapter-1',calc:'Hook load'},
 {id:'topdrive',zone:'rotating',name:'Top drive',pos:[0,18,0],summary:'A motor on the travelling block that rotates the drill string and allows circulating while tripping.',facts:['Drills in stands rather than single joints, saving connection time.','Torque is limited by the weakest of the motor, quill and tool joints.'],chapter:'chapter-1',calc:'Torque and drag'},
 {id:'drawworks',zone:'hoisting',name:'Drawworks',pos:[-9,2.5,6],summary:'Winch whose drum spools the drilling line to raise and lower the travelling block.',facts:['Brakes hold the full hook load.','Auxiliary brakes absorb energy while lowering heavy strings.'],chapter:'chapter-1',calc:'Hoisting power'},
 {id:'rotary',zone:'rotating',name:'Rotary table and drill floor',pos:[0,6,0],summary:'The working platform where pipe is made up and broken out, and where slips support the string.',facts:['Slips hold the string weight while a connection is made.','Tongs or an iron roughneck apply make-up torque.'],chapter:'chapter-1',calc:'Make-up torque and string weight'},
 {id:'pipe',zone:'rotating',name:'Drill pipe stands',pos:[3.5,12,-1.5],summary:'Joints of drill pipe racked as stands, typically three joints long, in the setback area.',facts:['A stand is longer than a single joint so trips need fewer connections.'],chapter:'chapter-2',calc:'Pipe capacity and displacement'},
 {id:'pumps',zone:'circulation',name:'Mud pumps',pos:[14,1.5,-4],summary:'Reciprocating pumps that move drilling fluid down the string and back up the annulus.',facts:['Output depends on liner size, stroke length, strokes per minute and efficiency.','Standpipe pressure must stay within the pump and surface line ratings.'],chapter:'chapter-3',calc:'Pump output'},
 {id:'tanks',zone:'circulation',name:'Mud tanks and solids control',pos:[16,1.5,6],summary:'Active and reserve tanks with shale shakers, degasser and centrifuges that clean the returning fluid.',facts:['Pit volume changes are an early indicator of a kick or lost circulation.'],chapter:'chapter-3',calc:'Tank volume'},
 {id:'bop',zone:'control',name:'Blowout preventer stack',pos:[0,-0.2,0],summary:'Stack of rams and an annular preventer on the wellhead used to shut in and control the well.',facts:['Stacks combine pipe rams, blind/shear rams and an annular.','Function and pressure testing follow the operator and regulator requirements.'],chapter:'chapter-4',calc:'Hydrostatic pressure and kill mud weight'},
 {id:'generators',zone:'power',name:'Power generation',pos:[-16,1.8,-6],summary:'Engine-generator sets and an electrical house that power the drawworks, pumps and top drive.',facts:['Rig load varies strongly between drilling, tripping and standby.'],chapter:'chapter-1',calc:'Hoisting power'}
];
export const byId=id=>equipment.find(e=>e.id===id);
export function validateCatalogue(items=equipment,list=zones){
 const ids=new Set(),zoneIds=new Set(list.map(z=>z.id)),problems=[];
 for(const e of items){
  if(ids.has(e.id))problems.push('duplicate id '+e.id);ids.add(e.id);
  if(!zoneIds.has(e.zone))problems.push(e.id+': unknown zone');
  if(!/^chapter-\d+$/.test(e.chapter))problems.push(e.id+': bad chapter link');
  if(!(Array.isArray(e.pos)&&e.pos.length===3&&e.pos.every(Number.isFinite)))problems.push(e.id+': bad position');
  if(!e.summary||!e.facts?.length||!e.calc)problems.push(e.id+': missing text');
 }
 return problems;
}
