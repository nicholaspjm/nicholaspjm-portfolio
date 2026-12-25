/**
 * The front page picture of a work where it was picked in the picture desk
 * (npm run pictures), by its id in works.ts. The desk writes this file.
 * A clip without a still shows the frame it starts from.
 */
export interface Preview { still?: string; wide?: string; clip?: string; start?: number; yt?: { id: string; start?: number } }
export const previews: Record<string, Preview> = {};
