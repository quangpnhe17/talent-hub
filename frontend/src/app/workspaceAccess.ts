import type { UserCapabilities } from '@/shared/types/api';

export const workspaceAccess = {
  people: (caps: UserCapabilities) => caps.isHrbp || caps.isHead,
  employees: (caps: UserCapabilities) => caps.isHrbp || caps.isHead || caps.isSysAdmin,
  accounts: (caps: UserCapabilities) => caps.isSysAdmin || caps.isHrbp || caps.isHead,
  audit: (caps: UserCapabilities) => caps.isSysAdmin,
};

export type WorkspaceAccess = keyof typeof workspaceAccess;
