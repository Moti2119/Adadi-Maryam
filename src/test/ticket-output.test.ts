import { describe,expect,it,vi } from 'vitest';
import { administratorTicketOutput } from '@/lib/ticket-output';
import { printElements } from '@/lib/print';
vi.mock('@/lib/print',()=>({printElements:vi.fn().mockResolvedValue(undefined),preparePrintDocument:vi.fn()}));

describe('administrator-only ticket output',()=>{
  it('denies ticket printing when administrator authorization fails',async()=>{
    vi.mocked(printElements).mockClear();
    await expect(administratorTicketOutput(()=>Promise.reject(new Error('Administrator access required')),[document.createElement('article')],'print','ticket')).rejects.toThrow('Administrator access required');
    expect(printElements).not.toHaveBeenCalled();
  });
  it('denies PDF download when administrator authorization fails',async()=>{
    await expect(administratorTicketOutput(()=>Promise.reject(new Error('Administrator access required')),[document.createElement('article')],'pdf','ticket')).rejects.toThrow('Administrator access required');
  });
  it('prints every selected ticket after successful administrator verification',async()=>{
    const authorize=vi.fn().mockResolvedValue({userId:'admin'});
    const elements=[document.createElement('article'),document.createElement('article')];
    await administratorTicketOutput(authorize,elements,'print','selected');
    expect(authorize).toHaveBeenCalledOnce();
    expect(printElements).toHaveBeenLastCalledWith(elements,'selected');
  });
});