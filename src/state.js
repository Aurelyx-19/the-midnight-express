import { mechanisms } from './mechanisms.js';
import { mysteries } from './mysteries.js';
export const puzzles = Array.from({length:6},(_,i)=>mechanisms[i]||mysteries[i]);
export const SAVE='meridian.sleeper.v1';
export const PREFS='meridian.preferences.v1';
export function fresh(){
  return {version:1, room:-1, progress:0, puzzles:puzzles.map(p=>p.initial()),
    found:Array(6).fill(0), hints:Array(6).fill(0), completed:null, letter:false, panel:null};
}
export const defaults={master:.7,music:.56,effects:.76,muted:false,reduced:false,markers:true};
const inRange=(n,lo,hi)=>Number.isInteger(n)&&n>=lo&&n<=hi;
const six=a=>Array.isArray(a)&&a.length===6;
export function validGame(s){
  try{
    return s?.version===1 && inRange(s.progress,0,6) && inRange(s.room,-1,s.progress) &&
      (s.room!==-1||!s.progress) && typeof s.letter==='boolean' && (!s.letter||s.completed!==null) &&
      (s.completed===null ? s.room!==6 : s.progress===6 && typeof s.completed==='string' && isFinite(Date.parse(s.completed))) &&
      (s.panel===null||s.panel==='puzzle'&&inRange(s.room,0,5)) &&
      six(s.puzzles)&&s.puzzles.every((v,i)=>puzzles[i].valid(v)&&!!puzzles[i].solved(v)===(i<s.progress))&&
      six(s.found)&&s.found.every(n=>inRange(n,0,15))&&six(s.hints)&&s.hints.every(n=>inRange(n,0,3));
  }catch{return false}
}
export function restore(storage){
  try{
    const raw=storage.getItem(SAVE);
    if(!raw)return {save:null};
    const s=JSON.parse(raw);
    if(validGame(s))return {save:s};
    return {save:null,invalid:true};
  }catch{return {save:null,invalid:true}}
}
export function preferences(storage,reduced=false){
  const p={...defaults,reduced};
  try{
    const v=JSON.parse(storage.getItem(PREFS));
    for(const k of Object.keys(p)) if(typeof v?.[k]===typeof p[k]&&
      (typeof p[k]!=='number'||v[k]>=0&&v[k]<=1)) p[k]=v[k];
  }catch{}
  return p;
}
export function persist(storage,key,data){
  try{storage.setItem(key,JSON.stringify(data));return true}catch{return false}
}
export function move(s,action){
  const i=s.room,p=puzzles[i];
  if(!p||i!==s.progress)return {};
  const result=p.act(s.puzzles[i],action);
  if(!result||!p.valid(result.state))return {};
  s.puzzles[i]=result.state;
  if(p.solved(result.state)){s.progress++;result.won=true}
  return result;
}
export function travel(s,to){
  if(!inRange(to,0,s.progress))return false;
  s.room=to;s.panel=null;
  if(to===6&&!s.completed)s.completed=new Date().toISOString();
  return true;
}
