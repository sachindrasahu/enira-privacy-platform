/* Enira working model — screens, part 1: shell, console, libraries, client home, services. */

// ---------- UI state (not persisted) ----------
let UI={cat:null,gapsOnly:false,pol:null,implMod:'all',trainMod:null,lesson:0,quiz:null,selFlow:null,selNode:null,evOpen:null,evFilter:'all',rSel:null,cPid:'NEW',cLang:'en',cChoices:null,lib:{type:'all',cat:'all',sev:'all',q:''}};
let liveTimer=null;

// ---------- shared bits ----------
const pill=(cls,t)=>`<span class="pill ${cls}">${esc(t)}</span>`;
const decPill=d=>d==='allowed'?pill('ok','Allowed'):d==='flagged'?pill('warn','Flagged'):pill('bad','Blocked');
const ansPill=a=>a==='yes'?pill('ok','Met'):a==='partial'?pill('warn','Partial'):pill('bad','Gap');
const sevPill=s=>s==='H'?pill('bad','High'):s==='M'?pill('warn','Medium'):pill('mute','Low');
const citeOf=g=>S.j==='eu'?CATS[g.cat].eu:g.cite;
function phead(eye,title,p,right=''){return `<div class="phead"><div style="flex:1"><div class="eyebrow">${eye}</div><h1>${title}</h1><p>${p}</p></div>${right}</div>`}
function toast(cls,title,body){
  const t=document.createElement('div');t.className='toast '+cls;t.innerHTML=`<b>${esc(title)}</b>${esc(body||'')}`;
  $('#toasts').appendChild(t);setTimeout(()=>t.remove(),4200);
  while($('#toasts').children.length>3)$('#toasts').firstChild.remove();
}
function modal(html){$('#modalBody').innerHTML=html;$('#modal').classList.add('on')}
function closeModal(){$('#modal').classList.remove('on')}
function donut(v,label,size=150){
  const r=size*.41,c=2*Math.PI*r,col=v>=80?'#059669':v>=60?'#0d9488':v>=40?'#d97706':'#dc2626';
  return `<div class="donut" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="#edf1f6" stroke-width="${size*.09}"/>
  <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${col}" stroke-width="${size*.09}" stroke-linecap="round" stroke-dasharray="${c*v/100} ${c}" transform="rotate(-90 ${size/2} ${size/2})" style="transition:stroke-dasharray .8s"/></svg>
  <div class="c"><div><b style="font-size:${size*.22}px">${v}%</b><span>${label||''}</span></div></div></div>`;
}
const bar=(pct,col)=>`<div class="bar"><i style="width:${Math.round(pct*100)}%;${col?'background:'+col:''}"></i></div>`;
const modLink=m=>`<button class="btn sm" onclick="go('${MODS[m][1]}')">${MODS[m][0]} →</button>`;

// ---------- navigation ----------
function toConsole(){setLive(false);S.cid=null;S.view='console';save();render();scrollTo(0,0)}
function openClient(id,view){
  setLive(false);S.cid=id;S.view=view||'home';R(id);seedEvents(id);
  UI={...UI,cat:null,pol:null,trainMod:null,quiz:null,selFlow:null,selNode:null,evOpen:null,rSel:null,cPid:'NEW',cChoices:null};
  save();render();scrollTo(0,0);
}
function go(v){S.view=v;save();render();scrollTo(0,0)}

function renderNav(){
  let h='';
  if(!S.cid){
    h+=`<div class="navgrp">Enira master access</div><button class="${S.view==='console'?'on':''}" onclick="go('console')"><span class="ic">◎</span>Console</button>`;
    h+=`<div class="navgrp">Client workspaces</div>`;
    for(const C of CLIENTS)h+=`<button onclick="openClient('${C.id}')"><span class="ic">${C.icon}</span>${C.type}</button>`;
    h+=`<div class="navgrp">Libraries</div>
      <button class="${S.view==='gaplib'?'on':''}" onclick="go('gaplib')"><span class="ic">☰</span>Gap library <span class="badge" style="background:#13315c">${GAPS.length}</span></button>
      <button class="${S.view==='pollib'?'on':''}" onclick="go('pollib')"><span class="ic">§</span>Policy templates</button>
      <button class="${S.view==='trainlib'?'on':''}" onclick="go('trainlib')"><span class="ic">🎓</span>Training modules</button>`;
  }else{
    const C=cfg(),r=R(),st=stage(S.cid);
    const b={rights:r.requests.filter(x=>x.status==='open').length,breach:r.incidents.filter(i=>!i.closed).length,flows:allFlags().length};
    const item=(v,n,name,tag)=>`<button data-v="${v}" class="${S.view===v?'on':''}" onclick="go('${v}')"><span class="num">${n}</span>${name}${tag||''}${b[v]?`<span class="badge">${b[v]}</span>`:''}${v==='security'&&liveTimer?'<span style="margin-left:auto;color:#5eead4;font-size:10px">● LIVE</span>':''}</button>`;
    const dot=i=>i<st?'<span style="margin-left:auto;color:#34d399">✓</span>':i===st?'<span style="margin-left:auto;color:#5eead4;font-size:10px">NOW</span>':'';
    h+=`<button class="back" onclick="toConsole()"><span class="ic">←</span>Enira console</button>
      <div class="navgrp">${C.icon} ${esc(C.type)}</div>${item('home','','Client home')}
      <div class="navgrp">Services</div>
      ${item('assess','1','Gap assessment',dot(0))}${item('policies','2','Policies & governance',dot(1))}${item('implement','3','Implementation roadmap',dot(2))}${item('training','4','Awareness & training',dot(3))}
      <div class="navgrp">Products</div>
      ${item('flows','01','Data discovery & flows')}${item('vendors','02','Vendor oversight')}${item('consent','03','Consent & notice')}${item('security','04','Security controls')}${item('rights','05','Data Principal rights')}
      <div class="navgrp">Prove</div>${item('breach','','Breach response')}${item('evidence','','Evidence & audit pack')}`;
  }
  $('#nav').innerHTML=h;
  if(innerWidth<=820){const on=document.querySelector('#nav .on');if(on)$('#nav').scrollLeft=on.offsetLeft-60}
}
function renderTop(){
  const jur=`<div class="seg" id="juris"><button class="${S.j==='in'?'on':''}" onclick="setJ('in')">India · DPDP</button><button class="${S.j==='eu'?'on':''}" onclick="setJ('eu')">EU · GDPR / EHDS / NIS2</button></div>
    <span class="chip red">${S.j==='eu'?'EHDS applies in ':'DPDP full compliance in '}${daysTo()} days</span><button class="btn pri" onclick="startTour()">▶ Guided demo</button>`;
  if(!S.cid){$('#top').innerHTML=`<span class="mbadge">● Enira master access</span><div class="org"><div><b>Enira Console</b><span>7 client types · ${GAPS.length} controls · 5 products · 4 services</span></div></div><div class="sp"></div>${jur}`;return}
  const C=cfg();
  $('#top').innerHTML=`<span class="mbadge" title="Enira master access">● Master</span><div class="org"><div class="av" style="background:${C.color}1a;color:${C.color}">${C.icon}</div><div><b>${esc(C.name)}</b><span>${esc(C.type)} · ${esc(C.place)} · ${esc(C.scale)}</span></div></div>
    <select onchange="openClient(this.value,S.view)" title="Switch client" style="margin-left:8px">${CLIENTS.map(c=>`<option value="${c.id}" ${c.id===S.cid?'selected':''}>${c.icon} ${c.type}</option>`).join('')}</select><div class="sp"></div>${jur}`;
}
function setJ(j){S.j=j;save();render();toast('ok',j==='eu'?'EU rules loaded':'India rules loaded',j==='eu'?'GDPR, EHDS and NIS2 citations and clocks':'DPDP Act 2023, DPDP Rules 2025, CERT-In and sector rules')}

const VIEWS=()=>({console:vConsole,gaplib:vGapLib,pollib:vPolLib,trainlib:vTrainLib,home:vHome,assess:vAssess,policies:vPolicies,implement:vImplement,training:vTraining,
  flows:vFlows,vendors:vVendors,consent:vConsent,security:vSecurity,rights:vRights,breach:vBreach,evidence:vEvidence});
function render(){
  if(S.cid&&!VIEWS()[S.view])S.view='home';
  if(!S.cid&&!['console','gaplib','pollib','trainlib'].includes(S.view))S.view='console';
  renderNav();renderTop();
  const feed=document.querySelector('.feed'),sc=feed?feed.scrollTop:0;
  $('#view').innerHTML=VIEWS()[S.view]();
  const f2=document.querySelector('.feed');if(f2&&sc)f2.scrollTop=sc;
  if(TOUR.on)spot(TOURS[TOUR.i].spot);
}

// ================= CONSOLE =================
function vConsole(){
  const rows=CLIENTS.map(C=>{R(C.id);return {C,st:stage(C.id),sc:score(C.id),gc:gapCounts(C.id),fl:allFlags(C.id).length,tr:trainPct(C.id)}});
  const arr=rows.filter(x=>x.st>=2).reduce((a,x)=>a+x.C.price,0),pipe=rows.filter(x=>x.st<2).reduce((a,x)=>a+x.C.price,0);
  const avg=Math.round(rows.reduce((a,x)=>a+x.sc,0)/rows.length);
  return `<div class="banner"><div><h2>Enira master console</h2><p>Every client starts with services — a gap assessment, policies, an implementation roadmap and training — and then runs on the five products. Open any workspace to walk its full journey, including how its data comes in and goes out.</p></div>
    <div class="flex"><button class="btn pri" onclick="startTour()">▶ Run the guided demo</button></div></div>
  <div class="grid g4" style="margin-bottom:16px">
    <div class="card kpi"><div class="l">Client types live in the model</div><div class="v">7</div><div class="d">From the healthcare data ecosystem</div></div>
    <div class="card kpi"><div class="l">Platform ARR (clients past governance)</div><div class="v">${inr(arr)}</div><div class="d">${inr(pipe)} in services-stage pipeline</div></div>
    <div class="card kpi"><div class="l">Average readiness</div><div class="v">${avg}%</div><div class="d">Scored on ${GAPS.length}-control library</div></div>
    <div class="card kpi"><div class="l">Open flags across clients</div><div class="v" style="color:var(--red)">${rows.reduce((a,x)=>a+x.fl,0)}</div><div class="d">Out-of-place or unpermitted data flows</div></div>
  </div>
  <div class="card" style="margin-bottom:16px"><div class="ch"><div><h3>Where each client is in the journey</h3><div class="sub">Services open the door, the platform subscription carries the account</div></div></div>
    <div class="funnel">${STAGES.map((s,i)=>`<div style="${i===4?'background:var(--greenbg)':''}"><span class="small" style="font-weight:700;color:var(--teal)">${i<4?'SERVICE '+(i+1):'PRODUCTS'}</span><b>${rows.filter(x=>x.st===i).length}</b><span>${s}</span><div style="margin-top:4px">${rows.filter(x=>x.st===i).map(x=>`<span title="${esc(x.C.name)}" style="cursor:pointer" onclick="openClient('${x.C.id}')">${x.C.icon}</span>`).join(' ')}</div></div>`).join('')}</div>
  </div>
  <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(300px,1fr))" id="clientGrid">
  ${rows.map(({C,st,sc,gc,fl,tr})=>`<div class="clientcard" onclick="openClient('${C.id}')">
    <div class="hd"><div class="em" style="background:${C.color}1a">${C.icon}</div><div style="flex:1;min-width:0"><div class="ty" style="color:${C.color}">${esc(C.type)}</div><b class="nm">${esc(C.name)}</b><div class="meta">${esc(C.ecosystem)}</div></div></div>
    <div class="meta">${esc(C.place)} · ${esc(C.scale)}</div>
    <div class="flex"><span class="small" style="flex:1">Readiness <b>${sc}%</b></span>${pill(st===4?'ok':st>=2?'info':'warn',STAGES[st])}</div>${bar(sc/100)}
    <div class="minis"><div><b class="sevH">${gc.H}</b><span>high gaps open</span></div><div><b style="color:${fl?'var(--red)':'var(--green)'}">${fl}</b><span>flow flags</span></div><div><b>${Math.round(tr*100)}%</b><span>staff trained</span></div></div>
    <div class="flex small"><span class="muted" style="flex:1">${inr(C.price)}/yr · ${esc(C.priceNote)}</span><span style="color:var(--teal);font-weight:600">Open →</span></div>
  </div>`).join('')}</div>
  <div class="card" style="margin-top:16px"><h3>One engagement, start to finish</h3><div class="sub">The same path for all seven client types; only the systems, flows and sector rules change</div>
    <div class="trace">${[['Assess','Gap assessment against '+GAPS.length+' controls'],['Govern','Policies generated from the gaps'],['Implement','Roadmap of tasks to 13 May 2027'],['Train','Role modules with quizzes'],['Operate','5 products run the controls'],['Prove','Evidence & audit pack']].map(x=>`<div><div class="k">${x[0]}</div><p>${x[1]}</p></div>`).join('')}</div></div>`;
}
function vGapLib(){
  const L=UI.lib;
  const list=GAPS.filter(g=>(L.type==='all'||g.types==='*'||g.types.split(',').includes(L.type))&&(L.cat==='all'||g.cat===L.cat)&&(L.sev==='all'||g.sev===L.sev)&&(!L.q||(g.q+g.id+g.cite).toLowerCase().includes(L.q.toLowerCase())));
  const typeIcons=g=>g.types==='*'?'<span class="tag">All 7</span>':g.types.split(',').map(t=>CLIENTS.find(c=>c.id===t).icon).join(' ');
  return phead('Libraries · Gap library',`${GAPS.length} controls across ${Object.keys(CATS).length} categories`,'Every gap assessment is drawn from this library. Each control is tied to a citation, a policy, an implementation task, a product module and a training module — so one gap travels the whole journey.')+
  `<div class="card"><div class="lib-filter">
    <select onchange="UI.lib.type=this.value;render()"><option value="all">All client types</option>${CLIENTS.map(c=>`<option value="${c.id}" ${L.type===c.id?'selected':''}>${c.icon} ${c.type}</option>`).join('')}</select>
    <select onchange="UI.lib.cat=this.value;render()"><option value="all">All categories</option>${Object.entries(CATS).map(([k,c])=>`<option value="${k}" ${L.cat===k?'selected':''}>${c.name}</option>`).join('')}</select>
    <select onchange="UI.lib.sev=this.value;render()"><option value="all">All severities</option><option value="H" ${L.sev==='H'?'selected':''}>High</option><option value="M" ${L.sev==='M'?'selected':''}>Medium</option><option value="L" ${L.sev==='L'?'selected':''}>Low</option></select>
    <input type="text" placeholder="Search controls or citations" value="${esc(L.q)}" onchange="UI.lib.q=this.value;render()" style="min-width:240px">
    <span class="muted small" style="margin-left:auto">${list.length} controls shown</span></div>
  <div style="overflow:auto"><table><thead><tr><th>ID</th><th>Control</th><th>Category</th><th>Severity</th><th>Applies to</th><th>Citation</th><th>Product</th></tr></thead><tbody>
  ${list.map(g=>`<tr><td class="mono small">${g.id}</td><td style="min-width:320px">${esc(g.q)}<div class="small muted" style="margin-top:2px">Task: ${esc(g.fix)}</div></td><td class="small">${CATS[g.cat].name}</td><td>${sevPill(g.sev)}</td><td style="white-space:nowrap">${typeIcons(g)}</td><td><span class="cite">${esc(citeOf(g))}</span></td><td class="small">${MODS[g.mod][0]}</td></tr>`).join('')}
  </tbody></table></div><p class="small muted">Citations are indicative and are confirmed by the client's counsel during policy review.</p></div>`;
}
function vPolLib(){
  return phead('Libraries · Policy templates',`${Object.keys(POLICIES).length} policies and SOPs`,'Policies are not written from a blank page. Each is generated from the client\'s open gaps: every gap becomes a policy statement, a procedure and an evidence requirement.')+
  `<div class="grid g3">${Object.entries(POLICIES).map(([k,p])=>{const gs=GAPS.filter(g=>g.pol===k);const types=k.startsWith('SOP')?CLIENTS.filter(c=>gs.some(g=>g.types.includes(c.id))):CLIENTS;
    return `<div class="card"><div class="eyebrow">${k}</div><h3 style="margin:4px 0">${esc(p.name)}</h3><div class="sub">${esc(p.desc)}</div><div class="flex small"><span style="flex:1">${gs.length} controls</span>${types.map(c=>c.icon).join(' ')}</div></div>`}).join('')}</div>`;
}
function vTrainLib(){
  return phead('Libraries · Training modules',`${Object.keys(TRAINING).length} role-based modules`,'Short modules for people who have never heard of DPDP: four lesson cards and a three-question check, assigned by role and tracked per client.')+
  (UI.trainMod?trainViewer():'')+
  `<div class="grid g3">${Object.entries(TRAINING).map(([k,t])=>`<div class="card" style="cursor:pointer" onclick="openModule('${k}')"><div style="font-size:26px">${t.icon}</div><h3 style="margin:6px 0 2px">${esc(t.name)}</h3><div class="sub">${esc(t.who)} · ${t.mins} min · ${t.lessons.length} lessons · ${t.quiz.length}-question check</div><button class="btn sm">Preview module →</button></div>`).join('')}</div>`;
}

// ================= CLIENT HOME =================
function vHome(){
  const C=cfg(),r=R(),st=stage(S.cid),sc=score(S.cid),gc=gapCounts(S.cid),ps=polStats(S.cid),tasks=tasksFor(S.cid),fl=allFlags(),tr=trainPct(S.cid);
  const tdone=tasks.filter(t=>t.done).length;
  const steps=[
    ['Gap assessment',r.assessSigned?`${gc.total} controls · ${gc.open} gaps`:'In progress','assess'],
    ['Policies',r.assessSigned?`${ps.published}/${ps.all} published`:'After assessment','policies'],
    ['Implementation',r.assessSigned?`${tdone}/${tasks.length} tasks done`:'After policies','implement'],
    ['Training',`${Math.round(tr*100)}% of staff trained`,'training'],
    ['Operate & prove',`${fl.length} flags · ${r.events.length} decisions`,'flows']];
  const top=applicable(S.cid).filter(g=>ans(g.id)!=='yes').sort((a,b)=>SEVW[b.sev]-SEVW[a.sev])[0];
  const trace=top?`<div class="trace">
    <div><div class="k">Gap ${top.id}</div><p>${esc(top.q)}</p></div>
    <div><div class="k">Policy</div><p>${esc(POLICIES[top.pol].name)} · ${esc(r.pol[top.pol]||'not generated')}</p></div>
    <div><div class="k">Task</div><p>${esc(top.fix)}</p></div>
    <div><div class="k">Product</div><p>${MODS[top.mod][0]}</p></div>
    <div><div class="k">Training</div><p>${esc(TRAINING[top.trn].name)}</p></div>
    <div><div class="k">Evidence</div><p>Closed control logged to audit pack</p></div></div>`:'<div class="empty">All controls met.</div>';
  const prods=[['flows','01','Data discovery',r.discovered?`${C.systems.length+C.recipients.length} systems & recipients mapped`:'Discovery scan not yet run'],
    ['vendors','02','Vendor oversight',`${r.processors.filter(p=>p.contract==='valid').length}/${r.processors.length} contracts valid`],
    ['consent','03','Consent & notice',`${r.ledger.length} ledger entries · notice v${r.noticeVer}`],
    ['security','04','Security controls',`${r.events.filter(e=>e.decision==='blocked').length} blocked · ${r.events.filter(e=>e.decision==='flagged').length} flagged`],
    ['rights','05','Data Principal rights',`${r.requests.filter(x=>x.status==='open').length} open requests`]];
  return phead(`${C.icon} ${esc(C.type)} · ${esc(C.ecosystem)}`,esc(C.name),`${esc(C.place)} · ${esc(C.scale)}. Enira's journey for this client, from the first gap assessment to continuous evidence.`)+
  `<div class="card" style="margin-bottom:16px" id="journeyCard"><div class="ch"><div><h3>Customer journey</h3><div class="sub">Four services, then five products. Click a step to open it.</div></div>${pill(st===4?'ok':'info','Now: '+STAGES[st])}</div>
    <div class="journey">${steps.map((s,i)=>`<div class="jstep ${i<st?'done':i===st?'cur':''}" onclick="go('${s[2]}')"><div class="k">${i<4?'Service '+(i+1):'Products 01–05'}${i<st?' ✓':''}</div><b>${s[0]}</b><div class="s">${s[1]}</div></div>`).join('')}</div></div>
  <div class="grid g-1-2" style="margin-bottom:16px">
    <div class="card"><h3>Readiness</h3><div class="sub">Weighted by severity across ${gc.total} applicable controls</div>
      <div class="flex" style="gap:18px">${donut(sc,'readiness',140)}<div style="flex:1">
        <div class="flex small" style="padding:3px 0"><span style="flex:1">Met</span><b style="color:var(--green)">${gc.met}</b></div>
        <div class="flex small" style="padding:3px 0"><span style="flex:1">Partial</span><b style="color:var(--amber)">${gc.partial}</b></div>
        <div class="flex small" style="padding:3px 0"><span style="flex:1">Open high-severity</span><b class="sevH">${gc.H}</b></div>
        <div class="hr"></div><div class="small muted">${S.j==='eu'?'EHDS general application':'DPDP full compliance'}</div><b>${S.j==='eu'?'26 Mar 2027':'13 May 2027'}</b> <span class="small" style="color:var(--red)">· ${daysTo()} days</span></div></div></div>
    <div class="card"><div class="ch"><div><h3>How data comes in and goes out</h3><div class="sub">${esc(C.principals)}' data across its life cycle</div></div><button class="btn sm" onclick="go('flows')">Open data flows →</button></div>${lifecycle()}
      <div class="small muted" style="margin-bottom:6px">Top flags</div>${fl.slice().sort((a,b)=>(b.lvl==='bad')-(a.lvl==='bad')).slice(0,4).map(flagRow).join('')||'<div class="empty">No flags</div>'}</div>
  </div>
  <div class="card" style="margin-bottom:16px"><h3>Five products in this client's journey</h3><div class="sub">Each product closes controls from the gap assessment as it is used</div>
    <div class="grid" style="grid-template-columns:repeat(5,1fr)">${prods.map(p=>`<div class="layer" onclick="go('${p[0]}')"><div class="n">PRODUCT ${p[1]}</div><b>${p[2]}</b><span>${p[3]}</span></div>`).join('')}</div></div>
  <div class="card"><h3>One gap, end to end</h3><div class="sub">The highest-severity open gap, traced through every service and product</div>${trace}</div>`;
}
function lifecycle(){
  const C=cfg(),r=R(),flows=visibleFlows(S.cid);
  const cnt=pred=>flows.filter(pred).filter(f=>worst(flowChecks(f))!=='ok').length;
  const inb=cnt(f=>isSource(C,f.f)),outb=cnt(f=>isRecipient(C,f.t));
  const recs=C.systems.reduce((a,s)=>a+s.records,0);
  const cells=[
    ['COLLECT',C.sources.length+' sources',`${inb} inbound flag${inb!==1?'s':''} · notice ${ans('NOT-01')==='yes'?'itemised':'not itemised'}`],
    ['USE',C.systems.length+' systems',`${fmtN(recs)} records · ${C.systems.filter(s=>r.conn[s.id]==='live').length}/${C.systems.length} logging`],
    ['SHARE',C.recipients.length+' recipients',`${outb} outbound flag${outb!==1?'s':''} · ${r.processors.filter(p=>p.contract!=='valid').length} contract gaps`],
    ['STORE',r.discovered?(r.shadowFixed?'Shadow store fixed':'1 shadow store'):'Not scanned',`Retention schedule ${ans('RET-01')==='yes'?'in place':'missing'}`],
    ['ERASE',r.requests.filter(x=>x.status==='open').length+' open requests',`Purpose expiry ${ans('RET-02')==='yes'?'on':'off'}`]];
  return `<div class="lifecycle">${cells.map(c=>`<div><div class="k">${c[0]}</div><div class="v">${c[1]}</div><p>${c[2]}</p></div>`).join('')}</div>`;
}
function flagRow(fg){
  const C=cfg();const where=fg.f?`${esc(nodeOf(fg.f.f).name)} → ${esc(nodeOf(fg.f.t).name)}`:fg.sys?esc(nodeOf(fg.sys).name):'';
  const g=GAPS.find(x=>x.id===fg.gap);
  return `<div class="flagrow">${fg.lvl==='bad'?pill('bad','Out of place'):pill('warn','Needs permission')}<div><b class="small">${where}</b><div class="small">${esc(fg.text)}</div><span class="cite">${esc(fg.cite)}</span></div>${g?`<button class="btn sm" onclick="go('${MODS[g.mod][1]}')">Fix →</button>`:''}</div>`;
}

// ================= SERVICE 1: GAP ASSESSMENT =================
function vAssess(){
  const C=cfg(),r=R(),gs=applicable(S.cid),gc=gapCounts(S.cid);
  const cats=[...new Set(gs.map(g=>g.cat))];
  if(!UI.cat||!cats.includes(UI.cat))UI.cat=cats[0];
  const list=gs.filter(g=>g.cat===UI.cat&&(!UI.gapsOnly||ans(g.id)!=='yes'));
  const heat=cats.map(k=>{const x=gs.filter(g=>g.cat===k);const n=a=>x.filter(g=>ans(g.id)===a).length;
    return `<div style="cursor:pointer" onclick="UI.cat='${k}';render()">${CATS[k].name}</div><div class="c" style="background:${n('yes')?'#e7f8f0':'#f4f6fa'};color:var(--green)">${n('yes')}</div><div class="c" style="background:${n('partial')?'#fff5e6':'#f4f6fa'};color:var(--amber)">${n('partial')}</div><div class="c" style="background:${n('no')?'#fdeeee':'#f4f6fa'};color:var(--red)">${n('no')}</div>`}).join('');
  return phead('Service 1 · Gap assessment',`Current state vs ${S.j==='eu'?'GDPR, EHDS and NIS2':'DPDP'} for ${esc(C.name)}`,`${gs.length} controls apply to a ${esc(C.type.toLowerCase())}: the common DPDP duties plus ${esc(CATS[C.id.toUpperCase()].name.split('· ')[1].toLowerCase())} sector rules. Answers are pre-filled from Enira's on-site review; change any answer and every downstream screen updates.`,
    r.assessSigned?`<div class="flex">${pill('ok','Signed off')}<button class="btn" onclick="gapReport()">Export gap report</button></div>`:`<button class="btn pri" onclick="signOff()">Sign off assessment & generate policies →</button>`)+
  `<div class="grid" style="grid-template-columns:240px 1fr 320px">
   <div class="card" style="padding:10px;align-self:start"><div class="catlist">${cats.map(k=>{const x=gs.filter(g=>g.cat===k),o=x.filter(g=>ans(g.id)!=='yes').length;return `<button class="${UI.cat===k?'on':''}" onclick="UI.cat='${k}';render()">${CATS[k].name}<span class="cnt">${o?`<span class="sevH">${o}</span>/`:''}${x.length}</span></button>`}).join('')}</div></div>
   <div class="card" id="qCard"><div class="ch"><div><h3>${CATS[UI.cat].name}</h3><div class="sub">Owner: ${CATS[UI.cat].owner} · Policy: ${POLICIES[CATS[UI.cat].pol].name}</div></div><label class="flex small"><input type="checkbox" ${UI.gapsOnly?'checked':''} onchange="UI.gapsOnly=this.checked;render()"> Gaps only</label></div>
    ${list.map(g=>{const a=ans(g.id);return `<div class="qrow"><div class="qid">${g.id}</div><div><div class="qt">${esc(g.q)}</div><div class="qm">${sevPill(g.sev)}<span class="cite">${esc(citeOf(g))}</span><span>→ ${MODS[g.mod][0]}</span></div></div>
      <div class="yn"><button class="y ${a==='yes'?'on':''}" onclick="answer('${g.id}','yes')">Yes</button><button class="p ${a==='partial'?'on':''}" onclick="answer('${g.id}','partial')">Partly</button><button class="n ${a==='no'?'on':''}" onclick="answer('${g.id}','no')">No</button></div></div>`}).join('')||'<div class="empty">No gaps in this category.</div>'}</div>
   <div class="grid" style="align-content:start">
    <div class="card" id="assessSummary"><h3>Assessment result</h3><div class="sub">${gc.total} controls · ${gc.open} open</div><div class="flex" style="gap:14px">${donut(score(S.cid),'readiness',120)}<div class="small" style="flex:1">
      <div class="flex"><span style="flex:1">High</span><b class="sevH">${gc.H}</b></div><div class="flex"><span style="flex:1">Medium</span><b class="sevM">${gc.M}</b></div><div class="flex"><span style="flex:1">Low</span><b>${gc.L}</b></div></div></div></div>
    <div class="card"><h3>Gap heatmap</h3><div class="sub">Met · Partial · Gap by category</div><div class="heat"><div></div><div class="h">Met</div><div class="h">Part</div><div class="h">Gap</div>${heat}</div></div>
   </div></div>`;
}
function answer(gid,v){
  const r=R();r.answers[gid]=v;
  if(!r.assessSigned){r.baseline=applicable(S.cid).filter(g=>r.answers[g.id]!=='yes').map(g=>g.id)}
  else if(v!=='yes'&&!r.baseline.includes(gid))r.baseline.push(gid);
  save();render();
}
function signOff(){
  const r=R();r.assessSigned=true;r.baseline=applicable(S.cid).filter(g=>r.answers[g.id]!=='yes').map(g=>g.id);
  for(const p of polsFor(S.cid))if(!r.pol[p])r.pol[p]='draft';
  logEv(S.cid,'assessment','Gap assessment signed off',`${gapCounts(S.cid).open} gaps · ${polsFor(S.cid).length} policies generated`);
  save();toast('ok','Assessment signed off',`${polsFor(S.cid).length} policies drafted from ${gapCounts(S.cid).open} gaps`);go('policies');
}
function gapReport(){
  const C=cfg(),gs=applicable(S.cid).filter(g=>ans(g.id)!=='yes').sort((a,b)=>SEVW[b.sev]-SEVW[a.sev]);
  const w=window.open('','_blank');if(!w){toast('warn','Pop-up blocked','Allow pop-ups to open the report');return}
  w.document.write(`<!DOCTYPE html><html><head><title>Gap report — ${esc(C.name)}</title><style>body{font-family:Inter,system-ui,sans-serif;max-width:900px;margin:30px auto;padding:0 20px;color:#0f1b2d;font-size:12.5px}h1{font-size:21px;margin:0}td,th{border-bottom:1px solid #e3e8f0;padding:6px;text-align:left;vertical-align:top}table{border-collapse:collapse;width:100%}th{font-size:10.5px;color:#7a879c;text-transform:uppercase}.k{color:#0d9488;font-weight:700;letter-spacing:.1em;font-size:11px}</style></head><body>
  <div class="k">ENIRA · GAP ASSESSMENT REPORT</div><h1>${esc(C.name)}</h1><p>${esc(C.type)} · ${esc(C.place)} · Generated ${fmtTs(Date.now())} · Readiness ${score(S.cid)}% · ${gs.length} open gaps · Synthetic demo data</p>
  <table><tr><th>ID</th><th>Severity</th><th>Control</th><th>Status</th><th>Remediation</th><th>Reference</th></tr>${gs.map(g=>`<tr><td>${g.id}</td><td>${g.sev}</td><td>${esc(g.q)}</td><td>${ans(g.id)}</td><td>${esc(g.fix)}</td><td>${esc(citeOf(g))}</td></tr>`).join('')}</table></body></html>`);w.document.close();
}

// ================= SERVICE 2: POLICIES =================
const POLST={draft:['mute','Draft'],review:['warn','With client counsel'],approved:['info','Board approved'],published:['ok','Published']};
function vPolicies(){
  const C=cfg(),r=R();
  if(!r.assessSigned)return phead('Service 2 · Policies & governance','Policies are generated from the gaps','Sign off the gap assessment first. Enira then drafts every policy and SOP this client needs, with each open gap turned into a policy statement.')+`<div class="card empty" style="padding:40px"><button class="btn pri" onclick="go('assess')">Go to gap assessment →</button></div>`;
  const pols=polsFor(S.cid);if(!UI.pol||!pols.includes(UI.pol))UI.pol=pols.find(p=>r.pol[p]!=='published')||pols[0];
  const ps=polStats(S.cid);
  return phead('Service 2 · Policies & governance',`${ps.published} of ${ps.all} policies published`,'Each policy is drafted from this client\'s own gaps, systems and vendors. The client\'s counsel reviews, the Board approves, and publishing it moves its gaps from "Gap" to "Partial" — implementation then closes them.',
    `<button class="btn" onclick="fastTrackAll()">Fast-track all to published</button>`)+
  `<div class="grid" style="grid-template-columns:380px 1fr">
   <div class="card" style="padding:8px 6px;align-self:start"><table><tbody>${pols.map(p=>{const gs=applicable(S.cid).filter(g=>g.pol===p),o=gs.filter(g=>ans(g.id)==='no').length;const st=r.pol[p]||'draft';
     return `<tr class="click ${UI.pol===p?'sel':''}" onclick="UI.pol='${p}';render()"><td><b class="small">${esc(POLICIES[p].name)}</b><div class="small muted">${gs.length} controls${o?` · <span class="sevH">${o} gaps</span>`:''}</div></td><td style="text-align:right">${pill(POLST[st][0],POLST[st][1])}</td></tr>`}).join('')}</tbody></table></div>
   <div class="card" id="polDoc">${policyDoc(UI.pol)}</div></div>`;
}
function policyDoc(p){
  const C=cfg(),r=R(),P=POLICIES[p],st=r.pol[p]||'draft';
  const gs=applicable(S.cid).filter(g=>g.pol===p);
  const cites=[...new Set(gs.map(citeOf))];
  const mods=[...new Set(gs.map(g=>g.mod))],trns=[...new Set(gs.map(g=>g.trn))];
  const next={draft:['Send to client counsel','review'],review:['Record Board approval','approved'],approved:['Publish to staff & website','published']}[st];
  return `<div class="ch"><div><div class="eyebrow">${p} · version ${st==='published'?'1.0':'0.'+(['draft','review','approved'].indexOf(st)+1)}</div><h3 style="font-size:17px">${esc(P.name)}</h3></div>${pill(POLST[st][0],POLST[st][1])}${next?`<button class="btn pri sm" onclick="polAdvance('${p}','${next[1]}')">${next[0]} →</button>`:''}</div>
  <div class="doc"><h2>${esc(P.name)}</h2><div class="meta">${esc(C.name)} · ${esc(C.place)} · Drafted by Enira from the gap assessment · ${fmtD(Date.now())}</div>
   <h4>1. Purpose</h4><p>${esc(P.desc)} This policy sets out how ${esc(C.name)} meets its duties as a Data Fiduciary${S.j==='eu'?' and controller under the GDPR':' under the Digital Personal Data Protection Act, 2023 and the DPDP Rules, 2025'}.</p>
   <h4>2. Scope</h4><p>All personal data of ${esc(C.principals.toLowerCase())}, staff and partners processed in ${cfg().systems.map(s=>esc(s.name)).join(', ')}, and shared with ${cfg().recipients.length} external recipients including ${r.processors.slice(0,3).map(x=>esc(x.name)).join(', ')}.</p>
   <h4>3. Responsibilities</h4><p>Policy owner: ${CATS[gs[0].cat].owner}. Oversight: the privacy lead / DPO. Approval: the Board or management committee.</p>
   <h4>4. Policy statements</h4><ol>${gs.map(g=>`<li>${esc(g.q)} <span class="meta">[${g.id} · ${esc(citeOf(g))}]</span> ${ans(g.id)==='yes'?'<span class="pill ok np">in place</span>':ans(g.id)==='partial'?'<span class="pill warn np">partly in place</span>':'<span class="pill bad np">new requirement</span>'}</li>`).join('')}</ol>
   <h4>5. Procedures</h4><ol>${gs.filter(g=>ans(g.id)!=='yes').map(g=>`<li>${esc(g.fix)}</li>`).join('')||'<li>All procedures in place.</li>'}</ol>
   <h4>6. Monitoring & evidence</h4><p>Compliance with this policy is monitored continuously in the Enira platform: ${mods.map(m=>MODS[m][0]).join(', ')}. Evidence is retained for at least one year and included in the audit pack.</p>
   <h4>7. Training</h4><p>Staff covered by this policy complete: ${trns.map(t=>esc(TRAINING[t].name)).join('; ')}.</p>
   <h4>8. References</h4><p class="meta">${cites.map(esc).join(' · ')}</p>
   <h4>9. Approval</h4><p class="meta">Prepared: Enira · Reviewed: client counsel ${['review','approved','published'].includes(st)?'✓':'—'} · Approved: Board ${['approved','published'].includes(st)?'✓':'—'} · Published ${st==='published'?'✓':'—'}</p>
  </div>`;
}
function polAdvance(p,to){
  const r=R();r.pol[p]=to;
  if(to==='published'){let n=0;for(const g of applicable(S.cid))if(g.pol===p&&r.answers[g.id]==='no'){r.answers[g.id]='partial';n++}
    logEv(S.cid,'policy',`${POLICIES[p].name} published`,`${n} controls moved from Gap to Partial`);toast('ok','Policy published',`${POLICIES[p].name} · ${n} gaps now partly addressed`)}
  else logEv(S.cid,'policy',`${POLICIES[p].name}: ${POLST[to][1]}`,'');
  save();render();
}
function fastTrackAll(){for(const p of polsFor(S.cid))if(R().pol[p]!=='published')polAdvance(p,'published')}

// ================= SERVICE 3: IMPLEMENTATION =================
function vImplement(){
  const C=cfg(),r=R();
  if(!r.assessSigned)return phead('Service 3 · Implementation roadmap','Tasks come from the gaps','Sign off the gap assessment to generate the roadmap.')+`<div class="card empty" style="padding:40px"><button class="btn pri" onclick="go('assess')">Go to gap assessment →</button></div>`;
  let tasks=tasksFor(S.cid);
  const mods=[...new Set(tasks.map(t=>t.g.mod))];
  if(UI.implMod!=='all')tasks=tasks.filter(t=>t.g.mod===UI.implMod);
  const done=tasks.filter(t=>t.done).length;
  const now=Date.now(),dl=new Date(S.j==='eu'?'2027-03-26':'2027-05-13').getTime(),end=Math.max(now+170*DAY,dl+20*DAY),X=t=>100*(t-now)/(end-now);
  const ph=[[1,'Phase 1 · Quick wins & high risk','0–30 days',0,30,'#dc2626'],[2,'Phase 2 · Core controls','31–90 days',30,90,'#d97706'],[3,'Phase 3 · Hardening','91–150 days',90,150,'#0d9488']];
  return phead('Service 3 · Implementation roadmap',`${done} of ${tasks.length} tasks complete`,`Every open gap becomes a task with an owner and a deadline. Tasks that live in a product open it directly; completing a task marks its control as met. A task waits until its policy is published.`)+
  `<div class="card" style="margin-bottom:16px"><h3>Timeline to the deadline</h3><div class="timeline">${ph.map(p=>`<div class="tb" style="left:${X(now+p[3]*DAY)}%;width:${X(now+p[4]*DAY)-X(now+p[3]*DAY)}%;background:${p[5]}">${p[1].split(' · ')[0]}</div>`).join('')}
    <div class="dl" style="left:${X(dl)}%"><span>${S.j==='eu'?'EHDS 26 Mar 2027':'DPDP 13 May 2027'}</span></div><div class="now" style="left:0">Today</div></div>
    <div class="flex wrap" style="margin-top:10px"><span class="small muted">Filter by product:</span><div class="seg"><button class="${UI.implMod==='all'?'on':''}" onclick="UI.implMod='all';render()">All</button>${mods.map(m=>`<button class="${UI.implMod===m?'on':''}" onclick="UI.implMod='${m}';render()">${MODS[m][0]}</button>`).join('')}</div></div></div>
  ${ph.map(p=>{const ts=tasks.filter(t=>t.phase===p[0]);if(!ts.length)return '';const d=ts.filter(t=>t.done).length;
    return `<div class="phase"><div class="ph"><b style="color:${p[5]}">${p[1]}</b><span class="muted small">${p[2]} · due ${fmtD(now+p[4]*DAY)}</span><div style="flex:1;max-width:220px;margin-left:auto">${bar(d/ts.length,p[5])}</div><span class="small">${d}/${ts.length}</span><button class="btn sm" onclick="completePhase(${p[0]})">Complete unblocked</button></div>
    ${ts.map(t=>`<div class="task ${t.done?'done':''} ${t.blocked&&!t.done?'blocked':''}"><div class="cb" onclick="${t.blocked&&!t.done?'':`completeTask('${t.g.id}')`}">${t.done?'✓':''}</div>
      <div><div class="tt">${esc(t.g.fix)}</div><div class="small muted" style="margin-top:2px">${t.g.id} · ${CATS[t.g.cat].owner} · ${sevPill(t.g.sev)} ${t.blocked&&!t.done?` · <span style="color:var(--amber)">waits for "${esc(POLICIES[t.g.pol].name)}" to be published</span>`:''}</div></div>
      <div class="flex">${['disc','vend','cons','sec','rights','breach','train','evid'].includes(t.g.mod)?modLink(t.g.mod):''}</div></div>`).join('')}</div>`}).join('')}`;
}
function completeTask(gid){if(setAns(gid,'yes','Implementation task completed')){save();toast('ok','Task complete',`${gid} is now met`);render()}}
function completePhase(n){let k=0;for(const t of tasksFor(S.cid))if(t.phase===n&&!t.done&&!t.blocked&&setAns(t.g.id,'yes','Implementation phase completed'))k++;save();toast(k?'ok':'warn',k?`${k} tasks completed`:'Nothing to complete',k?'Controls marked met; readiness updated':'Remaining tasks wait for policies to be published');render()}

// ================= SERVICE 4: TRAINING =================
function vTraining(){
  const C=cfg(),r=R(),tp=trainPct(S.cid);
  return phead('Service 4 · Awareness & training',`${Math.round(tp*100)}% of staff trained`,`Role modules for clinical and frontline teams who have never heard of DPDP. Open a module to see exactly what staff see, take the check, and record a session for the cohort.`)+
  (UI.trainMod?trainViewer():'')+
  `<div class="card"><div class="ch"><div><h3>Training plan · ${esc(C.name)}</h3><div class="sub">Assigned from the gap assessment by role</div></div><div class="flex small">TRN-01 ${ansPill(ans('TRN-01'))} TRN-02 ${ansPill(ans('TRN-02'))}</div></div>
  <table><thead><tr><th>Module</th><th>Audience</th><th>Staff</th><th>Trained</th><th style="width:22%">Progress</th><th></th></tr></thead><tbody>
  ${Object.entries(r.train).map(([k,t])=>{const M=TRAINING[k];return `<tr><td>${M.icon} <b>${esc(M.name)}</b><div class="small muted">${M.mins} min · ${M.lessons.length} lessons</div></td><td class="small">${esc(M.who)}</td><td>${fmtN(t.n)}</td><td>${fmtN(t.done)}</td><td>${bar(t.done/t.n,t.done/t.n>=.8?'var(--green)':'')}<span class="small muted">${Math.round(100*t.done/t.n)}%</span></td><td><button class="btn sm ${UI.trainMod===k?'pri':''}" onclick="openModule('${k}')">Open</button></td></tr>`}).join('')}
  </tbody></table></div>`;
}
function openModule(k){UI.trainMod=k;UI.lesson=0;UI.quiz=null;render();setTimeout(()=>document.getElementById('trainViewer')?.scrollIntoView({behavior:'smooth',block:'start'}),50)}
function trainViewer(){
  const k=UI.trainMod,M=TRAINING[k],i=UI.lesson;
  if(UI.quiz){
    const q=UI.quiz,score=q.ans.filter((a,j)=>a===M.quiz[j][2]).length,doneQ=q.ans.filter(a=>a!=null).length===M.quiz.length;
    return `<div class="card" id="trainViewer" style="margin-bottom:16px"><div class="ch"><div><div class="eyebrow">${M.icon} ${esc(M.name)} · knowledge check</div><h3>${doneQ?`Score: ${score} / ${M.quiz.length}`:'Answer all three'}</h3></div><button class="btn sm" onclick="UI.trainMod=null;render()">Close</button></div>
    <div class="grid g3">${M.quiz.map((qq,j)=>`<div><b class="small">${j+1}. ${esc(qq[0])}</b>${qq[1].map((o,oi)=>{const picked=q.ans[j]===oi,show=q.ans[j]!=null;return `<button class="qopt ${show&&oi===qq[2]?'right':show&&picked?'wrong':''}" onclick="quizPick(${j},${oi})" ${show?'disabled':''}>${esc(o)}</button>`}).join('')}</div>`).join('')}</div>
    ${doneQ?`<div class="flex" style="margin-top:12px">${score===M.quiz.length?pill('ok','Passed'):pill('warn','Review lessons')}<span class="sp"></span>${S.cid&&R().train[k]?`<button class="btn pri" onclick="recordSession('${k}')">Record session for this cohort →</button>`:''}<button class="btn" onclick="UI.quiz=null;UI.lesson=0;render()">Restart</button></div>`:''}</div>`;
  }
  const L=M.lessons[i];
  return `<div class="card" id="trainViewer" style="margin-bottom:16px"><div class="ch"><div><div class="eyebrow">${M.icon} ${esc(M.name)} · ${esc(M.who)}</div></div><button class="btn sm" onclick="UI.trainMod=null;render()">Close</button></div>
   <div class="lesson"><div class="k">Lesson ${i+1} of ${M.lessons.length}</div><h3>${esc(L[0])}</h3><p>${esc(L[1])}</p></div>
   <div class="flex" style="margin-top:10px">${M.lessons.map((_,j)=>`<span style="width:28px;height:4px;border-radius:2px;background:${j<=i?'var(--teal)':'#e3e8f0'}"></span>`).join('')}<span class="sp"></span>
   ${i>0?`<button class="btn" onclick="UI.lesson--;render()">← Back</button>`:''}${i<M.lessons.length-1?`<button class="btn pri" onclick="UI.lesson++;render()">Next →</button>`:`<button class="btn pri" onclick="UI.quiz={ans:[null,null,null]};render()">Take the check →</button>`}</div></div>`;
}
function quizPick(j,oi){UI.quiz.ans[j]=oi;render()}
function recordSession(k){
  const r=R(),t=r.train[k],add=Math.min(t.n-t.done,Math.ceil(t.n*.3));t.done+=add;
  const ind=r.train['T-INDUCT'];
  if(ind&&ind.done/ind.n>=.9)setAns('TRN-01','yes','Induction ≥90%');else if(ind&&ind.done/ind.n>=.5)setAns('TRN-01','partial','Induction ≥50%');
  const roles=Object.entries(r.train).filter(([x])=>x!=='T-INDUCT');if(roles.every(([,v])=>v.done/v.n>=.8))setAns('TRN-02','yes','All role modules ≥80%');else if(roles.some(([,v])=>v.done/v.n>=.8))setAns('TRN-02','partial','Some role modules ≥80%');
  setAns('TRN-03','partial','Completion tracked in platform');
  logEv(S.cid,'training',`${TRAINING[k].name}: session recorded`,`+${add} staff trained`);
  save();toast('ok','Session recorded',`+${add} staff trained in ${TRAINING[k].name}`);UI.quiz=null;UI.trainMod=null;render();
}
