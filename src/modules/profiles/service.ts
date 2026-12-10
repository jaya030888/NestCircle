import type { UserProfile } from "@/types/domain";

/**
 * Applies user privacy_settings when returning another user's profile.
 * Never exposes private fields unless explicitly permitted by the user.
 */
export function sanitizePublicProfile(
  profile: UserProfile,
  viewerId?: string | null
): UserProfile {
  if (viewerId && viewerId === profile.id) {
    return profile;
  }

  return {
    ...profile,
    email: "",
    age: profile.privacy_settings.show_age ? profile.age : null,
    gender: profile.privacy_settings.show_gender ? profile.gender : null,
    workplace_or_college: profile.privacy_settings.show_workplace
      ? profile.workplace_or_college
      : null,
  };
}
