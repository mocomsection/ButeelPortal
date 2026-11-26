import { useEffect, useState } from "react";
import { useLocation } from "react-router";
import { pendingAgreements } from "@/data/account-policy";
import { useAccountState } from "@/data/ob-state";
import { AgreementReminder } from "@/components/ui/AgreementReminder";
import { AccountTestWidget } from "@/components/ui/AccountTestWidget";

let lastReminder = "";

export function AccountConditions() {
  const account = useAccountState();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const pending = pendingAgreements(account);
  const key = pending.length ? `${sessionStorage.getItem("buteel_login_session") ?? "preview"}:${pending.map(c => c.id).join(",")}` : "";
  useEffect(() => {
    if (!key) { lastReminder = ""; setOpen(false); return; }
    if (pathname === "/account/agreement") return;
    if (lastReminder !== key) {
      lastReminder = key;
      setOpen(true);
    }
  }, [key, pathname]);
  return <>
    <AgreementReminder open={open} onOpenChange={setOpen} />
    <AccountTestWidget onPreview={() => setOpen(true)} />
  </>;
}
