# Izdevumu uzskaite

Vienas lapas izdevumu uzskaites lietotne latviešu valodā. Tā izmanto HTML, CSS un tīru JavaScript — bez bibliotēkām, būvēšanas rīkiem vai servera puses koda.

## Palaišana

Atveriet šo mapi Visual Studio Code un palaidiet `index.html` ar Live Server vai citu statisku HTTP serveri. Atveriet servera norādīto adresi pārlūkā.

## Iespējas

- Izdevumu pievienošana, dzēšana un meklēšana pēc apraksta; meklēšana ignorē reģistru un latviešu diakritiskās zīmes.
- Nedēļas un mēneša atkārtojumi. Atkārtojumi tiek automātiski pievienoti jaunā mēneša sarakstam un kopsavilkumam, arī tad, ja lietotne paliek atvērta.
- Izdevumu grupēšana pēc apraksta un kategorijas ar izvēršamu pirkumu sarakstu.
- CSV eksports ar latviešu burtiem, semikola atdalītājiem un summām ar decimālkomatu.
- Mēneša kopsavilkums pa kategorijām.

## Datu glabāšana

Izdevumi tiek saglabāti pārlūka `localStorage` atslēgā `pd3-izdevumi`. Summas glabā veselos centos, bet datumi — `YYYY-MM-DD` formātā. Dati paliek konkrētajā pārlūkā un ierīcē.

Plašāka informācija par failiem un datu struktūru ir `PROJECT.md`.
