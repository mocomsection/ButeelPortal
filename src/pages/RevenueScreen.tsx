import { useState } from "react";
import { Shell } from "@/components/layout/Shell";
import type { WITHDRAWALS_DATA } from "@/data/revenue";
import { WithdrawalDetailModal, WithdrawalRequestModal } from "./revenue/RevenueModals";
import { WithdrawTab } from "./revenue/WithdrawTab";
import { getAccountState } from "@/data/ob-state";
import { pendingAgreements } from "@/data/account-policy";
import { AgreementReminder } from "@/components/ui/AgreementReminder";
import { useNavigate } from "react-router";

export default function RevenueScreen() {
  const navigate = useNavigate();
  const [agreementReminder, setAgreementReminder] = useState(false);
  const [wdModal, setWdModal] = useState<typeof WITHDRAWALS_DATA[0] | null>(null);
  const [wdStep, setWdStep] = useState<null | "form" | "success">(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const copyText = (text: string, field: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  return (
    <Shell title="Орлого" subtitle="Орлого татах болон тооцооны мэдээлэл">
      <AgreementReminder source="withdraw" open={agreementReminder} onOpenChange={setAgreementReminder} />
      <WithdrawalDetailModal withdrawal={wdModal} onClose={() => setWdModal(null)} />
      <WithdrawalRequestModal
        step={wdStep}
        onClose={() => setWdStep(null)}
        onSubmit={() => {
          const account = getAccountState();
          if (pendingAgreements(account).length) { setWdStep(null); setAgreementReminder(true); return; }
          if (!account.kycVerified) { setWdStep(null); navigate("/account?tab=info"); return; }
          setWdStep("success");
        }}
        copiedField={copiedField}
        onCopy={copyText}
      />
      <div className="max-w-[1100px]">
      <WithdrawTab
        onWithdrawRequest={() => setWdStep("form")}
        onDetailClick={setWdModal}
      />
      </div>
    </Shell>
  );
}
