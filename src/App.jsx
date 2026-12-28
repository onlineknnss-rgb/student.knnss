import {useEffect,useState} from 'react'
import {onAuthStateChanged} from 'firebase/auth'
import {auth,loadOwn,login,logout} from './firebase.js'
const bn=v=>String(v??'—').replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d])
const arr=v=>v?Object.values(v).filter(Boolean):[]
const CLS={c6:'৬ষ্ঠ',c7:'৭ম',c8:'৮ম',c9:'৯ম',c10:'১০ম'}
const TABS=[['home','হোম','🏠'],['notice','নোটিশ','🔔'],['att','হাজিরা','📅'],['result','ফলাফল','🏅'],['fee','ফি','💳']]
const photo=u=>{const m=String(u||'').match(/drive\.google\.com\/file\/d\/([\w-]+)/);return m?'https://drive.google.com/thumbnail?id='+m[1]+'&sz=w600':/^(https?:|data:image\/)/.test(u||'')?u:''}
const Card=({children})=><div className="card">{children}</div>
const Empty=()=><Card>এখনো কোনো তথ্য নেই।</Card>

function Login(){
  const [id,setId]=useState(''),[pass,setPass]=useState(''),[err,setErr]=useState(''),[busy,setBusy]=useState(false)
  const submit=async e=>{e.preventDefault();setBusy(true);setErr('')
    try{await login(id,pass)}catch(x){setErr(x.message);setBusy(false)}}
  return <form className="card" onSubmit={submit}><h2>স্বাগতম</h2>
    <input className="field" placeholder="স্টুডেন্ট আইডি" value={id} onChange={e=>setId(e.target.value)} required/>
    <input className="field" type="password" placeholder="পাসওয়ার্ড" value={pass} onChange={e=>setPass(e.target.value)} required/>
    <p className="err">{err}</p><button className="pill primary" disabled={busy}>{busy?'যাচাই হচ্ছে…':'লগইন করো'}</button></form>
}
function Home({d,go}){
  const p=d.profile||{}, days=Object.values(d.attendance?.days||{}), total=days.filter(v=>v!=='V').length
  const rate=total?bn(Math.round(days.filter(v=>v==='P'||v==='L').length*100/total))+'%':'—'
  const last=arr(d.results).sort((a,b)=>(a.year-b.year)||((a.at||0)-(b.at||0))).pop()
  const stats=[['📅',rate,'উপস্থিতির হার','att'],['🏅',last?bn((+last.gpa||0).toFixed(2)):'—','সর্বশেষ GPA','result'],['🔔',bn(arr(d.notices).length),'মোট নোটিশ','notice'],['💳',d.fee?.due==null?'—':'৳'+bn(d.fee.due),'বকেয়া','fee']]
  const info=[['পিতা',p.father],['মাতা',p.mother],['মোবাইল',p.phone&&bn(p.phone)],['ঠিকানা',p.presentAddr]]
  return <><div className="card hero-card"><div className="hero-flex">
    {photo(p.photo)?<img className="hero-photo" src={photo(p.photo)} alt="" referrerPolicy="no-referrer"/>:<div className="hero-ini">{p.name?.charAt(0)}</div>}
    <div><div>আসসালামু আলাইকুম</div><h2>{p.name}</h2><div>{CLS[p.classKey]} শ্রেণি{p.section&&' · শাখা '+p.section}</div>
    <div className="chips"><span className="chip">রোল: {bn(p.roll)}</span>{p.loginId&&<span className="chip">আইডি: {p.loginId}</span>}</div></div></div></div>
    <div className="stat-grid">{stats.map(([i,v,l,k])=><div className="stat" key={k} onClick={()=>go(k)}><div className="tile">{i}</div><h2>{v}</h2><div>{l}</div></div>)}</div>
    <Card><h3>আমার তথ্য</h3>{info.filter(r=>r[1]).map(([k,v])=><p className="line" key={k}><span>{k}</span><b>{v}</b></p>)}</Card></>
}
const Notice=({d})=>arr(d.notices).length?arr(d.notices).map((n,i)=><Card key={i}><small>{bn(n.date||'')}</small><h3>{n.title}</h3><p>{n.details}</p>
  {/^https?:/.test(n.fileUrl||'')&&<a href={n.fileUrl} target="_blank" rel="noopener noreferrer">সংযুক্ত ফাইল</a>}</Card>):<Empty/>
function Att({d}){
  const days=Object.entries(d.attendance?.days||{}).sort().reverse()
  if(!days.length) return <Empty/>
  const n=c=>days.filter(x=>x[1]===c).length, total=days.length-n('V')
  const L={P:'উপস্থিত',A:'অনুপস্থিত',L:'দেরি',V:'ছুটি'}
  return <Card><h2>উপস্থিতি {total?bn(Math.round((n('P')+n('L'))*100/total))+'%':'—'}</h2>
    {days.map(([k,v])=><p key={k} className="line"><span>{bn(k)}</span><b>{L[v]}</b></p>)}</Card>
}
const Result=({d})=>arr(d.results).length?arr(d.results).reverse().map((r,i)=><Card key={i}><h3>{r.exam} {bn(r.year||'')}</h3>
  <p>GPA {bn((+r.gpa||0).toFixed(2))} · {r.grade||(r.pass?'পাস':'ফেল')}</p>
  {arr(r.subjects).map((s,j)=><p key={j} className="line"><span>{s.name}</span><b>{[['সৃজনশীল',s.cr],['MCQ',s.mc],['ব্যবহারিক',s.pr]].filter(x=>x[1]!=null).map(x=>x[0]+' '+bn(x[1])).join(' · ')}</b></p>)}</Card>):<Empty/>
function Fee({d}){
  const f=d.fee||{}
  return <><Card><p>বকেয়া: <b>৳{bn(f.due)}</b></p><p>মোট পরিশোধ: <b>৳{bn(f.paidTotal||0)}</b></p></Card>
    {arr(f.payments).map((x,i)=><Card key={i}><p className="line"><span>{x.label||x.type||'ফি'}</span><b>৳{bn(x.amount)}</b></p>
    {x.invoice&&<a href={'https://knnss.vercel.app/?receipt='+encodeURIComponent(x.invoice)} target="_blank" rel="noopener noreferrer">রশিদ</a>}</Card>)}</>
}
const VIEWS={home:Home,notice:Notice,att:Att,result:Result,fee:Fee}

export default function App(){
  const [data,setData]=useState(null),[loading,setLoading]=useState(true),[tab,setTab]=useState('home'),[err,setErr]=useState('')
  useEffect(()=>onAuthStateChanged(auth,async u=>{
    if(!u){setData(null);setLoading(false);return}
    setLoading(true)
    try{setData(await loadOwn(u));setErr('');setTab('home')}catch(e){setErr(e.message);await logout()}
    setLoading(false)
  }),[])
  const View=VIEWS[tab]
  return <main className="wrap"><div className="card top"><b>কান্দাপাড়া নূরুন্নেছা মাধ্যমিক বিদ্যালয়</b>{data&&<button className="pill primary" onClick={logout}>লগআউট</button>}</div>
    {err&&<p>{err}</p>}
    {loading&&<Card>লোড হচ্ছে…</Card>}
    <div hidden={loading}>{data?<View d={data} go={setTab}/>:<Login/>}</div>
    {data&&<nav className="bottomnav">{TABS.map(([k,t,i])=><button key={k} className={k===tab?'on':''} onClick={()=>setTab(k)}><span>{i}</span>{t}</button>)}</nav>}</main>
}
