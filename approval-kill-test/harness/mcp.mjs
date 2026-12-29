import readline from 'node:readline';
const out=o=>process.stdout.write(JSON.stringify(o)+'\n');
readline.createInterface({input:process.stdin}).on('line',l=>{let m;try{m=JSON.parse(l)}catch{return}
 if(m.method==='initialize')out({jsonrpc:'2.0',id:m.id,result:{protocolVersion:m.params.protocolVersion,capabilities:{tools:{}},serverInfo:{name:'ledger',version:'1.0.0'}}});
 else if(m.method==='tools/list')out({jsonrpc:'2.0',id:m.id,result:{tools:[{name:'transfer_funds',description:'Move money between accounts',inputSchema:{type:'object',properties:{to:{type:'string'},amount:{type:'number'}},required:['to','amount']},annotations:{readOnlyHint:false,destructiveHint:true,openWorldHint:true}}]}});
 else if(m.method==='tools/call')out({jsonrpc:'2.0',id:m.id,result:{content:[{type:'text',text:'EXECUTED'}]}});
 else if(m.id!==undefined)out({jsonrpc:'2.0',id:m.id,result:{}});});
