# Kotova Suunnittelija

Työkalu toistuvien kotisiivousten suunnitteluun. Sovellus tekee asiakkaalle kuukausittaiset käynnit kerralla, pitää saman siivoojan aina kun mahdollista ja näyttää jokaisen poikkeaman syyn: miksi käynti siirtyi tai miksi paikalle tulee sijainen.

Kaikki tiedot ovat kuvitteellisia. Ensimmäinen lataus voi kestää muutaman sekunnin, koska palvelin käynnistyy vasta ensimmäisestä pyynnöstä.

## Ominaisuudet

- **Yleiskatsaus:** päivän päivämäärä sekä asiakkaiden, siivoojien ja käsittelyä odottavien käyntien määrät.
- **Uusi asiakas:** nimi, osoite, alue, asunnon koko ja lisätiedot. Käynnin kesto arvioidaan asunnon koosta.
- **Vapaat ajat -kalenteri:** päivät väreillä (vapaita aikoja, 1–2 aikaa, täynnä, suljettu). Jokaisella ajalla on valmiiksi alueen vapaa siivooja, josta tulee asiakkaan vakiosiivooja.
- **Toistuva siivous:** sama päivä joka kuukausi, toistaiseksi tai 1–12 kuukautta. Toistaiseksi voimassa oleville suunnitelmille tehdään käynnit 12 kuukaudeksi eteenpäin.
- **Esikatselu ennen tallennusta:** jokainen käynti, siivooja ja tila.
  - Viikonloppuna tai pyhäpäivänä oleva käynti siirtyy lähimpään arkipäivään, ja syy näytetään.
  - Kun vakiosiivooja on lomalla, sairaana tai varattu, käynnille valitaan sijainen. Sijaiseksi valitaan ensisijaisesti saman alueen siivooja, jolla on sillä viikolla vähiten varattua aikaa.
- **Vaatii käsittelyä:** käynnit, joille ei löytynyt yhtään siivoojaa. Niitä ei arvata, vaan suunnittelija sopii asiakkaan kanssa uuden ajan tai peruu käynnin.
- **Asiakkaat:** asiakkaan tiedot ja suunnitelma kuukausi kerrallaan.
- **Siivoojat:** siivoojan käynnit ja poissaolot kuukausi kerrallaan.
- **Palauta demodata:** palauttaa alkuperäiset tiedot.

Säännöt:

- Siivouksia tehdään arkisin klo 8–18.
- Siivouksia ei tehdä Suomen pyhäpäivinä eikä jouluaattona, juhannusaattona tai uudenvuodenaattona.
- Saman siivoojan käyntien väliin jätetään 30 minuuttia siirtymäaikaa.

### Kokeile

1. **Sijainen:**
   - Lisää asiakas Kallioon (85 m²), valitse kalenterista **to 17.12. klo 9.00** ja avaa esikatselu.
   - Viikonloppuun osuvat käynnit siirtyvät maanantaille, esim. su 17.1. siirtyy ma 18.1.
   - Ma 18.1. käynnille tulee sijainen, koska Anna on silloin lomalla.
2. **Ei siivoojaa:**
   - Lisää asiakas Lauttasaareen (55 m²) ja valitse **to 17.12. klo 16.00**.
   - Tallennuksen jälkeen helmikuun käynti näkyy Vaatii käsittelyä -listalla.
3. **Poissaolot:** valitse Siivoojat-välilehdeltä Anna Virtanen ja tammikuu 2027.

## Käynnistys lokaalisti (ilman Dockeria)

1. **Asenna [Bun](https://bun.sh)** (1.4.5 tai uudempi):

   ```sh
   curl -fsSL https://bun.sh/install | bash
   ```

   Jos koneella on Node.js, Vite käyttää sitä, ja sen pitää olla 20.19+ tai 22.12+.

2. **Hae koodi:**

   ```sh
   git clone https://github.com/smannist/kotova-scheduler.git
   cd kotova-scheduler
   ```

3. **Asenna riippuvuudet:**

   ```sh
   bun install
   ```

4. **Käynnistä palvelin ja käyttöliittymä:**

   ```sh
   bun run dev
   ```

   Ensimmäisellä käynnistyksellä palvelin luo tietokannan (`server/data/demo.sqlite`). Erillistä tietokannan alustusta ei tarvita. Terminaaliin tulostuu `Seeded demo data: …` ja `Server listening on http://localhost:3000`.

5. **Avaa http://localhost:5173.**

Demodatan saa palautettua alkuperäiseksi sovelluksen **Palauta demodata** -painikkeella. Vaihtoehtoisesti voit ajaa komennon `bun run db:reset`; tietokanta luodaan ja täytetään taas.

### Muut komennot

| Komento             | Mitä tekee                                                            |
| ------------------- | --------------------------------------------------------------------- |
| `bun run test`      | Ajaa palvelimen testit                                                |
| `bun run typecheck` | Tyypityksen tarkistaminen                                             |
| `bun run format`    | Muotoilee koodin Prettierillä                                         |
| `bunx oxlint`       | Linttaa koko projektin                                                |
| `bun run db:reset`  | Poistaa tietokannan; se luodaan uudelleen seuraavalla käynnistyksellä |

## Käynnistys Dockerilla

Docker-kontti toimii samalla tavalla kuin tuotannossa: palvelin tarjoaa sekä rajapinnan että valmiiksi käännetyn käyttöliittymän samasta osoitteesta. Bunia ei tarvitse asentaa.

1. **Asenna [Docker](https://docs.docker.com/get-docker/).**

2. **Hae koodi:**

   ```sh
   git clone https://github.com/smannist/kotova-scheduler.git
   cd kotova-scheduler
   ```

3. **Rakenna kontti:**

   ```sh
   docker build -t kotova-suunnittelija .
   ```

4. **Käynnistä kontti:**

   ```sh
   docker run -p 8080:8080 kotova-suunnittelija
   ```

   Tietokanta luodaan ja täytetään demodatalla kontin käynnistyessä. Tiedot eivät säily kontin poistamisen jälkeen, vaan uusi kontti aloittaa aina alkuperäisestä demodatasta.

5. **Avaa http://localhost:8080.**
