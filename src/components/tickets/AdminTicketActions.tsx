import { useState, type RefObject } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { Download, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { adminSession } from '@/lib/admin.functions';
import { administratorTicketOutput, type TicketOutputMode } from '@/lib/ticket-output';

export function AdminTicketActions({pass,title,ready}:{pass:RefObject<HTMLElement|null>;title:string;ready:boolean}) {
  const authorize=useServerFn(adminSession);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  async function output(mode:TicketOutputMode) {
    if (!pass.current) return;
    setBusy(true); setError('');
    try { await administratorTicketOutput(()=>authorize(),[pass.current],mode,title); }
    catch(e) { setError(e instanceof Error?e.message:'Ticket output failed. Please retry.'); }
    finally { setBusy(false); }
  }
  return <div className="no-print mt-4"><div className="flex flex-wrap gap-2"><Button disabled={!ready||busy} onClick={()=>void output('pdf')}><Download/>{busy?'Preparing…':'Download PDF'}</Button><Button disabled={!ready||busy} variant="outline" onClick={()=>void output('print')}><Printer/>Print ticket</Button></div>{error&&<p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}</div>;
}