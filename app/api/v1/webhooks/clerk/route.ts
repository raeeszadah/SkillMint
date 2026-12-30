import { NextRequest } from 'next/server';
import { createSuccessResponse, createErrorResponse } from '@/lib/utils/envelope';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';

export async function POST(req: NextRequest) {
  try {
    const payload = await req.json();
    const eventType = payload?.type;
    const data = payload?.data;

    if (!eventType || !data) {
      return createErrorResponse(400, 'INVALID_WEBHOOK_PAYLOAD', 'Missing webhook event type or data');
    }

    const supabase = createAdminSupabaseClient();

    if (eventType === 'user.created') {
      const clerkUserId = data.id;
      const primaryEmail = data.email_addresses?.[0]?.email_address;
      const firstName = data.first_name || '';
      const lastName = data.last_name || '';

      const { error } = await supabase.from('users').upsert(
        {
          clerk_user_id: clerkUserId,
          email: primaryEmail,
          first_name: firstName,
          last_name: lastName,
        },
        { onConflict: 'clerk_user_id' }
      );

      if (error) {
        console.error('Failed to sync user.created to Supabase:', error);
        return createErrorResponse(500, 'DATABASE_SYNC_ERROR', 'Failed to insert user record');
      }

      return createSuccessResponse({ synced: true, clerkUserId });
    }

    if (eventType === 'user.deleted') {
      const clerkUserId = data.id;

      const { error } = await supabase.from('users').delete().eq('clerk_user_id', clerkUserId);

      if (error) {
        console.error('Failed to sync user.deleted to Supabase:', error);
        return createErrorResponse(500, 'DATABASE_SYNC_ERROR', 'Failed to delete user record');
      }

      return createSuccessResponse({ deleted: true, clerkUserId });
    }

    return createSuccessResponse({ ignored: true, eventType });
  } catch (err) {
    console.error('Webhook error:', err);
    return createErrorResponse(500, 'INTERNAL_SERVER_ERROR', 'Unexpected webhook handler failure');
  }
}
