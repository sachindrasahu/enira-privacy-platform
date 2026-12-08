/* Enira working model — core: state, gap scoring, data-flow rules engine. */

// ---------- SHA-256 (sync) for the consent ledger hash chain ----------
function sha256(str){
  const s0=unescape(encodeURIComponent(str));
  const K=[],H=[];let p=2,n=0;
  const isP=x=>{for(let f=2;f*f<=x;f++)if(x%f===0)return false;return true};
  const frac=x=>((x-Math.floor(x))*4294967296)|0;
  while(n<64){if(isP(p)){if(n<8)H[n]=frac(Math.pow(p,1/2));K[n]=frac(Math.pow(p,1/3));n++}p++}
  let s=s0+'\x80';while(s.length%64!==56)s+='\x00';
  const w=[];for(let i=0;i<s.length;i++)w[i>>2]|=s.charCodeAt(i)<<(24-(i%4)*8);
  const bits=s0.length*8;w.push(Math.floor(bits/4294967296)|0);w.push(bits|0);
  const rr=(v,a)=>(v>>>a)|(v<<(32-a));
  for(let j=0;j<w.length;j+=16){
    const W=w.slice(j,j+16);let [a,b,c,d,e,f,g,h]=H;
    for(let i=0;i<64;i++){
      if(i>=16){const x=W[i-15],y=W[i-2];W[i]=(W[i-16]+(rr(x,7)^rr(x,18)^(x>>>3))+W[i-7]+(rr(y,17)^rr(y,19)^(y>>>10)))|0}
      const t1=(h+(rr(e,6)^rr(e,11)^rr(e,25))+((e&f)^(~e&g))+K[i]+(W[i]|0))|0;
      const t2=((rr(a,2)^rr(a,13)^rr(a,22))+((a&b)^(a&c)^(b&c)))|0;
      h=g;g=f;f=e;e=(d+t1)|0;d=c;c=b;b=a;a=(t1+t2)|0;
    }
    H[0]=(H[0]+a)|0;H[1]=(H[1]+b)|0;H[2]=(H[2]+c)|0;H[3]=(H[3]+d)|0;H[4]=(H[4]+e)|0;H[5]=(H[5]+f)|0;H[6]=(H[6]+g)|0;H[7]=(H[7]+h)|0;
  }
  return H.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('');
}

// ---------- helpers ----------
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtN=n=>Number(n).toLocaleString('en-IN');
const pad=n=>String(n).padStart(2,'0');
const fmtT=ts=>{const d=new Date(ts);return pad(d.getHours())+':'+pad(d.getMinutes())};
const fmtTs=ts=>{const d=new Date(ts);return d.toLocaleDateString('en-GB',{day:'2-digit',month:'short'})+' '+fmtT(ts)};
const fmtD=ts=>new Date(ts).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'});
const HOUR=3600e3,DAY=24*HOUR;
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const uid=p=>p+Math.random().toString(36).slice(2,7).toUpperCase();
function hash01(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0)/4294967296}
const inr=n=>n>=1e7?'Rs '+(n/1e7).toFixed(2)+' cr':'Rs '+(n/1e5).toFixed(1)+' lakh';

const HI={treat:'निदान और उपचार',emerg:'चिकित्सा आपातकाल',claim:'बीमा दावे',report:'व्हाट्सऐप / एसएमएस पर रिपोर्ट',abdm:'मेरे ABHA से रिकॉर्ड जोड़ें',mlc:'मेडिको-लीगल प्रकटीकरण',ops:'बैकअप और आईटी संचालन',mkt:'ऑफ़र और स्वास्थ्य शिविर',research:'पहचान-रहित अनुसंधान',test:'जाँच और रिपोर्टिंग',referral:'मेरे डॉक्टर के साथ साझा करें',home:'घर से सैंपल संग्रह',corp:'नियोक्ता को फिटनेस सारांश',insights:'डेटा की बिक्री',scan:'इमेजिंग और रिपोर्टिंग',telerad:'दूरस्थ रेडियोलॉजी रिपोर्टिंग',pcpndt:'PCPNDT वैधानिक रिकॉर्ड',ai:'AI द्वारा जाँच / प्रशिक्षण',teach:'शिक्षण और सम्मेलन',preauth:'कैशलेस पूर्व-अनुमोदन',invest:'दावा जाँच',support:'दावा स्थिति अपडेट',analytics:'विश्लेषण हेतु साझा करना',uw:'अंडरराइटिंग',renewal:'नवीनीकरण अनुस्मारक',reins:'पुनर्बीमा',reg:'नियामक रिपोर्टिंग',wellness:'वेलनेस कार्यक्रम',xsell:'साझेदार ऑफ़र',dispense:'दवा वितरण',h1:'शेड्यूल H1 रजिस्टर',pay:'भुगतान',delivery:'होम डिलीवरी',refill:'रीफ़िल अनुस्मारक',loyalty:'लॉयल्टी कार्यक्रम',account:'खाता और स्वास्थ्य रिकॉर्ड',consult:'टेलीकंसल्टेशन',orders:'लैब और दवा ऑर्डर',remind:'अनुस्मारक',ads:'विश्लेषण और विज्ञापन',leads:'बीमा लीड साझा करना'};

// ---------- constants ----------
const STAGES=['Assess','Govern','Implement','Train','Operate & prove'];
const STAGE_VIEW=['assess','policies','implement','training','flows'];
const MODS={gov:['Policies & governance','policies'],disc:['Data discovery & flows','flows'],vend:['Vendor oversight','vendors'],cons:['Consent & notice','consent'],
  sec:['Security controls','security'],rights:['Data Principal rights','rights'],breach:['Breach response','breach'],train:['Awareness & training','training'],evid:['Evidence & audit','evidence']};
const EGRESS=c=>['marketing','research','commercial'].includes(c);
const RATE={clinical:.92,payment:.8,communication:.75,operations:.9,legal:1,marketing:.35,research:.3,commercial:.1};
const SEVW={H:3,M:2,L:1};
const ANSV={yes:1,partial:.5,no:0};
const KIND={proc:'Data Processor',fid:'Independent Fiduciary',public:'Public health rail',authority:'Authority',third:'Third party'};

// ---------- state ----------
let S;
const KEY='enira-working-model-v5';
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function load(){try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&x.v===5)return x}catch(e){}return null}
function fresh(){return {v:5,j:'in',cid:null,view:'console',c:{}}}

const cfg=id=>CLIENTS.find(c=>c.id===(id||S.cid));
function R(id){id=id||S.cid;if(!S.c[id])S.c[id]=seedClient(id);return S.c[id]}

function applicable(id){id=id||S.cid;return GAPS.filter(g=>g.types==='*'||g.types.split(',').includes(id))}
function polsFor(id){const set=[];for(const g of applicable(id))if(!set.includes(g.pol))set.push(g.pol);return set}

function seedClient(id){
  const C=cfg(id),now=Date.now();
  const r={answers:{},assessSigned:C.assessSigned,pol:{},train:{},processors:[],ledger:[],events:[],requests:[],incidents:[],evidence:[],
    discovered:false,shadowFixed:false,conn:{},noticeLangs:['en'],noticeVer:2,people:[],tamper:null,purposeExpiry:false,reqSeq:2000};
  // answers from maturity, deterministic
  for(const g of applicable(id)){
    const h=hash01(id+'|'+g.id),m=C.maturity;
    r.answers[g.id]=h<m?'yes':h<m+.24?'partial':'no';
  }
  Object.assign(r.answers,{'INV-01':'partial','INV-04':'no','NOT-03':id==='ins'?'yes':'no','GOV-07':'no'});
  for(const f of C.flows)if(f.issue&&r.answers[f.issue.gap])r.answers[f.issue.gap]=f.issue.lvl==='bad'?'no':'partial';
  // processors
  r.processors=C.processors.map(p=>({...p,exp:p.exp!=null?now+p.exp*DAY:null}));
  const v=r.processors.filter(p=>p.contract==='valid').length;
  r.answers['VEN-02']=v===r.processors.length?'yes':v?'partial':'no';
  for(const s of C.systems)r.conn[s.id]=s.conn;
  // policies
  if(r.assessSigned){for(const p of polsFor(id))r.pol[p]='draft';for(const p of C.polReview)r.pol[p]='review';
    const pub=C.polAll?polsFor(id).filter(p=>!C.polReview.includes(p)):C.polPublished;
    for(const p of pub){r.pol[p]='published';for(const g of applicable(id))if(g.pol===p&&r.answers[g.id]==='no')r.answers[g.id]='partial'}}
  r.baseline=applicable(id).filter(g=>r.answers[g.id]!=='yes').map(g=>g.id);
  // training
  for(const [t,n,d] of C.roles)r.train[t]={n,done:d};
  // people & consents
  C.people.forEach((ix,i)=>{const [name,age,guardian]=PEOPLE_POOL[ix];r.people.push({id:id.toUpperCase()+'-'+(1001+i),name,age,guardian})});
  let t=now-45*DAY;
  for(const p of r.people){t+=Math.random()*4*DAY;
    for(const pu of C.purposes.filter(x=>x.basis==='consent')){
      if(p.age<18&&EGRESS(pu.cat))continue;
      if(hash01(id+p.id+pu.id)<RATE[pu.cat])appendLedger(r,{ts:t+Math.random()*HOUR,pid:p.id,purpose:pu.id,action:'granted',channel:rnd(['Counter tablet','WhatsApp link','App','Kiosk']),lang:rnd(['en','en','hi']),nv:1});
    }}
  // requests
  for(const [type,ago,step,channel,detail] of C.requests){r.requests.push({id:'DPR-'+(++r.reqSeq),type,pid:rnd(r.people).id,opened:now-ago*DAY,status:'open',step,channel,detail})}
  return r;
}
function seedEvents(id){
  const C=cfg(id),r=R(id);if(r.events.length)return;
  const outs=C.flows.filter(f=>isRecipient(C,f.t)&&!f.count);
  let et=Date.now()-7*HOUR;
  for(let i=0;i<16;i++){et+=HOUR*0.4*Math.random()+HOUR*.15;fireFlow(id,rnd(outs),{ts:et,silent:true})}
  fireRole(id,{ts:et-2*HOUR,silent:true});
}

// ---------- ledger ----------
function appendLedger(r,e){
  const prev=r.ledger.length?r.ledger[r.ledger.length-1].hash:'0'.repeat(64);
  const seq=r.ledger.length+1;
  r.ledger.push({seq,...e,prev,hash:sha256(`${seq}|${e.ts}|${e.pid}|${e.purpose}|${e.action}|nv${e.nv}|${e.channel}|${e.lang}|${prev}`)});
}
function verifyLedger(r){
  r=r||R();let prev='0'.repeat(64);
  for(const e of r.ledger){if(e.prev!==prev||sha256(`${e.seq}|${e.ts}|${e.pid}|${e.purpose}|${e.action}|nv${e.nv}|${e.channel}|${e.lang}|${e.prev}`)!==e.hash)return {ok:false,at:e.seq};prev=e.hash}
  return {ok:true,head:prev};
}
function consentState(pid,purpose,r){r=r||R();let s=null;for(const e of r.ledger)if(e.pid===pid&&e.purpose===purpose)s=e.action;return s}
const person=(pid,r)=>(r||R()).people.find(p=>p.id===pid);
function coverage(puId,id){const r=R(id),ps=r.people.filter(p=>p.age>=18||!EGRESS(purposeOf(puId,id).cat));if(!ps.length)return 0;return ps.filter(p=>consentState(p.id,puId,r)==='granted').length/ps.length}

// ---------- gaps, scoring, journey ----------
const ans=(g,id)=>R(id).answers[g]||null;
function setAns(gid,val,why,id){
  id=id||S.cid;const r=R(id);if(!(gid in r.answers))return false;
  const cur=r.answers[gid];if(ANSV[val]<=ANSV[cur])return false;
  r.answers[gid]=val;logEv(id,'control',`${gid} → ${val==='yes'?'Met':'Partial'}`,why||'');return true;
}
function score(id){let a=0,b=0;for(const g of applicable(id)){const w=SEVW[g.sev];b+=w;a+=w*ANSV[ans(g.id,id)||'no']}return Math.round(100*a/b)}
function gapCounts(id){const o={H:0,M:0,L:0,open:0,met:0,partial:0,total:0};for(const g of applicable(id)){o.total++;const a=ans(g.id,id);if(a==='yes')o.met++;else{o.open++;o[g.sev]++;if(a==='partial')o.partial++}}return o}
function trainPct(id){const t=R(id).train;let n=0,d=0;for(const k in t){n+=t[k].n;d+=t[k].done}return n?d/n:0}
function polStats(id){const r=R(id),all=polsFor(id);return {all:all.length,published:all.filter(p=>r.pol[p]==='published').length,generated:Object.keys(r.pol).length}}
function stage(id){
  const r=R(id);if(!r.assessSigned)return 0;
  const ps=polStats(id);if(ps.published/ps.all<.7)return 1;
  const gc=gapCounts(id);if(gc.met/gc.total<.75)return 2;
  if(trainPct(id)<.8)return 3;return 4;
}
function tasksFor(id){
  const r=R(id);
  const base=new Set(r.baseline||[]);
  return applicable(id).filter(g=>ans(g.id,id)!=='yes'||base.has(g.id)).map(g=>({g,phase:g.sev==='H'?1:g.sev==='M'?2:3,done:ans(g.id,id)==='yes',blocked:r.pol[g.pol]!=='published'}));
}

// ---------- data-flow model ----------
function nodeOf(nid,id){const C=cfg(id);return C.sources.find(x=>x.id===nid)||C.systems.find(x=>x.id===nid)||C.recipients.find(x=>x.id===nid)||(C.shadow.id===nid?{...C.shadow,shadow:true}:null)}
const isSource=(C,n)=>C.sources.some(x=>x.id===n);
const isRecipient=(C,n)=>C.recipients.some(x=>x.id===n);
function purposeOf(pid,id){return cfg(id).purposes.find(p=>p.id===pid)||{id:pid,name:pid,cat:'operations',basis:'legit'}}
function procOf(rec,id){return rec&&rec.proc?R(id).processors.find(p=>p.id===rec.proc):null}
function visibleFlows(id){const C=cfg(id),r=R(id);const f=[...C.flows];if(r.discovered&&!r.shadowFixed)f.push({f:C.shadow.from,t:C.shadow.id,p:'ops',label:'Unmanaged copy discovered',shadow:true});return f}

function flowChecks(f,id){
  id=id||S.cid;const C=cfg(id),pu=purposeOf(f.p,id),out=[];
  const clinical=!EGRESS(pu.cat);
  if(isSource(C,f.f)){
    if(ans('NOT-01',id)!=='yes')out.push({lvl:'warn',text:'Collected without an itemised, purpose-specific notice.',cite:'DPDP S.5; Rule 3',gap:'NOT-01'});
    if(pu.basis==='consent'&&ans('CON-01',id)!=='yes')out.push({lvl:'warn',text:'Consent is bundled into a single form, not taken per purpose.',cite:'DPDP S.6(1)',gap:'CON-01'});
  }
  const rec=C.recipients.find(x=>x.id===f.t);
  if(rec){
    const pr=procOf(rec,id);
    if(pr&&pr.contract!=='valid')out.push({lvl:clinical?'warn':'bad',text:`${pr.name}: Data Processor contract ${pr.contract==='pending'?'sent, not yet signed':pr.contract}.`,cite:'DPDP S.8(2)',gap:'VEN-02'});
    if(pr&&!/India/.test(pr.loc))out.push({lvl:ans('XBR-01',id)==='yes'?'info':'warn',text:`Cross-border transfer to ${pr.loc}${ans('XBR-01',id)==='yes'?' (assessed).':' not yet assessed.'}`,cite:'DPDP S.16',gap:'XBR-01'});
    if(EGRESS(pu.cat)){
      const cov=Math.round(100*coverage(f.p,id));
      const gate=pu.cat==='marketing'?'CON-06':'CON-07';
      if(rec.kind==='third')out.push({lvl:'bad',text:`Personal data passed to a third party for its own ${pu.cat} use. Only ${cov}% of ${C.principals.toLowerCase()} consented.`,cite:'DPDP S.6',gap:gate});
      else out.push({lvl:ans(gate,id)==='yes'?'info':'bad',text:ans(gate,id)==='yes'?`Rules engine releases only the ${cov}% of records with consent.`:`No consent gate: ${100-cov}% of records lack consent for "${pu.name}".`,cite:'DPDP S.6',gap:gate});
    }
  }
  if(f.issue&&ans(f.issue.gap,id)!=='yes')out.push(f.issue);
  if(f.shadow)out.push({lvl:'bad',text:C.shadow.text,cite:'DPDP S.8(5); Rule 6',gap:'INV-04'});
  return out;
}
function worst(checks){let w='ok';for(const c of checks){if(c.lvl==='bad')return 'bad';if(c.lvl==='warn')w='warn'}return w}
function allFlags(id){
  id=id||S.cid;const C=cfg(id),r=R(id),list=[];
  for(const f of visibleFlows(id))for(const c of flowChecks(f,id))if(c.lvl==='warn'||c.lvl==='bad')list.push({...c,f});
  if(r.discovered&&!r.shadowFixed){}
  for(const s of C.systems)if(r.conn[s.id]==='none')list.push({lvl:'warn',text:`${s.name}: no access-log connector. Access to this system is invisible.`,cite:'DPDP Rule 6(1)(c)',gap:'SEC-03',sys:s.id});
  return list;
}

// ---------- rules engine (per event) ----------
function evaluate(ev,id){
  id=id||S.cid;const C=cfg(id),r=R(id),f=ev.flow;
  const pu=purposeOf(f.p,id),pt=ev.pid?person(ev.pid,r):null;
  const clinical=!EGRESS(pu.cat),checks=[];
  if(pu.basis==='legit')checks.push({lvl:'ok',text:`Legitimate use: ${pu.name.toLowerCase()}. Consent not required.`,cite:pu.cite});
  else if(ev.count){
    const ok=Math.round(ev.count*coverage(f.p,id));
    if(ok<ev.count){
      if(clinical)checks.push({lvl:'warn',text:`${fmtN(ev.count-ok)} of ${fmtN(ev.count)} records lack consent for "${pu.name}". Clinical path: observed and flagged.`,cite:'DPDP S.6'});
      else checks.push({lvl:'bad',text:`${fmtN(ev.count-ok)} of ${fmtN(ev.count)} records have no consent for "${pu.name}". Egress blocked; ${fmtN(ok)} consented records may be released.`,cite:'DPDP S.6'});
    }else checks.push({lvl:'ok',text:`All ${fmtN(ev.count)} records carry consent.`,cite:'DPDP S.6'});
  }else if(pt){
    const c=consentState(pt.id,pu.id,r);
    if(c==='granted'){const last=[...r.ledger].reverse().find(e=>e.pid===pt.id&&e.purpose===pu.id);checks.push({lvl:'ok',text:`Valid consent on ledger (#${last.seq}, ${fmtD(last.ts)}, notice v${last.nv}).`,cite:'DPDP S.6'})}
    else{const why=c==='withdrawn'?'Consent was withdrawn':'No consent recorded';
      if(clinical)checks.push({lvl:'warn',text:`${why} for "${pu.name}". Clinical path: allowed, recorded and flagged for follow-up.`,cite:'DPDP S.6'});
      else checks.push({lvl:'bad',text:`${why} for "${pu.name}". Egress blocked.`,cite:'DPDP S.6'})}
  }
  if(pt&&pt.age<18&&pu.basis==='consent'){
    if(EGRESS(pu.cat))checks.push({lvl:'bad',text:`Data Principal is ${pt.age}. Tracking and targeted advertising of children is prohibited.`,cite:'DPDP S.9(3)'});
    else if(pt.guardian)checks.push({lvl:'ok',text:`Minor (${pt.age}). Verifiable consent from ${pt.guardian}.`,cite:'DPDP S.9; Rule 10'});
  }
  for(const c of flowChecks(f,id))if(!(c.gap==='CON-06'||c.gap==='CON-07')||!ev.count)checks.push(c);
  if(ev.role)checks.push({lvl:'warn',text:`${ev.role} opened ${ev.sensitive}. Access outside role, logged for DPO review.`,cite:'DPDP Rule 6(1)(b)'});
  if(ev.anomaly)checks.push({lvl:'bad',text:ev.anomaly,cite:'DPDP Rule 6(1)(d)'});
  checks.push({lvl:'info',text:'Access record written to the evidence store (retained one year).',cite:'DPDP Rule 6(1)(e)'});
  let w=worst(checks),decision=w==='ok'?'allowed':w==='warn'?'flagged':'blocked';
  if(decision==='blocked'&&clinical)decision='flagged';
  if(ev.anomaly)decision='flagged';
  return {decision,checks,clinical};
}
function pushEvent(id,ev,silent){
  Object.assign(ev,evaluate(ev,id));const r=R(id);
  r.events.unshift(ev);if(r.events.length>250)r.events.pop();
  if(!silent){save();if(typeof onEvent==='function')onEvent(ev,id)}
  return ev;
}
function fireFlow(id,f,opt={}){
  const C=cfg(id),r=R(id),pu=purposeOf(f.p,id);
  let pid=null;
  if(!f.count&&pu.cat!=='operations'&&pu.cat!=='legal'||(!f.count&&pu.basis==='consent')){
    let pool=r.people;
    if(opt.missing){const m=pool.filter(p=>consentState(p.id,f.p,r)!=='granted'&&p.age>=18);if(m.length)pool=m}
    pid=opt.pid||rnd(pool).id;
  }
  return pushEvent(id,{id:uid('EV-'),ts:opt.ts||Date.now(),flow:f,label:f.label||purposeOf(f.p,id).name,actor:opt.actor||'System',pid,count:f.count||0},opt.silent);
}
function fireRole(id,opt={}){
  const C=cfg(id),r=R(id),ro=C.role;
  const f={f:ro.sys,t:ro.sys,p:C.purposes[0].id};
  return pushEvent(id,{id:uid('EV-'),ts:opt.ts||Date.now(),flow:f,label:ro.label,actor:ro.actor,role:ro.role,sensitive:ro.sensitive,pid:rnd(r.people.filter(p=>p.age>=18)).id},opt.silent);
}
function fireAnomaly(id){
  const C=cfg(id),a=C.anomaly;
  const f={f:a.sys,t:a.sys,p:'ops'};
  return pushEvent(id,{id:uid('EV-'),ts:Date.now(),flow:f,label:a.label,actor:a.actor,count:0,bulkN:a.count,anomaly:`${fmtN(a.count)} records moved by ${a.actor}, about 40× its 30-day baseline, outside working hours. Potential personal data breach.`},false);
}

// ---------- breach clocks ----------
function clocksFor(inc){
  const d=inc.detected,D=inc.done;
  if(S.j==='eu')return [
    {k:'nis2ew',t:'NIS2 early warning to CSIRT',due:d+24*HOUR,cite:'NIS2 Art 23(4)(a)'},
    {k:'gdpr',t:'Notify supervisory authority',due:d+72*HOUR,cite:'GDPR Art 33'},
    {k:'nis2n',t:'NIS2 incident notification',due:d+72*HOUR,cite:'NIS2 Art 23(4)(b)'},
    {k:'subj',t:'Inform affected people',due:d+72*HOUR,cite:'GDPR Art 34',soft:'without undue delay'}].map(c=>({...c,done:D[c.k]}));
  return [
    {k:'certin',t:'Report to CERT-In',due:d+6*HOUR,cite:'CERT-In Directions 2022'},
    {k:'board',t:'Intimate Data Protection Board',due:d+24*HOUR,cite:'DPDP Rule 7(1)',soft:'without delay'},
    {k:'dp',t:'Intimate affected people',due:d+24*HOUR,cite:'DPDP Rule 7(1)',soft:'without delay'},
    {k:'report',t:'Detailed report to the Board',due:d+72*HOUR,cite:'DPDP Rule 7(2)'}].map(c=>({...c,done:D[c.k]}));
}
function logEv(id,kind,title,detail){R(id).evidence.unshift({ts:Date.now(),kind,title,detail})}
const RT={
  access:{name:'Access',gap:'RGT-01',cite:'DPDP S.11',steps:['Verify identity','Locate data across systems','Compile summary of processing and sharing','Deliver to Data Principal']},
  correction:{name:'Correction',gap:'RGT-02',cite:'DPDP S.12',steps:['Verify identity','Locate record','Correct in source system','Notify recipients','Confirm to Data Principal']},
  erasure:{name:'Erasure',gap:'RGT-03',cite:'DPDP S.12(3)',steps:['Verify identity','Locate data across systems','Apply statutory retention holds','Erase & withdraw consents','Notify processors','Confirm with erasure certificate']},
  grievance:{name:'Grievance',gap:'RGT-04',cite:'DPDP S.13',steps:['Acknowledge','Investigate','Remediate','Respond with outcome']},
  nomination:{name:'Nomination',gap:'RGT-05',cite:'DPDP S.14',steps:['Verify identity','Record nominee','Confirm']}
};
const reqDue=r=>r.opened+30*DAY;
function daysTo(){const t=S.j==='eu'?new Date('2027-03-26'):new Date('2027-05-13');return Math.max(0,Math.ceil((t-Date.now())/DAY))}
