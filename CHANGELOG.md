# Ce e nou

## 1.6.0
**Cauza panoului negru după câteva ore: reparată**
- **Fișierele de clip rămâneau deschise.** De fiecare dată când redarea unui clip era întreruptă, programul lăsa fișierul deschis pentru totdeauna. După 1–2 ore de redare, Windows nu-l mai lăsa să deschidă nimic: panoul rămânea negru (deși tableta arăta „LIVE”), paginile nu se mai încărcau pe telefon, fereastra aplicației apărea goală, iar jurnalul nu se mai scria. Acum fiecare fișier se închide mereu.
- **Paginile aplicației stau în memorie** de la pornire: se încarcă și dacă discul refuză pe moment.
- **Paznicii verifică și fișierele**, nu doar că aplicația „răspunde”. Dacă fișierele nu mai pot fi deschise, aplicația se repornește singură în cel mult 3 minute și scrie de ce.

**Tableta spune adevărul**
- **„Pe panou acum”**: o poză reală a ecranului de afară, pe ecranul principal (și de pe telefon).
- Nu mai scrie „LIVE” când panoul e stins: apare „PROGRAM ÎNCHIS” (în afara orelor) sau „NIMIC PROGRAMAT”.
- Jurnalul tehnic arată: câte fișiere sunt deschise și câte redări au fost întrerupte, ce desenează aplicația și ce se vede pe ecran (două poze), numele și scalarea fiecărui ecran.
- În jurnal se scrie **cine a schimbat ce** în setări (ore de funcționare, luminozitate, ecran negru).

**Aplicația nu mai rămâne goală sau închisă**
- Fereastra de pe tabletă se reîncarcă singură dacă pagina ei nu s-a încărcat.
- **Actualizări:** când Windows cere confirmare la instalare, aplicația NU se mai închide singură. Versiunea nouă așteaptă butonul „Instalează acum”; până atunci panoul merge normal.
- Aplicația nu mai pornește peste o instalare aflată în curs.
- Dacă portul aplicației e ocupat la pornire, reîncearcă, apoi lasă paznicul din Windows s-o pornească curat.

## 1.5.14
**Imaginea rămâne pe panou**
- Fereastra cu imaginea e așezată pe ecranul panoului printr-o metodă care ține cont de scalările diferite ale ecranelor (tabletă mărită, panou 100%). Înainte, Windows o putea pune greșit, iar panoul rămânea negru deși aplicația reda.
- Aplicația nu mai scoate și repune fereastra pe ecran când e deja la locul ei.
- Jurnalul tehnic arată unde e fereastra panoului, ce scalare are fiecare ecran și o poză mică cu ce desenează aplicația pentru panou.

## 1.5.13
**O actualizare care nu se poate instala nu mai oprește panoul**
- Cauza opririlor din 16–17 decembrie: instalarea automată a versiunii noi eșua, iar aplicația o relua la fiecare 5 minute (de ~180 de ori). La fiecare încercare panoul stătea negru 4 minute.
- Acum: o singură încercare automată. Dacă nu reușește, panoul merge mai departe pe versiunea veche, pe tabletă apare un mesaj cu butonul „Instalează acum”, iar aplicația mai încearcă singură cel mult o dată pe noapte (de 3 ori în total).
- Jurnalul arată unde e instalată aplicația, erorile de actualizare și fiecare apariție/dispariție a ecranului de afară (HDMI).
- Un clip al cărui sunet dă eroare e reluat fără sunet, în loc să fie sărit.

## 1.5.12
**Imaginea nu mai poate rămâne blocată pe un clip**
- Dacă un clip se blochează (imaginea stă pe loc), aplicația îi dă din nou drumul după 8 secunde; dacă tot nu pornește, după 16 secunde trece la următorul element. Înainte rămânea blocată pe acel cadru, deși pe tabletă scria „Panou conectat”.
- Trei clipuri blocate la rând → ecranul panoului se reîncarcă singur.
- Fiecare blocaj e scris în Jurnalul tehnic, cu numele clipului.

## 1.5.11
**Diagnostic: se vede exact de ce s-a oprit ceva**
- **Jurnal tehnic** (Setări, jos) arată acum și starea: ACTIV / NOAPTE (ecran negru, aplicația merge) / SE REPARĂ, de cât timp e pornită, ultimul semn de viață al ecranului, câte reporniri automate au fost în 24 h, memoria folosită și ultima problemă.
- Ecranul panoului își scrie în jurnal: când pornește, când intră în ecran negru (noapte / în afara programului), când revine dimineața, erorile de redare, erorile interne și reconectările.
- Am scos repornirea zilnică de la 05:00 (nu ascundem probleme cu reporniri programate).

## 1.5.10
**Dacă ecranul panoului se oprește, aplicația se repornește singură**
- Ecranul panoului scrie „OPRIT” mai mult de 5 minute și nu-și revine → aplicația se repornește complet, singură (cel mult o dată la 30 de minute). Înainte trebuia repornit MINIX-ul de mână.
- **Jurnal tehnic** în Setări (jos): arată ce a făcut aplicația în ultimele ore, cu buton „Copiază tot”. Merge și de pe telefon, de acasă.
- Ecranul de afară are legăturile lui separate cu programul din spate; aplicația de pe tabletă nu îl mai poate încurca.
- Miniaturile clipurilor din listă se fac o singură dată, ca poză (lista se încarcă mai ușor).

## 1.5.9
**Panoul nu mai poate rămâne oprit**
- Dacă fereastra care trimite imaginea pe panou lipsește sau nu a putut porni (de exemplu dimineața, când Windows pornește ecranele mai greu), aplicația o repornește singură în cel mult 15 secunde și reîncearcă până reușește.
- Dacă după pornirea aplicației ecranul panoului nu dă niciun semn de viață 3 minute, e repornit automat.
- În fiecare noapte, la 05:00, ecranul panoului se repornește curat (câteva secunde), ca să nu se adune probleme de pe o zi pe alta. Reia exact de unde trebuie, după program.

## 1.5.8
**Imaginea arată bine pe orice panou, automat**
- **Fără benzi negre, fără să taie nimic:** când o poză sau un clip nu umple ecranul (ex. filmat vertical), marginile goale primesc automat aceeași imagine, mărită și estompată. Imaginea principală rămâne întreagă.
- **Panou pătrat** (comutator nou, pe ecranul principal): pentru panouri pătrate (ex. 3 × 3 m) aplicația desenează conținutul pentru un pătrat, iar după ce controllerul NovaStar întinde imaginea pe panou, totul iese cu proporțiile corecte (nu mai e strivit).
- „Umple tot panoul” rămâne ca opțiune pentru cine vrea imaginea pe tot ecranul (taie din margini).

## 1.5.7
- **Umple tot panoul**: comutator nou pe ecranul principal (sub „Rotire automată”). Pornit, pozele și clipurile acoperă tot ecranul, fără benzi negre pe laterale (se taie puțin din margini). Util pentru panoul pătrat de 3 × 3 m și pentru clipurile filmate vertical. Îl poate schimba și operatorul.

## 1.5.6
**Verificare completă a conectării și a controlului de la distanță**
- **Modificările nu se mai pierd între dispozitive.** Lista e salvată cu un număr de versiune: dacă tableta (sau alt telefon) are o listă depășită, salvarea ei nu mai suprascrie ce ai pus tu; primește lista actuală și un mesaj.
- **Înainte/Înapoi ajung mereu**, chiar dacă panoul tocmai se reconecta, și se execută o singură dată.
- **Nimeni de pe internet nu vă mai poate bloca accesul.** Blocarea generală după multe parole greșite se aplică doar linkului public; telefoanele din contul Tailscale al Primăriei nu mai pot fi ținute afară de un robot.
- **Pe tabletă**, codul QR duce acum la adresa care merge sigur (http://tv…ts.net, cu Tailscale pornit); linkul public apare doar ca rezervă.
- Dacă administratorul a oprit accesul de oriunde, aplicația nu-l mai repornește singură.
- **Actualizările nu mai pot fi stricate** de paznicul din Windows care pornea aplicația în timpul instalării.

## 1.5.5
- Jos în Setări apare pentru oricine (și pentru operator) **versiunea instalată** pe PC-ul panoului și cu ce rol ești conectat.

## 1.5.4
**Tableta arată mereu adevărul, iar schimbările ajung pe panou**
- **Legătura în timp real se repară singură.** După câteva ore, legătura dintre server și ecranul panoului se putea rupe în tăcere: panoul rula mai departe conținutul vechi, tableta arăta „Ecranul panoului nu e pornit”, iar ce se schimba de pe laptop/telefon nu mai ajungea afară. Acum serverul trimite un semnal la 20 s; dacă lipsește 60 s, legătura se reface (în ~15 s), iar ecranul panoului citește oricum starea la fiecare minut. Ca ultimă plasă, aplicația reîncarcă ecranul panoului dacă e deconectat 2 minute.
- **Aceeași reparare și pentru tabletă și telefoane.** Inclusiv la revenirea din bara de jos (minimizat): fereastra nu mai „adoarme” și se reîmprospătează imediat.
- **„Ecranul ales nu e conectat” fals:** când Windows renumerotează ecranele (după o repornire sau o reconectare HDMI), aplicația ține minte singură noul cod al panoului.

## 1.5.3
- Adresa simplă de acasă afișată corect: **http://tv.<rețeaua>.ts.net** (cu numele PC-ului; cu numărul IP, Tailscale răspunde „404 page not found”).

## 1.5.2
**Imaginea nu mai îngheață**
- Pe Windows, afișarea merge implicit **fără accelerare grafică**: placa video Intel a înghețat imaginea de mai multe ori (panou blocat, fereastra de pe tabletă goală). Fără ea, desenarea o face procesorul, care e stabil.
- **Detectare imagine înghețată:** ecranul panoului numără cadrele desenate; dacă se opresc un minut, deși aplicația merge, ecranul e repornit singur.
- Ferestrele aplicației desenează mereu, chiar dacă Windows le crede acoperite.

## 1.5.1
- **Adresa simplă de acasă: `http://100.102.215.95`** (fără `:8080`, fără `https`). Trece prin Tailscale însuși, deci nu mai depinde de firewall-ul Windows (care bloca portul 8080 după actualizări) și nici de certificatul HTTPS. Merge de pe orice dispozitiv din contul Tailscale al Primăriei. Aplicația o pornește și o verifică singură la 2 minute.
- Adresa apare pe ecranul tabletă, sub codul QR.

## 1.5.0
**Totul automat, orice s-ar întâmpla**
- **Reluare sincronizată cu ceasul:** după o pană de curent sau o repornire, panoul continuă exact de unde ar fi fost dacă nu se oprea (inclusiv din mijlocul unui clip sau al unui PDF), nu de la început.
- **Al doilea paznic, în Windows:** o sarcină programată pornește aplicația la logare și o verifică la fiecare 5 minute. O oprire intenționată din meniul „Ieșire” e respectată o oră, apoi panoul pornește din nou.
- **Ecranul de afară pierdut (HDMI):** imaginea nu mai acoperă tableta; aplicația încearcă singură să readucă ecranul („extinde ecranele”) la 2 minute și pune imaginea la loc când revine.
- **Datele nu se mai pierd:** dacă data.json se strică (pană de curent exact la salvare), aplicația îl reface singură din copia de rezervă.
- La pornire, o copie a aplicației e declarată înghețată doar după 4 încercări (nu mai închide o copie care abia pornește).

## 1.4.4
**Actualizări imediate**
- Aplicația caută o versiune nouă la fiecare **5 minute** (înainte: la o oră).
- Imediat ce s-a descărcat, **o instalează și se repornește singură** (~30 de secunde), fără să mai aștepte noaptea. Panoul revine la slide-ul unde a rămas.
- Singura excepție: dacă rulează o redare „acum” (live), așteaptă să se termine.

## 1.4.3
**Tailscale se trezește singur**
- Dacă Tailscale e deconectat pe PC-ul panoului (de exemplu după o repornire), aplicația îl pornește singură în cel mult 2 minute: serviciul Tailscale, programul de lângă ceas și conexiunea.
- O dată la fiecare pornire, Tailscale e pus în **mod nesupravegheat**, ca să rămână conectat după orice repornire a PC-ului, fără să-l deschidă cineva.
- Singurul caz pe care nu-l poate rezolva singură: Tailscale cere autentificare cu Google. Atunci scrie clar asta pe ecranul tabletă.
- Ce a reparat apare în Setări → PC-ul panoului → „Ce a reparat aplicația singură”.

## 1.4.2
**Nu mai rămâne înghețată**
- Dacă la pornire găsește o copie a aplicației care nu mai răspunde (înghețată), o închide și pornește curat. Înainte, în cazul ăsta „nu se deschidea aplicația”, panoul rămânea blocat, iar linkul de acasă se încărca la nesfârșit.
- Dacă placa video cade de 3 ori în 24 de ore, aplicația trece singură pe afișare fără accelerare grafică (mai sigură pe Intel UHD) și se repornește.
- Jurnalul (app.log) notează fiecare pornire și versiunea.

## 1.4.1
- **Banda „Versiune nouă”** sus pe ecranul principal (pe tabletă și pe telefon): arată descărcarea, apoi un buton mare **Instalează acum**.
- La fiecare deschidere a aplicației de control se caută imediat o versiune nouă; în rest, verificare la fiecare oră (înainte: la 4 ore).

## 1.4.0
**Panoul își ia mereu ecranul înapoi**
- Ecranul de afară stă **deasupra oricărei alte ferestre**. La fiecare 5 secunde aplicația verifică: dacă a fost acoperit, ascuns, minimizat sau mutat, îl readuce singură pe tot ecranul de afară.
- **ScreenCloud** (sau alt program de afișare care se bate pe ecran) e **închis automat** și scos de la pornirea Windows. Se poate opri din Setări → PC-ul panoului.
- După o repornire, panoul **reia de la slide-ul unde a rămas**, apoi continuă programul obișnuit.
- Setări → PC-ul panoului: lista „Ce a reparat aplicația singură” (ecran readus în față, ScreenCloud închis, ecran repornit), cu ora.

## 1.3.1
**PC-ul panoului mereu pornit**
- Cât rulează aplicația, Windows nu mai are voie să adoarmă PC-ul sau să stingă ecranele.
- La fiecare pornire, aplicația pune în setările de alimentare ale Windows: repaus, hibernare și stingerea ecranului = Niciodată.
- Setări → **PC-ul panoului**: arată dacă „Mereu pornit” e activ și **istoricul întreruperilor** (PC oprit sau fără curent, adormit, fără internet / Tailscale), cu ora și durata.

## 1.3.0
**Acces de acasă fără griji**
- Accesul de oriunde pornit din aplicație (link public sau acces privat) **pornește singur** după repornirea PC-ului și **se repornește singur** dacă pică (verificare la 2 minute).
- Pe ecranul tabletă stau mereu la vedere **linkul de acasă și codul QR**.
- Pe ecranul principal (și pe telefon) apare starea „Acces de acasă”: pornit, sau ce s-a întâmplat (Tailscale delogat, PC fără internet, Funnel de activat) și ce ai de făcut.
- La prima pornire, aplicația preia singură ce era deja pornit în Tailscale.

## 1.2.0
- Aplicația se numește acum **Afișare Primăria Veche** (fereastră, iconița de lângă ceas, scurtături, ecranul de pe telefon).
- Ecranele au nume clare: **Ecran afară** (panoul LED) și **Ecran tabletă** (ecranul cu aplicația): la alegerea ecranului, la „Identifică”, în titlurile ferestrelor și pe linia de sus.
- Actualizarea de pe 1.1.0 se face singură și păstrează playlistul, fișierele, setările și parola (datele rămân în folderul vechi). Fișierul programului își păstrează numele, așa că regula din firewall rămâne valabilă și accesul de pe laptop/telefon (Tailscale) nu se întrerupe.

## 1.1.0
**Securitate**
- Parolele nu mai stau în clar: doar ca hash (scrypt). Telefonul primește un token de sesiune, nu parola.
- Roluri: **administrator** (tot) și **operator** (PIN separat, opțional: conținut + control, fără setări).
- Starea panoului și lista nu mai sunt publice: doar ecranul de pe PC-ul panoului sau cine e autentificat.
- Blocare după încercări greșite (pe adresă + limită globală pentru accesul prin internet).
- Protecție DNS-rebinding (nume de gazdă permise), headere de securitate, `data.json` cu drepturi restrânse.
- Conectarea Canva/YouTube folosește bilete de o singură folosință (parola nu mai apare în adresă).
- „Deconectează toate celelalte telefoane”.

**Ecran (player) stabil**
- Paza ecranului: semn de viață la 10 s; dacă ecranul se blochează sau procesul grafic cade, se repornește singur.
- Paznic independent (proces separat): dacă aplicația se închide neașteptat, o pornește din nou.
- PDF-urile merg fără internet (pdf.js inclus în aplicație). Preîncărcarea următoarei poze.
- Stare panou pe ecranul principal: ecran oprit, ecranul ales lipsă, un singur monitor, procesor încărcat.

**Acces de oriunde (fără Terminal)**
- Setări → Acces de oriunde: instalează Tailscale, pornește acces privat sau link public, cod QR, „telefon conectat acum”.
- Linkul public cere parolă de administrator puternică și confirmare.

**Actualizări automate**
- Pe Windows aplicația își descarcă singură versiunile noi și le instalează noaptea (3–5) sau când panoul e oprit, sau imediat la cerere.
- Înainte de instalare se face copie de siguranță a datelor (folderul `backup`). Playlistul, fișierele și setările se păstrează.
- Pe Mac: anunț + link de descărcare.

**AI Studio**
- Generează de la zero, modifică prin instrucțiuni (AI-ul primește codul anterior), editare manuală a codului SVG, istoric de versiuni, revenire, salvare în bibliotecă sau direct în playlist, „Editează cu AI” pentru slide-urile existente.
- Sanitizare strictă a SVG-ului (listă albă de elemente și atribute, fără script, evenimente, resurse externe).

**Operator**
- Pe ecranul principal: ce rulează, ce urmează, Înapoi/Înainte, ecran negru, stare panou.
