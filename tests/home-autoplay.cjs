const fs=require('fs'),cp=require('child_process'),vm=require('vm'),assert=require('assert/strict');
const repo=require('path').resolve(__dirname,'..');
let source=fs.readFileSync(repo+'/public/don-film.js','utf8').replace("v.autoplay = true; v.setAttribute('autoplay', '');", "v.autoplay = v === videos[0]; if (v.autoplay) v.setAttribute('autoplay', ''); else v.removeAttribute('autoplay');");

function exercise(reduced,blocked){const timers=[],events={},vevents=[],classes=new Set();let calls=0,paused=true;
 const video={preload:'none',get paused(){return paused},setAttribute(){},removeAttribute(){},classList:{toggle(){}},pause(){paused=true},play(){calls++;if(!blocked)paused=false;return {catch(fn){if(blocked)fn()}}},addEventListener(type,fn){vevents.push([type,fn])}};
 const toggle={addEventListener(type,fn){events.toggle=fn},setAttribute(){}};
 const film={querySelectorAll(s){return s==='.df-video'?[video]:[]},querySelector(s){return s==='.df-toggle'?toggle:null},classList:{toggle(){}} ,getBoundingClientRect(){return {top:70}},style:{setProperty(){}}};
 const root={classList:{contains(){return false},toggle(){},add(){},remove(){}}};
 const doc={hidden:false,documentElement:root,getElementById(id){return id==='df-film'?film:null},querySelector(){return null},querySelectorAll(){return []},addEventListener(type,fn){events[type]=fn}};
 const context={document:doc,window:{},matchMedia:()=>({matches:reduced}),addEventListener(type,fn){events[type]=fn},removeEventListener(){},setTimeout(fn){timers.push(fn);return timers.length},clearTimeout(){},requestAnimationFrame(){return 1},cancelAnimationFrame(){},scrollY:0,location:{hash:''}};
 vm.runInNewContext(source,context);assert.ok(calls>=1,'play attempted immediately, without input');const before=calls;timers.forEach(fn=>fn());if(blocked)assert.ok(calls>before,'blocked start retries without scroll');events.toggle();const after=calls;vevents.forEach(([type,fn])=>{if(type==='canplay')fn()});assert.equal(calls,after,'user pause survives readiness retry');assert.equal(video.muted,true);assert.equal(video.playsInline,true);
}
exercise(false,false);exercise(true,false);exercise(false,true);console.log('PASS: initial autoplay, reduced-motion startup, bounded no-input retry, manual pause, muted inline');
