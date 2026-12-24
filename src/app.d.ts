// See https://svelte.dev/docs/kit/types#app.d.ts
/// <reference types="@cloudflare/workers-types" />
declare global {
	namespace App {
		interface Platform {
			env: {
				DB: D1Database;
				AUDIO: R2Bucket;
				ASSETS: Fetcher;
				RATE_LIMIT_SALT?: string;
				E2E_BYPASS_RATE_LIMIT?: string;
			};
			ctx: ExecutionContext;
		}
	}
}

export {};
