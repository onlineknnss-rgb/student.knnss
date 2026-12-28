import {useEffect,useState} from 'react'
import {onAuthStateChanged} from 'firebase/auth'
import logo from './logo.png'
import {ICONS} from './icons.js'
import {auth,loadOwn,login,logout} from './firebase.js'
const bn=v=>String(v??'—').replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d])
const arr=v=>v?Object.values(v).filter(Boolean):[]
const CLS={c6:'৬ষ্ঠ',c7:'৭ম',c8:'৮ম',c9:'৯ম',c10:'১০ম'}
const TABS=[['home','হোম','home'],['notice','নোটিশ','bell'],['att','হাজিরা','cal'],['result','ফলাফল','award'],['profile','প্রোফাইল','user']]
const photo=u=>{const m=String(u||'').match(/drive\.google\.com\/file\/d\/([\w-]+)/);return m?'https://drive.google.com/thumbnail?id='+m[1]+'&sz=w600':/^(https?:|data:image\/)/.test(u||'')?u:''}
const Icon=({n})=><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{__html:ICONS[n]||''}}/>
const Card=({children})=><div className="card">{children}</div>
const Empty=()=><Card>এখনো কোনো তথ্য নেই।</Card>

function Login(){
  const [show,setShow]=useState(false),[id,setId]=useState(''),[pass,setPass]=useState(''),[err,setErr]=useState(''),[busy,setBusy]=useState(false)
  const submit=async e=>{e.preventDefault();setBusy(true);setErr('')
    try{await login(id,pass)}catch(x){setErr(x.message);setBusy(false)}}
  return <form className="card" onSubmit={submit}><h2>স্বাগতম</h2>
    <input className="field" placeholder="স্টুডেন্ট আইডি" value={id} onChange={e=>setId(e.target.value)} required/>
    <input className="field" type={show?'text':'password'} placeholder="পাসওয়ার্ড" value={pass} onChange={e=>setPass(e.target.value)} required/>
    <label><input type="checkbox" checked={show} onChange={e=>setShow(e.target.checked)}/> পাসওয়ার্ড দেখাও</label><p className="err">{err}</p><button className="pill primary" disabled={busy}>{busy?'যাচাই হচ্ছে…':'লগইন করো'}</button></form>
}
const QUICK=[['notice','আমার নোটিশ','bell'],['att','উপস্থিতির তথ্য','cal'],['result','পরীক্ষার ফলাফল','award'],['profile','আমার প্রোফাইল','user'],['fee','বেতন ও ফি','wallet']]
const greet=()=>{const h=+new Date().toLocaleString('en-GB',{timeZone:'Asia/Dhaka',hour:'2-digit',hour12:false});return h<12?'সুপ্রভাত':h<17?'শুভ অপরাহ্ন':'শুভ সন্ধ্যা'}
function Home({d,go}){
  const p=d.profile||{}, days=Object.values(d.attendance?.days||{}), total=days.filter(v=>v!=='V').length
  const rate=total?bn(Math.round(days.filter(v=>v==='P'||v==='L').length*100/total))+'%':'—'
  const last=arr(d.results).sort((a,b)=>(a.year-b.year)||((a.at||0)-(b.at||0))).pop()
  const stats=[['cal',rate,'উপস্থিতির হার','att'],['award',last?bn((+last.gpa||0).toFixed(2)):'—','সর্বশেষ GPA','result'],['bell',bn(arr(d.notices).length),'মোট নোটিশ','notice'],['wallet',d.fee?.due==null?'—':'৳'+bn(d.fee.due),'বকেয়া','fee']]
  return <><div className="card hero-card"><div className="hero-flex">
    {photo(p.photo)?<img className="hero-photo" src={photo(p.photo)} alt="" referrerPolicy="no-referrer"/>:<div className="hero-ini">{p.name?.charAt(0)}</div>}
    <div><div>আসসালামু আলাইকুম · {greet()}</div><h2>{p.name}</h2><div>{CLS[p.classKey]} শ্রেণি{p.section&&' · শাখা '+p.section}</div>
    <div className="chips"><span className="chip">রোল: {bn(p.roll)}</span>{p.loginId&&<span className="chip">আইডি: {p.loginId}</span>}</div></div></div></div>
    <div className="stat-grid">{stats.map(([i,v,l,k])=><div className="stat" key={k} onClick={()=>go(k)}><div className="tile"><Icon n={i}/></div><h2>{v}</h2><div>{l}</div></div>)}</div>
    <h3>দ্রুত প্রবেশ</h3><div className="quick">{QUICK.map(([k,t,i])=><button key={k} onClick={()=>go(k)}><span className="tile"><Icon n={i}/></span><b>{t}</b></button>)}</div><br/>
    <Card><h3>সাম্প্রতিক নোটিশ</h3>{arr(d.notices).slice(0,3).map((n,i)=><p className="line" key={i} onClick={()=>go('notice')}><b>{n.title}</b><small>{bn(n.date||'')}</small></p>)}</Card></>
}
const Notice=({d})=>arr(d.notices).length?arr(d.notices).map((n,i)=><Card key={i}><small>{bn(n.date||'')}</small><h3>{n.title}</h3><p>{n.details}</p>
  {/^https?:/.test(n.fileUrl||'')&&<a href={n.fileUrl} target="_blank" rel="noopener noreferrer">সংযুক্ত ফাইল</a>}</Card>):<Empty/>
function Att({d}){
  const days=d.attendance?.days||{}, months=[...new Set(Object.keys(days).map(k=>k.slice(0,7)))].sort()
  const [pick,setPick]=useState('')
  if(!months.length) return <Empty/>
  const m=pick||months[months.length-1], [y,mo]=m.split('-').map(Number)
  const lead=(new Date(Date.UTC(y,mo-1,1)).getUTCDay()+1)%7, len=new Date(Date.UTC(y,mo,0)).getUTCDate()
  const all=Object.values(days), count=c=>all.filter(v=>v===c).length, total=all.length-count('V')
  const L={P:'উপস্থিত',A:'অনুপস্থিত',L:'দেরি',V:'ছুটি'}
  return <><Card><h3>উপস্থিতি {total?bn(Math.round((count('P')+count('L'))*100/total))+'%':'—'}</h3>
    {Object.entries(L).map(([k,t])=><p className="line" key={k}><span>{t}</span><b>{bn(count(k))} দিন</b></p>)}</Card>
    <Card><select className="field" value={m} onChange={e=>setPick(e.target.value)}>{months.map(x=><option key={x} value={x}>{bn(x)}</option>)}</select>
    <div className="cal">{['শনি','রবি','সোম','মঙ্গল','বুধ','বৃহঃ','শুক্র'].map(x=><div className="dow" key={x}>{x}</div>)}
      {Array.from({length:lead},(_,i)=><div key={'b'+i} className="day blank"/>)}
      {Array.from({length:len},(_,i)=>{const st=days[m+'-'+String(i+1).padStart(2,'0')];return <div key={i} className={'day '+(st||'')}>{bn(i+1)}{st&&<small>{L[st]}</small>}</div>})}
    </div></Card></>
}
function Profile({d,go}){
  const p=d.profile||{}
  const rows=[['নাম (ইংরেজি)',p.nameEn],['শ্রেণি',CLS[p.classKey]],['শাখা',p.section],['বিভাগ',p.group],['রোল',p.roll],['রেজি. নং',p.regNo],['লিঙ্গ',p.gender],['ধর্ম',p.religion],['জন্ম তারিখ',p.dob],['রক্তের গ্রুপ',p.blood],['ভর্তির তারিখ',p.admitDate],['পূর্ববর্তী বিদ্যালয়',p.prevSchool],['পিতা',p.father],['মাতা',p.mother],['মোবাইল',p.phone],['বর্তমান ঠিকানা',p.presentAddr],['স্থায়ী ঠিকানা',p.permanentAddr]]
  return <><Card><h3>{p.name}</h3>{rows.filter(r=>r[1]).map(([k,v])=><p className="line" key={k}><span>{k}</span><b>{bn(v)}</b></p>)}</Card>
    <button className="pill primary" onClick={()=>go('fee')}>বেতন ও ফি দেখো</button></>
}
const Result=({d})=>arr(d.results).length?arr(d.results).reverse().map((r,i)=><Card key={i}><h3>{r.exam} {bn(r.year||'')}</h3>
  <p>GPA {bn((+r.gpa||0).toFixed(2))} · {r.grade||(r.pass?'পাস':'ফেল')}{r.pass&&r.pos?' · মেধাক্রম '+bn(r.pos):''}</p>
  {arr(r.subjects).map((s,j)=><p key={j} className="line"><span>{s.name}</span><b>{[['সৃজনশীল',s.cr],['MCQ',s.mc],['ব্যবহারিক',s.pr]].filter(x=>x[1]!=null).map(x=>x[0]+' '+bn(x[1])).join(' · ')}</b></p>)}</Card>):<Empty/>
function Fee({d}){
  const f=d.fee||{}
  return <><Card><p>মাসিক বেতন: <b>৳{bn(f.monthly)}</b></p><p>বকেয়া (আনুমানিক): <b>৳{bn(f.due)}</b></p><p>মোট পরিশোধ: <b>৳{bn(f.paidTotal||0)}</b></p></Card>
    {arr(f.payments).map((x,i)=><Card key={i}><p className="line"><span>{x.label||x.type||'ফি'}</span><b>৳{bn(x.amount)}</b></p>
    {x.invoice&&<a href={'https://knnss.vercel.app/?receipt='+encodeURIComponent(x.invoice)} target="_blank" rel="noopener noreferrer">রশিদ</a>}</Card>)}</>
}
const VIEWS={home:Home,notice:Notice,att:Att,result:Result,fee:Fee,profile:Profile}

export default function App(){
  const [data,setData]=useState(null),[loading,setLoading]=useState(true),[tab,setTab]=useState('home'),[err,setErr]=useState('')
  useEffect(()=>onAuthStateChanged(auth,async u=>{
    if(!u){setData(null);setLoading(false);return}
    setLoading(true)
    try{setData(await loadOwn(u));setErr('');setTab('home')}catch(e){setErr(e.message);await logout()}
    setLoading(false)
  }),[])
  const refresh=async()=>{try{setData(await loadOwn(auth.currentUser));setErr('')}catch{setErr('নতুন তথ্য আনা যায়নি।')}}
  const View=VIEWS[tab]
  return <main className="wrap"><small>কান্দাপাড়া, বাগেরহাট সদর, বাগেরহাট · স্থাপিত ১৯৪১ · <a href="https://knnss.vercel.app">মূল ওয়েবসাইট</a></small><div className="card top"><img src={logo} alt="" width="46" height="46"/><b>কান্দাপাড়া নূরুন্নেছা মাধ্যমিক বিদ্যালয়</b>{data&&<button className="pill primary" onClick={logout}>লগআউট</button>}</div>
    {err&&<p>{err}</p>}
    {loading&&<Card>লোড হচ্ছে…</Card>}
    <div hidden={loading}>{data?<View d={data} go={setTab}/>:<Login/>}</div>
    {data&&!loading&&<p><button className="pill ghost" onClick={refresh}>নতুন তথ্য আনো</button> {data.updatedAt&&<small>হালনাগাদ: {new Date(data.updatedAt).toLocaleString('bn-BD',{timeZone:'Asia/Dhaka'})}</small>}</p>}
    {data&&<nav className="bottomnav">{TABS.map(([k,t,i])=><button key={k} className={k===tab?'on':''} onClick={()=>setTab(k)}><Icon n={i}/>{t}</button>)}</nav>}</main>
}
