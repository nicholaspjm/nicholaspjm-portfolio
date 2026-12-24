/**
 * The YouTube tutorials by technique. Each technique has its own address,
 * /tutorials/#point-clouds and so on, for a video's description to link to:
 * the videos on it, the tools for it and related works.
 *
 * `tools` are names from tools.ts, `works` are ids from works.ts. A video's
 * picture is public/images/tutorials/<id>.webp.
 */
export interface Tutorial { id: string; title: string; length: string }
export interface Topic { id: string; title: string; videos: Tutorial[]; tools?: string[]; works?: string[] }

export const topics: Topic[] = [
  { id: "getting-started", title: "Getting started", tools: ["palette chooser", "TD-Notes-Tools"], works: ["live"], videos: [
    { id: "Dz8VmLOT_tM", title: "Introduction to TouchDesigner", length: "40 min" },
    { id: "wE8cWjCL9EI", title: "How I perform live visuals", length: "26 min" },
  ] },
  { id: "particles", title: "Particles", works: ["xx", "thread", "hybrid"], videos: [
    { id: "SlVoPnsQlbU", title: "Audio-reactive particles with POPs", length: "36 min" },
    { id: "JFiw01mQabE", title: "Any image to audio-reactive particles", length: "43 min" },
    { id: "HdDLYjSyyOo", title: "Particle audio displacement", length: "30 min" },
    { id: "AudRlfYYE7c", title: "Image to 3D interactive particles", length: "17 min" },
  ] },
  { id: "point-clouds", title: "Point clouds", works: ["nike", "smoke", "nin"], videos: [
    { id: "ZRNM_OUTh2A", title: "Wispy real-time point clouds", length: "22 min" },
    { id: "3xNk2FgFKiM", title: "Image and video to 3D point cloud", length: "27 min" },
    { id: "Eztrogwaq0w", title: "Webcam point clouds, no Kinect", length: "18 min" },
    { id: "Z3LatpJ-5Oc", title: "3D point clouds from an iPhone", length: "22 min" },
  ] },
  { id: "blob-tracking", title: "Blob tracking", tools: ["blob tracker", "web blob tracker"], videos: [
    { id: "RGq3euLyVQM", title: "Trace and blob tracking effect", length: "20 min" },
    { id: "-9d4BOzNb3c", title: "VFX blob tracking", length: "26 min" },
    { id: "-BZkFvvZt4w", title: "Blob and line tracing", length: "39 min" },
    { id: "6-PqFQmPHR8", title: "Blob and object tracking", length: "39 min" },
  ] },
  { id: "hand-tracking", title: "Hand tracking", works: ["forgotten", "chadstone", "woven"], videos: [
    { id: "om4VRC4TU_o", title: "Finger tracking VFX", length: "16 min" },
    { id: "jRR9KBx0OzY", title: "Destroy point clouds with your hands", length: "30 min" },
    { id: "Z3f-VxLVQXQ", title: "Hand-tracked theremin", length: "15 min" },
  ] },
  { id: "time-and-datamosh", title: "Slit-scan and datamosh", tools: ["datamosh"], videos: [
    { id: "3ttqcHJzCC0", title: "3D slit-scan any video", length: "39 min" },
    { id: "jD6eUtpi6ms", title: "3D time displacement", length: "31 min" },
    { id: "tVXFea6HQ30", title: "Real-time datamosh plugin", length: "12 min" },
    { id: "Koyr6cFQYIA", title: "Audio-reactive datamosh", length: "15 min" },
  ] },
  { id: "liquid", title: "Liquid and displacement", videos: [
    { id: "8haxokO3mVQ", title: "Motion-reactive liquid displacement", length: "19 min" },
    { id: "JR_n_aigoRc", title: "Audio-reactive liquid displacement", length: "26 min" },
    { id: "e4kPLnPF0Ig", title: "Generative water colour", length: "26 min" },
  ] },
];
