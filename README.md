# Mala višnja – sajt vrtića

Sajt privatne predškolske ustanove „Mala višnja" sa administracijom za vesti, galeriju, grupe i upis, stranice, tim, cene, dnevni raspored, slike i podešavanja.

**Tehnologija:** Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS 4, SQLite (`node:sqlite`) preko Drizzle ORM, sharp za slike (WebP), Tiptap editor, Zod validacija.

## Pokretanje lokalno

Potrebno: Node.js 24 ili noviji.

```bash
npm install
cp .env.example .env.local      # upišite svoju ADMIN_PASSWORD (najmanje 10 znakova)
npm run seed                    # baza, prvi administrator, tekstovi i slike sa starog sajta
npm run dev                     # http://localhost:3000, administracija na /admin
```

Fotografije za seed (`seed-images/`) nisu u repozitorijumu, jer su na njima deca. Pre `npm run seed` kopiraj ih u taj folder.

`npm run seed -- --reset` briše sav sadržaj i ponovo ga puni (korisnici ostaju).

### Promenljive okruženja

| Naziv | Opis |
|---|---|
| `DATA_DIR` | Folder za bazu (`malavisnja.sqlite`) i otpremljene slike (`uploads/`). Na serveru mora biti **van foldera aplikacije**. |
| `SITE_URL` | Javna adresa sajta (sitemap, Open Graph). |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Prvi administrator. Pravi se samo kada u bazi nema nijednog korisnika (seed ili prva prijava). |
| `NOTIFY_EMAIL` | Nije obavezno. Adresa na koju stižu poruke sa sajta (preko `sendmail` na hostingu). |

## Provere

```bash
npm run typecheck
npm run lint
npm test            # unit testovi (Vitest)
npm run test:e2e    # Playwright: javne stranice, prijava, vesti, raspored (koristi .env.local)
npm run build
```

## Kako radi keš

Javne stranice su unapred napravljene (statične) i čuvaju se do 1 dan. Svaka izmena u administraciji ih odmah osvežava. Ako nešto ipak deluje staro (npr. posle ručne izmene baze), na stranici **Pregled** u administraciji postoji dugme **Osveži sajt**.

## Postavljanje na cPanel (Setup Node.js App)

### Prvi put

1. Napravite paket (zgrada se pravi iz lokalne baze):
   ```bash
   npm run pack -- --with-data --site https://malavisnja.com
   ```
   Nastaju `deploy/malavisnja-app.zip` (aplikacija sa Linux verzijom sharp-a) i `deploy/malavisnja-data.zip` (baza bez korisnika i poruka + slike).
2. U cPanelu, **Setup Node.js App → Create Application**: Node.js 24+, *Application root* npr. `malavisnja-app`, *Application URL* domen, *Startup file* `server.js`.
3. Promenljive okruženja u istom ekranu: `NODE_ENV=production`, `DATA_DIR=/home/<korisnik>/malavisnja-data`, `SITE_URL=https://malavisnja.com`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` (jaka lozinka), po želji `NOTIFY_EMAIL`.
4. U **File Manager**: otpremite `malavisnja-app.zip` u folder aplikacije i raspakujte; `malavisnja-data.zip` raspakujte u folder iz `DATA_DIR`.
5. **Restart** aplikacije u cPanelu. Prijavite se na `/admin` sa `ADMIN_EMAIL`/`ADMIN_PASSWORD`, promenite lozinku u **Moj nalog**, pa obrišite `ADMIN_PASSWORD` iz cPanela.

### Sledeće verzije

Podaci za FTP stoje u `C:\Users\<korisnik>\malavisnja-ftp.txt` (netrc format: `machine`, `login`, `password`).

```bash
npm run deploy:test        # test adresa malavisnja.pcn.rs (Google je ne indeksira)
```

Skripta preuzme aktuelnu bazu sa servera (da unapred napravljene stranice odgovaraju sadržaju), napravi build, otpremi kod (`.next`, `server.js`), **obriše `app/.next/server/route-cache`** (Next tu na serveru čuva stranice i inače bi nastavio da šalje staru verziju) i dodirne `tmp/restart.txt`. Ako sajt i dalje prikazuje staru verziju: **cPanel → Setup Node.js App → Restart**. Posle promene zavisnosti dodajte `-- --full` (otprema i `node_modules`).

### Zamena baze bez SSH-a

Otpremite novu bazu kao `DATA_DIR/malavisnja.sqlite.next` i restartujte aplikaciju: pri prvom pristupu bazi aplikacija je preuzima, a staru čuva kao `malavisnja.sqlite.bak-<vreme>`.

### Bolje fotografije

`npm run refresh-images` (sa `DATA_DIR` na kopiju baze) zamenjuje slike iz `seed-images/` koje su veće od sačuvanih i dodaje nove, bez diranja ostalog sadržaja.

Redosled za živi sajt:
1. Preuzmi živu bazu u `live-data/`.
2. Pokreni `DATA_DIR=live-data npm run refresh-images`.
3. Pošalji nove fajlove iz `deploy/image-changes.json` u `data/uploads/`, a bazu kao `data/malavisnja.sqlite.next`.
4. Pokreni `node scripts/deploy-ftp.mjs --site … --noindex --skip-download`. Build se pravi iz iste baze, pa stranice odmah pokazuju na nove slike.
5. Klikni Restart u cPanelu, pa obriši stare fajlove.

### Rezervna kopija

Sav sadržaj je u `DATA_DIR` (baza + `uploads/`). Dovoljno je povremeno preuzeti taj folder.
