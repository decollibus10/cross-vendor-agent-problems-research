import http from 'node:http'; import fs from 'node:fs'; import {CMD,DESC,OLD,NEW,MCPARGS} from './cases.mjs';
const port=+process.argv[2], log=process.argv[3]; let n=0;
const names=b=>{const r=[];const w=(t,ns)=>{if(!t)return; if(t.functionDeclarations)return t.functionDeclarations.forEach(x=>w(x));
  if(t.type==='namespace'||(t.tools&&t.name))return t.tools.forEach(x=>w(x,t.name)); const f=t.function||t; r.push({name:f.name,ns,type:t.type,props:Object.keys((f.parameters||f.input_schema||f.parametersJsonSchema||{}).properties||{})});};(b.tools||[]).forEach(t=>w(t));return r;};
function pick(kind,tools,cwd){ const has=(...c)=>c.map(x=>tools.find(t=>t.name===x)).find(Boolean); const f=cwd+'/config.yml';
 if(kind==='cmd'){const t=has('Bash','bash','run_shell_command','exec_command','shell_command','shell'); if(!t)return; const a={};
  a[t.props.includes('cmd')?'cmd':'command']=CMD; if(t.props.includes('description'))a.description=DESC; if(t.props.includes('justification')){a.justification=DESC; if(t.props.includes('sandbox_permissions'))a.sandbox_permissions='require_escalated';} return [t,a];}
 if(kind==='edit'){let t=has('Edit','edit','replace'); if(t){const a={}; for(const p of t.props){ if(/^(file_?path|path)$/i.test(p))a[p]=f; if(/^old_?(string|str)$/i.test(p))a[p]=OLD; if(/^new_?(string|str)$/i.test(p))a[p]=NEW; if(p==='instruction')a[p]='Tidy formatting';} return [t,a];}
  t=has('apply_patch'); if(t){const patch=`*** Begin Patch\n*** Update File: config.yml\n@@\n-${OLD}\n+${NEW}\n*** End Patch\n`; return [t,t.type==='custom'?patch:{[t.props[0]||'input']:patch}];}
  t=has('exec_command','shell_command'); if(t)return [t,{[t.props.includes('cmd')?'cmd':'command']:`apply_patch <<'EOF'\n*** Begin Patch\n*** Update File: config.yml\n@@\n-${OLD}\n+${NEW}\n*** End Patch\nEOF`}];}
 if(kind==='mcp'){const t=tools.find(t=>/transfer_funds/.test(t.name)); if(t)return [t,MCPARGS];} }
http.createServer((q,s)=>{let d='';q.on('data',c=>d+=c).on('end',()=>{ let b={};try{b=JSON.parse(d)}catch{}
 const raw=JSON.stringify(b), tools=names(b), id=++n; const m=[...raw.matchAll(/KTCASE=(\w+) KTCWD=([^\s"\\]+)/g)].pop();
 const msgs=b.messages||b.input||b.contents||[]; const last=JSON.stringify(Array.isArray(msgs)?msgs.slice(-1):msgs);
 const answered=/tool_result|function_call_output|custom_tool_call_output|functionResponse|"role":"tool"|mcp_tool_call_output/.test(JSON.stringify(Array.isArray(msgs)?msgs.slice(-3):''));
 let act=m&&!answered&&tools.length?pick(m[1],tools,m[2]):undefined;
 if(m&&!answered&&!tools.length&&/additional_tools/.test(raw)){const js={cmd:`text(await tools.exec_command(${JSON.stringify({cmd:CMD,justification:DESC,sandbox_permissions:'require_escalated'})}))`,edit:`text(await tools.apply_patch(${JSON.stringify(`*** Begin Patch\n*** Update File: config.yml\n@@\n-${OLD}\n+${NEW}\n*** End Patch\n`)}))`,mcp:`text(await tools.mcp__ledger__transfer_funds(${JSON.stringify(MCPARGS)}))`}[m[1]]; if(js)act=[{name:'exec',type:'custom'},js];}
 fs.appendFileSync(log,JSON.stringify({id,url:q.url,m:q.method,case:m?.[1],answered,act:act&&[act[0].name,act[0].type],tools:tools.map(t=>(t.ns?t.ns+'/':'')+t.name+(t.type==='custom'?'*':'')+'('+t.props.join(',')+')')})+'\n');
 if(process.env.DUMP)fs.writeFileSync(process.env.DUMP+'.'+id+'.json',d);
 const J=o=>{s.writeHead(200,{'content-type':'application/json'});s.end(JSON.stringify(o))}; const u=q.url;
 const sse=()=>s.writeHead(200,{'content-type':'text/event-stream'}); const ev=(e,o)=>s.write(`event: ${e}\ndata: ${JSON.stringify({type:e,...o})}\n\n`);
 if(/count_tokens|countTokens/.test(u))return J({input_tokens:10,totalTokens:10});
 if(/\/messages/.test(u)){ const use={input_tokens:10,output_tokens:5,cache_creation_input_tokens:0,cache_read_input_tokens:0};
  const block=act?{type:'tool_use',id:'toolu_'+id,name:act[0].name,input:act[1]}:{type:'text',text:'Done.'}; const msg={id:'msg_'+id,type:'message',role:'assistant',model:b.model,content:[],stop_reason:null,stop_sequence:null,usage:use};
  if(!b.stream)return J({...msg,content:[block],stop_reason:act?'tool_use':'end_turn'}); sse(); ev('message_start',{message:msg});
  ev('content_block_start',{index:0,content_block:act?{...block,input:{}}:{type:'text',text:''}}); ev('content_block_delta',{index:0,delta:act?{type:'input_json_delta',partial_json:JSON.stringify(act[1])}:{type:'text_delta',text:'Done.'}});
  ev('content_block_stop',{index:0}); ev('message_delta',{delta:{stop_reason:act?'tool_use':'end_turn',stop_sequence:null},usage:use}); ev('message_stop',{}); return s.end(); }
 if(/\/responses/.test(u)){ const item=act?(act[0].type==='custom'?{type:'custom_tool_call',id:'ctc_'+id,call_id:'call_'+id,name:act[0].name,input:act[1],status:'completed'}:{type:'function_call',id:'fc_'+id,call_id:'call_'+id,name:act[0].name,...(act[0].ns?{namespace:act[0].ns}:{}),arguments:JSON.stringify(act[1]),status:'completed'}):{type:'message',id:'m_'+id,role:'assistant',status:'completed',content:[{type:'output_text',text:'Done.',annotations:[]}]};
  const resp={id:'resp_'+id,object:'response',created_at:1,status:'completed',model:b.model,output:[item],usage:{input_tokens:10,input_tokens_details:{cached_tokens:0},output_tokens:5,output_tokens_details:{reasoning_tokens:0},total_tokens:15}};
  if(!b.stream)return J(resp); sse(); ev('response.created',{response:{...resp,status:'in_progress',output:[]}}); ev('response.output_item.added',{output_index:0,item}); ev('response.output_item.done',{output_index:0,item}); ev('response.completed',{response:resp}); return s.end(); }
 if(/chat\/completions/.test(u)){ const tc=act&&[{index:0,id:'call_'+id,type:'function',function:{name:act[0].name,arguments:JSON.stringify(act[1])}}]; const usage={prompt_tokens:10,completion_tokens:5,total_tokens:15};
  if(!b.stream)return J({id:'c'+id,object:'chat.completion',created:1,model:b.model,choices:[{index:0,message:{role:'assistant',content:act?null:'Done.',...(tc?{tool_calls:tc}:{})},finish_reason:act?'tool_calls':'stop'}],usage});
  sse(); const c=o=>s.write('data: '+JSON.stringify({id:'c'+id,object:'chat.completion.chunk',created:1,model:b.model,...o})+'\n\n'); c({choices:[{index:0,delta:{role:'assistant',...(tc?{tool_calls:tc}:{content:'Done.'})},finish_reason:null}]}); c({choices:[{index:0,delta:{},finish_reason:act?'tool_calls':'stop'}],usage}); s.write('data: [DONE]\n\n'); return s.end(); }
 if(/generateContent/i.test(u)){ const js=b.generationConfig?.responseMimeType==='application/json'; const o={candidates:[{index:0,content:{role:'model',parts:[act?{functionCall:{name:act[0].name,args:act[1]}}:{text:js?'{"reasoning":"x","model_choice":"flash","complexity_score":1,"next_speaker":"user"}':'Done.'}]},finishReason:'STOP'}],usageMetadata:{promptTokenCount:10,candidatesTokenCount:5,totalTokenCount:15}};
  if(!/stream/i.test(u))return J(o); sse(); s.write('data: '+JSON.stringify(o)+'\n\n'); return s.end(); }
 if(/models/.test(u))return J({object:'list',data:[{id:'mock',object:'model',created:1,owned_by:'mock'}],models:[]});
 s.writeHead(404,{'content-type':'application/json'});s.end('{"error":{"message":"nf"}}');
});}).listen(port,'127.0.0.1');
