// Serving audio from R2 with HTTP Range support (iOS Safari will not play audio without it).

/** Parses a single "bytes=a-b" range. Returns undefined for no/unsupported range. */
function parseRange(header: string | null, size: number): { offset: number; length: number } | null | undefined {
	if (!header) return undefined;
	const m = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
	if (!m || (m[1] === '' && m[2] === '')) return undefined;
	let start: number, end: number;
	if (m[1] === '') {
		const suffix = Number(m[2]);
		start = Math.max(0, size - suffix);
		end = size - 1;
	} else {
		start = Number(m[1]);
		end = m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1);
	}
	if (start > end || start >= size) return null; // unsatisfiable
	return { offset: start, length: end - start + 1 };
}

/** Streams an R2 object as an audio response. `cache` is the Cache-Control value. */
export async function serveR2(bucket: R2Bucket, key: string, request: Request, cache: string): Promise<Response> {
	const head = await bucket.head(key);
	if (!head) return new Response('Not found', { status: 404 });
	const size = head.size;
	const range = parseRange(request.headers.get('range'), size);
	const headers = new Headers({
		'content-type': head.httpMetadata?.contentType ?? 'application/octet-stream',
		'accept-ranges': 'bytes',
		'cache-control': cache,
		etag: head.httpEtag,
		'x-content-type-options': 'nosniff'
	});
	if (range === null) {
		headers.set('content-range', `bytes */${size}`);
		return new Response(null, { status: 416, headers });
	}
	if (request.method === 'HEAD') {
		headers.set('content-length', String(size));
		return new Response(null, { status: 200, headers });
	}
	const obj = await bucket.get(key, range ? { range } : undefined);
	if (!obj) return new Response('Not found', { status: 404 });
	if (range) {
		headers.set('content-range', `bytes ${range.offset}-${range.offset + range.length - 1}/${size}`);
		headers.set('content-length', String(range.length));
		return new Response(obj.body, { status: 206, headers });
	}
	headers.set('content-length', String(size));
	return new Response(obj.body, { status: 200, headers });
}
