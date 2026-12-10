import {
  DEMO_CHECK_INS,
  DEMO_CLASH_REPORTS,
  DEMO_COMMUNITIES,
  DEMO_CONNECTIONS,
  DEMO_CONVERSATIONS,
  DEMO_MESSAGES,
  DEMO_PROPERTIES,
  DEMO_PROPERTY_PREFERENCES,
  DEMO_PROFILES,
  DEMO_REFERENCES,
  DEMO_ROOMMATE_PREFERENCES,
  DEMO_SAFETY_REPORTS,
  DEMO_VERIFICATIONS,
} from "@/lib/demo/seed-data";
import type {
  CheckIn,
  ClashReport,
  Community,
  ConnectionRequest,
  Conversation,
  ChatMessage,
  HouseRule,
  Property,
  PropertyPreferences,
  RoommatePreferences,
  SafetyReport,
  UserProfile,
  UserReference,
  VerificationRecord,
} from "@/types/domain";

export interface DemoStoreState {
  profiles: UserProfile[];
  communities: Community[];
  roommatePreferences: RoommatePreferences[];
  propertyPreferences: PropertyPreferences[];
  verifications: VerificationRecord[];
  properties: Property[];
  favourites: Array<{ user_id: string; property_id: string }>;
  connections: ConnectionRequest[];
  conversations: Conversation[];
  messages: ChatMessage[];
  clashReports: ClashReport[];
  houseRules: HouseRule[];
  checkIns: CheckIn[];
  references: UserReference[];
  safetyReports: SafetyReport[];
  blockedUsers: Array<{ blocker_id: string; blocked_id: string; reason?: string }>;
  demoPasswords: Record<string, string>;
}

const globalForDemo = globalThis as unknown as {
  __nestCircleDemoStore?: DemoStoreState;
};

function createInitialStore(): DemoStoreState {
  const demoPasswords: Record<string, string> = {};
  for (const p of DEMO_PROFILES) {
    demoPasswords[p.email.toLowerCase()] = "NestCircleDemo@123";
  }
  return {
    profiles: structuredClone(DEMO_PROFILES),
    communities: structuredClone(DEMO_COMMUNITIES),
    roommatePreferences: structuredClone(DEMO_ROOMMATE_PREFERENCES),
    propertyPreferences: structuredClone(DEMO_PROPERTY_PREFERENCES),
    verifications: structuredClone(DEMO_VERIFICATIONS),
    properties: structuredClone(DEMO_PROPERTIES),
    favourites: [
      {
        user_id: DEMO_PROFILES[0].id,
        property_id: DEMO_PROPERTIES[0].id,
      },
    ],
    connections: structuredClone(DEMO_CONNECTIONS),
    conversations: structuredClone(DEMO_CONVERSATIONS),
    messages: structuredClone(DEMO_MESSAGES),
    clashReports: structuredClone(DEMO_CLASH_REPORTS),
    houseRules: [],
    checkIns: structuredClone(DEMO_CHECK_INS),
    references: structuredClone(DEMO_REFERENCES),
    safetyReports: structuredClone(DEMO_SAFETY_REPORTS),
    blockedUsers: [],
    demoPasswords,
  };
}

export function getDemoStore(): DemoStoreState {
  if (!globalForDemo.__nestCircleDemoStore) {
    globalForDemo.__nestCircleDemoStore = createInitialStore();
  }
  return globalForDemo.__nestCircleDemoStore;
}
