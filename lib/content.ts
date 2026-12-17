export const SITE = "https://kuwarasan.com";
export const BOOKING =
  "https://booking.pramanaexperience.com/inst/#home?propertyId=782NTptUCeeRSb5KJDcQnw50ER05hjxgI5EeoST7ZBR8UzNjc=&JDRN=Y";
export const WHATSAPP = "628987607020";

export const NAV = [
  { id: "resort", label: "Resort" },
  { id: "stay", label: "Rooms" },
  { id: "dining-spa", label: "Dining & spa" },
  { id: "activities", label: "Activities & offers" },
  { id: "wedding", label: "Weddings" },
  { id: "contact", label: "Contact" },
] as const;

export const ROOMS = [
  {
    name: "Presidential Suite", size: "149 sqm", img: "presidential", shape: "arch",
    alt: "Presidential Suite with a canopied king bed, carved timber ceiling and balcony doors open at sunset",
    has: ["Private jacuzzi", "Living room", "Kitchenette"],
    href: "/accommodation/presidential-suite/",
  },
  {
    name: "Pool Villa", size: "120 sqm", img: "villa", shape: "pool",
    alt: "Pool Villa at dusk, its private pool lit beside a timber deck and thatched pavilion",
    has: ["Private pool", "Private veranda", "Bathtub"],
    href: "/accommodation/ubud-pool-villa/",
  },
  {
    name: "Suite Paddies View", size: "65 sqm", img: "paddies", shape: "gable",
    alt: "Suite with a white-curtained four-poster bed and windows over the rice paddies",
    has: ["Rice field view", "Private veranda", "Mini bar"],
    href: "/accommodation/suite-rice-fields-view/",
  },
  {
    name: "Suite Pool View", size: "65 sqm", img: "poolview", shape: "parapet",
    alt: "Suite with a four-poster bed, woven headboard and veranda doors facing the pool",
    has: ["Infinity pool view", "Private veranda", "Mini bar"],
    href: "/accommodation/suite-pool-view/",
  },
] as const;

export const PLACES = [
  { img: "kemukus", w: 1280, h: 720, name: "Kemukus Restaurant", text: "Balinese cuisine, 7 am to 11 pm", alt: "Kemukus Restaurant dining room with woven lanterns and white tablecloths", href: "/service-facilities/featured-facilities/" },
  { img: "tatami", w: 1000, h: 562, name: "Tatami", text: "Japanese fusion on the third floor", alt: "The steep glass and timber gable of Tatami restaurant at dusk", href: "/service-facilities/featured-facilities/" },
  { img: "joglo", w: 1000, h: 562, name: "Joglo Sunset Bar", text: "Drinks under a carved joglo roof", alt: "Joglo Sunset Bar with a carved timber bar beneath an open joglo roof", href: "/service-facilities/featured-facilities/" },
  { img: "spa", w: 1000, h: 562, name: "Waras Spa", text: "Massage, jacuzzi and beauty salon", alt: "Waras Spa treatment room with two massage beds, a stone bath and a Balinese mural", href: "/service-facilities/wellness/" },
] as const;

export const ACTIVITIES = [
  { img: "walk", name: "Morning walk", note: "Daily at 8 am, included in your stay", alt: "Guest in a yellow sarong walking between bright green paddies past a stone shrine" },
  { img: "yogaclass", name: "Private yoga class", note: "IDR 350K per person", alt: "Guest meditating cross-legged against the morning sun" },
  { img: "cooking", name: "Balinese cooking class", note: "IDR 750K++ per person", alt: "Chef and guest at the open village kitchen with fresh produce" },
  { img: "candle", name: "Candlelight dinner", note: "IDR 2,800K per couple", alt: "Couple raising glasses at a candlelit table ringed with petals" },
] as const;

const pkg = (p: string, id: string, gs: string) =>
  `https://booking.pramanaexperience.com/inst/#/home?propertyId=${p}&JDRN=Y&PackageID=${id}&gsId=${gs}`;

export const PACKAGES = [
  { img: "honeymoon", name: "Honeymoon", note: "Package stay for two", alt: "Couple in wedding clothes on a balcony above the rice fields", href: pkg("321NEED8Jg8KLB1OfFEUTUzNjc=", "1223600000000006", "176475295070479") },
  { img: "yoga", name: "Healing Experience", note: "Package stay to unwind", alt: "Guest practising yoga beneath a bamboo arch", href: pkg("502NTPoiqgO2sj03dRycavFacEMjW0UzNjc=", "1223600000000008", "176855016941542") },
  { img: "resilience", name: "Resilience Journey", note: "Package stay to recover and explore", alt: "Guest in a long red dress on a jungle swing above the terraces", href: pkg("243NTUSbMFNWJpmH5SzNjc=", "1223600000000009", "177511199371729") },
  { img: "xmas-table", name: "Christmas Eve dinner", note: "24 December, IDR 592K++ per person", alt: "Festive dinner table with candles beside a decorated tree", href: `${SITE}/special-offer/christmas-eve-dinner/` },
] as const;
