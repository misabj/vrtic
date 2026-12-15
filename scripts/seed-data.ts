/**
 * Initial content, taken from the previous malavisnja.com site (archived March 2025)
 * with obvious typos corrected. Everything here is editable in the admin panel.
 */

const p = (...paragraphs: string[]) => paragraphs.map((t) => `<p>${t}</p>`).join("\n");
const ul = (...items: string[]) => `<ul>${items.map((t) => `<li>${t}</li>`).join("")}</ul>`;
const ol = (...items: string[]) => `<ol>${items.map((t) => `<li>${t}</li>`).join("")}</ol>`;
const h2 = (t: string) => `<h2>${t}</h2>`;
const h3 = (t: string) => `<h3>${t}</h3>`;

export const seedPages: {
  slug: string;
  title: string;
  lead: string;
  bodyHtml: string;
  seoDescription: string;
  image?: string;
}[] = [
  {
    slug: "o-nama",
    title: "O nama",
    lead: "Privatna predškolska ustanova „Mala višnja“ radi od novembra 2009. godine, sa ljubaznim timom i zadovoljnim roditeljima od prvog dana.",
    seoDescription:
      "Mala višnja je privatni vrtić i jaslice u Višnjičkoj Banji, verifikovan od Ministarstva prosvete. Male grupe, NTC sistem učenja i kuvani obroci.",
    image: "igraonica.jpg",
    bodyHtml: [
      p(
        "Dobrodošli u Privatnu predškolsku ustanovu „Mala višnja“, otvorenu radi kompletnog zadovoljstva i roditelja i dece.",
        "Mala višnja je oktobra 2013. godine verifikovana od strane Ministarstva prosvete, nauke i tehnološkog razvoja, rešenjem broj 022-05-21/2013-07, a u Privrednom sudu registrovana sa oznakom i brojem rešenja 1Fi 584/13.",
        "Za prostor i opremu i didaktička sredstva imamo najbolje preporuke inspekcije Sekretarijata za obrazovanje i dečju zaštitu. Ministarstvo prosvete daje preporuke za naš plan i program vaspitanja i obrazovanja za decu od 6 meseci do polaska u školu.",
        "Deca u našem vrtiću pohađaju pripremni predškolski program godinu dana pred polazak u školu i dobijaju potvrdu o završenom programu.",
      ),
      h2("Učenje kroz igru po NTC sistemu"),
      p(
        "Pored osnovnih i dodatnih aktivnosti, deca kod nas uče kroz igru po NTC sistemu učenja. Ustanova i svi vaspitači imaju licencu NTC sistema, tako da se način i kvalitet rada redovno kontrolišu. Tako deca najbolje razvijaju sve delove ličnosti i imaju najbolju pripremu za polazak u školu.",
      ),
      h2("Šta nam je važno"),
      p(
        "Cilj nam je da deca najranije detinjstvo rado pamte, da se lepo igraju i mnogo nauče. Veliki broj zadovoljnih roditelja i dece, pohvale koje primamo i preporuke roditelja drugima naša su najveća nagrada.",
        "Želimo da deca budu srećna i zadovoljna, da uživaju i upoznaju različite aktivnosti. Zato kod nas vlada dobra saradnja vaspitača i roditelja, a predlozi i ideje roditelja se vrednuju i razmatraju. Veseli nas kad su deca nasmejana, kad osećaju da su voljena i žele da u Maloj višnji ostanu što duže.",
        "Učimo ih da drugima ne čine ono što ne žele da se njima radi. Deca ovde nauče da budu samostalna, da razmišljaju i poštuju tuđe potrebe i želje, da se lepo ponašaju i budu sigurna u sebe. Na priredbama i maskenbalima koje redovno organizujemo oslobađaju se treme i raduju se zajedničkom uspehu svoje grupe.",
        "Presrećni smo kad nam roditelji ukažu poverenje i svoje najveće blago dovedu baš u Malu višnju. Svesni velike odgovornosti, trudimo se da deca mnogo nauče i pritom budu srećna, jer deca koja odrastaju u takvom okruženju postaju uspešni đaci, a jednog dana i uspešni ljudi.",
      ),
    ].join("\n"),
  },
  {
    slug: "vrtic-i-jasle",
    title: "Vrtić i jasle",
    lead: "Vila od oko 350 kvadrata u Višnjičkoj Banji, sa prostranim ograđenim dvorištem i pogledom na Dunav i Beograd.",
    seoDescription:
      "Vrtić i jaslice Mala višnja u vili od 350 m² sa velikim ograđenim dvorištem u Višnjičkoj Banji, 5 km od centra Beograda.",
    image: "vila-spolja.jpg",
    bodyHtml: [
      h2("Mesto"),
      p(
        "Vrtić se nalazi u prelepom delu Beograda, samo 5 km od centra grada, u naselju Višnjička Banja. Iz ljubavi prema ovom kraju i sa željom da bude svima blizak, izabrali smo baš ime Mala višnja. Naselje se odlikuje čistim vazduhom, mirom i bujnim zelenilom, kao i pogledom na Dunav i grad.",
        "Mala višnja je smeštena u kući u neposrednoj blizini prodavnice „Idea“, u potpuno bezbednoj ulici. Imamo parking i ograđena prostrana dvorišta za igru na otvorenom, sa voćkama, listopadnim i zimzelenim drvećem. Kad god vreme dozvoljava, deca borave napolju, a u toplim danima ima mnogo hlada.",
      ),
      h2("Prostor"),
      p(
        "Prostor vrtića je bezbedan i dobro opremljen, odobren i pohvaljen od strane Sekretarijata za obrazovanje i dečju zaštitu. Sobe su svetle, a blage boje podstiču decu na kreativnost. Prostor je klimatizovan, a oprema, materijali i igračke su visokog kvaliteta i pažljivo birani.",
      ),
      h2("Male grupe i stručan tim"),
      p(
        "Vrtić vodi stručan tim koji voli decu i brine o razvoju svakog deteta ponaosob. Da bi svako dete dobilo dovoljno pažnje, sve naše grupe su male. Roditeljima su na raspolaganju jaslene grupe, mlađa, srednja, starija i predškolska grupa.",
        "Od najmlađe do najstarije grupe deca uče o osnovnim životnim principima i lepom ponašanju i proširuju znanja iz svih oblasti dečjeg interesovanja, po NTC sistemu učenja čiju licencu posedujemo.",
      ),
      h2("Roditelji su uvek u toku"),
      p(
        "Roditelji redovno dobijaju mejlom izveštaje sa fotografijama o obrađenim temama, o tome šta su deca naučila i šta se planira za naredni period. Na oglasnoj tabli i Fejsbuk stranici su obaveštenja o svim aktivnostima i novim dešavanjima.",
      ),
      h2("Zdravlje"),
      p(
        "Jednom do dva puta mesečno, prema proceni pedijatra, posećuje nas pedijatar Tatjana Bjekić iz obližnje privatne ordinacije „Zvrk“, da preventivno pregleda decu i posavetuje roditelje. Tako se smanjuje broj bolesne dece i čuva zdravlje cele porodice. Dva puta godišnje (u maju i oktobru) deca imaju sistematski pregled, kada se meri visina i težina.",
        "Hranimo se zdravom i ukusnom hranom pripremljenom u našoj kuhinji, uz kontrolu ishrane i higijene po HACCP sistemu.",
      ),
      h2("I još mnogo toga"),
      p(
        "Pored osnovnog programa imamo i dosta dodatnih aktivnosti: izlete, zimovanje i rekreativnu nastavu, Noć u vrtiću i druženja za roditelje. Zahvaljujući dobroj saradnji sa vaspitačima, deca i roditelji brzo prođu kroz period adaptacije.",
        "Naša najveća i najbolja reklama su zadovoljni roditelji!",
      ),
    ].join("\n"),
  },
  {
    slug: "program",
    title: "Program",
    lead: "Deca su podeljena u šest uzrasnih grupa, od jasli za bebe od 6 meseci do predškolske grupe pred polazak u školu.",
    seoDescription:
      "Program vrtića Mala višnja: šest uzrasnih grupa od 6 meseci do 6,5 godina, NTC sistem učenja, engleski jezik bez doplate, sportska školica i logoped.",
    bodyHtml: [
      h2("NTC sistem učenja"),
      p(
        "Inteligencija ne zavisi samo od genetike, nego i od broja veza među neuronima. Pomozimo deci da dosegnu svoj biološki potencijal!",
        "Mala višnja ima licencirane vaspitače po programu NTC sistema učenja. Cilj je podsticanje mentalnog razvoja dece, koordinacije pokreta i motorike, razmišljanja i donošenja zaključaka, ali i sprečavanje poremećaja koncentracije i pažnje.",
        "Učimo pesmice i recitacije putem asocijacija, mozgamo o rešenjima zagonetnih priča i pitanja, skrivamo reči u rečenicama, pamtimo mnoštvo simbola kroz igru, pevamo, slušamo muziku, crtamo i još mnogo toga!",
      ),
    ].join("\n"),
  },
  {
    slug: "ishrana",
    title: "Ishrana",
    lead: "Kuvani obroci iz naše kuhinje, od pažljivo izabranih svežih namirnica, uz kontrolu higijene po HACCP sistemu.",
    seoDescription: "Ishrana u vrtiću Mala višnja: četiri obroka dnevno pripremljena u našoj kuhinji, HACCP sistem i jelovnik po meri dece.",
    image: "soba-stolovi.jpg",
    bodyHtml: [
      p(
        "O ishrani i higijeni se u našem vrtiću vodi posebna briga. Svi zaposleni redovno idu na sanitarne preglede i imaju uredno overene sanitarne knjižice, uz pomoć i savete Jugoinspekta Beograd.",
        "Služimo kuvane obroke koji se pripremaju u našem vrtiću. Posebno brinemo o higijeni kuhinje i pribora, i zato je u ustanovu uveden HACCP sistem. Jelovnik se pažljivo planira tako da bude zdrav i da se na meniju nađe ono što deca vole ili mogu da zavole. Hranu od svežih namirnica priprema naša kuvarica.",
        "Deca u grupama vrtića imaju priliku da usluže svoje drugare: postavljaju i raspremaju sto i služe drugare.",
      ),
    ].join("\n"),
  },
  {
    slug: "dnevni-ritam",
    title: "Radno vreme i dnevni ritam",
    lead: "Vrtić radi radnim danima od 7 do 18 časova. Vi birate kada ćete dovesti dete i kada ćete doći po njega.",
    seoDescription: "Radno vreme vrtića Mala višnja je ponedeljak–petak od 7 do 18h. Pogledajte okvirni dnevni raspored u celodnevnom boravku.",
    bodyHtml: p(
      "Mala višnja ne radi tokom državnih praznika i od Nove godine do pravoslavnog Božića. Svim ostalim danima, kao i leti, vrtić radi normalno.",
    ),
  },
  {
    slug: "polazak-u-vrtic",
    title: "Polazak u vrtić",
    lead: "Mala škola za polazak u vrtić: saveti za lakšu adaptaciju deteta i roditelja, i kako prvi dani izgledaju kod nas.",
    seoDescription:
      "Kako pripremiti dete za vrtić: saveti za adaptaciju, šta činiti a šta ne, i kako izgledaju prvi dani u vrtiću Mala višnja.",
    image: "garderoba.jpg",
    bodyHtml: [
      p(
        "Adaptacija dece na kolektiv je veoma važna, pa je neophodno da se pravilno izvede. Nakon dobre adaptacije, rad, igra i učenje u vrtiću mogu se uspešno ostvariti.",
        "Adaptacija je period tokom kog se dete privikava na novu sredinu, prostor, drugare, osoblje, uslove i dnevni raspored u vrtiću. Knjiga Jovanke Jovičić „Kako da pripremite dete za vrtić” veoma dobro objašnjava kako da se dete najbolje adaptira. Deo želimo da podelimo s vama.",
      ),
      h2("Šta grupa u vrtiću pruža detetu"),
      ol(
        "Da razvije osećaj pripadnosti",
        "Da nauči da odloži svoje potrebe (čeka svoj red)",
        "Da realno proceni svoje prednosti i slabosti, kroz svakodnevni kontakt s drugom decom",
        "Da nauči da deli igračke i ljubav",
        "Da uči od druge dece",
        "Da upozna druge odrasle i shvati da se razlikuju (različito hvale, grde i teše)",
        "Da razvija tolerantnost i nauči da poštuje razlike",
        "Da postane svesno da i druga deca imaju brige, strahove i osećanja",
      ),
      h2("Kada uključiti dete u kolektiv?"),
      p(
        "Roditelji rade i treba im vremena za obaveze, ili žele da dete provodi vreme s drugom decom, da se socijalizuje i nauči ono što se najlakše uči uz drugu decu. Mlađa deca se često brže i lakše adaptiraju, ali je u svakom uzrastu najvažnije da su roditelji sigurni u svoju odluku i spremni na saradnju.",
        "Neki znaci da je dete zrelo za vrtić:",
      ),
      ul(
        "Često traži da nešto uradi samo",
        "Ostaje bez roditelja nekoliko sati (kod bake, deke, prijatelja, s bebisiterkom)",
        "Intenzivno postavlja pitanja",
        "Izražava odraslima svoje želje, potrebe i mišljenja",
        "Igra se s drugom decom bez prisustva roditelja",
      ),
      h2("Priprema za odvajanje"),
      p(
        "Za dete je polazak u vrtić jedna od najvećih promena od rođenja, ali i za roditelje. Neka deca lakše podnesu odvajanje, druga pružaju otpor. Kako će vaše dete reagovati zavisi od kvaliteta vašeg emotivnog odnosa i od toga da li ste ga pripremili.",
        "Dete koje nije spremno može pokazati teškoće u adaptaciji:",
      ),
      ul(
        "plače",
        "ne komunicira s decom i vaspitačima",
        "lako se zamara",
        "piški u gaće",
        "intenzivnije sisa palac",
        "agresivno je prema sebi ili drugima",
        "ne uključuje se u aktivnosti",
      ),
      p(
        "Kad primetite nešto od navedenog, pokažite razumevanje i potražite uzroke. Ne povlačite dete iz vrtića prvog dana, ali nipošto to ne rešavajte izjavama poput: „Beba si ako sisaš palac”.",
      ),
      h2("Polazak u vrtić je promena i za roditelje"),
      p(
        "Kako se bliži dan polaska, postajete radosni, ali i uznemireni. Brinete da li će ga druga deca prihvatiti, da li će dovoljno jesti, kako će proteći prvi dan. Bićete mirniji i spremniji da podržite dete ako prihvatite dva stava: ako je roditelj uznemiren i uplašen zbog odvajanja, biće i dete; i bol je sastavni deo procesa rasta i razvoja.",
        "Važno je da odgovorite na pitanja:",
      ),
      ul(
        "<strong>Da li je ovo pravi trenutak?</strong> Odložite polazak ako ste se upravo preselili, ako vam se rodila beba ili je dete duže imalo zdravstveni problem.",
        "<strong>Da li svi članovi porodice žele da dete pođe u vrtić?</strong> Suprotna mišljenja zbunjuju dete i otežavaju odvajanje.",
        "<strong>Kakva grupa je dobra za moje dete?</strong> Mala grupa pruža nesigurnom i stidljivom detetu bolju priliku za adaptaciju. Broj dece u našim grupama je ograničen. Porazgovarajte s vaspitačem i recite mu sve što mislite da treba da zna o detetu.",
      ),
      h2("Šta nije dobro činiti"),
      ul(
        "Ne preuveličavajte značaj polaska u vrtić i ne pričajte neprestano o njemu. Pustite dete da samo započne razgovor.",
        "Ne pretite vrtićem: „U vrtiću ćeš morati da slušaš!”",
        "Ne pokazujte uznemirenost, tugu i strah, ali ni preteranu radost. Objasnite detetu da je vrtić njegov posao, kao što vi imate svoj.",
        "Ne dozvolite da ga prvi dan vodi baka ili bebisiterka. Učinite to baš vi.",
        "Ne napuštajte dete naglo, bežeći, i ne produžavajte beskonačno opraštanje.",
        "Ne govorite „Brzo se vraćam”, već objasnite gde ćete biti i šta ćete raditi.",
        "Kad dođete po dete, ne zasipajte ga s vrata pitanjima „Šta ste radili?”",
      ),
      h2("Šta je korisno činiti"),
      ul(
        "Odgovorite na sva detetova pitanja o vrtiću.",
        "Recite detetu ko će ga voditi u vrtić i ko će doći po njega.",
        "Pružite mu priliku da nekoliko dana ranije upozna prostor i vaspitača.",
        "Recite detetu šta će se događati prvog dana.",
        "Budite tačni kad dolazite po dete.",
        "Prvih dana odvojite više vremena za dete.",
      ),
      p(
        "I kad dete pruža otpor, ne očajavajte: odvajanje je moguće. Ako vi i vaspitač učinite prave poteze, dete će uspešno proći kroz proces odvajanja i imati jak osećaj uspeha i ponosa. Pomaže da dete određuje tempo, da ima priliku da bira, da koristite „čarobnu aktivnost“, da poštujete detetova osećanja i da ga podržite.",
      ),
      h2("Kad polazim u Malu višnju…"),
      p(
        "Kad se odlučite za naš vrtić, pozovite nas i zakažite posetu. Ako ima slobodnih mesta u grupi, recite nam kada biste želeli da dete krene i kojim tempom. Tada ćete nam dati osnovne podatke o detetu, a mi ćemo pripremiti upitnike koje donosite prvog dana. Upis traje tokom cele godine, dok ima mesta u grupi, a deca iz mlađe grupe prelaze u stariju svakog septembra.",
        "Pored formulara i ugovora, potrebno je da vaš pedijatar popuni zdravstveni karton deteta, koji dobijate kod nas, kao i spisak stvari potrebnih za vrtić. Dete će izabrati svoj ormarić za rezervnu garderobu. U upitnik unosite sve što će vaspitačima pomoći da upoznaju dete, kao i ko sme da dolazi po dete i njihove brojeve telefona.",
      ),
      h3("Prvi dani"),
      p(
        "Prvog dana roditelj obično boravi s detetom pola sata u grupi, da zajedno upoznaju prostor, decu i odrasle.",
        "Drugog dana dete spremite kod ormarića i ispratite do grupe. Pozdrav neka bude kratak: zagrlite i poljubite dete i recite da ćete brzo doći. Dete ostaje pola sata ili sat, a vi obavezno budite tačni. Vaspitač će vam uvek iskreno reći kako je proteklo i zajedno ćete dogovoriti sledeći dan.",
        "Kako vreme odmiče, dete ostaje sve duže. Adaptacija može trajati od jedne do pet nedelja. Najvažnije je da dete u roditelju ne vidi rastrzanost. Znamo da nije lako, ali ćete se uskoro radovati kad vidite kako dete s radošću odlazi u vrtić.",
        "Sve eventualne male povrede vaspitač je dužan da saopšti roditeljima kad dođu po dete. Deca su osigurana 24 sata, i u vrtiću i kod kuće.",
      ),
      h3("Ostajemo u kontaktu"),
      p(
        "Sve novosti su na sajtu i oglasnoj tabli. Uvek nas možete pozvati na fiksni telefon, a sa vaspitačem se možete čuti između 12.30 i 13.30, kada to ne ometa igru i aktivnosti. Roditeljski sastanci održavaju se periodično: družimo se, delimo iskustva i planiramo.",
        "Radujemo se druženju s vama!",
      ),
    ].join("\n"),
  },
  {
    slug: "tim",
    title: "Tim vrtića",
    lead: "Svakodnevnu brigu i pažnju u Maloj višnji pružaju ljudi koji vole decu i s ljubavlju ih uče.",
    seoDescription: "Upoznajte tim vrtića Mala višnja: vaspitači, medicinske sestre-vaspitači i saradnici – pedijatar, logoped i psiholog.",
    bodyHtml: [
      p(
        "Stalni tim čine medicinske sestre-vaspitači, vaspitači, higijeničar i servirka. Svi vaspitači imaju odgovarajuću školu, a svi zaposleni redovno obavljaju sanitarne preglede.",
      ),
      h2("Saradnici"),
      ul(
        "Pedijatar Tatjana Bjekić iz ordinacije „Zvrk“ periodično posećuje vrtić i daje savete za preventivnu zdravstvenu zaštitu.",
        "Logopedi svakog septembra testiraju decu određenog uzrasta, a zatim, u dogovoru s roditeljima, počinje školica razvoja govora kroz individualni rad.",
        "Psiholog je roditeljima uvek dostupan za razgovor, a povremeno u našem prostoru održava i školu roditeljstva.",
        "Saradnik škole jezika u vrtiću drži časove engleskog jezika.",
      ),
      p(
        "Ustanova ima sve potrebne dozvole za rad i redovno vodi kontrolu ishrane i higijene u saradnji sa „Jugoinspektom“ Beograd. Osnivač i vlasnik Male višnje je Marko Moravek.",
      ),
    ].join("\n"),
  },
  {
    slug: "cene",
    title: "Cene",
    lead: "Celodnevni boravak sa četiri obroka i svim aktivnostima. Boravak se plaća do desetog u tekućem mesecu.",
    seoDescription: "Cene celodnevnog boravka u jaslicama, vrtiću i predškolskoj grupi vrtića Mala višnja. Moguća subvencija Grada Beograda.",
    bodyHtml: p(
      "Ako dete izostaje, cena se umanjuje narednog mesecu, kako je regulisano ugovorom: za dane za koje donesete pismeno opravdanje pedijatra zbog bolesti ili opravdanje roditelja u slučaju godišnjeg odmora.",
      "Roditelji koji ispunjavaju uslove mogu ostvariti subvenciju Grada Beograda, pa je deo cene koji plaćaju znatno manji.",
    ),
  },
  {
    slug: "subvencija",
    title: "Subvencija Grada Beograda",
    lead: "Mala višnja je verifikovana od Ministarstva prosvete, pa roditelji mogu ostvariti pravo na nadoknadu dela troškova boravka.",
    seoDescription: "Kako ostvariti subvenciju Grada Beograda za privatni vrtić Mala višnja: uslovi, postupak i potrebna dokumentacija.",
    bodyHtml: [
      p(
        "Grad Beograd roditeljima nadoknađuje deo troškova boravka dece u privatnim predškolskim ustanovama koje imaju verifikaciju Ministarstva prosvete. Roditelj plaća vrtiću pun iznos, a Grad mu u sledećem mesecu refundira svoj deo za prethodni mesec.",
      ),
      h2("Ko ima pravo"),
      ul(
        "Državljani Republike Srbije",
        "Deca prijavljena na teritoriji Grada Beograda",
        "Roditelji čije dete na konkursu za državni vrtić nije dobilo mesto",
      ),
      h2("Postupak"),
      ol(
        "Konkurišite za mesto u državnom vrtiću na redovnom konkursu. Ako dete već pohađa privatnu ustanovu, možete konkurisati bez problema.",
        "Nakon konačnih rang lista, u državnom vrtiću preuzmite potvrdu da dete nije upisano. I ako je dete primljeno, a vi ipak želite privatni vrtić, možete zatražiti da se mesto ustupi drugom detetu i dobiti potvrdu.",
        "Sa potvrdom dolazite u Malu višnju i potpisujete ugovor o prijemu deteta.",
        "Zahtev za subvenciju podnosite gradskom sekretarijatu za obrazovanje i dečju zaštitu. Mala višnja, za sve roditelje koji to žele, prikuplja i predaje dokumentaciju umesto njih.",
        "Kada se donese rešenje, svakog meseca se predaje zahtev za refundaciju, a uplata stiže na račun roditelja.",
      ),
      h2("Uz zahtev se prilaže"),
      ul(
        "Original potvrda iz državnog vrtića da dete nije upisano",
        "Kopija izvoda iz matične knjige rođenih za dete, odnosno rešenje centra za socijalni rad o statusu staratelja, usvojitelja ili hranitelja",
        "Kopija uverenja o državljanstvu",
        "Očitana lična karta podnosioca zahteva",
        "Fotokopija ugovora s privatnom predškolskom ustanovom",
      ),
      p(
        "Subvencija se isplaćuje do polaska deteta u školu, i ne treba svake godine ponovo konkurisati. Za aktuelne iznose i sva pitanja pozovite nas ili se obratite Gradskom sekretarijatu za obrazovanje i dečju zaštitu.",
      ),
    ].join("\n"),
  },
  {
    slug: "upis",
    title: "Upis i slobodna mesta",
    lead: "Upis traje tokom cele godine, dok ima mesta u grupama. Broj dece u grupi je ograničen, da bi svako dete dobilo dovoljno pažnje.",
    seoDescription: "Upis u vrtić i jaslice Mala višnja traje tokom cele godine. Pogledajte slobodna mesta po grupama i zakažite posetu.",
    bodyHtml: p(
      "Da bismo zadržali kvalitet, da deca budu bezbedna i imaju priliku da se socijalizuju i nauče mnogo toga kroz igru u maloj grupi drugara, broj mesta u grupama je ograničen. Ako tražite mesto za vašeg mališana, pozovite nas i zakažite posetu.",
    ),
  },
  {
    slug: "kontakt",
    title: "Kontakt",
    lead: "Pozovite nas ili pošaljite poruku. Rado ćemo vam pokazati vrtić i odgovoriti na sva pitanja.",
    seoDescription: "Kontakt vrtića Mala višnja: Todora Manojlovića 24, Višnjička Banja, Beograd. Tel: 063 8390482, 011 27 58 773.",
    bodyHtml: "",
  },
  {
    slug: "galerija",
    title: "Galerija",
    lead: "Trenuci iz Male višnje: igra u dvorištu, priredbe, maskenbali i izleti.",
    seoDescription: "Fotografije iz vrtića Mala višnja: prostor, dvorište, priredbe, maskenbali i izleti.",
    bodyHtml: "",
  },
  {
    slug: "vesti",
    title: "Vesti",
    lead: "Novosti i dešavanja u Maloj višnji.",
    seoDescription: "Vesti i dešavanja u vrtiću Mala višnja.",
    bodyHtml: "",
  },
];

export const seedGroups: {
  slug: string;
  name: string;
  ageLabel: string;
  summary: string;
  capacity: number | null;
  freeSpots: number;
  bodyHtml: string;
}[] = [
  {
    slug: "jasle-mladja",
    name: "Jasle, mlađa grupa",
    ageLabel: "6 – 18 meseci",
    summary: "Najviše desetoro beba, o kojima brinu dve, a deo dana i tri medicinske sestre-vaspitačice.",
    capacity: 10,
    freeSpots: 8,
    bodyHtml: p(
      "Glavni cilj je da deca usvoje osnovne higijenske navike i da se kroz igru i pesmu razvijaju socioemocionalni odnosi, motorika, čulna osetljivost i opažanje, muzičko-ritmičke, intelektualne i jezičke sposobnosti.",
      "Zbog malog broja dece vaspitači se posvećuju celoj grupi, a imaju i individualni pristup svakom detetu. Deca se igraju u sobi za dnevne aktivnosti, u sali za fizičko i u dvorištu kad god je lepo vreme (ne izlaze po magli, kiši, vetru ili minusu). Mnogo se peva, rade se poligoni primereni uzrastu, a sve se uči kroz igru, po NTC programu.",
    ),
  },
  {
    slug: "jasle-starija",
    name: "Jasle, starija grupa",
    ageLabel: "1,5 – 2,5 godine",
    summary: "Najviše osmoro dece. Prve reči, trčanje, istraživanje i odvikavanje od pelena.",
    capacity: 8,
    freeSpots: 4,
    bodyHtml: p(
      "Deca ovog uzrasta izgovaraju sve više reči, trče i istražuju, pa se mnogo toga može naučiti. Intenzivnije se radi na prihvatanju noše i odvikavanju od pelena. Pored igara i vežbi uvode se kratke dnevne usmerene aktivnosti i prve grafičko-motorne aktivnosti, preko kojih se deca upoznaju sa crtanjem i slikanjem.",
      "Deca već znaju koliko je važno prati ruke, lepo sede za stolom, čekaju svoj red, pomažu i teše drugare. Najčešće se rade poligoni za razvoj motorike i uče recitacije i pesmice, po NTC programu.",
    ),
  },
  {
    slug: "vrtic-mladja",
    name: "Vrtić, mlađa grupa",
    ageLabel: "2,5 – 3,5 godine",
    summary: "Igra sa drugarima, deljenje igračaka i prve usmerene aktivnosti. Engleski kroz igru, bez doplate.",
    capacity: null,
    freeSpots: 7,
    bodyHtml: p(
      "Deca su „izašla iz pelena“, izgovaraju mnogo više reči i otkrivaju lepotu igre sa drugarima: uče da dele igračke i čekaju svoj red. Dovoljno su velika da prate usmerene aktivnosti, uče da se koncentrišu i rado obave zadatak.",
      "Veliki naglasak je na muzici, likovnim aktivnostima i rešavanju zagonetnih pitanja i priča. Polako se uvodi engleski jezik kroz igru i pesmu, bez doplate. Deca imaju fizičko vaspitanje sa korektivnom gimnastikom, a lepo vreme koristimo za igru napolju i šetnje do obližnjih parkića.",
      "Često nam gostuju pozorišta, organizuju se izleti po gradu, a samostalna deca mogu da učestvuju u omiljenoj Noći u vrtiću: večera, tematska zabava i spavanje pored drugara.",
    ),
  },
  {
    slug: "vrtic-srednja",
    name: "Vrtić, srednja grupa",
    ageLabel: "3,5 – 4,5 godine",
    summary: "Engleski postaje usmerena aktivnost. Mesečni izleti, pozorišta i Noć u vrtiću.",
    capacity: null,
    freeSpots: 1,
    bodyHtml: p(
      "Deca recituju, pevaju, prave kolekciju svojih radova i pričaju o novim saznanjima i svetu oko nas. Engleski se uvodi kao usmerena aktivnost po programu: kroz pesmice, razgovor sa lutkama i gostima iz Engleske jezik postaje voljen i zabavan.",
      "U sali imaju fizičko vaspitanje sa korektivnom gimnastikom. Svakog meseca organizujemo izlete po gradu ili van njega, u skladu sa temama koje se obrađuju, a redovno i Noć u vrtiću.",
    ),
  },
  {
    slug: "vrtic-starija",
    name: "Vrtić, starija grupa",
    ageLabel: "4,5 – 5,5 godina",
    summary: "„Predpredškolci“: engleski, sportska školica s plivanjem, logoped i hor. Zimovanje i letovanje.",
    capacity: null,
    freeSpots: 3,
    bodyHtml: p(
      "Deca rastu i pripremaju se za ozbiljnije aktivnosti i odgovornosti koje ih čekaju u školi. Svakodnevno imaju usmerene i dodatne aktivnosti: engleski jezik (bez doplate), sportsku školicu s plivanjem, individualni rad s logopedom i hor. Sa decom radi jedan glavni vaspitač.",
      "Česti su izleti i noći u vrtiću, a za ovu grupu organizujemo zimovanje i letovanje. Posećujemo druge vrtiće, škole, pozorišta i izložbe. Deca proširuju znanja iz likovne, muzičke i fizičke oblasti, razvoja govora, matematičkih pojmova i upoznavanja okoline, uz NTC sistem učenja.",
    ),
  },
  {
    slug: "predskolska",
    name: "Predškolska grupa",
    ageLabel: "5,5 – 6,5 godina",
    summary: "Pripremni predškolski program sa potvrdom za školu: radni listovi, „mali odmor“ i prvi domaći.",
    capacity: null,
    freeSpots: 4,
    bodyHtml: p(
      "Najstarija grupa se priprema za polazak u školu i školske obaveze. Pored engleskog jezika (bez doplate), sportske školice s plivanjem, rada s logopedom i hora, predškolci dobijaju privlačne radne listove koji podsećaju na školske knjige, a ponekad i domaći zadatak.",
      "Vaspitač decu priprema za školu: izvršavanje obaveza, ponašanje u učionici, strpljenje do „malog odmora“, a aktivnosti se postepeno produžavaju da liče na školski čas. Deca imaju i „školske predmete“: srpski, matematiku, svet oko nas i engleski jezik, sve po NTC sistemu, kroz igru i bez opterećenja.",
      "Za ovu grupu organizujemo zimovanje i rekreativnu nastavu. Na kraju godine deca dobijaju potvrdu o završenom pripremnom predškolskom programu.",
    ),
  },
];

export const seedTeam: { name: string; role: string }[] = [
  { name: "Monika Moravek", role: "Direktor" },
  { name: "Danijela Spirić", role: "Zamenik direktora" },
  { name: "Olinka Vitomirov", role: "Medicinska sestra-vaspitač, jaslena grupa" },
  { name: "Jasmina Tasevski", role: "Medicinska sestra-vaspitač, jaslena grupa" },
  { name: "Marija Sikirica-Nikolić", role: "Strukovni vaspitač, mlađa grupa vrtića" },
  { name: "Lidija Kokan", role: "Strukovni vaspitač, srednja grupa" },
  { name: "Aleksandra Krstić", role: "Strukovni vaspitač, starija grupa vrtića" },
  { name: "Mirjam Balovski", role: "Strukovni vaspitač, predškolska grupa" },
  { name: "Milena Simić", role: "Servirka" },
  { name: "Draginja Nešković", role: "Higijeničar" },
];

const commonFeatures = [
  "Boravak od 7.00 do 18.00, vi birate vreme dolaska i odlaska",
  "Četiri obroka: doručak, voćna užina, kuvani ručak i popodnevna užina",
  "Otvorena vrata kod vaspitača grupe",
  "Priredbe i maskenbali",
  "Izveštaji o radu sa fotografijama na mejl",
  "Poseta pedijatra i preventivni pregled",
];

export const seedPrices = [
  {
    name: "Jasle",
    audience: "6 meseci – 2,5 godine",
    price: 29000,
    features: [
      ...commonFeatures.slice(0, 2),
      "Aktivnosti za razvoj: muzičke, motoričke, jezičke, čulne i grafičko-likovne",
      ...commonFeatures.slice(2),
    ],
    highlighted: false,
  },
  {
    name: "Vrtić",
    audience: "2,5 – 5,5 godina",
    price: 28000,
    features: [
      ...commonFeatures.slice(0, 2),
      "Muzičko, fizičko, likovno, razvoj govora, matematički pojmovi i upoznavanje okoline",
      "Engleski jezik, bez doplate",
      ...commonFeatures.slice(2),
      "Izleti se plaćaju posebno",
    ],
    highlighted: true,
  },
  {
    name: "Predškolci",
    audience: "5,5 – 6,5 godina",
    price: 28000,
    features: [
      ...commonFeatures.slice(0, 2),
      "Radni listovi: svet oko nas, matematika i srpski jezik",
      "Engleski jezik, bez doplate",
      ...commonFeatures.slice(2),
      "Izleti se plaćaju posebno",
    ],
    highlighted: false,
  },
];

export const seedSchedule: { time: string; title: string; note?: string }[] = [
  { time: "7.00", title: "Okupljanje dece" },
  { time: "8.00", title: "Jutarnja gimnastika" },
  { time: "8.30", title: "Doručak" },
  { time: "9.00", title: "Slobodna igra" },
  { time: "10.00", title: "Usmerene aktivnosti" },
  { time: "11.00", title: "Voćna užina" },
  { time: "11.15", title: "Dodatne aktivnosti", note: "Engleski, sportska školica, hor" },
  { time: "12.30", title: "Ručak" },
  { time: "13.00", title: "Popodnevni odmor", note: "Spavanje, ili odmor uz priču za nespavače" },
  { time: "15.00", title: "Užina" },
  { time: "16.00", title: "Slobodna igra ili igra u dvorištu", note: "I polako odlazak kući" },
];

export const seedMeals = [
  { label: "Doručak", time: "8.30 – 9.30" },
  { label: "Voćna užina", time: "10.45 – 11.15" },
  { label: "Ručak", time: "12.00 – 14.30" },
  { label: "Popodnevna užina", time: "15.00 – 16.30" },
];

export const seedHighlights = [
  { title: "Od 6 meseci do škole", text: "Šest uzrasnih grupa, od jasli do pripremnog predškolskog programa." },
  { title: "Male grupe", text: "Ograničen broj dece, da svako dete dobije dovoljno pažnje." },
  { title: "Verifikovan vrtić", text: "Verifikacija Ministarstva prosvete od 2013. i pravo na subvenciju Grada." },
  { title: "Kuvano u našoj kuhinji", text: "Četiri obroka dnevno, uz HACCP kontrolu higijene." },
];

export const seedPosts: {
  slug: string;
  title: string;
  excerpt: string;
  bodyHtml: string;
  publishedAt: string;
  cover?: string;
}[] = [
  {
    slug: "zima-u-maloj-visnji",
    title: "Zima u Maloj višnji",
    excerpt: "Decembar je mesec prepun iznenađenja: novogodišnji ukrasi, Deda Mraz, predstava i žurka.",
    publishedAt: "2021-12-01",
    cover: "deca-na-snegu.jpg",
    bodyHtml: p(
      "Bela zima! Kroz zimske mesece naši mališani imaju niz zanimljivih aktivnosti. Decembar je mesec prepun iznenađenja: polako se približavaju praznici i svi su uzbuđeni. Svaka nedelja je obeležena nečim lepim i kreativnim.",
      "Deca u okviru svojih projekata prave novogodišnje čestitke i ukrase, kite jelku i obeležavaju dolazak zime. Fotograf pravi divne kalendare za uspomenu, a organizovana je i humanitarna akcija pravljenja paketića. Jednog dana Deda Mraz obraduje decu svojim dolaskom i podeli paketiće. Tu su i novogodišnja predstava i žurka, na kojoj se deca predstavljaju pesmama i recitacijama.",
      "Svakog dana deca borave napolju i uživaju u zimskim čarima prirode. Detalje o svim aktivnostima roditelji vide na oglasnoj tabli na ulazu i na zatvorenoj Fejsbuk stranici.",
    ),
  },
  {
    slug: "saradnja-za-zdravu-ishranu",
    title: "Saradnja za zdravu ishranu",
    excerpt: "Jelovnik po uzoru na stare domaće specijalitete, sa dosta povrća i svežeg voća.",
    publishedAt: "2016-09-01",
    cover: "soba-stolovi.jpg",
    bodyHtml: p(
      "Od septembra 2016. godine u kuhinji vrtića se priprema zdrava hrana u saradnji sa Hrono centrom dr Ane Gifing, uz dvonedeljni jelovnik za ishranu dece. Raspored obroka je određen tako da deca na najbolji i najzdraviji način zajedno jedu u vrtiću.",
      "Na jelovniku su jela po uzoru na stare, domaće specijalitete, koja su veoma ukusna i deca ih rado jedu: dozvoljene vrste brašna, stevija za slatkiše, ukusno meso, dosta povrća i sveže voće.",
      "Cilj nam je da deca budu sita i zdrava, jer tako mogu da se igraju i usvoje nova saznanja koja su vaspitači pripremili. Deca su naše blago i tako želimo da se prema njima i ophodimo.",
    ),
  },
  {
    slug: "ntc-sistem-ucenja",
    title: "NTC sistem učenja",
    excerpt: "Inteligencija ne zavisi samo od genetike, nego i od broja veza među neuronima.",
    publishedAt: "2015-06-15",
    cover: "deca-crtaju.jpg",
    bodyHtml: p(
      "Inteligencija ne zavisi samo od genetike (nasleđenih nervnih ćelija), nego i od broja veza među neuronima. Pomozimo deci da dosegnu svoj biološki potencijal!",
      "Mala višnja ima licencirane vaspitače po programu NTC sistema učenja. Cilj je podsticanje mentalnog razvoja dece, koordinacije pokreta i motorike, razmišljanja i donošenja zaključaka, ali i sprečavanje poremećaja koncentracije i pažnje.",
      "Učimo pesmice i recitacije putem asocijacija, mozgamo o rešenjima zagonetnih priča i pitanja, skrivamo reči u rečenicama, pamtimo mnoštvo simbola kroz igru, pevamo, slušamo muziku, crtamo i još mnogo toga! Budite deo našeg odrastanja!",
    ),
  },
  {
    slug: "organizovan-prevoz-dece",
    title: "Organizovan prevoz dece",
    excerpt: "Boravak sa prevozom kuća – vrtić – kuća, u jednom ili oba smera.",
    publishedAt: "2015-02-10",
    cover: "vrtic-zimi.jpg",
    bodyHtml: p(
      "Bilo da vam treba prevoz samo u jednom ili u oba smera, Mala višnja pruža uslugu prevoza dece novim putničkim kombijem, na relaciji kuća – vrtić – kuća.",
      "Cena celodnevnog boravka s prevozom zavisi od udaljenosti vašeg doma od vrtića. Dok mi sigurno prevozimo vašu decu, vi štedite vreme. Provozajte se sa nama!",
    ),
  },
];
