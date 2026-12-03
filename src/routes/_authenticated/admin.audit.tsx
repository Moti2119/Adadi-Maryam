import { createFileRoute } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { auditEntries } from '@/lib/admin.functions';
import { AdminHeading,ErrorNotice } from '@/components/admin/AdminShell';
import { meta } from '@/features/admin/types';
export const Route=createFileRoute('/_authenticated/admin/audit')({head:()=>meta('Audit trail','Recent administrator decisions, payment views and event changes.'),component:Audit});
function Audit(){const fn=useServerFn(auditEntries);const q=useQuery({queryKey:['admin-audit'],queryFn:()=>fn(),refetchInterval:15000});return <><AdminHeading title="Audit trail" sub="The latest 200 recorded actions. Records cannot be edited from this interface."/><ErrorNotice error={q.error}/><div className="overflow-x-auto rounded-lg border bg-card"><table className="w-full min-w-[650px] text-left text-sm"><thead className="bg-secondary/50"><tr>{['Time','Actor','Action','Target'].map(k=><th key={k} className="p-3">{k}</th>)}</tr></thead><tbody>{q.data?.map(r=><tr key={r.id} className="border-t"><td className="p-3">{new Date(r.created_at).toLocaleString('en-GB',{timeZone:'Africa/Addis_Ababa'})}</td><td className="p-3 font-mono text-xs">{r.actor}</td><td className="p-3">{r.action}</td><td className="p-3">{r.target}</td></tr>)}</tbody></table>{q.isPending&&<p className="p-5">Loading audit trail…</p>}</div></>;}
