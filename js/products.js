/* Enira working model — screens, part 2: the five products, breach, evidence, guided demo, start-up. */

// ================= PRODUCT 01: DATA DISCOVERY & FLOWS =================
function layout(){
  const C=cfg(),r=R();
  const sysCol=[...C.systems];if(r.discovered&&!r.shadowFixed)sysCol.push({...C.shadow,shadow:true});
  const cols=[C.sources,sysCol,C.recipients],X=[115,520,925],rowH=66;
  const H=Math.max(...cols.map(c=>c.length))*rowH+70,pos={};
  cols.forEach((col,i)=>{const off=(H-30-col.length*rowH)/2+rowH/2+20;col.forEach((n,j)=>pos[n.id]={x:X[i],y:off+j*rowH,n,col:i})});
  return {pos,H,cols};
}
function edgePath(a,b){
  if(a.col===b.col)return `M${a.x+95},${a.y} C${a.x+150},${a.y} ${b.x+150},${b.y} ${b.x+95},${b.y}`;
  const mx=(a.x+95+b.x-95)/2;return `M${a.x+95},${a.y} C${mx},${a.y} ${mx},${b.y} ${b.x-95},${b.y}`;
}
function diagram(){
  const C=cfg(),r=R(),{pos,H}=layout(),flows=visibleFlows(S.cid);
  const col={ok:'#10b981',warn:'#f59e0b',bad:'#ef4444',info:'#10b981'};
  let edges='';
  flows.forEach((f,i)=>{const a=pos[f.f],b=pos[f.t];if(!a||!b)return;const st=worst(flowChecks(f));const sel=UI.selFlow===i;
    edges+=`<g class="edge" onclick="UI.selFlow=${i};UI.selNode=null;render()"><title>${esc(f.label||purposeOf(f.p).name)}</title><path d="${edgePath(a,b)}" fill="none" stroke="transparent" stroke-width="12"/>
    <path id="e-${f.f}-${f.t}" class="vis" d="${edgePath(a,b)}" fill="none" stroke="${col[st]}" stroke-width="${sel?4:a.col===b.col?1.6:2.2}" ${st==='bad'?'stroke-dasharray="7 5"':''} opacity="${sel?1:.8}"/></g>`});
  let nodes='';
  for(const id in pos){const {x,y,n,col:c}=pos[id];
    const rec=c===2?n:null,pr=rec?procOf(rec):null;
    let dot='#3b82f6',fill='#fff',stroke='#d5dce7';
    if(c===0){fill='#f1f6ff';stroke='#c9d8f5'}
    if(c===1){dot={live:'#10b981',planned:'#f59e0b',none:'#ef4444'}[r.conn[id]]||'#ef4444';if(n.shadow){fill='#fff4f4';stroke='#ef4444'}}
    if(rec){dot=pr?(pr.contract==='valid'?'#10b981':'#ef4444'):rec.kind==='third'?'#ef4444':'#3b82f6';if(rec.kind==='third'){fill='#fff7f7'}}
    const sel=UI.selNode===id;
    nodes+=`<g class="node" onclick="UI.selNode='${id}';UI.selFlow=null;render()" transform="translate(${x-95},${y-24})"><rect class="box" width="190" height="48" rx="10" fill="${fill}" stroke="${sel?'#0d9488':stroke}" stroke-width="${sel?2.5:1.2}"/>
      <circle cx="178" cy="12" r="4.5" fill="${dot}"/><text x="12" y="21" font-size="12" font-weight="700" fill="#0f1b2d">${esc(n.name)}</text><text x="12" y="37" font-size="10.5" fill="#7a879c">${esc(n.sub||'')}</text></g>`}
  return `<svg viewBox="0 0 1040 ${H}" width="100%" id="mapsvg">
    <text x="20" y="18" font-size="10.5" font-weight="700" fill="#2563eb" letter-spacing="1.4">DATA COMES IN</text>
    <rect x="410" y="26" width="220" height="${H-36}" rx="14" fill="#eef7f6" stroke="#bfe6e0" stroke-dasharray="4 4"/>
    <text x="425" y="18" font-size="10.5" font-weight="700" fill="#0d9488" letter-spacing="1.4">INSIDE ${esc(C.type.toUpperCase())}</text>
    <text x="830" y="18" font-size="10.5" font-weight="700" fill="#7a879c" letter-spacing="1.4">DATA GOES OUT</text>
    ${edges}${nodes}<g id="pulses"></g></svg>`;
}
function vFlows(){
  const C=cfg(),r=R(),flows=visibleFlows(S.cid),flags=allFlags();
  let side='';
  if(UI.selFlow!=null&&flows[UI.selFlow]){
    const f=flows[UI.selFlow],cs=flowChecks(f),pu=purposeOf(f.p),a=nodeOf(f.f),b=nodeOf(f.t);
    side=`<div class="card"><div class="eyebrow">Data flow</div><h3 style="font-size:16px">${esc(a.name)} → ${esc(b.name)}</h3><div class="sub">${esc(f.label||'Internal transfer')}</div>
     <div class="flex small" style="padding:4px 0"><span class="muted" style="width:90px">Purpose</span><b>${esc(pu.name)}</b></div>
     <div class="flex small" style="padding:4px 0"><span class="muted" style="width:90px">Lawful basis</span>${pu.basis==='legit'?`Legitimate use <span class="cite">${esc(pu.cite)}</span>`:`Consent · ${Math.round(100*coverage(f.p))}% of ${C.principals.toLowerCase()}`}</div>
     <div class="flex small" style="padding:4px 0"><span class="muted" style="width:90px">Category</span>${EGRESS(pu.cat)?pill('bad',pu.cat+' egress'):pill('info',pu.cat+' · clinical path')}</div>
     ${f.count?`<div class="flex small" style="padding:4px 0"><span class="muted" style="width:90px">Volume</span>${fmtN(f.count)} records per run</div>`:''}
     <div class="checks">${cs.length?cs.map(c=>`<div><span class="ic" style="color:${{warn:'var(--amber)',bad:'var(--red)',info:'var(--blue)'}[c.lvl]}">${{warn:'!',bad:'✕',info:'i'}[c.lvl]}</span><span style="flex:1">${esc(c.text)}</span><span class="cite">${esc(c.cite)}</span></div>`).join(''):'<div><span class="ic" style="color:var(--green)">✓</span>Purpose, basis and recipient all in order.</div>'}</div>
     ${isRecipient(C,f.t)?`<button class="btn sm pri" style="margin-top:8px" onclick="fireFlow(S.cid,visibleFlows(S.cid)[${UI.selFlow}])">Send this flow through the rules engine</button>`:''}</div>`;
  }else if(UI.selNode&&nodeOf(UI.selNode)){
    const n=nodeOf(UI.selNode),isSys=C.systems.some(s=>s.id===UI.selNode),rec=C.recipients.find(x=>x.id===UI.selNode),pr=procOf(rec);
    const io=flows.map((f,i)=>({f,i})).filter(x=>x.f.f===UI.selNode||x.f.t===UI.selNode);
    side=`<div class="card"><div class="eyebrow">${isSys?'System inside':rec?KIND[rec.kind]:n.shadow?'Discovered store':'Source'}</div><h3 style="font-size:16px">${esc(n.name)}</h3><div class="sub">${esc(n.sub||'')}</div>
     ${n.records?`<div class="kpi"><div class="l">Records with personal data</div><div class="v">${fmtN(n.records)}</div></div>`:''}
     ${n.cats?`<div style="margin:6px 0">${n.cats.map(c=>`<span class="tag">${esc(c)}</span>`).join('')}</div>`:''}
     ${isSys?`<div class="flex small" style="margin:6px 0"><span style="flex:1">Access-log connector</span>${pill({live:'ok',planned:'warn',none:'bad'}[r.conn[UI.selNode]],r.conn[UI.selNode])}</div>${r.conn[UI.selNode]!=='live'?`<button class="btn sm pri" onclick="connectSys('${UI.selNode}')">Connect log stream</button>`:''}`:''}
     ${pr?`<div class="flex small" style="margin:6px 0"><span style="flex:1">Processor contract</span>${pill(pr.contract==='valid'?'ok':'bad',pr.contract)}</div>`:''}
     ${n.shadow?`<div class="small" style="color:var(--red);margin:6px 0">${esc(C.shadow.text)}</div><button class="btn sm pri" onclick="fixShadow()">Quarantine & assign owner</button>`:''}
     <div class="hr"></div><div class="small muted">Flows</div>${io.map(({f,i})=>`<div class="flex small" style="padding:4px 0;cursor:pointer" onclick="UI.selFlow=${i};UI.selNode=null;render()"><span style="flex:1">${f.f===UI.selNode?'→ '+esc(nodeOf(f.t).name):'← '+esc(nodeOf(f.f).name)}</span>${pill(worst(flowChecks(f))==='ok'?'ok':worst(flowChecks(f)),purposeOf(f.p).name)}</div>`).join('')}</div>`;
  }else side=`<div class="card"><h3>Flags</h3><div class="sub">${flags.length} things out of place or without permission</div>${flags.sort((a,b)=>(b.lvl==='bad')-(a.lvl==='bad')).slice(0,7).map(flagRow).join('')||'<div class="empty">Nothing flagged</div>'}</div>`;
  return phead('Product 01 · Data discovery & classification',`How ${esc(C.principals.toLowerCase())}' data comes in, moves and goes out`,`Every source, system and recipient for a ${esc(C.type.toLowerCase())}, with each flow checked for purpose, lawful basis, contract and destination. Click a line or a box.`,
    `<button class="btn ${r.discovered?'':'pri'}" id="scanBtn" onclick="scan()">${r.discovered?'Re-run discovery scan':'⟳ Run discovery scan'}</button>`)+
  lifecycle()+
  `<div class="grid g-2-1"><div class="card" style="padding:12px"><div class="mapwrap" id="mapwrap">${diagram()}</div>
    <div class="legend" style="margin:10px 6px 2px"><span><i style="background:#10b981"></i>In order</span><span><i style="background:#f59e0b"></i>Needs permission / contract</span><span><i style="background:#ef4444"></i>Out of place</span><span class="muted">● dot = log connector or contract · moving dots = live events</span></div></div>
   <div id="flowSide">${side}${UI.selFlow!=null||UI.selNode?`<button class="btn sm" style="margin-top:8px" onclick="UI.selFlow=null;UI.selNode=null;render()">← All flags</button>`:''}</div></div>
  <div class="card" style="margin-top:16px"><h3>Flow register</h3><div class="sub">${flows.length} flows · generated from discovery, kept as the record of processing</div>
   <div style="overflow:auto"><table><thead><tr><th>From</th><th>To</th><th>Purpose</th><th>Basis</th><th>Status</th><th>Why</th></tr></thead><tbody>
   ${flows.map((f,i)=>{const cs=flowChecks(f).filter(c=>c.lvl!=='info'),pu=purposeOf(f.p),w=worst(flowChecks(f));return `<tr class="click" onclick="UI.selFlow=${i};UI.selNode=null;render();scrollTo({top:0,behavior:'smooth'})"><td class="small"><b>${esc(nodeOf(f.f).name)}</b></td><td class="small"><b>${esc(nodeOf(f.t).name)}</b></td><td class="small">${esc(pu.name)}</td><td class="small">${pu.basis==='legit'?esc(pu.cite):'Consent'}</td><td>${w==='ok'?pill('ok','In order'):w==='warn'?pill('warn','Needs permission'):pill('bad','Out of place')}</td><td class="small">${esc(cs[0]?.text||'')}</td></tr>`}).join('')}
   </tbody></table></div></div>`;
}
function scan(){
  const cid=S.cid,r=R(),C=cfg(),b=$('#scanBtn');if(!b)return;let p=0;b.disabled=true;
  const steps=[...C.systems.map(s=>s.name),'file shares & endpoints','outbound APIs & SDKs'];
  const t=setInterval(()=>{b.textContent=`Scanning ${steps[Math.min(p,steps.length-1)]}… ${Math.min(100,Math.round(++p*100/steps.length))}%`;
    if(p>=steps.length){clearInterval(t);const first=!r.discovered;r.discovered=true;
      ['INV-01','INV-02','INV-04','GOV-08'].forEach(g=>setAns(g,'yes','Discovery scan',cid));
      logEv(cid,'discovery','Discovery scan completed',first?C.shadow.text:'No new stores');save();
      if(S.cid!==cid)return;if(first){UI.selNode=C.shadow.id;UI.selFlow=null;toast('bad','Discovery: unmanaged personal data',C.shadow.text)}render()}},380);
}
function connectSys(id){R().conn[id]='live';const C=cfg(),r=R();setAns('SEC-03',C.systems.every(s=>r.conn[s.id]==='live')?'yes':'partial','Log connectors');logEv(S.cid,'security',`${nodeOf(id).name} connector live`,'Access logs streaming');save();toast('ok','Connector live',`${nodeOf(id).name} access logs now stream to the evidence store`);render()}
function fixShadow(){const r=R(),C=cfg();r.shadowFixed=true;setAns('SEC-11','yes','Shadow store quarantined');logEv(S.cid,'security',`${C.shadow.name} quarantined`,'Moved to encrypted vault; owner assigned');UI.selNode=null;save();toast('ok','Quarantined',`${C.shadow.name}: moved to encrypted vault, owner assigned`);render()}
function pulse(ev){
  const el=document.getElementById(`e-${ev.flow.f}-${ev.flow.t}`);const g=document.getElementById('pulses');if(!el||!g||ev.flow.f===ev.flow.t)return;
  const L=el.getTotalLength(),c=document.createElementNS('http://www.w3.org/2000/svg','circle');
  const col=ev.decision==='allowed'?'#10b981':ev.decision==='flagged'?'#f59e0b':'#ef4444';
  c.setAttribute('r',7);c.setAttribute('fill',col);c.setAttribute('stroke','#fff');c.setAttribute('stroke-width',2);g.appendChild(c);
  const stop=ev.decision==='blocked'?.5:1,t0=performance.now();
  (function step(t){const k=Math.min(1,(t-t0)/1100)*stop,pt=el.getPointAtLength(L*k);c.setAttribute('cx',pt.x);c.setAttribute('cy',pt.y);
    if(t-t0<1100)requestAnimationFrame(step);else{if(ev.decision==='blocked')c.setAttribute('r',11);setTimeout(()=>c.remove(),700)}})(t0);
}

// ================= PRODUCT 02: VENDORS =================
function vVendors(){
  const C=cfg(),r=R();
  const sharedWith=pr=>{const rec=C.recipients.find(x=>x.proc===pr.id);return rec?C.flows.filter(f=>f.t===rec.id).map(f=>purposeOf(f.p).name):[]};
  return phead('Product 02 · Vendor & processor oversight','Every third party that touches personal data',`${esc(C.name)} stays liable for what its processors do. The register tracks contract, location, certifications and approved flows, and the rules engine reads it on every transfer.`)+
  `<div class="grid g4" style="margin-bottom:16px">${[['Processors',r.processors.length,''],['Valid contracts',r.processors.filter(p=>p.contract==='valid').length,'ok'],['Missing / expired / pending',r.processors.filter(p=>p.contract!=='valid').length,'bad'],['Outside India',r.processors.filter(p=>!/India/.test(p.loc)).length,'']].map(k=>`<div class="card kpi"><div class="l">${k[0]}</div><div class="v" style="color:${k[2]==='bad'?'var(--red)':k[2]==='ok'?'var(--green)':''}">${k[1]}</div></div>`).join('')}</div>
  <div class="card" id="vendorTable"><div style="overflow:auto"><table><thead><tr><th>Processor</th><th>Service</th><th>Approved flows</th><th>Location</th><th>Certifications</th><th>Contract</th><th>Renewal</th><th></th></tr></thead><tbody>
  ${r.processors.map(p=>{const soon=p.contract==='valid'&&p.exp&&p.exp-Date.now()<60*DAY;
   return `<tr><td><b>${esc(p.name)}</b><div class="small muted">${esc(p.cats)}</div></td><td class="small">${esc(p.service)}</td><td class="small">${sharedWith(p).map(esc).join(', ')||'Support access'}</td><td class="small">${esc(p.loc)}${!/India/.test(p.loc)?' '+pill('info','Cross-border'):''}</td>
   <td>${p.certs.map(c=>`<span class="tag">${c}</span>`).join('')||'<span class="small muted">None</span>'}</td>
   <td>${p.contract==='valid'?pill('ok','Valid'):p.contract==='pending'?pill('warn','Sent for signature'):p.contract==='expired'?pill('bad','Expired'):pill('bad','Missing')}</td>
   <td class="small">${p.exp?fmtD(p.exp):'—'}${soon?'<br>'+pill('warn','Renew soon'):''}</td>
   <td>${p.contract==='missing'||p.contract==='expired'?`<button class="btn sm pri" onclick="dpa('${p.id}')">Send DPA</button>`:p.contract==='pending'?`<button class="btn sm" onclick="dpaSign('${p.id}')">Mark signed</button>`:soon?`<button class="btn sm" onclick="dpaRenew('${p.id}')">Renew</button>`:''}</td></tr>`}).join('')}
  </tbody></table></div></div>
  <div class="card" style="margin-top:16px"><h3>What the processor contract covers</h3><div class="sub">Generated from Enira's clause library; the client's counsel keeps the sign-off</div>
  <div class="grid g3 small">${['Process only on documented instructions for listed purposes','Reasonable security safeguards and access logs kept one year','Breach notice to the Fiduciary within 6 hours','Erasure or return of data at end of purpose or contract','No sub-processing without approval; same terms flow down','Audit rights and evidence on request'].map(x=>`<div class="flex" style="align-items:flex-start"><span style="color:var(--teal)">✓</span><span>${x}</span></div>`).join('')}</div></div>`;
}
function dpa(id){const p=R().processors.find(x=>x.id===id);p.contract='pending';setAns('VEN-01','yes','Processor register in platform');logEv(S.cid,'processor',`DPA sent to ${p.name}`,'Template v3');save();toast('ok','Processor contract sent',`${p.name} · e-signature requested`);render()}
function dpaSign(id){const r=R(),p=r.processors.find(x=>x.id===id);p.contract='valid';p.exp=Date.now()+365*DAY;const v=r.processors.filter(x=>x.contract==='valid').length;setAns('VEN-02',v===r.processors.length?'yes':'partial','Processor contracts');setAns('BRE-06','yes','Breach clause in DPA');logEv(S.cid,'processor',`DPA signed by ${p.name}`,'Valid 12 months');save();toast('ok','Contract valid',`${p.name} is now an approved Data Processor`);render()}
function dpaRenew(id){const p=R().processors.find(x=>x.id===id);p.exp=Date.now()+365*DAY;save();render()}

// ================= PRODUCT 03: CONSENT =================
const LANG={en:{t:'Privacy notice',i:'Choose what you agree to. Anything marked optional can be withdrawn at any time, as easily as you gave it.',btn:'Give consent',legit:'Used without consent where the law allows'},
  hi:{t:'गोपनीयता सूचना',i:'चुनें कि आप किससे सहमत हैं। वैकल्पिक सहमति कभी भी उतनी ही आसानी से वापस ली जा सकती है।',btn:'सहमति दें',legit:'कानून के अनुसार बिना सहमति उपयोग'}};
function vConsent(){
  const C=cfg(),r=R(),v=verifyLedger(r),isNew=UI.cPid==='NEW',pt=isNew?null:person(UI.cPid);
  const consentPs=C.purposes.filter(p=>p.basis==='consent'),legitPs=C.purposes.filter(p=>p.basis==='legit');
  if(!UI.cChoices){UI.cChoices={};consentPs.forEach(p=>UI.cChoices[p.id]=!EGRESS(p.cat))}
  const hi=UI.cLang==='hi'&&r.noticeLangs.includes('hi'),L=LANG[hi?'hi':'en'];
  const items=consentPs.map(p=>{const cur=pt?consentState(pt.id,p.id)==='granted':UI.cChoices[p.id];const minor=pt&&pt.age<18&&EGRESS(p.cat);
    return `<div class="pitem"><div style="flex:1"><b>${hi?HI[p.id]||esc(p.name):esc(p.name)}${EGRESS(p.cat)?' <span class="muted" style="font-weight:400">(optional)</span>':''}</b><span>${esc(p.desc)}</span></div><label class="toggle"><input type="checkbox" ${cur?'checked':''} ${minor?'disabled':''} onchange="cToggle('${p.id}',this.checked)"><i></i></label></div>`}).join('');
  const newName={hos:'Ananya Rao',lab:'Kiran Shetty',img:'Rekha Iyer',tpa:'Manoj Pillai',ins:'Sanjay Gupta',pha:'Tara Singh',dig:'Aditya Bose'}[S.cid];
  const rows=[...r.ledger].reverse().slice(0,40).map(e=>{const p=person(e.pid);return `<tr class="${r.tamper===e.seq?'tampered':''}"><td class="mono small">#${e.seq}</td><td class="small">${fmtTs(e.ts)}</td><td><b class="small">${esc(p?p.name:e.pid)}</b><div class="small muted">${e.pid}</div></td><td class="small">${esc(purposeOf(e.purpose).name)}</td><td>${e.action==='granted'?pill('ok','Granted'):pill('mute','Withdrawn')}</td><td class="small">${esc(e.channel)} · ${e.lang.toUpperCase()} · v${e.nv}</td><td class="hash">${e.hash.slice(0,10)}…<br><span class="muted">prev ${e.prev.slice(0,8)}…</span></td></tr>`}).join('');
  const cov=consentPs.map(p=>`<div class="flex small" style="padding:3px 0"><span style="flex:1">${esc(p.name)}</span><span style="width:110px">${bar(coverage(p.id),EGRESS(p.cat)?'var(--violet)':'')}</span><b style="width:38px;text-align:right">${Math.round(100*coverage(p.id))}%</b></div>`).join('');
  return phead('Product 03 · Consent & notice management','Itemised notice, purpose-level consent, one-tap withdrawal',`What the ${esc(C.principal)} sees on the left. What an auditor sees on the right: every grant and withdrawal is a hash-chained entry, so ${esc(C.name)} can prove what was agreed, under which notice, and when.`)+
  `<div class="grid" style="grid-template-columns:330px 1fr">
   <div><div class="card" style="margin-bottom:12px"><label class="f">${esc(C.principal[0].toUpperCase()+C.principal.slice(1))}<select onchange="UI.cPid=this.value;render()"><option value="NEW" ${isNew?'selected':''}>+ New ${esc(C.principal)} (${newName})</option>${r.people.map(p=>`<option value="${p.id}" ${UI.cPid===p.id?'selected':''}>${esc(p.name)} · ${p.id}${p.age<18?' · minor':''}</option>`).join('')}</select></label>
     <div class="flex"><span class="small muted">Language</span><div class="seg"><button class="${UI.cLang==='en'?'on':''}" onclick="UI.cLang='en';render()">English</button><button class="${UI.cLang==='hi'?'on':''}" onclick="UI.cLang='hi';render()">हिन्दी</button></div></div>
     ${!r.noticeLangs.includes('hi')?`<div class="small" style="margin-top:8px;color:var(--amber)">Hindi notice not published yet.</div><button class="btn sm pri" style="margin-top:6px" onclick="publishHindi()">Publish itemised notice v3 (EN + HI)</button>`:''}</div>
    <div class="phone" id="phone"><div class="screen"><div class="bar1"><span style="opacity:.7">${L.t} · v${r.noticeVer}</span><b>${esc(C.name)}</b></div>
     <div class="body"><p style="margin:0 0 10px;color:var(--ink2)"><b>${pt?esc(pt.name):newName}</b>${pt&&pt.guardian?' · consent by '+esc(pt.guardian):''}<br>${L.i}</p>${items}
      <div class="small muted" style="margin:8px 0 4px">${L.legit}:</div>${legitPs.map(p=>`<div class="small" style="padding:2px 0">• ${hi?HI[p.id]||esc(p.name):esc(p.name)} <span class="cite">${esc(p.cite)}</span></div>`).join('')}
      <p class="small muted" style="margin:8px 0 0">Grievance officer: privacy@${S.cid}.example · Complaints: ${S.j==='eu'?'supervisory authority':'Data Protection Board of India'}.</p></div>
     <div class="foot">${isNew?`<button class="btn pri" style="justify-content:center" onclick="giveConsent('${newName}')">${L.btn}</button>`:`<div class="small muted" style="text-align:center">Each switch writes to the ledger instantly</div>`}</div></div></div></div>
   <div class="grid" style="align-content:start">
    <div class="card"><h3>Consent coverage by purpose</h3><div class="sub">Share of ${esc(C.principals.toLowerCase())} with a valid ledger entry · violet = optional egress purposes</div>${cov}</div>
    <div class="card" id="ledgerCard" style="min-width:0"><div class="ch"><div><h3>Consent ledger</h3><div class="sub">${r.ledger.length} entries · SHA-256 hash chain · head <span class="hash">${r.ledger.length?r.ledger[r.ledger.length-1].hash.slice(0,16):''}…</span></div></div>
     <div class="flex">${v.ok?'<span class="chain-ok">✓ Chain verified</span>':`<span class="chain-bad">✗ Tampering at #${v.at}</span>`}<button class="btn sm" onclick="verifyNow()">Verify</button>${r.tamper?`<button class="btn sm" onclick="untamper()">Restore</button>`:`<button class="btn sm danger" onclick="tamper()">Simulate tampering</button>`}</div></div>
     <div style="overflow:auto;max-height:520px"><table><thead><tr><th>#</th><th>Time</th><th>Who</th><th>Purpose</th><th>Action</th><th>Channel · notice</th><th>Hash</th></tr></thead><tbody>${rows}</tbody></table></div></div>
   </div></div>`;
}
function cToggle(pu,on){
  if(UI.cPid==='NEW'){UI.cChoices[pu]=on;return}
  const r=R(),pt=person(UI.cPid);
  appendLedger(r,{ts:Date.now(),pid:pt.id,purpose:pu,action:on?'granted':'withdrawn',channel:'Self-service app',lang:UI.cLang,nv:r.noticeVer});
  if(!on)setAns('CON-03','yes','Withdrawal as easy as consent');
  logEv(S.cid,'consent',`${pt.name}: ${purposeOf(pu).name} ${on?'granted':'withdrawn'}`,'Ledger #'+r.ledger.length);
  save();toast(on?'ok':'warn',on?'Consent recorded':'Consent withdrawn',`${pt.name} · ${purposeOf(pu).name} · ledger #${r.ledger.length}. Rules engine updated.`);render();
}
function giveConsent(name){
  const r=R(),C=cfg();let pt=r.people.find(p=>p.name===name);
  if(!pt){pt={id:S.cid.toUpperCase()+'-'+(1001+r.people.length),name,age:34};r.people.push(pt)}
  const n=Object.entries(UI.cChoices).filter(x=>x[1]);
  for(const [k] of n)appendLedger(r,{ts:Date.now(),pid:pt.id,purpose:k,action:'granted',channel:'Counter tablet',lang:UI.cLang,nv:r.noticeVer});
  ['CON-01','CON-02','NOT-04'].forEach(g=>setAns(g,'yes','Consent ledger live at collection'));
  logEv(S.cid,'consent',`${name}: itemised consent captured`,n.map(x=>purposeOf(x[0]).name).join(', '));
  UI.cPid=pt.id;save();toast('ok','Consent captured',`${n.length} purposes granted · notice v${r.noticeVer} in ${UI.cLang==='hi'?'Hindi':'English'}`);render();
}
function publishHindi(){const r=R();r.noticeLangs=['en','hi'];r.noticeVer=3;UI.cLang='hi';['NOT-01','NOT-02','NOT-03'].forEach(g=>setAns(g,'yes','Itemised bilingual notice v3'));logEv(S.cid,'notice','Itemised notice v3 published (EN + HI)','');save();toast('ok','Notice v3 published','English and Hindi; new consents reference v3');render()}
function verifyNow(){const v=verifyLedger();v.ok?toast('ok','Ledger verified',`${R().ledger.length} entries recomputed and matched`):toast('bad','Verification failed',`Entry #${v.at} was altered after it was written`)}
function tamper(){const r=R(),e=r.ledger[Math.min(5,r.ledger.length-1)];r.tamper=e.seq;r._orig=e.action;e.action=e.action==='granted'?'withdrawn':'granted';save();toast('bad','Someone edited a consent record',`Entry #${e.seq} changed directly in the database`);render()}
function untamper(){const r=R(),e=r.ledger.find(x=>x.seq===r.tamper);if(e)e.action=r._orig;r.tamper=null;save();render()}

// ================= PRODUCT 04: SECURITY CONTROLS / RULES ENGINE =================
function vSecurity(){
  const C=cfg(),r=R();
  const outs=C.flows.map((f,i)=>({f,i})).filter(x=>isRecipient(C,x.f.t));
  const clinOne=outs.find(x=>!EGRESS(purposeOf(x.f.p).cat)&&purposeOf(x.f.p).basis==='consent');
  const list=r.events.filter(e=>UI.evFilter==='all'||e.decision===UI.evFilter);
  const preview=f=>{const ev={flow:f,count:f.count||0};if(!f.count&&purposeOf(f.p).basis==='consent')ev.pid=r.people[0].id;return evaluate(ev).decision};
  return phead('Product 04 · Data security controls','Every flow checked against consent, contract and the law','Clinical paths are observed, recorded and flagged — never blocked. Marketing, research and commercial egress without a lawful basis is stopped at the boundary.',
    `<button class="btn ${liveTimer?'dark':''}" onclick="setLive(!liveTimer);render()">${liveTimer?'■ Stop live traffic':'● Start live traffic'}</button>`)+
  `<div class="grid" style="grid-template-columns:340px 1fr">
   <div class="grid" style="align-content:start"><div class="card"><h3>Send a flow</h3><div class="sub">Each runs through the rules engine</div><div class="scen" id="scen">
    ${clinOne?`<button onclick="fireFlow(S.cid,cfg().flows[${clinOne.i}],{missing:true})" id="sc-missing"><b>${esc(clinOne.f.label)}</b><span>Clinical path · ${esc(C.principal)} with no consent on file</span><em>${pill('warn','Flags')}</em></button>`:''}
    ${outs.filter(x=>x!==clinOne||true).map(x=>`<button onclick="fireFlow(S.cid,cfg().flows[${x.i}])"><b>${esc(x.f.label)}</b><span>${esc(nodeOf(x.f.f).name)} → ${esc(nodeOf(x.f.t).name)}${x.f.count?' · '+fmtN(x.f.count)+' records':''}</span><em>${decPill(preview(x.f))}</em></button>`).join('')}
    <button onclick="fireRole(S.cid)"><b>${esc(C.role.label)}</b><span>Detect · access outside role</span><em>${pill('warn','Flags')}</em></button>
    <button onclick="const e=fireAnomaly(S.cid);UI.evOpen=e.id;render()" id="sc-anomaly"><b>${esc(C.anomaly.label)}</b><span>Detect · ${fmtN(C.anomaly.count)} records · possible breach</span><em>${pill('warn','Flags')}</em></button>
   </div></div></div>
   <div class="card"><div class="ch"><div><h3>Decision stream</h3><div class="sub">Click an event for the reasoning and citations</div></div>
    <div class="seg">${['all','allowed','flagged','blocked'].map(f=>`<button class="${UI.evFilter===f?'on':''}" onclick="UI.evFilter='${f}';render()">${f[0].toUpperCase()+f.slice(1)} ${f==='all'?r.events.length:r.events.filter(e=>e.decision===f).length}</button>`).join('')}</div></div>
    <div class="feed">${list.slice(0,80).map((e,i)=>{const pt=e.pid?person(e.pid):null;
     return `<div class="ev ${i===0&&Date.now()-e.ts<2500?'new':''}" onclick="UI.evOpen=UI.evOpen==='${e.id}'?null:'${e.id}';render()"><div class="tm">${fmtT(e.ts)}</div><div><div class="tt">${esc(e.label)}</div>
      <div class="ds">${esc(nodeOf(e.flow.f).name)}${e.flow.t!==e.flow.f?' → '+esc(nodeOf(e.flow.t).name):''} · ${esc(purposeOf(e.flow.p).name)}${pt?' · '+esc(pt.name):''}${e.count?' · '+fmtN(e.count)+' records':''} · <span class="muted">${esc(e.actor)}</span></div>
      ${UI.evOpen===e.id?`<div class="checks">${e.checks.map(c=>`<div><span class="ic" style="color:${{ok:'var(--green)',warn:'var(--amber)',bad:'var(--red)',info:'var(--blue)'}[c.lvl]}">${{ok:'✓',warn:'!',bad:'✕',info:'i'}[c.lvl]}</span><span style="flex:1">${esc(c.text)}</span><span class="cite">${esc(c.cite||'')}</span></div>`).join('')}
       ${e.anomaly?`<div style="margin-top:8px"><button class="btn sm pri" onclick="event.stopPropagation();openIncident('${e.id}')">Open breach incident →</button></div>`:''}</div>`:''}</div><div>${decPill(e.decision)}</div></div>`}).join('')||'<div class="empty">No events yet</div>'}</div></div></div>`;
}
function setLive(on){
  clearInterval(liveTimer);liveTimer=null;
  if(on&&S.cid){const id=S.cid;liveTimer=setInterval(()=>{if(S.cid!==id){setLive(false);return}
    const C=cfg(id),outs=C.flows.filter(f=>isRecipient(C,f.t)&&!f.count);Math.random()<.12?fireRole(id):fireFlow(id,rnd(outs))},1800)}
  renderNav();
}
function onEvent(ev,id){
  if(id!==S.cid)return;pulse(ev);
  const pt=ev.pid?person(ev.pid):null,c=ev.checks.find(x=>x.lvl==='bad')||ev.checks.find(x=>x.lvl==='warn')||ev.checks[0];
  if(!liveTimer||ev.decision!=='allowed')toast(ev.decision==='allowed'?'ok':ev.decision==='flagged'?'warn':'bad',`${ev.decision==='allowed'?'Allowed':ev.decision==='flagged'?(ev.anomaly?'Flagged':'Allowed · flagged'):'Blocked'} — ${ev.label}`,(pt?pt.name+' · ':'')+c.text);
  if(ev.decision==='blocked'){const g=EGRESS(purposeOf(ev.flow.p).cat)?(purposeOf(ev.flow.p).cat==='marketing'?'CON-06':'CON-07'):null;if(g)setAns(g,'yes','Rules engine consent gate enforced')}
  if(['security','flows','home'].includes(S.view))setTimeout(render,ev.flow.f!==ev.flow.t&&S.view==='flows'?1200:0);
}

// ================= PRODUCT 05: RIGHTS =================
function vRights(){
  const C=cfg(),r=R(),open=r.requests.filter(x=>x.status==='open');
  if(!UI.rSel&&r.requests.length)UI.rSel=(open[0]||r.requests[0]).id;
  const q=r.requests.find(x=>x.id===UI.rSel);
  let detail='<div class="card empty">No requests yet. Log one to see the workflow.</div>';
  if(q){const t=RT[q.type],pt=person(q.pid),left=Math.ceil((reqDue(q)-Date.now())/DAY);
    detail=`<div class="card" id="reqDetail"><div class="ch"><div><div class="eyebrow">${q.id} · ${t.name} request</div><h3 style="font-size:17px">${esc(pt.name)} <span class="muted small" style="font-weight:500">${pt.id}</span></h3><div class="sub">Received ${fmtD(q.opened)} via ${esc(q.channel)} · <span class="cite">${S.j==='eu'?'GDPR Art 12, 15–22':t.cite}</span></div></div>
     ${q.status==='closed'?pill('ok','Closed '+fmtD(q.closed)):left<0?pill('bad',`${-left} days overdue`):pill(left<7?'warn':'info',`${left} days to SLA`)}</div>
     ${q.detail?`<div class="checks" style="margin-bottom:10px">${esc(q.detail)}</div>`:''}
     <div class="steps">${t.steps.map((s,i)=>`<div class="step ${i<q.step?'done':i===q.step&&q.status==='open'?'cur':''}"><div class="dot">${i<q.step?'✓':i+1}</div><div><b style="font-size:13px">${s}</b><div class="small muted">${stepNote(q,i)}</div></div><div>${i===q.step&&q.status==='open'?`<button class="btn sm pri" onclick="advReq('${q.id}')">${i===t.steps.length-1?'Complete':'Do it'}</button>`:''}</div></div>`).join('')}</div></div>`}
  return phead('Product 05 · Data Principal rights','Access, correction, erasure, grievance and nomination',`Each request is a tracked workflow that uses the data map, so the platform already knows which systems and processors hold this ${esc(C.principal)}'s data.`,`<button class="btn pri" onclick="newReq()">+ Log a request</button>`)+
  `<div class="grid g4" style="margin-bottom:16px">${['access','correction','erasure','grievance'].map(k=>`<div class="card kpi"><div class="l">${RT[k].name}</div><div class="v">${r.requests.filter(x=>x.type===k).length}</div><div class="d">${r.requests.filter(x=>x.type===k&&x.status==='open').length} open</div></div>`).join('')}</div>
  <div class="grid g-1-2"><div class="card" style="padding:8px 6px;align-self:start"><table><thead><tr><th>ID</th><th>Type</th><th>Who</th><th>Due</th></tr></thead><tbody>
  ${[...r.requests].sort((a,b)=>(a.status>b.status?-1:1)||b.opened-a.opened).map(x=>{const left=Math.ceil((reqDue(x)-Date.now())/DAY);return `<tr class="click ${UI.rSel===x.id?'sel':''}" onclick="UI.rSel='${x.id}';render()"><td class="mono small">${x.id}</td><td>${RT[x.type].name}</td><td class="small">${esc(person(x.pid).name)}</td><td>${x.status==='closed'?pill('ok','Closed'):left<0?pill('bad','Overdue'):pill(left<7?'warn':'mute',left+'d')}</td></tr>`}).join('')||'<tr><td colspan="4" class="empty">None</td></tr>'}
  </tbody></table><div class="hr"></div><label class="flex small" style="padding:0 8px 6px;align-items:flex-start"><input type="checkbox" ${ans('RET-02')==='yes'?'checked disabled':''} onchange="setAns('RET-02','yes','Purpose-expiry rules switched on');save();render()"><span><b>Purpose-expiry rules</b> — erase automatically when a purpose ends, subject to statutory retention <span class="cite">DPDP S.8(7)</span></span></label></div>${detail}</div>`;
}
function stepNote(q,i){
  const C=cfg(),pt=person(q.pid);
  const holds=C.systems.map(s=>s.name).join(', ');
  const m={'erasure-1':`Found in ${holds}${R().processors.length?' and '+R().processors.filter(p=>p.contract==='valid').slice(0,2).map(p=>p.name).join(', '):''}`,
    'erasure-2':'Records under statutory retention are held; contact, marketing and messaging data released for erasure.',
    'erasure-3':'Optional-purpose consents withdrawn on the ledger; non-held data erased.','erasure-4':'Erasure instructions sent to processors; acknowledgements tracked.','erasure-5':'Erasure certificate stored in the evidence pack.',
    'access-1':`${C.systems.length} systems queried through connectors`,'access-2':`Includes every recipient from the data map (${C.recipients.length})`,
    'grievance-1':'Traced through the ledger and the decision stream','grievance-2':'Root cause fixed; processor instructed','correction-3':'Correction pushed to recipients that received the record'};
  return m[q.type+'-'+i]||'';
}
function advReq(id){
  const r=R(),q=r.requests.find(x=>x.id===id),t=RT[q.type];q.step++;
  if(q.type==='erasure'&&q.step===4)for(const p of cfg().purposes.filter(p=>p.basis==='consent'&&(EGRESS(p.cat)||p.cat==='communication')))if(consentState(q.pid,p.id)==='granted')appendLedger(r,{ts:Date.now(),pid:q.pid,purpose:p.id,action:'withdrawn',channel:'Erasure '+q.id,lang:'en',nv:r.noticeVer});
  if(q.step>=t.steps.length){q.status='closed';q.closed=Date.now();setAns(t.gap,'yes',`${q.id} closed in workflow`);setAns('RGT-07','yes','Requests tracked with SLA');logEv(S.cid,'rights',`${q.id} ${t.name} request closed`,'Within SLA');toast('ok',`${t.name} request closed`,`${q.id} · evidence added`)}
  save();render();
}
function newReq(){
  const r=R();modal(`<h3>Log a request</h3><p class="muted small">From the app, grievance desk, email or counter.</p>
  <label class="f">Type<select id="nrT">${Object.entries(RT).map(([k,v])=>`<option value="${k}" ${k==='erasure'?'selected':''}>${v.name}</option>`).join('')}</select></label>
  <label class="f">Who<select id="nrP">${r.people.map(p=>`<option value="${p.id}">${esc(p.name)} · ${p.id}</option>`).join('')}</select></label>
  <label class="f">Channel<select id="nrC"><option>App</option><option>Grievance desk</option><option>Email to DPO</option></select></label>
  <div class="flex" style="justify-content:flex-end"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn pri" onclick="createReq($('#nrT').value,$('#nrP').value,$('#nrC').value)">Create</button></div>`);
}
function createReq(type,pid,channel){const r=R(),id='DPR-'+(++r.reqSeq);r.requests.unshift({id,type,pid,opened:Date.now(),status:'open',step:0,channel,detail:type==='erasure'?'Please delete my data.':''});UI.rSel=id;closeModal();logEv(S.cid,'rights',`${id} ${RT[type].name} request received`,person(pid).name);save();render();return id}

// ================= BREACH =================
function openIncident(evId){
  const r=R(),C=cfg();if(!r.incidents.some(i=>!i.closed)){
    r.incidents.unshift({id:'INC-'+S.cid.toUpperCase()+'-'+(101+r.incidents.length),detected:Date.now()-2*HOUR-14*60e3,records:C.anomaly.count,title:C.anomaly.label,source:'Enira rules engine · volume anomaly on '+C.anomaly.actor,done:{},contained:false});
    logEv(S.cid,'breach','Incident opened from rules-engine detection',`${fmtN(C.anomaly.count)} records`)}
  save();go('breach');
}
function vBreach(){
  const C=cfg(),r=R(),inc=r.incidents.find(i=>!i.closed)||r.incidents[0];
  if(!inc)return phead('Prove · Breach response','Statutory clocks start at detection','When the rules engine detects a possible breach, every reporting clock that applies starts, and the intimations are drafted from evidence the platform already holds.')+
    `<div class="card empty" style="padding:50px"><div style="font-size:15px;color:var(--ink);font-weight:600;margin-bottom:6px">No open incidents</div><button class="btn pri" onclick="const e=fireAnomaly(S.cid);openIncident(e.id)">Simulate a detection: ${esc(C.anomaly.label)}</button></div>`;
  const cl=clocksFor(inc);
  const draft=`INTIMATION OF PERSONAL DATA BREACH — ${S.j==='eu'?'GDPR Art 33 / NIS2 Art 23':'DPDP Act S.8(6), DPDP Rules Rule 7(2)'}
${S.j==='eu'?'Controller':'Data Fiduciary'}: ${C.name}, ${C.place} (demo)
Reference: ${inc.id}
Became aware: ${fmtTs(inc.detected)}

(i)   Broad facts: ${inc.title}. Detected by ${inc.source}.
(ii)  Nature, extent, timing and location: ${fmtN(inc.records)} records of ${C.principals.toLowerCase()}
      (${C.systems.find(s=>s.id===C.anomaly.sys).cats.join(', ').toLowerCase()}) moved outside
      working hours from ${C.systems.find(s=>s.id===C.anomaly.sys).name}.
(iii) Circumstances: credentials of ${C.anomaly.actor} used beyond normal pattern.
(iv)  Mitigation: ${inc.contained?'account disabled, sessions revoked, credentials rotated (done)':'account disable and credential rotation (pending)'}.
(v)   Person responsible: under investigation.
(vi)  Prevention: least privilege, volume thresholds enforced by Enira rules engine.
(vii) Intimation to affected ${C.principals.toLowerCase()}: ${inc.done.dp||inc.done.subj?'sent '+fmtTs(inc.done.dp||inc.done.subj):'pending'}.

Contact: Grievance Officer, privacy@${S.cid}.example
Evidence attached: access-log extract (Rule 6), data-map lineage, ledger head ${r.ledger[r.ledger.length-1].hash.slice(0,16)}…`;
  return phead('Prove · Breach response',`${inc.id} · ${esc(inc.title)}`,`Detected ${fmtTs(inc.detected)} by ${esc(inc.source)}. ${fmtN(inc.records)} records. Every clock under ${S.j==='eu'?'GDPR and NIS2':'the DPDP Rules and CERT-In Directions'} is running.`,
    inc.closed?pill('ok','Closed'):`<button class="btn ${inc.contained?'':'pri'}" onclick="contain()" ${inc.contained?'disabled':''}>${inc.contained?'✓ Contained':'Contain: disable account & revoke'}</button>`)+
  `<div class="grid" style="grid-template-columns:repeat(${cl.length},1fr);margin-bottom:16px" id="clocks">${cl.map(c=>{const left=c.due-Date.now(),late=!c.done&&left<0,h=Math.floor(Math.abs(left)/HOUR),m=Math.floor(Math.abs(left)%HOUR/60e3);
    return `<div class="clock ${c.done?'done':late?'late':''}"><div class="tt">${c.t}</div><span class="cite" style="justify-self:start">${c.cite}</span><div class="big">${c.done?'✓ Filed':(late?'−':'')+(h>=48?Math.floor(h/24)+'d '+(h%24)+'h':h+'h '+pad(m)+'m')}</div>
    <div class="small muted">${c.done?fmtTs(c.done):(c.soft?c.soft+' · target ':'due ')+fmtTs(c.due)}</div>${c.done?'':`<button class="btn sm ${late?'':'pri'}" onclick="fileClock('${inc.id}','${c.k}')">Generate & file</button>`}</div>`}).join('')}</div>
  <div class="grid g-3-2"><div class="card"><div class="ch"><div><h3>Draft intimation</h3><div class="sub">Pre-filled from the incident, data map and logs. Counsel reviews before filing.</div></div></div><textarea class="draft" id="draft">${esc(draft)}</textarea></div>
   <div class="card"><h3>Blast radius</h3><div class="sub">From the data map</div>
    ${[['People affected',fmtN(inc.records)],['System',C.systems.find(s=>s.id===C.anomaly.sys).name],['Data categories',C.systems.find(s=>s.id===C.anomaly.sys).cats.join(', ')],['Processors to inform',r.processors.filter(p=>p.contract==='valid').slice(0,2).map(p=>p.name).join(', ')]].map(x=>`<div class="flex" style="padding:6px 0;border-bottom:1px solid #eef1f6"><span class="muted small" style="flex:1">${x[0]}</span><b class="small" style="text-align:right">${esc(x[1])}</b></div>`).join('')}
    ${!inc.closed&&cl.every(c=>c.done)?`<div class="hr"></div><button class="btn pri" onclick="closeInc('${inc.id}')">Close incident</button>`:''}</div></div>`;
}
function contain(){const i=R().incidents.find(i=>!i.closed);i.contained=Date.now();setAns('SEC-05','yes','Anomaly detected and contained');logEv(S.cid,'breach','Incident contained','Account disabled; sessions revoked');save();toast('ok','Contained','Account disabled · sessions revoked · credentials rotated');render()}
function fileClock(id,k){const i=R().incidents.find(x=>x.id===id);i.done[k]=Date.now();const c=clocksFor(i).find(c=>c.k===k);
  ({certin:['BRE-04'],board:['BRE-02'],dp:['BRE-03'],report:['BRE-02','BRE-07'],gdpr:['BRE-02'],subj:['BRE-03'],nis2ew:['BRE-04'],nis2n:['BRE-07']}[k]||[]).forEach(g=>setAns(g,'yes','Intimation filed in time'));
  setAns('BRE-01','yes','Breach playbook executed');logEv(S.cid,'breach',`${c.t} — filed`,`${id} · ${c.cite}`);save();toast('ok','Filed',`${c.t} · timestamp recorded`);render()}
function closeInc(id){const i=R().incidents.find(x=>x.id===id);i.closed=Date.now();logEv(S.cid,'breach',`${id} closed`,'All intimations filed');save();render()}

// ================= EVIDENCE =================
function vEvidence(){
  const C=cfg(),r=R(),gs=applicable(S.cid),cats=[...new Set(gs.map(g=>g.cat))],v=verifyLedger();
  return phead('Prove · Evidence & audit pack','Continuous evidence, ready for the auditor',`Every assessment answer, policy approval, task, training session, consent, decision and filing for ${esc(C.name)} lands here. The audit pack is generated from the record, not assembled by hand.`,
    `<button class="btn pri" onclick="auditPack()">Generate audit pack</button>`)+
  `<div class="grid g4" style="margin-bottom:16px">${[['Readiness',score(S.cid)+'%',`${gapCounts(S.cid).met}/${gs.length} controls met`],['Consent ledger',r.ledger.length,v.ok?'Chain verified':'Chain broken'],['Decisions logged',r.events.length,'retained one year'],['Policies published',polStats(S.cid).published+'/'+polStats(S.cid).all,'with approval trail']].map(k=>`<div class="card kpi"><div class="l">${k[0]}</div><div class="v">${k[1]}</div><div class="d">${k[2]}</div></div>`).join('')}</div>
  <div class="grid g2"><div class="card"><h3>Readiness by obligation</h3><div class="sub">${S.j==='eu'?'GDPR · EHDS · NIS2 mapping':'DPDP Act 2023, Rules 2025 and sector rules'}</div>
   <table><tbody>${cats.map(k=>{const x=gs.filter(g=>g.cat===k),met=x.filter(g=>ans(g.id)==='yes').length;return `<tr><td><b class="small">${CATS[k].name}</b><div class="small muted">${S.j==='eu'?CATS[k].eu:POLICIES[CATS[k].pol].name}</div></td><td style="width:30%">${bar(met/x.length,met===x.length?'var(--green)':'')}</td><td class="small" style="text-align:right">${met}/${x.length}</td></tr>`}).join('')}</tbody></table></div>
   <div class="card"><h3>Evidence trail</h3><div class="sub">Generated by actions in this workspace</div>
   ${r.evidence.slice(0,25).map(e=>`<div class="flex" style="padding:7px 0;border-bottom:1px solid #eef1f6;align-items:flex-start"><span class="mono small muted" style="width:92px;flex:none">${fmtTs(e.ts)}</span><div style="flex:1"><b class="small">${esc(e.title)}</b><div class="small muted">${esc(e.detail)}</div></div><span class="tag">${e.kind}</span></div>`).join('')||'<div class="empty">Take any action — answer a control, publish a policy, sign a contract — and it appears here.</div>'}</div></div>`;
}
function auditPack(){
  setAns('GOV-07','yes','Audit pack / KPI pack generated');save();
  const C=cfg(),r=R(),gs=applicable(S.cid),v=verifyLedger();
  const w=window.open('','_blank');if(!w){toast('warn','Pop-up blocked','Allow pop-ups to open the audit pack');render();return}
  w.document.write(`<!DOCTYPE html><html><head><title>Audit pack — ${esc(C.name)}</title><style>body{font-family:Inter,system-ui,sans-serif;max-width:900px;margin:30px auto;color:#0f1b2d;font-size:12.5px;padding:0 20px}h1{font-size:22px;margin:0}h2{font-size:15px;margin:24px 0 8px;border-bottom:2px solid #0d9488;padding-bottom:4px}table{width:100%;border-collapse:collapse}td,th{border-bottom:1px solid #e3e8f0;padding:5px 6px;text-align:left;vertical-align:top}th{font-size:10.5px;color:#7a879c;text-transform:uppercase}.m{font-family:monospace;font-size:11px}.k{color:#0d9488;font-weight:700;letter-spacing:.1em;font-size:11px}</style></head><body>
  <div class="k">ENIRA · COMPLIANCE RECORD · ${S.j==='eu'?'GDPR / EHDS / NIS2':'DPDP ACT 2023 & RULES 2025'}</div><h1>Audit pack — ${esc(C.name)}</h1><p>${esc(C.type)} · ${esc(C.place)} · Generated ${fmtTs(Date.now())} · Readiness ${score(S.cid)}% · Synthetic demo data</p>
  <h2>1. Controls</h2><table><tr><th>ID</th><th>Control</th><th>Status</th><th>Reference</th></tr>${gs.map(g=>`<tr><td class="m">${g.id}</td><td>${esc(g.q)}</td><td>${ans(g.id)}</td><td class="m">${esc(citeOf(g))}</td></tr>`).join('')}</table>
  <h2>2. Policies</h2><table>${polsFor(S.cid).map(p=>`<tr><td>${esc(POLICIES[p].name)}</td><td>${esc((POLST[r.pol[p]]||['','Not generated'])[1])}</td></tr>`).join('')}</table>
  <h2>3. Training</h2><table>${Object.entries(r.train).map(([k,t])=>`<tr><td>${esc(TRAINING[k].name)}</td><td>${t.done} / ${t.n}</td></tr>`).join('')}</table>
  <h2>4. Processors</h2><table>${r.processors.map(p=>`<tr><td>${esc(p.name)}</td><td>${esc(p.service)}</td><td>${esc(p.loc)}</td><td>${p.contract}</td></tr>`).join('')}</table>
  <h2>5. Consent ledger</h2><p>${r.ledger.length} entries · verification <b>${v.ok?'PASSED':'FAILED at #'+v.at}</b> · head <span class="m">${r.ledger[r.ledger.length-1].hash}</span></p>
  <h2>6. Requests & incidents</h2><table>${r.requests.map(q=>`<tr><td>${q.id}</td><td>${RT[q.type].name}</td><td>${q.status}</td></tr>`).join('')}${r.incidents.map(i=>`<tr><td>${i.id}</td><td>${esc(i.title)}</td><td>${clocksFor(i).map(c=>c.t+': '+(c.done?'filed':'pending')).join('; ')}</td></tr>`).join('')}</table>
  <h2>7. Evidence trail</h2><table>${r.evidence.slice(0,60).map(e=>`<tr><td class="m">${fmtTs(e.ts)}</td><td>${esc(e.title)}</td><td>${esc(e.detail)}</td></tr>`).join('')}</table>
  <p style="margin-top:28px;color:#7a879c;font-size:11px">Produced by the Enira working model. Legal sign-off remains with the client's counsel and DPO.</p></body></html>`);w.document.close();render();
}

// ================= GUIDED DEMO =================
const TOUR={on:false,i:0};
const TOURS=[
 {t:'Enira master access',p:'One console, seven kinds of healthcare organisation — hospitals, labs, imaging centres, TPAs, insurers, pharmacies and digital health apps. Each card shows where the client is in the journey, how ready it is and how many of its data flows are out of place.',go:()=>{S.j='in';toConsole()},spot:'#clientGrid'},
 {t:'Open a hospital',p:'Every engagement follows the same journey: four services, then five products. The hospital has signed off its assessment and is now publishing its policies.',go:()=>openClient('hos','home'),spot:'#journeyCard'},
 {t:'Service 1 · Gap assessment',p:`${applicable('hos').length} controls apply to a hospital: the DPDP duties plus hospital rules such as medical-records retention and the Mental Healthcare Act. Answers are pre-filled from Enira's review; change one and every screen updates.`,go:()=>{UI.cat='CON';hos('assess')},spot:'#qCard'},
 {t:'Service 2 · Policies written from the gaps',p:'Each open gap becomes a policy statement and a procedure. We publish the Consent policy: its gaps move from "Gap" to "Partial" — written down, not yet done.',go:()=>{UI.pol='POL-CON';hos('policies');setTimeout(()=>{const r=R();if(r.pol['POL-CON']!=='published')polAdvance('POL-CON','published')},700)},spot:'#polDoc'},
 {t:'Service 3 · Implementation roadmap',p:'Every gap is a task with an owner, a phase and a deadline before 13 May 2027. Tasks that live in a product open it directly. Completing the quick wins closes their controls.',go:()=>{UI.implMod='all';hos('implement');setTimeout(()=>completePhase(1),900)},spot:'.content'},
 {t:'Service 4 · Training for the uninitiated',p:'Short role modules — this is what the front desk sees. Four lesson cards, a three-question check, and the session is recorded against the cohort.',go:()=>{hos('training');openModule('T-FRONT')},spot:'#trainViewer'},
 {t:'Product 01 · How data comes in and goes out',p:'The hospital\'s full data cycle. Discovery finds 2,340 discharge summaries on a shared drive, and every flow is checked: the pre-auth packet sends too much, the CRM has no contract, research has no consent gate.',go:()=>{UI.selFlow=null;UI.selNode=null;hos('flows');setTimeout(()=>scan(),600)},spot:'#mapwrap'},
 {t:'Product 02 · Vendor oversight',p:'The marketing CRM in Singapore has no contract and the research partner\'s has expired. Send the processor contract from here; the rules engine reads this register on every transfer.',go:()=>{hos('vendors');setTimeout(()=>{const p=R().processors.find(x=>x.contract==='missing');if(p)dpa(p.id)},700)},spot:'#vendorTable'},
 {t:'Product 03 · Consent & notice',p:'We publish the itemised notice in English and Hindi and capture a new patient\'s consent, one switch per purpose. Every entry is hash-chained, so consent can be proved.',go:()=>{UI.cPid='NEW';UI.cChoices=null;hos('consent');setTimeout(()=>{if(!R().noticeLangs.includes('hi'))publishHindi()},600)},spot:'#phone'},
 {t:'Product 04 · Never block a clinical path',p:'A cashless pre-auth for a patient with no claims consent goes through and is flagged. The bulk export of 4,812 contacts to the CRM is blocked: only consented records could go, and only once a contract is signed.',go:()=>{hos('security');setTimeout(()=>{$('#sc-missing')?.click()},500);setTimeout(()=>{const C=cfg(),i=C.flows.findIndex(f=>f.p==='mkt');if(i>=0){const e=fireFlow(S.cid,C.flows[i]);UI.evOpen=e.id;render()}},1800)},spot:'.feed'},
 {t:'Product 05 · Data Principal rights',p:'Access, correction, erasure, grievance and nomination run as workflows against the data map, with statutory retention holds and an erasure certificate at the end.',go:()=>hos('rights'),spot:'#reqDetail'},
 {t:'Prove · A breach in the middle of the night',p:'A service account moves 18,400 records off-hours. The incident opens with every clock running — CERT-In at 6 hours, the Board, the patients, the 72-hour report — and the intimation already drafted.',go:()=>{const e=fireAnomaly(S.cid);openIncident(e.id)},spot:'#clocks'},
 {t:'Prove · The audit pack writes itself',p:'Everything we just did is on the record, and readiness has moved. One click produces the audit pack.',go:()=>hos('evidence'),spot:'.content'},
 {t:'Same platform, a different data cycle',p:'A diagnostics lab: data comes in from collection centres, home collection and corporate rosters. The flags are different: employers receiving individual test values, reports in phlebotomists\' WhatsApp groups, test-trend data sold to pharma.',go:()=>{openClient('lab','flows');setTimeout(()=>{if(S.cid&&S.view==='flows'&&!R().discovered)scan()},600)},spot:'#mapwrap'},
 {t:'And a digital health app',p:'For an app the risk sits in SDKs, video vendors abroad and AI training. Same rules engine, same journey, different flows.',go:()=>{openClient('dig','flows');setTimeout(()=>{if(S.cid&&S.view==='flows'&&!R().discovered)scan()},600)},spot:'#mapwrap'},
 {t:'Back to the portfolio',p:'Services open the door, the platform carries the account, and every client\'s progress is visible from one console. DPDP compliance is the wedge; healthcare privacy infrastructure is the company.',go:()=>toConsole(),spot:'#clientGrid'}
];
function hos(v){if(S.cid!=='hos')openClient('hos',v);else go(v)}
function startTour(){TOUR.on=true;TOUR.i=0;runTour()}
function runTour(){
  const s=TOURS[TOUR.i];s.go();
  $('#tour').className='tour on';
  $('#tour').innerHTML=`<div class="k">Guided demo · ${TOUR.i+1} of ${TOURS.length}</div><h4>${s.t}</h4><p>${s.p}</p><div class="prog"><i style="width:${100*(TOUR.i+1)/TOURS.length}%"></i></div>
   <div class="flex"><button class="btn sm" onclick="endTour()">Exit</button><span class="sp"></span>${TOUR.i>0?'<button class="btn sm" onclick="TOUR.i--;runTour()">← Back</button>':''}<button class="btn sm pri" onclick="${TOUR.i<TOURS.length-1?'TOUR.i++;runTour()':'endTour()'}">${TOUR.i<TOURS.length-1?'Next →':'Finish'}</button></div>`;
  setTimeout(()=>spot(s.spot),80);
}
function spot(sel){document.querySelectorAll('.spot').forEach(e=>e.classList.remove('spot'));if(!sel||sel==='.content')return;const el=document.querySelector(sel);if(el){el.classList.add('spot');const b=el.getBoundingClientRect();if(b.top<70||b.top>innerHeight*.6)el.scrollIntoView({behavior:'smooth',block:'start'})}}
function endTour(){TOUR.on=false;$('#tour').className='tour';spot(null)}

// ================= START-UP =================
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal')closeModal()});
$('#resetLink').onclick=e=>{e.preventDefault();localStorage.removeItem(KEY);setLive(false);endTour();S=fresh();save();render();toast('ok','Demo reset','Seed data restored')};
document.addEventListener('keydown',e=>{if(!TOUR.on||/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))return;if(e.key==='ArrowRight'&&TOUR.i<TOURS.length-1){TOUR.i++;runTour()}if(e.key==='ArrowLeft'&&TOUR.i>0){TOUR.i--;runTour()}if(e.key==='Escape')endTour()});
S=load()||fresh();
if(S.cid)seedEvents(S.cid);
save();render();
setInterval(()=>{if(S.view==='breach'&&!document.querySelector('textarea:focus'))render()},30000);
