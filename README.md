# StudyShare

StudyShare to platforma internetowa dla studentów polskich uczelni. Pozwala dzielić się materiałami do nauki (notatkami, prezentacjami, materiałami do egzaminów), zadawać pytania, komentować, dodawać znajomych i uczyć się razem w grupach. Każdy student wybiera swoją uczelnię z oficjalnego rejestru polskich szkół wyższych.

Projekt powstał jako praca dyplomowa na kierunku Informatyka.

## Najważniejsze funkcje

### Konto i profil
- Rejestracja i logowanie (JWT). Przy rejestracji sprawdzany jest format adresu e-mail oraz to, czy domena może odbierać pocztę (rekordy MX), z podpowiedzią przy literówkach, np. „Czy chodziło o …@gmail.com?”.
- Automatyczne wylogowanie, gdy sesja wygaśnie, oraz synchronizacja sesji między kartami przeglądarki.
- Profil z awatarem, opisem „O mnie” (do 300 znaków) i informacjami o studiach.
- Do 3 uczelni: jedna główna i maksymalnie 2 dodatkowe. Dla każdej osobno: kierunek, specjalność, stopień, długość studiów, rok i semestr.
- Długość studiów odpowiada polskim programom: studia I stopnia 6 / 7 / 8 semestrów (licencjat, inżynier, 4 lata), II stopnia 3 / 4, jednolite magisterskie 10 / 11 / 12, doktorat 6 / 8. Lista lat i semestrów dopasowuje się do wybranej długości.
- Publiczna strona profilu innego użytkownika: uczelnie, statystyki, ostatnie posty, grupy i wspólni znajomi.
- Usunięcie konta z potwierdzeniem.

### Społeczność (posty)
- Posty w kategoriach: pytanie, materiały do egzaminu, notatki.
- Załączniki do 10 MB: PDF, Word, PowerPoint, Excel, TXT, zdjęcia (JPG, PNG) i ZIP, z ikoną zależną od typu pliku.
- Wyszukiwarka, filtry kategorii, filtry typów plików (PDF, Word, prezentacje, Excel, TXT, zdjęcia, ZIP), zapisane posty i „Moje posty”.
- Hashtagi i lista popularnych tematów.
- Polubienia, komentarze i odpowiedzi na komentarze, pobieranie załączników.

### Znajomi i powiadomienia
- Wyszukiwanie studentów, zaproszenia do znajomych (wysyłanie, akceptowanie, odrzucanie) i lista znajomych.
- Powiadomienia (dzwonek): zaproszenia do znajomych i do grup, komentarze pod moimi postami (także w grupach) i odpowiedzi na moje komentarze.
- Licznik zaproszeń na zakładce „Znajomi” w profilu.
- Przycisk „Wyczyść” czyści wszystkie powiadomienia. Zaproszenia nie są przy tym odrzucane, można je nadal zaakceptować w profilu lub na stronie grup.

### Grupy
- Grupy publiczne, tylko dla znajomych oraz z linkiem zaproszeniem. Każdy użytkownik może założyć do 5 grup.
- Oficjalna grupa każdej uczelni, tworzona automatycznie. Mogą do niej dołączyć tylko studenci tej uczelni.
- Posty w grupach z załącznikami, polubieniami i komentarzami.
- Zapraszanie znajomych do grupy, usuwanie członków przez właściciela, edycja i usuwanie grupy.
- Zakładka „Odkrywaj” z osobną sekcją grup, w których są już znajomi. Przy każdej grupie widać, którzy znajomi do niej należą, a na liście członków grupy znajomi mają oznaczenie „Znajomy”.

### Uczelnie
- 344 polskie uczelnie z oficjalnego rejestru RAD-on / POL-on (Ministerstwo Nauki i Szkolnictwa Wyższego). Nie da się wpisać uczelni spoza rejestru; jest to sprawdzane w przeglądarce i na serwerze.
- Logotypy uczelni, a dla uczelni bez logotypu zdjęcia z Wikimedia Commons z podpisem autora i licencji.
- Strona „Uczelnie”: wyszukiwarka, filtr województwa, sortowanie (najpopularniejsze, A–Z, Z–A) i przycisk „Tu studiuję”.
- Serwer co 7 dni sam odświeża listę uczelni, logotypy i zdjęcia.

### Interfejs
- 4 języki: angielski, polski, ukraiński i rosyjski (przełącznik w nagłówku, wybór jest zapamiętywany).
- Jasny i ciemny motyw.
- Układ responsywny, od dużych monitorów do telefonów. Na telefonie nagłówek jest kompaktowy, a przycisk „Wyloguj się” znajduje się w profilu.

### Konto administratora
- Przy starcie serwer tworzy konto `StudyShare` z rolą `admin`, które jest właścicielem oficjalnych grup uczelni.
- Administrator może moderować posty i komentarze, a jego konta nie da się usunąć.
- W profilu administrator jest wykładowcą, a nie studentem: ma tylko stanowisko „Profesor” z licznikiem lat nauczania, a jako uczelnię może wybrać Hogwarts.

## Technologie

**Frontend** (`StudyShare/`)
- React 19, Vite
- React Router
- React Icons (Feather, Phosphor)
- Własny moduł tłumaczeń (`src/i18n/`)
- CSS ze zmiennymi dla jasnego i ciemnego motywu

**Backend** (`StudyShare_backend/`)
- Node.js, Express 5
- MongoDB, Mongoose
- JWT (jsonwebtoken), bcryptjs
- Multer (przesyłanie plików)

## Uruchomienie

Wymagania: Node.js 20 lub nowszy oraz działająca baza MongoDB.

1. Backend:

   ```bash
   cd StudyShare_backend
   npm install
   npm run dev
   ```

   W folderze `StudyShare_backend` trzeba utworzyć plik `.env`:

   ```
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/studyshare
   JWT_SECRET=dowolny_dlugi_tajny_ciag
   ADMIN_PASSWORD=haslo_do_konta_admina
   ```

   `ADMIN_EMAIL` jest opcjonalny. Bez `ADMIN_PASSWORD` konto administratora dostaje losowe hasło i nie da się na nie zalogować.

   Przy pierwszym uruchomieniu na pustej bazie serwer sam pobiera listę uczelni, logotypy i zdjęcia.

2. Frontend:

   ```bash
   cd StudyShare
   npm install
   npm run dev
   ```

   Strona działa pod adresem http://localhost:5173, a API pod http://localhost:5000. Adres API można zmienić zmienną `VITE_API_URL`.

## Źródła danych i licencje

- Lista uczelni pochodzi z ogólnodostępnego i darmowego API RAD-on: https://radon.nauka.gov.pl/api/katalog-udostepniania-danych
- Zdjęcia uczelni pochodzą z Wikimedia Commons. Przy każdym zdjęciu wyświetlany jest autor i licencja, zgodnie z wymaganiami licencji Creative Commons.
- Logotypy są pobierane ze stron internetowych uczelni i służą wyłącznie do ich oznaczenia.

## Bezpieczeństwo

- Hasła są przechowywane jako skróty bcrypt.
- Publiczne endpointy nie zwracają adresów e-mail użytkowników.
