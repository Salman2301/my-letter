import { env } from '$env/dynamic/private';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

let client: SupabaseClient<Database> | undefined;

/** Server-only Supabase client using the secret key. Never import this from client code. */
export function db(): SupabaseClient<Database> {
	if (!client) {
		if (!env.SUPABASE_URL || !env.SUPABASE_SECRET_KEY)
			throw new Error('SUPABASE_URL and SUPABASE_SECRET_KEY must be set');
		client = createClient<Database>(env.SUPABASE_URL, env.SUPABASE_SECRET_KEY, {
			auth: { persistSession: false, autoRefreshToken: false }
		});
	}
	return client;
}
