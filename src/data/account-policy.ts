import { OB_CONTRACTS } from "./agreements";
import { CMS_AGREEMENTS } from "./cms-agreements";
import { CURRENT_AGREEMENT_VERSION, type AccountState } from "./ob-state";

export const ACCOUNT_CONTRACTS = [
  ...OB_CONTRACTS.map(c => ({ id: c.id, name: c.name, description: c.desc, Icon: c.icon })),
  ...CMS_AGREEMENTS.map(c => ({ id: c.id, name: c.name, description: c.desc, Icon: OB_CONTRACTS[0].icon })),
];

export function isAgreementCurrent(account: AccountState, id: string) {
  const party = account.contractParties?.[id];
  return !!account.signatures?.[id]?.startsWith("data:image/png;base64,")
    && !!party?.name && !!party?.register
    && account.signedVersions?.[id] === CURRENT_AGREEMENT_VERSION;
}

export function pendingAgreements(account: AccountState) {
  // Only agreements assigned to this account are mandatory, not every content type.
  const required = account.requiredContractIds ?? (account.signedContracts.length ? account.signedContracts : ["music"]);
  return ACCOUNT_CONTRACTS.filter(c => required.includes(c.id) && !isAgreementCurrent(account, c.id));
}

export function canAccessBank(account: AccountState) {
  return account.kycVerified && pendingAgreements(account).length === 0;
}
