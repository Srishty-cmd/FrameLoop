import type { ProfileRecord, ProfileRepository } from './profile.repository';
import type { UpdateProfileInput } from './user.schemas';

export interface ProfileDto {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  city: string | null;
  state: string | null;
  role: 'CUSTOMER' | 'ADMIN';
  status: 'ACTIVE' | 'SUSPENDED';
  createdAt: string;
}

export const toProfileDto = (p: ProfileRecord): ProfileDto => ({
  id: p.id,
  email: p.email,
  fullName: p.fullName,
  phone: p.phone,
  city: p.city,
  state: p.state,
  role: p.role,
  status: p.status,
  createdAt: p.createdAt.toISOString(),
});

export class UserService {
  constructor(private readonly profiles: ProfileRepository) {}

  /** Users can only ever update their OWN profile: the id comes from the authenticated session, never the request. */
  async updateOwnProfile(userId: string, input: UpdateProfileInput) {
    const updated = await this.profiles.update(userId, input);
    return toProfileDto(updated);
  }
}
