// Local gallery assets in public/assets/aistudio.
export type Photo = {
  kind: "photo";
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
};
export type Video = { kind: "video"; src: string; poster: string; title: string };

export const PHOTOS: Photo[] = [
  {
    kind: "photo",
    src: "/assets/aistudio/hero_9d36f136.jpg",
    alt: "Adadi Maryam rock-hewn church exterior and stone steps",
    caption: "The church carved from living rock",
    width: 300,
    height: 200,
  },
  {
    kind: "photo",
    src: "/assets/aistudio/interior_8c1a3e8f.jpg",
    alt: "Worshippers praying in the rock-hewn corridor of Adadi Maryam",
    caption: "Prayer along the rock-hewn corridor",
    width: 674,
    height: 446,
  },
  {
    kind: "photo",
    src: "/assets/aistudio/students_ac64101d.jpg",
    alt: "Sanctuary interior of Adadi Maryam with icons and red curtains",
    caption: "Inside the sacred sanctuary",
    width: 547,
    height: 365,
  },
];

export const VIDEOS: Video[] = [
  {
    kind: "video",
    src: "/assets/aistudio/video_4d14348d.mp4",
    poster: "/assets/aistudio/hero_9d36f136.jpg",
    title: "Adadi Maryam Rock-Hewn Church",
  },
];
