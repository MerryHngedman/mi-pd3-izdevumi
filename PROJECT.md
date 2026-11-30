# Izdevumu uzskaite

## Mērķis
Vienas lapas pārlūka lietotne izdevumu pievienošanai, meklēšanai, dzēšanai, atkārtotai izveidei, CSV eksportam un mēneša kopsavilkuma apskatei.

## Tehnoloģijas
HTML5, CSS3 un tīrs JavaScript. Lietotne izmanto statisku HTTP serveri un nepievieno bibliotēkas vai servera daļu.

## Faili
- `index.html` — lietotnes struktūra, forma, saraksts un kopsavilkuma tabula.
- `style.css` — responsīvais izskats un darbību stili.
- `app.js` — validācija, glabāšana, filtrēšana, atkārtošana, eksports un kopsavilkums.
- `AGENTS.md` — noteikumi programmas izmaiņām.
- `uzvednes.md` — atkārtoti izmantojamas MI uzvednes.

## Datu struktūra
Katrs ieraksts ir objekts ar: `id` (virkne), `apraksts` (virkne), `summaCenti` (pozitīvs vesels skaitlis), `kategorija` (virkne), `datums` (`YYYY-MM-DD`), `atkartot` (`nav`, `nedela`, `menesis`) un `avotaId` (virkne vai `null`). Veciem ierakstiem trūkstošie lauki tiek aizpildīti ar `atkartot="nav"` un `avotaId=null`.

## Galvenās app.js funkcijas
- `ieladetIzdevumus`, `saglabatIzdevumus` — localStorage ielāde/glabāšana.
- `pievienotIzdevumu`, `dzestIzdevumu` — ierakstu izveide/dzēšana.
- `normalizetMeklesanasVirkni`, `atjaunotIzdevumuSarakstu` — diakritiku neņemoša meklēšana un kopsumma.
- `izveidotNakamoIzdevumu`, `pieskaititMenesi`, `pieskaititNedelu` — atkārtotu izdevumu izveide.
- `eksportetCSV`, `escapeCSV` — CSV izveide un teksta aizslēgšana.
- `atjaunotMenesaKopsavilkumu` — mēneša kopsavilkuma aprēķins.

## Aprēķini un noteikumi
Summas tiek glabātas un summētas veselos centos. Attēlošanai un eksportam cenas tiek pārveidotas eiro ar divām zīmēm aiz komata. Saraksts tiek kārtots pēc datuma dilstoši, vienādiem datumiem — jaunākie pievienotie ieraksti augšā. Datumi netiek pārveidoti UTC laikā. Mēneša beigās diena tiek aprobežota ar tā mēneša pēdējo dienu.

## Funkcionalitāte
F1 validē un pievieno izdevumu. F2 attēlo sarakstu, kopējo redzamo summu un dzēšanu. F3 meklē aprakstus burtu reģistram un latviešu diakritiskajām zīmēm nejutīgā veidā. F4 rada nākamo nedēļas/mēneša izdevumu un aiztur dublikātus. F5 eksportē visus ierakstus CSV ar UTF-8 BOM. F6 atjaunina mēneša kopsavilkumu pēc visu datu izmaiņām.

## Palaišana
Atver projekta mapi VS Code, palaid `index.html` ar Live Server vai citu statisko HTTP serveri. Lietotne datu glabāšanai izmanto pārlūka localStorage atslēgu `pd3-izdevumi`.
