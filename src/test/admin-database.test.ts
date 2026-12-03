import { describe,it,expect } from 'vitest';
const url=process.env['SUPABASE_URL'];const key=process.env['SUPABASE_SERVICE_ROLE_KEY'];const publicKey=process.env['SUPABASE_PUBLISHABLE_KEY'];
// Integration tests provision only disposable users and a uniquely named fixture event.
describe.skipIf(!url||!key||!publicKey)('Real database authorization and atomic seat issuance',()=>{
 it('enforces admin-only decisions, reviewed evidence, rejection, 300-seat concurrency, idempotency and rollback',async()=>{
  if(!url||!key||!publicKey)return;
  const eventId=`audit-${crypto.randomUUID()}`;const users:{id:string;token:string}[]=[];const refs:string[]=[];
  const request=async(path:string,method='GET',body?:unknown,token?:string)=>{const h=new Headers({'apikey':token?publicKey:key,'Content-Type':'application/json','Prefer':'return=representation'});if(token)h.set('Authorization',`Bearer ${token}`);else if(!key.startsWith('sb_'))h.set('Authorization',`Bearer ${key}`);return fetch(url+path,{method,headers:h,...(body===undefined?{}:{body:JSON.stringify(body)})});};
  const success=async(path:string,method='GET',body?:unknown,token?:string)=>{const r=await request(path,method,body,token);if(!r.ok)throw new Error(`Audit setup/request failed (${r.status})`);return r.status===204?null:r.json();};
  const registration=(n:number,status='PENDING')=>({event_id:eventId,reference:'TEST-'+crypto.randomUUID(),access_hash:'audit-only',request_id:crypto.randomUUID(),full_name:'Audit Student',phone:'+2519'+String(n).padStart(8,'0'),department:'Engineering',year_of_study:'2nd year',proof_path:'audit-only',status,payment_status:status==='APPROVED'?'VERIFIED':'PENDING_VERIFICATION'});
  try{
   for(let i=0;i<2;i++){const email=`audit-${crypto.randomUUID()}@example.test`;const password=crypto.randomUUID()+crypto.randomUUID();const u=await success('/auth/v1/admin/users','POST',{email,password,email_confirm:true});const auth=await success('/auth/v1/token?grant_type=password','POST',{email,password});users.push({id:u.id,token:auth.access_token});await success('/rest/v1/user_roles','POST',{user_id:u.id,role:'admin'});}
   const [admin1,admin2]=users;if(!admin1||!admin2)throw new Error('Missing test administrators');
   await success('/rest/v1/events','POST',{id:eventId,title:'Disposable audit event',description:'Test fixture',starts_at:'2026-12-12T03:00:00+03:00',departure_time:'3:00 AM',departure_location:'AUWC Campus',return_info:'Tomorrow',transport_fee:999,capacity:300,status:'open'});
   const occupied=await success('/rest/v1/registrations','POST',Array.from({length:299},(_,i)=>registration(i+1,'APPROVED')));
   await success('/rest/v1/tickets','POST',occupied.map((r:{id:string})=>({registration_id:r.id,ticket_number:'AUDIT-'+r.id,qr_token_hash:r.id,status:'valid'})));
   const pending=await success('/rest/v1/registrations','POST',Array.from({length:4},(_,i)=>registration(500+i)));refs.push(...pending.map((r:{reference:string})=>r.reference));
   const [first,second,rejected,failed]=pending;if(!first||!second||!rejected||!failed)throw new Error('Fixture incomplete');
   const decide=async(id:string,token:string,approve=true,reason='',review=true)=>{if(review)await success('/rest/v1/rpc/admin_review_proof','POST',{_id:id},token);const tokenText=Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join('');const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(tokenText));return request('/rest/v1/rpc/admin_decide_registration','POST',{_id:id,_approve:approve,_reason:reason,_reviewed:review,_token:tokenText,_hash:Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')},token);};
   // Remove the second test role to exercise a real authenticated non-admin caller.
   await success('/rest/v1/user_roles?user_id=eq.'+admin2.id,'DELETE');expect((await decide(first.id,admin2.token,true,'',false)).ok).toBe(false);await success('/rest/v1/user_roles','POST',{user_id:admin2.id,role:'admin'});
   expect((await decide(first.id,admin1.token,true,'',false)).ok).toBe(false);
   await success('/rest/v1/rpc/admin_review_proof','POST',{_id:failed.id},admin1.token);expect((await request('/rest/v1/rpc/admin_decide_registration','POST',{_id:failed.id,_approve:true,_reviewed:true,_token:'bad',_hash:'bad'},admin1.token)).ok).toBe(false);const rollback=await success('/rest/v1/registrations?id=eq.'+failed.id+'&select=status');expect(rollback[0]?.status).toBe('PENDING');
   expect((await decide(rejected.id,admin1.token,false,'')).ok).toBe(false);expect((await decide(rejected.id,admin1.token,false,'Payment evidence is unreadable')).ok).toBe(true);const reject=await success('/rest/v1/registrations?id=eq.'+rejected.id+'&select=status,rejection_reason,decided_by');expect(reject[0]?.status).toBe('REJECTED');expect(reject[0]?.rejection_reason).toBe('Payment evidence is unreadable');expect(reject[0]?.decided_by).toBe(admin1.id);
   const results=await Promise.all([decide(first.id,admin1.token),decide(second.id,admin2.token)]);expect(results.filter(r=>r.ok).length).toBe(1);const winner=results[0]?.ok?first:second;const actor=results[0]?.ok?admin1:admin2;
   const remaining=await success('/rest/v1/registrations?event_id=eq.'+eventId+'&status=eq.APPROVED&select=id');expect(remaining.length).toBe(300);
   const again=await decide(winner.id,actor.token);expect(again.ok).toBe(true);const response=await again.json();expect(response.repeated).toBe(true);const tickets=await success('/rest/v1/tickets?registration_id=eq.'+winner.id+'&select=id');expect(tickets.length).toBe(1);
   expect((await request('/rest/v1/registrations','POST',registration(1000))).ok).toBe(false);
   const audit=await success('/rest/v1/audit_logs?target=eq.'+winner.reference+'&action=eq.registration.approved&select=id');expect(audit.length).toBe(1);
  }finally{
   const rows=await success('/rest/v1/registrations?event_id=eq.'+eventId+'&select=id,reference');for(const r of rows){await request('/rest/v1/tickets?registration_id=eq.'+r.id,'DELETE');await request('/rest/v1/audit_logs?target=eq.'+r.id,'DELETE');await request('/rest/v1/audit_logs?target=eq.'+r.reference,'DELETE');}
   await request('/rest/v1/registrations?event_id=eq.'+eventId,'DELETE');await request('/rest/v1/events?id=eq.'+eventId,'DELETE');for(const u of users)await request('/auth/v1/admin/users/'+u.id,'DELETE');
  }
 },90000);
});
