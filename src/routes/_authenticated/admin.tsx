import { createFileRoute } from '@tanstack/react-router';
import { adminSession } from '@/lib/admin.functions';
import { AdminShell } from '@/components/admin/AdminShell';
export const Route=createFileRoute('/_authenticated/admin')({beforeLoad:async()=>{await adminSession();},component:AdminShell});
