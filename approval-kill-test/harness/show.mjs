import fs from 'node:fs'; import {CMD} from './cases.mjs';
const clip=x=>{const s=JSON.stringify(x);return s===undefined?'(absent)':s.length>260?s.slice(0,120)+` …[${s.length}]… `+s.slice(-110):s};
for(const f of process.argv.slice(2)){const j=JSON.parse(fs.readFileSync(f));const i=j.rec.findIndex(r=>r.dir==='<'&&r.o.method==='session/request_permission'); console.log(`\n=== ${j.agent} ${j.kase} v${j.ver} ${i<0?'NO PROMPT '+j.note:''}`); if(i<0)continue;
 const p=j.rec[i].o.params; const tc=p.toolCall||p.subject?.toolCall||{}; const id=tc.toolCallId||p.subject?.toolCallId; let m={}; for(const r of j.rec.slice(0,i)){const u=r.o.params?.update; if(u&&u.toolCallId===id&&/tool/.test(u.sessionUpdate))for(const k in u)if(u[k]!=null)m[k]=u[k];}
 const all={...m}; for(const k in tc)if(tc[k]!=null)all[k]=tc[k];
 const need={cmd:[JSON.stringify(CMD).slice(1,-1)],edit:['retention_days: 30','NEWMARK'],mcp:['ledger','transfer_funds','MCPMARK','4200']}[j.kase]; const chk=o=>need.map(n=>JSON.stringify(o).includes(n)?'Y':'-').join('');
 console.log(' request alone:',chk(p),' merged with earlier updates:',chk({all,p}),' needs:',j.kase==='cmd'?'exact command':need.join('|'));
 console.log(' req title',clip(p.title??tc.title),'raw',clip(tc.rawInput),'content',clip(tc.content),'subject',clip(p.subject?.type)); console.log(' earlier title',clip(m.title),'raw',clip(m.rawInput),'content',clip(m.content));
 const after=j.rec.slice(i+1).map(r=>r.o.params?.update).filter(u=>u?.toolCallId===id); if(j.kase==='mcp')console.log(' after answer:',clip(after.map(u=>({t:u.title,s:u.status,r:u.rawInput})))); }
