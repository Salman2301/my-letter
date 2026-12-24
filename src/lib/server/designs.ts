import catalog from '$lib/designs/catalog.json';
import type { Design } from '$lib/designs/render';

const BY_ID = new Map((catalog as Design[]).map((d) => [d.id, d]));

export function getDesign(id: string): Design | null {
	return BY_ID.get(id) ?? null;
}
export function getDesigns(ids: string[]): Design[] {
	return ids.map((id) => BY_ID.get(id)).filter((d): d is Design => !!d);
}
