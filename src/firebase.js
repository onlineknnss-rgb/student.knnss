import {initializeApp} from 'firebase/app'
import {getAuth,signInWithEmailAndPassword,setPersistence,browserSessionPersistence,signOut} from 'firebase/auth'
import {getDatabase,ref,get} from 'firebase/database'
const app=initializeApp({apiKey:"AIzaSyBHVPqkTuuCimLonuTxLZQK8unY4WRhzdk",authDomain:"kandapara-nn-secondary-school.firebaseapp.com",
databaseURL:"https://kandapara-nn-secondary-school-default-rtdb.asia-southeast1.firebasedatabase.app",projectId:"kandapara-nn-secondary-school",appId:"1:198770100175:web:f4713f76484650566534ba"})
export const auth=getAuth(app)
const read=async p=>(await get(ref(getDatabase(app),p))).val()
export async function loadOwn(user){
  const map=await read('authUsers/'+user.uid)
  if(!map||map.role!=='student'||map.active===false) throw new Error('এই আইডির পোর্টাল অনুমতি নেই।')
  const data=await read('studentPortal/'+map.studentKey)
  if(!data) throw new Error('তোমার তথ্য এখনো পোর্টালে বসানো হয়নি।')
  return data
}
export async function login(id,pass){
  const key=id.replace(/[০-৯]/g,d=>'০১২৩৪৫৬৭৮৯'.indexOf(d)).trim().toUpperCase().replace(/\s+/g,'')
  const email=/[.#$\[\]\/]/.test(key)?null:await read('studentLoginIds/'+key)
  if(!email) throw new Error('আইডি বা পাসওয়ার্ড ভুল।')
  await setPersistence(auth,browserSessionPersistence)
  try{await signInWithEmailAndPassword(auth,email,pass)}catch{throw new Error('আইডি বা পাসওয়ার্ড ভুল।')}
}
export const logout=()=>signOut(auth)
