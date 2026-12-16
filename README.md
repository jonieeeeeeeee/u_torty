# Sladká Dielňa – web pre cukrárku

SvelteKit (TypeScript) + Tailwind. Obsah a štatistiky v `.toml`, bez databázy a bez Google Analytics.

## Spustenie

1. `npm install`
2. Vygeneruj hash hesla a tajný kľúč: `npm run hash -- "tvoje-silne-heslo"`
3. Obe vypísané riadky vlož do nového súboru `.env` (vzor: `.env.example`).
4. Vo `.env` nastav aj `SITE_URL` (verejná adresa webu pre SEO) a `BODY_SIZE_LIMIT=64M` (inak server odmietne fotky nad 512 kB (nahrané obrázky sa po nahratí automaticky zmenšia na WebP do 1200 px)).
5. Vývoj: `npm run dev`. Ostrý server: `npm run build && node --env-file=.env build`
   (spúšťaj z koreňa projektu, dáta sa čítajú z `src/lib/server/data/`).

## Administrácia

Skrytá adresa `/admin` (bez odkazu na verejnom webe). Neprihlásený návštevník je presmerovaný na `/admin/login`,
akýkoľvek zápis bez prihlásenia dostane `401`. Heslo sa overuje len na serveri voči hashu v `.env`.
Po 5 zlých pokusoch sa prihlásenie na 5 minút zamkne.
Na ostrom webe používaj HTTPS (cookie je `Secure`, `HttpOnly`, `SameSite=Strict`).

## Dáta

- `src/lib/server/data/content.toml` – preklady SK/RU/EN, kategórie galérie, ponuka, časté otázky a SEO texty, kontakty, fotka „O mne“, poradie galérie
- `src/lib/server/data/analytics.toml` – anonymné denné počítadlá (len so súhlasom s analytickými cookies)
- `static/uploads/` – nahraté fotky (servírujú sa cez `/uploads/...`)

Zálohuj priečinky `src/lib/server/data/` a `static/uploads/`.

## Čo sa dá meniť v /admin

Kategórie galérie (vlastné, SK/RU/EN), fotky a ich kategórie, fotka v „O mne“, texty a kontakty, ponuka (bez cien),
SEO titulky/popisy a časté otázky. Lehoty objednávky („7 dní“, „3 dni“) sú aj v texte pri formulári (`order_note`
v `content.toml`) aj v častých otázkach – ak ich meníš, uprav obe miesta.

## Vzhľad a SEO

- Farebný režim (vanilka / horká čokoláda) sa ukladá do `localStorage` aj cookie `theme`; pri prvej návšteve sa použije nastavenie zariadenia.
- Jazyk sa dá zdieľať odkazom: `/?lang=ru`, `/?lang=en` (vyhľadávače tak vidia všetky tri verzie, sú tam `hreflang` aj `canonical`).
- `static/og-default.png` sa použije ako náhľad pri zdieľaní, kým nie je nahraná prvá fotka.

## Obrázky a oznamy

- Každá nahraná fotka (galéria, „O mne“, oznamy) sa cez `sharp` otočí podľa EXIF, zmenší (galéria 1200 px, ostatné 900 px) a uloží ako WebP. Fotky v galérii majú navyše 640 px náhľad (`srcset`), takže mobil stiahne menší súbor. Metadáta (aj GPS) sa pri tom zahodia a súbor, ktorý nie je platný obrázok, sa odmietne. Vstup môže mať do 15 MB.
- Oznamy (`[[news]]` v `content.toml`) sa spravujú v `/admin` v karte „Oznamy a aktuality“. Na webe sa zobrazuje max. 6 najnovších a keď nie je žiadny zobrazený, sekcia zmizne.

## Kde sa fotky ukladajú (dôležité pri nasadení)

Nahraté fotky idú do `static/uploads/` a ich zoznam do `src/lib/server/data/content.toml` priamo na disk servera. Po nasadení ich vidí každý návštevník. Funguje to na vlastnom serveri alebo VPS (`node build`). Na hostingu s dočasným diskom (Vercel, Netlify, Cloudflare) by fotky po reštarte zmizli. Na Render, Railway či Fly.io pripoj trvalý disk (volume) do priečinkov `static/uploads` a `src/lib/server/data`.

V `/admin` sa dá nahrať naraz až 20 fotiek, vybrať viac fotiek zaškrtnutím a hromadne ich skryť, zobraziť, presunúť do kategórie alebo zmazať. Pri zmazaní sa zmažú aj súbory z disku.
