import { useState } from "react";
import { useNavigate } from "react-router";
import { ArrowRight, Check, ChevronDown, FlaskConical, RotateCcw, ShieldCheck, SlidersHorizontal } from "lucide-react";
import { ACCOUNT_CONTRACTS, canAccessBank, pendingAgreements } from "@/data/account-policy";
import { CURRENT_AGREEMENT_VERSION, getAccountState, isAccountSandbox, patchAccountState, setAccountSandbox, useAccountState, type ContractId } from "@/data/ob-state";
import { SelectInput } from "./SelectInput";

let widgetExpanded = false;

export function AccountTestWidget({ onPreview }: { onPreview: () => void }) {
  const account = useAccountState();
  const navigate = useNavigate();
  const [open, setOpenState] = useState(widgetExpanded);
  const setOpen = (value: boolean) => { widgetExpanded = value; setOpenState(value); };
  const [selected, setSelected] = useState(account.requiredContractIds?.[0] ?? "music");
  const [message, setMessage] = useState("");
  const sandbox = isAccountSandbox();
  const pending = pendingAgreements(account);

  function simulate(mode: "outdated" | "unsigned" | "signed" | "ready") {
    const canvas = document.createElement("canvas");
    canvas.width = 600; canvas.height = 160;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.font = "italic 38px sans-serif";
    ctx.fillStyle = "#6c4df6";
    ctx.fillText("Туршилтын гарын үсэг", 20, 90);
    const signed = mode !== "unsigned";
    const signature = canvas.toDataURL("image/png");
    const current = getAccountState();
    const name = [current.lastName, current.firstName].filter(Boolean).join(" ") || "Болд Жаргал";
    setAccountSandbox({
      ...current, accountType: current.accountType ?? "individual",
      firstName: current.firstName || "Жаргал", lastName: current.lastName || "Болд",
      partyRegister: current.partyRegister || "УН12345678",
      requiredContractIds: [selected],
      signedContracts: signed && selected !== "cms-special-rights" ? [selected as ContractId] : [],
      signatures: signed ? { [selected]: signature } : {},
      signedDates: signed ? { [selected]: new Date().toISOString().split("T")[0] } : {},
      contractParties: signed ? { [selected]: { name: current.accountType === "org" ? current.partyName || "Steppe Records ХХК" : name, register: current.partyRegister || "УН12345678", signerName: name, accountType: current.accountType ?? "individual" } } : {},
      signedVersions: signed ? { [selected]: mode === "outdated" ? "2026.1" : CURRENT_AGREEMENT_VERSION } : {},
      kycVerified: mode === "ready",
    });
    setMessage(mode === "outdated" ? "Хуучин гэрээтэй төлөв идэвхжлээ." : mode === "unsigned" ? "Гэрээгүй төлөв идэвхжлээ." : mode === "signed" ? "Гэрээ шинэ. E-Mongolia баталгаажаагүй." : "Гэрээ шинэ, туршилтын E-Mongolia идэвхтэй.");
  }

  return <aside aria-label="Төлөв турших хэрэгсэл" className="fixed bottom-4 right-4 z-[80] max-w-[calc(100vw-32px)] sm:bottom-6 sm:right-6">
    {open ? <div className="flex max-h-[calc(100dvh-32px)] w-[352px] max-w-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-[0_12px_64px_-12px_rgba(35,20,75,0.25)]">
      <div className="flex shrink-0 items-center justify-between bg-[#201a35] px-5 py-4 text-white">
        <div className="flex items-center gap-2.5"><FlaskConical size={17} className="text-violet-300" /><span className="text-sm font-semibold">Нөхцөл турших</span><span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] text-violet-200">Prototype</span></div>
        <button aria-label="Widget хураах" onClick={() => setOpen(false)} className="rounded-md p-1 text-white/70 hover:bg-white/10"><ChevronDown size={18} /></button>
      </div>
      <div className="min-h-0 space-y-4 overflow-y-auto p-5">
        <p className="text-xs leading-5 text-muted-foreground">Зөвхөн энэ tab дахь туршилт. Бодит гэрээ, баталгаажуулалт өөрчлөгдөхгүй.</p>
        <div><label id="test-contract-label" className="mb-2 block text-sm font-medium">Турших гэрээ</label><SelectInput aria-labelledby="test-contract-label" value={selected} onChange={setSelected} options={ACCOUNT_CONTRACTS.map(c => ({ value: c.id, label: c.name }))} /></div>
        <div className="grid grid-cols-2 gap-2">
          {([
            ["outdated", "Гэрээ хуучирсан"],
            ["unsigned", "Гэрээ цуцлах"],
            ["signed", "Гэрээ шинэ · KYC үгүй"],
            ["ready", "Бүгд баталгаажсан"],
          ] as const).map(([mode, label]) => <button key={mode} onClick={() => simulate(mode)} className="min-h-11 rounded-xl border border-border px-2 py-2 text-xs font-semibold leading-5 text-foreground transition-colors hover:border-primary/40 hover:bg-secondary">{label}</button>)}
        </div>
        <div className="space-y-2.5 rounded-xl bg-background p-3.5">
          {[["Гэрээ", pending.length ? "Шинэчлэх шаардлагатай" : "Шинэчлэгдсэн", !pending.length], ["E-Mongolia", account.kycVerified ? "Баталгаажсан" : "Баталгаажаагүй", account.kycVerified], ["Банкны хэсэг", canAccessBank(account) ? "Нээлттэй" : "Хаалттай", canAccessBank(account)]].map(([label, value, ok]) => <div key={String(label)} className="flex items-center justify-between gap-2 text-xs"><span className="text-muted-foreground">{label}</span><span className={`flex items-center gap-1.5 font-medium ${ok ? "text-emerald-700" : "text-amber-800"}`}>{ok ? <Check size={12} /> : <span className="size-1.5 rounded-full bg-amber-500" />}{value}</span></div>)}
        </div>
        <div className="flex items-center justify-between gap-3"><span className="text-xs text-muted-foreground">E-Mongolia турших</span><button role="switch" aria-checked={account.kycVerified} aria-label="Туршилтын E-Mongolia төлөв" onClick={() => { if (!sandbox) { setAccountSandbox({ ...account, kycVerified: !account.kycVerified }); } else patchAccountState({ kycVerified: !account.kycVerified }); setMessage("Зөвхөн туршилтын баталгаажуулалт өөрчлөгдлөө."); }} className={`flex h-6 w-10 shrink-0 items-center rounded-full p-0.5 transition-colors ${account.kycVerified ? "bg-primary" : "bg-switch-background"}`}><span className={`size-5 rounded-full bg-white shadow-sm transition-transform motion-reduce:transition-none ${account.kycVerified ? "translate-x-4" : ""}`} /></button></div>
        <div className="grid grid-cols-2 gap-2 border-t border-border pt-4"><button onClick={onPreview} disabled={!pending.length} className="flex min-h-10 items-center justify-center gap-1 rounded-xl bg-secondary px-2 py-2 text-xs font-semibold text-primary disabled:opacity-40">Сануулга харах<ArrowRight size={13} /></button><button onClick={() => navigate("/revenue")} className="min-h-10 rounded-xl border border-border px-2 py-2 text-xs font-semibold">Орлого татах</button></div>
        {sandbox && <div className="flex items-center justify-between gap-2"><span className="flex items-center gap-1 text-[11px] text-primary"><ShieldCheck size={12} />Туршилтын орчин</span><button onClick={() => { setAccountSandbox(null); setMessage("Бодит хадгалсан төлөвт буцлаа."); }} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary"><RotateCcw size={12} />Буцаах</button></div>}
        <p role="status" className={message ? "text-xs leading-5 text-muted-foreground" : "sr-only"}>{message}</p>
      </div>
    </div> : <button onClick={() => setOpen(true)} className="flex min-h-11 items-center gap-2.5 rounded-full border border-white/15 bg-[#201a35] px-5 py-3 text-sm font-medium text-white shadow-lg transition-colors hover:bg-[#35294f]"><SlidersHorizontal size={16} className="text-violet-300" />Нөхцөл турших<span className="ml-1 size-1.5 rounded-full bg-violet-300" /></button>}
  </aside>;
}
