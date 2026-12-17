const $=id=>document.getElementById(id);
const KEY='placementV2';
let S={students:[],companies:[],active:null};
try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&d.students)S=d}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const msg=(t,type='success')=>{$('msg').innerHTML=`<div class="alert alert-${type} py-2">${esc(t)}</div>`;setTimeout(()=>$('msg').innerHTML='',3500)};
const co=()=>S.companies.find(c=>c.id===S.active);
const score=s=>+(s.cgpa*10*.4+s.apt*.2+s.cod*.25+s.com*.15).toFixed(2);
const crit=c=>`CGPA ≥${c.cgpa}, Apt ≥${c.apt}, Code ≥${c.cod}, Comm ≥${c.com}`+(c.limit?`, max ${c.limit}`:'');

function reasons(s,c){const r=[];
  if(s.cgpa<c.cgpa)r.push(`CGPA ${s.cgpa} < ${c.cgpa}`);
  if(s.apt<c.apt)r.push(`Aptitude ${s.apt} < ${c.apt}`);
  if(s.cod<c.cod)r.push(`Coding ${s.cod} < ${c.cod}`);
  if(s.com<c.com)r.push(`Comm ${s.com} < ${c.com}`);
  return r}
function evaluate(c){const el=[],ne=[];
  S.students.forEach(s=>{const r=reasons(s,c);r.length?ne.push({s,r}):el.push(s)});
  el.sort((a,b)=>score(b)-score(a)||b.cgpa-a.cgpa);return{el,ne}}
function prune(c){const ok=new Set(evaluate(c).el.map(s=>s.id));c.short=c.short.filter(id=>ok.has(id))}

function render(){
  const c=co();
  $('companySelect').innerHTML=S.companies.map(x=>`<option value="${esc(x.id)}" ${x.id===S.active?'selected':''}>${esc(x.name)}</option>`).join('')||'<option value="">No companies</option>';
  $('activeName').textContent=c?c.name:'-';
  if(c&&document.activeElement.closest('#criteriaForm')===null){
    $('cCgpa').value=c.cgpa;$('cApt').value=c.apt;$('cCod').value=c.cod;$('cCom').value=c.com;$('cLimit').value=c.limit}
  // dept filter
  const depts=[...new Set(S.students.map(s=>s.dept))].sort(),cur=$('deptFilter').value;
  $('deptFilter').innerHTML='<option value="">All departments</option>'+depts.map(d=>`<option ${d===cur?'selected':''}>${esc(d)}</option>`).join('');
  const q=$('search').value.trim().toLowerCase(),df=$('deptFilter').value;
  const match=s=>(!df||s.dept===df)&&(!q||s.id.toLowerCase().includes(q)||s.name.toLowerCase().includes(q));
  let el=[],ne=[];
  if(c){({el,ne}=evaluate(c))}
  $('sTotal').textContent=S.students.length;$('sElig').textContent=el.length;
  $('sNot').textContent=ne.length;$('sShort').textContent=c?c.short.length:0;
  $('eligBody').innerHTML=el.map((s,i)=>({s,i})).filter(o=>match(o.s)).map(({s,i})=>{
    const on=c.short.includes(s.id);
    return `<tr><td>${i+1}</td><td>${esc(s.id)}</td><td>${esc(s.name)}</td><td>${esc(s.dept)}</td><td>${score(s)}</td>
    <td>${on?'<span class="badge text-bg-success">Shortlisted</span>':'<span class="badge text-bg-secondary">Eligible</span>'}</td>
    <td><button class="btn btn-sm ${on?'btn-outline-danger':'btn-outline-success'}" data-act="tog" data-id="${esc(s.id)}">${on?'Remove':'Shortlist'}</button></td></tr>`}).join('')
    ||'<tr><td colspan="7" class="text-muted">No eligible students</td></tr>';
  $('notBody').innerHTML=ne.filter(o=>match(o.s)).map(({s,r})=>`<tr><td>${esc(s.id)}</td><td>${esc(s.name)}</td><td>${esc(s.dept)}</td><td>${esc(r.join('; '))}</td>
    <td><button class="btn btn-sm btn-outline-danger" data-act="del" data-id="${esc(s.id)}">Delete</button></td></tr>`).join('')
    ||'<tr><td colspan="5" class="text-muted">None</td></tr>';
  const elIds=new Set(el.map(s=>s.id));
  $('deptBody').innerHTML=depts.map(d=>{const t=S.students.filter(s=>s.dept===d);const e=t.filter(s=>elIds.has(s.id)).length;
    return `<tr><td>${esc(d)}</td><td>${e}</td><td>${t.length-e}</td></tr>`}).join('')||'<tr><td colspan="3" class="text-muted">No data</td></tr>';
  $('coBody').innerHTML=S.companies.map(x=>`<tr><td>${esc(x.name)}</td><td class="small">${esc(crit(x))}</td><td>${evaluate(x).el.length}</td><td>${x.short.length}</td>
    <td class="text-nowrap"><button class="btn btn-sm btn-outline-dark" data-act="use" data-id="${esc(x.id)}">Open</button>
    <button class="btn btn-sm btn-outline-success" data-act="dl" data-id="${esc(x.id)}">Download</button></td></tr>`).join('')
    ||'<tr><td colspan="5" class="text-muted">Add a company to begin</td></tr>';
  save()}

// ----- companies -----
$('btnAddCompany').onclick=()=>{
  const name=$('newCompany').value.trim();
  if(!name)return msg('Enter a company name','warning');
  if(S.companies.some(x=>x.name.toLowerCase()===name.toLowerCase()))return msg('Company already exists','warning');
  const c={id:'c'+Date.now(),name,cgpa:6.5,apt:50,cod:50,com:50,limit:0,short:[]};
  S.companies.push(c);S.active=c.id;$('newCompany').value='';render();msg(`${name} added. Set its criteria and save.`)};
$('companySelect').onchange=e=>{S.active=e.target.value;render()};
$('btnDelCompany').onclick=()=>{const c=co();if(!c||!confirm(`Delete ${c.name} and its shortlist?`))return;
  S.companies=S.companies.filter(x=>x!==c);S.active=S.companies[0]?.id||null;render()};
$('criteriaForm').onsubmit=e=>{e.preventDefault();const c=co();if(!c)return msg('Add a company first','warning');
  const v=[$('cCgpa'),$('cApt'),$('cCod'),$('cCom'),$('cLimit')].map(i=>Number(i.value||0));
  if(v[0]<0||v[0]>10||v.slice(1,4).some(x=>x<0||x>100)||v[4]<0)return msg('Check criteria values (CGPA 0-10, scores 0-100)','danger');
  [c.cgpa,c.apt,c.cod,c.com,c.limit]=v;prune(c);render();msg(`Criteria saved for ${c.name}`)};
$('btnAuto').onclick=()=>{const c=co();if(!c)return msg('Add a company first','warning');
  const {el}=evaluate(c);c.short=(c.limit>0?el.slice(0,c.limit):el).map(s=>s.id);render();
  msg(`${c.short.length} student(s) shortlisted for ${c.name}`)};

// ----- table actions -----
document.body.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;
  const id=b.dataset.id,c=co();
  if(b.dataset.act==='tog'){
    if(c.short.includes(id))c.short=c.short.filter(x=>x!==id);
    else if(c.limit>0&&c.short.length>=c.limit)return msg(`Limit of ${c.limit} reached for ${c.name}`,'warning');
    else c.short.push(id);render()}
  else if(b.dataset.act==='del'){S.students=S.students.filter(s=>s.id!==id);S.companies.forEach(x=>x.short=x.short.filter(i=>i!==id));render()}
  else if(b.dataset.act==='use'){S.active=id;render();window.scrollTo({top:0,behavior:'smooth'})}
  else if(b.dataset.act==='dl')downloadShortlist(S.companies.find(x=>x.id===id))});
$('search').oninput=render;$('deptFilter').onchange=render;

// ----- students -----
function addStudent(s){
  if(!s.id||!s.name||!s.dept)return'ID, name and department are required';
  if([s.cgpa,s.apt,s.cod,s.com].some(isNaN))return'All scores must be numbers';
  if(s.cgpa<0||s.cgpa>10||[s.apt,s.cod,s.com].some(x=>x<0||x>100))return'CGPA must be 0-10 and scores 0-100';
  if(S.students.some(x=>x.id.toLowerCase()===s.id.toLowerCase()))return`Duplicate ID ${s.id}`;
  S.students.push(s);return''}
$('studentForm').onsubmit=e=>{e.preventDefault();
  const err=addStudent({id:$('fId').value.trim(),name:$('fName').value.trim(),dept:$('fDept').value,
    cgpa:parseFloat($('fCgpa').value),apt:parseFloat($('fApt').value),cod:parseFloat($('fCod').value),com:parseFloat($('fCom').value)});
  if(err)return msg(err,'danger');e.target.reset();render();msg('Student added')};
$('btnClear').onclick=()=>{if(!confirm('Clear all students and shortlists?'))return;S.students=[];S.companies.forEach(c=>c.short=[]);render()};
$('btnSample').onclick=()=>{
  const D=['CSE','ECE','CSM','IT','EEE','MECH'],N=['Aarav','Diya','Rohan','Sneha','Karthik','Ananya','Vikram','Meera','Arjun','Priya','Rahul','Ishita'];
  N.forEach((n,i)=>addStudent({id:'S'+(101+i),name:n,dept:D[i%6],cgpa:+(5.5+((i*37)%45)/10).toFixed(1),apt:40+(i*13)%60,cod:35+(i*17)%65,com:45+(i*11)%55}));
  if(!S.companies.length){[['TCS',6,50,40,50,0],['Infosys',7,60,50,55,4],['Google',8.5,80,85,70,3]].forEach(([name,cgpa,apt,cod,com,limit],i)=>S.companies.push({id:'c'+i,name,cgpa,apt,cod,com,limit,short:[]}));S.active='c0'}
  render()};

// ----- Excel -----
const HEAD=['ID','Name','Department','CGPA','Aptitude','Coding','Communication'];
const row=s=>({ID:s.id,Name:s.name,Department:s.dept,CGPA:s.cgpa,Aptitude:s.apt,Coding:s.cod,Communication:s.com});
const sheetName=(n,used)=>{let b=n.replace(/[\\\/?*\[\]:]/g,'').slice(0,28)||'Sheet',x=b,k=2;while(used.has(x))x=b+k++;used.add(x);return x};
function shortRows(c){const {el}=evaluate(c);return el.filter(s=>c.short.includes(s.id)).map((s,i)=>({Rank:i+1,...row(s),Score:score(s)}))}
function downloadShortlist(c){if(!c)return msg('No company selected','warning');
  if(!c.short.length)return msg(`No shortlisted students for ${c.name}`,'warning');
  const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(shortRows(c)),'Shortlist');
  XLSX.writeFile(wb,`${c.name.replace(/\W+/g,'_')}_shortlist.xlsx`)}
$('btnDlShort').onclick=()=>downloadShortlist(co());
$('btnExport').onclick=()=>{if(!S.students.length)return msg('Nothing to export','warning');
  const wb=XLSX.utils.book_new(),used=new Set(['Students','Summary']);
  XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(S.students.map(row)),'Students');
  XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(S.companies.map(c=>({Company:c.name,Criteria:crit(c),Eligible:evaluate(c).el.length,Shortlisted:c.short.length}))),'Summary');
  S.companies.forEach(c=>XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(shortRows(c)),sheetName(c.name,used)));
  XLSX.writeFile(wb,'placement_report.xlsx')};
$('btnTemplate').onclick=()=>{const wb=XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([HEAD,['S001','Sample Name','CSE',8.2,75,80,70]]),'Students');XLSX.writeFile(wb,'student_template.xlsx')};
$('btnImport').onclick=()=>$('fileImport').click();
$('fileImport').onchange=async e=>{const f=e.target.files[0];if(!f)return;
  try{const wb=XLSX.read(await f.arrayBuffer());const rows=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
    let ok=0,bad=0;rows.forEach(r=>{const err=addStudent({id:String(r.ID??'').trim(),name:String(r.Name??'').trim(),dept:String(r.Department??'').trim().toUpperCase(),
      cgpa:parseFloat(r.CGPA),apt:parseFloat(r.Aptitude),cod:parseFloat(r.Coding),com:parseFloat(r.Communication)});err?bad++:ok++});
    render();msg(`Imported ${ok} student(s), skipped ${bad}`,bad?'warning':'success')}
  catch(x){msg('Could not read that file','danger')}e.target.value=''};

render();
