/**
 * The front page picture of a work where it was picked in the picture desk
 * (npm run pictures), by its id in works.ts. The desk writes this file.
 * A clip without a still shows the frame it starts from.
 */
export interface Preview { still?: string; wide?: string; clip?: string; start?: number; yt?: { id: string; start?: number } }
export const previews: Record<string, Preview> = {
  "nabii": {
    "clip": "nabii-asia-tour/score.mp4",
    "start": 0.8
  },
  "ftc25": {
    "clip": "for-the-cause-25/tdmovieout-63-1.mp4",
    "start": 0.1
  },
  "worm": {
    "clip": "worm/orbs.mp4",
    "start": 1.1
  },
  "purespace": {
    "clip": "pure-space-step-count/purple.mp4",
    "start": 7.1
  },
  "syserror": {
    "still": "projects/system-error/02.jpg",
    "clip": "system-error/stage.mp4"
  },
  "forgotten": {
    "clip": "forgotten-once-remembered/blue-ice.mp4"
  },
  "organica": {
    "still": "projects/abstracted-organica/IMG_0013.JPEG"
  },
  "dream": {
    "still": "projects/dream-deposit/01.jpg"
  },
  "tc-altar": {
    "clip": "touch-collective-altar/talk.mp4",
    "start": 1.7
  },
  "meredith": {
    "clip": "nu-meredith/show-pink.mp4",
    "start": 0.7
  },
  "murph": {
    "still": "projects/its-murph-weightless-tour/IMG_0448.JPEG",
    "clip": "its-murph-weightless-tour/murphv2.mp4",
    "start": 17.6
  },
  "topia": {
    "clip": "topia-festival/front-3.mp4",
    "start": 1.2
  },
  "cat": {
    "clip": "cat-among-animals/tdmovieout-7-1.mp4",
    "start": 0.2
  }
};
