/** Alt texts and albums for the photos in /seed-images (taken from the previous site). */
export const imageAlts: Record<string, string> = {
  "vila-spolja.jpg": "Vila vrtića Mala višnja sa velikim staklenim zidom i pogledom",
  "soba-sunce.jpg": "Svetla soba sa stolom i stolicama za decu",
  "igraonica.jpg": "Igraonica sa policama punim igračaka i velikim prozorima",
  "ulaz.jpg": "Ulaz u vrtić sa drvenim vratima i stepeništem",
  "hodnik-crtezi.jpg": "Hodnik sa izloženim dečjim crtežima",
  "decji-radovi.jpg": "Pano sa šarenim dečjim radovima",
  "garderoba.jpg": "Garderoba sa dečjim ormarićima",
  "odmor.jpg": "Ležaljke za popodnevni odmor",
  "soba-mapa.jpg": "Grupna soba sa mapom sveta i tepihom",
  "deca-crtaju.jpg": "Deca zajedno crtaju za stolom",
  "soba-stolovi.jpg": "Grupna soba sa stolovima i didaktičkim materijalom",
  "soba-potkrovlje.jpg": "Vesela zelena soba u potkrovlju",
  "igraonica-potkrovlje.jpg": "Kutak za igru u potkrovlju",
  "zima-noc.jpg": "Vrtić i kućica u dvorištu pod snegom",
  "deca-na-snegu.jpg": "Deca u zimskim jaknama ispred vrtića na snegu",
  "vrtic-zimi.jpg": "Zgrada vrtića Mala višnja zimi",
  "soba-zelena.jpg": "Zelena grupna soba sa policama i stolovima",
  "fiskulturna-sala.jpg": "Fiskulturna sala sa mekim podom",
  "sala-sprave.jpg": "Fiskulturna sala sa švedskim lestvama",
  "jaslice-krevetici.jpg": "Soba u jaslicama sa krevetićima i tepihom",
  "kutak-za-igru.jpg": "Kutak za igru sa malim foteljama i igračkama",
  "garderoba-ormarici.jpg": "Šareni dečji ormarići u garderobi",
  "dvoriste-pogled.jpg": "Dvorište vrtića sa pogledom na Dunav",
  "dvoriste-igracke.jpg": "Igračke u dvorištu i pogled na okolinu",
  "dvoriste-igraliste.jpg": "Igralište sa toboganom u dvorištu vrtića",
  "ulaz-logo.jpg": "Ulaz u vrtić sa natpisom Mala višnja",
  "vila-leto.jpg": "Vila vrtića Mala višnja leti",
  "vila-dvoriste.jpg": "Vila vrtića Mala višnja sa dvorištem punim igračaka",
};

export const galleryAlbums: {
  slug: string;
  title: string;
  description: string;
  eventDate: string | null;
  cover?: string;
  files: string[];
}[] = [
  {
    slug: "nas-prostor",
    title: "Naš prostor",
    description: "Svetle sobe, igraonice, fiskulturna sala i kutak za odmor.",
    eventDate: null,
    cover: "igraonica.jpg",
    files: [
      "igraonica.jpg",
      "soba-sunce.jpg",
      "soba-mapa.jpg",
      "soba-stolovi.jpg",
      "soba-potkrovlje.jpg",
      "igraonica-potkrovlje.jpg",
      "garderoba.jpg",
      "odmor.jpg",
      "ulaz.jpg",
      "hodnik-crtezi.jpg",
      "decji-radovi.jpg",
      "soba-zelena.jpg",
      "fiskulturna-sala.jpg",
      "sala-sprave.jpg",
      "jaslice-krevetici.jpg",
      "kutak-za-igru.jpg",
      "garderoba-ormarici.jpg",
    ],
  },
  {
    slug: "vila-i-dvoriste",
    title: "Vila i dvorište",
    description: "Kuća sa dvorištem, igralištem i pogledom na Dunav.",
    eventDate: null,
    cover: "vila-dvoriste.jpg",
    files: [
      "vila-dvoriste.jpg",
      "vila-leto.jpg",
      "dvoriste-pogled.jpg",
      "dvoriste-igraliste.jpg",
      "dvoriste-igracke.jpg",
      "ulaz-logo.jpg",
      "vila-spolja.jpg",
    ],
  },
  {
    slug: "zima-u-maloj-visnji",
    title: "Zima u Maloj višnji",
    description: "Sneg u dvorištu i zimske radosti.",
    eventDate: null,
    cover: "deca-na-snegu.jpg",
    files: ["deca-na-snegu.jpg", "vrtic-zimi.jpg", "zima-noc.jpg", "deca-crtaju.jpg"],
  },
];
