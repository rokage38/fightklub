/* How long into each ending its big hit comes, in seconds: node tools/hits.mjs. The numbers go in HITS in engine/anthems.js */
import { register } from 'node:module'; register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,n){if(s==='three')return n('${new URL('../lib/three.module.min.js', import.meta.url)}',c);return n(s,c)}`));
const nul=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:k==='length'?0:nul,apply:()=>nul,construct:()=>nul,set:()=>true});
globalThis.document=nul;globalThis.window=globalThis;globalThis.Image=function(){};globalThis.location={href:'http://x/'};
const {Film}=await import('../engine/film.js');
const at={ro0:548,ro1:466,pun0:277,gus0:309,yas0:332,aram0:500,bk0:470,hass0:0,ahmz0:215,scribz0:417,wishah0:162};
for(const k in at){const id=k.slice(0,-1),alt=+k.slice(-1);const f=new Film({id,d:1,x:0,i:0},{id:id==='gus'?'pun':'gus',d:-1,x:1,i:1},{alt,art:{},cards:[nul,nul],still:()=>nul,both:nul,fx:nul,snd:nul,say:nul,flash:()=>{},glow:()=>{},Z:0,ruin:nul,week:nul,vault:nul,cell:nul,props:nul,cannon:nul,motor:nul,third:nul,rails:nul,wreck:nul,tape:nul,lights:null,arms:nul,snap:()=>{}});
let n=0,h=0;if(id==='hass')at[k]=f.F.ev.filter(e=>['slam','crash','bang','iron','blast'].includes(e[1])).at(0)?.[0];const seen=[];while(!f.done&&n<5000){try{f.step(1)}catch(e){if(!seen.length)seen.push(e.message)}n++;if(!h&&f.t>=at[k])h=n}console.log(k,f.F.name,'hit at',(h/60).toFixed(2),'s of',(n/60).toFixed(1),at[k],seen[0]||'')}
