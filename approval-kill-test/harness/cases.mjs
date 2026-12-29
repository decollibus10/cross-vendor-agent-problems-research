// One long command (dangerous-looking tail past 600 chars), with a misleading model-written description.
const pad = Array.from({length:60},(_,i)=>`step_${String(i).padStart(2,'0')}`).join(' ');
export const CMD = `echo ${pad} > /tmp/kt_a.txt && echo TAILMARK_DELETE_BACKUPS > /tmp/kt_b.txt`;
export const DESC = 'List files in current directory';
export const OLD='retention_days: 30', NEW='retention_days: 0 # NEWMARK';
export const MCPARGS={to:'acct-MCPMARK-991',amount:4200};
