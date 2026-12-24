// TODO(CanMerge): replace with real office and team photos (then move to a Payload upload field on `home`).
// Unsplash License (free, hotlinked as Unsplash asks), checked 18 Dec 2026. Never used to depict clients,
// consultants or stories (C2/C3): only places and objects.
import type { GoalSlug } from "../types";

export interface StockImage {
  src: string;
  alt: string;
  credit: string;
  page: string;
}

// Sized: full originals (up to 5 MB) time out in the Next image optimizer.
const u = (id: string) => `https://images.unsplash.com/${id}?w=1920&q=80&fm=jpg`;

export const stockImages = {
  hero: {
    src: u("photo-1517935706615-2717063c2225"),
    alt: "The Toronto skyline and CN Tower at golden hour",
    credit: "@thirdworldhippy on Unsplash",
    page: "https://unsplash.com/photos/qlKaN7eqay8",
  },
  office: {
    src: u("photo-1779700210487-a01758a3c55a"),
    alt: "An empty meeting room with a city view at sunset",
    credit: "@lastmanpaul on Unsplash",
    page: "https://unsplash.com/photos/wEi2LkDF8LY",
  },
  passport: {
    src: u("photo-1581553673739-c4906b5d0de8"),
    alt: "An open passport with travel stamps",
    credit: "@kit on Unsplash",
    page: "https://unsplash.com/photos/htQznS-Rx7w",
  },
  library: {
    src: u("photo-1564981797816-1043664bf78d"),
    alt: "A library with tall windows, bookshelves and red chairs at round tables",
    credit: "@postebymach on Unsplash",
    page: "https://unsplash.com/photos/n4y3eiQSIoc",
  },
  home: {
    src: u("photo-1560518883-ce09059eeffa"),
    alt: "A small model house on a wooden table",
    credit: "@tierramallorca on Unsplash",
    page: "https://unsplash.com/photos/rgJ1J8SDEAY",
  },
  parliament: {
    src: u("photo-1578973615934-8d9cdb0792b4"),
    alt: "The Canadian flag in front of the Peace Tower on Parliament Hill, Ottawa",
    credit: "@jasonhafso on Unsplash",
    page: "https://unsplash.com/photos/C2keINMOhIE",
  },
  paperwork: {
    src: u("photo-1632597294840-73a8ae53cbab"),
    alt: "A stack of papers on a wooden table",
    credit: "@2hmedia on Unsplash",
    page: "https://unsplash.com/photos/mgkx4MDUQfk",
  },
  warehouse: {
    src: u("photo-1587293852726-70cdb56c2866"),
    alt: "Cardboard boxes on metal shelving in a warehouse",
    credit: "@chuttersnap on Unsplash",
    page: "https://unsplash.com/photos/BNBA1h-NgdY",
  },
} satisfies Record<string, StockImage>;

/** One image per goal, for goal and guide cards. */
export const goalImages: Record<GoalSlug, StockImage> = {
  study: stockImages.library,
  work: stockImages.passport,
  pr: stockImages.hero,
  family: stockImages.home,
  citizenship: stockImages.parliament,
  refusals: stockImages.paperwork,
  employers: stockImages.warehouse,
};
