import * as Dialog from "@radix-ui/react-dialog";
import { ArrowRight, Check, FileClock, LockKeyhole, X } from "lucide-react";
import { useNavigate } from "react-router";
import { pendingAgreements } from "@/data/account-policy";
import { CURRENT_AGREEMENT_VERSION, useAccountState } from "@/data/ob-state";

export function AgreementReminder({ open, onOpenChange, source = "login" }: {
  open: boolean;
  onOpenChange: (value: boolean) => void;
  source?: "login" | "withdraw";
}) {
  const account = useAccountState();
  const navigate = useNavigate();
  const pending = pendingAgreements(account);
  const withdrawal = source === "withdraw";
  return <Dialog.Root open={open && pending.length > 0} onOpenChange={onOpenChange}>
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-[210] bg-[#181329]/40 backdrop-blur-[4px] data-[state=open]:animate-in motion-reduce:animate-none" />
      <Dialog.Content className="fixed left-1/2 top-1/2 z-[211] flex max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] max-w-[488px] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-3xl border border-white/70 bg-card shadow-[0_24px_100px_-20px_rgba(35,20,75,0.3)] outline-none">
        <div className="shrink-0 px-6 pt-7 sm:px-8 sm:pt-8">
          <Dialog.Close aria-label="Сануулгыг хаах" className="absolute right-4 top-4 flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted"><X size={18} /></Dialog.Close>
          <div className="mb-6 flex size-14 items-center justify-center rounded-2xl border border-primary/15 bg-secondary text-primary"><FileClock size={27} strokeWidth={1.6} /></div>
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-primary"><span className="size-1.5 rounded-full bg-primary" />Аккаунтын чухал шинэчлэл</div>
          <Dialog.Title className="text-base font-bold leading-relaxed text-foreground">{withdrawal ? "Орлого татахаас өмнө гэрээгээ шинэчилнэ үү" : "Гэрээгээ шинэчлэх шаардлагатай"}</Dialog.Title>
          <Dialog.Description className="mt-3 text-sm leading-6 text-muted-foreground">
            {withdrawal ? "Орлого татах хүсэлт илгээхийн тулд дараах гэрээний шинэчилсэн нөхцөлтэй танилцаж, гарын үсгээ зурна уу." : "Танд хамаарах гэрээний шинэ хувилбар бэлэн боллоо. Үйлчилгээгээ үргэлжлүүлэн ашиглахын тулд шинэчилсэн нөхцөлтэй танилцана уу."}
          </Dialog.Description>
        </div>
        <div className="min-h-0 overflow-y-auto px-6 py-5 sm:px-8">
          <div className="divide-y divide-border rounded-2xl border border-border bg-background/60">
            {pending.map(c => <div key={c.id} className="flex items-start gap-3 p-4">
              <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl border border-border bg-white text-primary"><c.Icon size={17} /></div>
              <div className="min-w-0"><p className="text-sm font-semibold leading-5">{c.name}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{c.description}</p><p className="mt-1.5 text-xs text-muted-foreground">Хувилбар {CURRENT_AGREEMENT_VERSION}<span className="mx-2 text-border">|</span><span className="text-amber-700">Шинэчлэх</span></p></div>
            </div>)}
          </div>
          <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-amber-50 px-3.5 py-3 text-amber-900"><LockKeyhole size={15} className="mt-0.5 shrink-0" /><p className="text-xs leading-5">Гэрээ шинэчлэгдэх хүртэл орлого татах боломж түр хязгаарлагдана. Таны бүтээл болон хуримтлагдсан орлого хэвээр хадгалагдана.</p></div>
        </div>
        <div className="shrink-0 px-6 pb-6 sm:px-8 sm:pb-7">
          <button onClick={() => { onOpenChange(false); navigate("/account?tab=agreements"); }} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white shadow-[0_3px_8px_#6c4df629] transition-colors hover:bg-[#5b3ee3]">Гэрээ шинэчлэх<ArrowRight size={16} /></button>
          <Dialog.Close className="mt-2 min-h-11 w-full rounded-xl text-sm font-medium text-muted-foreground hover:bg-muted/60">Дараа сануулах</Dialog.Close>
          <div className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted-foreground"><Check size={13} />Гэрээг аккаунтын хэсгээс үргэлжлүүлж болно</div>
        </div>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}
