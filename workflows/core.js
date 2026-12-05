/* Studio Niko — workflows métier, sans modification du moteur métrologique. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.MetrologyWorkflows=api})(typeof globalThis==='object'?globalThis:this,function(){
'use strict';
const fail=m=>{throw new Error(m)};
const str=(v,n=250)=>typeof v==='string'&&v.trim()&&v.trim().length<=n?v.trim():fail('Champ texte invalide');
const date=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v?v:fail('Date invalide');
const cents=v=>{if(typeof v!=='string'||!/^\d{1,9}([.,]\d{1,2})?$/.test(v))fail('Montant invalide');const [a,b='']=v.replace(',','.').split('.');return Number(a)*100+Number(b.padEnd(2,'0'))};
const empty=()=>({version:1,events:[],reservations:[],labs:[],reports:[],costs:[],reviews:[]});
const copy=s=>JSON.parse(JSON.stringify(s));
function available(asset,today){return asset&&asset.status==='En service'&&typeof asset.due==='string'&&(()=>{try{return date(asset.due)>=today}catch{return false}})()}
function apply(state,cmd,assets,today,id,now){
 date(today);const s=copy(state);if(s.version!==1)fail('Version de registre inconnue');
 const asset=()=>{const a=assets.find(a=>a.id===cmd.assetId);if(!a)fail('Équipement inconnu');return a};
 const actor=str(cmd.actor);const e={id,at:now,actor,kind:cmd.kind,assetId:cmd.assetId||null};
 const activeLoan=a=>s.events.filter(x=>x.assetId===a.id&&['out','in'].includes(x.kind)).at(-1)?.kind==='out';
 const overlaps=(a,b,c,d)=>a<=d&&c<=b;
 switch(cmd.kind){
 case 'reserve':{const a=asset(),start=date(cmd.start),end=date(cmd.end);if(!available(a,today)||end>a.due||start<today||end<start||activeLoan(a))fail('Équipement indisponible ou échéance incompatible');if(s.reservations.some(r=>r.assetId===a.id&&r.status==='active'&&overlaps(start,end,r.start,r.end)))fail('Réservation en conflit');s.reservations.push({...e,start,end,purpose:str(cmd.purpose),status:'active'});break}
 case 'cancel':{const r=s.reservations.find(r=>r.id===cmd.ref&&r.status==='active');if(!r)fail('Réservation introuvable');r.status='cancelled';e.assetId=r.assetId;e.ref=r.id;break}
 case 'out':{const a=asset(),until=date(cmd.end);if(!available(a,today)||activeLoan(a)||until<today||until>a.due)fail('Sortie interdite');const purpose=str(cmd.purpose);const conflict=s.reservations.some(r=>r.assetId===a.id&&r.status==='active'&&overlaps(today,until,r.start,r.end)&&!(r.actor===actor&&r.start<=today&&r.end>=until));if(conflict)fail('Réservation incompatible');e.destination=purpose;e.end=until;break}
 case 'in':{const a=asset();if(!activeLoan(a))fail('Aucune sortie ouverte');e.condition=str(cmd.purpose);break}
 case 'cost':{asset();const amount=cents(cmd.amount);s.costs.push({...e,date:date(cmd.date),amount,description:str(cmd.purpose)});break}
 case 'lab':{const name=str(cmd.name),email=str(cmd.email);if(!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(email))fail('Courriel invalide');s.labs.push({...e,name,email,scope:str(cmd.scope),accreditation:String(cmd.accreditation||'').slice(0,250)});break}
 case 'report':{const a=asset(),lab=s.labs.find(l=>l.id===cmd.labId);if(!lab)fail('Laboratoire inconnu');const number=str(cmd.number),d=date(cmd.date);if(d>today)fail('Date future');if(s.reports.some(r=>r.labId===lab.id&&r.number===number&&r.assetId===a.id))fail('Certificat déjà importé');s.reports.push({...e,labId:lab.id,number,date:d,notes:str(cmd.notes,4000),status:'pending'});break}
 case 'review':{const r=s.reports.find(r=>r.id===cmd.ref&&r.status==='pending');if(!r)fail('Rapport déjà traité ou inconnu');if(!['accepted','rejected'].includes(cmd.decision))fail('Décision invalide');r.status=cmd.decision;r.review={actor,at:now,comment:str(cmd.purpose)};e.assetId=r.assetId;e.ref=r.id;break}
 case 'norm':{const standard=str(cmd.standard);if(!['ISO 9001','ISO 10012','EN 9100','ISO 13485','ISO/IEC 17025','ISO 15189','IATF 16949'].includes(standard))fail('Référentiel inconnu');s.reviews.push({...e,standard,requirement:str(cmd.requirement),evidence:str(cmd.evidence,1000),status:str(cmd.status)});break}
 default:fail('Action inconnue');
 }
 s.events.push(e);return s;
}
function indicators(s,assets,today){
 date(today);const month=today.slice(0,7),year=today.slice(0,4);
 const overdue=[],soon=[],unknown=[],loans=[];
 for(const a of assets){let d;try{d=date(a.due)}catch{unknown.push(a.id);continue}if(d<today)overdue.push({id:a.id,name:a.name,due:d});else if((Date.parse(d)-Date.parse(today))/86400000<=30)soon.push({id:a.id,name:a.name,due:d});}
 for(const a of assets){const e=s.events.filter(e=>e.assetId===a.id&&['in','out'].includes(e.kind)).at(-1);if(e?.kind==='out'&&e.end<today)loans.push(e)}
 return {today,overdue,soon,unknown,loans,monthCents:s.costs.filter(c=>c.date.startsWith(month)).reduce((n,c)=>n+c.amount,0),yearCents:s.costs.filter(c=>c.date.startsWith(year)).reduce((n,c)=>n+c.amount,0),pending:s.reports.filter(r=>r.status==='pending').length};
}
return {empty,apply,indicators,date,cents};
});
