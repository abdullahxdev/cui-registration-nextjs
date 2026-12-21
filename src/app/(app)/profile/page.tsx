import type { Metadata } from 'next';
import ProfileForm from '@/features/profile/ProfileForm';
import { getProfile } from '@/features/profile/store';

export const metadata: Metadata = { title: 'My profile' };
export const dynamic = 'force-dynamic';

export default async function ProfilePage() {
  const profile = await getProfile();
  return (
    <section aria-labelledby="profile-title" className="space-y-6">
      <div>
        <h1 id="profile-title" className="text-2xl font-semibold tracking-tight">My profile</h1>
        <p className="text-sm text-muted-foreground">Keep your contact details and semester up to date.</p>
      </div>
      <ProfileForm initial={profile} />
    </section>
  );
}
