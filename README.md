# HendrikPlayer 0.2.0

Een platenspelerkaart voor Home Assistant met een gedeelde radiozenderlijst, een visuele kaarteditor en ingebouwde stijl- en zenderpopups. De kaart gebruikt een bestaande `media_player`; er is geen los script per zender nodig.

## Installeren via Marketplace

Gebruik Home Assistant 2026.11.0 of nieuwer. Deze stappen gelden zodra dit pakket in een openbare GitHub-repository staat:

1. Ga naar **Instellingen → Marketplace → Toevoegen via link**. Koppel GitHub als Home Assistant daarom vraagt en voeg de repository-URL toe als **Integratie**.
2. Installeer **HendrikPlayer**. Als het instelscherm niet automatisch verschijnt, ga naar **Instellingen → Apparaten en diensten → Integratie toevoegen** en kies **HendrikPlayer**.
3. Bevestig het instelscherm en ververs je browser. Voeg **HendrikPlayer** toe aan een dashboard en kies de mediaspeler in de visuele editor. Voeg geen los JavaScript als dashboardbron toe.

Installeren op een aparte testinstantie vóór publicatie: pak de ZIP uit en kopieer alleen `custom_components/hendrikplayer` naar de configuratiemap van die instantie. Herstart die instantie en volg stap 2 en 3. Bij een installatie die al via `hendrikplayer:` in YAML werkt, blijft YAML ondersteund. Wil je volledig overstappen op de UI, maak dan een reservekopie, voeg de integratie via stap 2 toe, verwijder daarna alleen de oude `hendrikplayer:`-regel en herstart Home Assistant.

## Eerste zender en popup

Klap als Home Assistant-beheerder **Radiozender beheren** open in de kaarteditor of in de zenderpopup. Voeg een naam en stream-URL toe, optioneel een logo, en druk daarna op **Zenderlijst opslaan**. Een nieuwe installatie begint met een lege lijst. Kies een stream die jouw mediaspeler ondersteunt. De kaart **Radiozender beheren** is ook beschikbaar als aparte dashboardkaart.

De toonarm opent de stijleditor. Op desktop kun je de stijlpopup aan de kop verslepen. Op een klein scherm scrolt de popup als de inhoud niet past. Spotify-hoesweergave is afhankelijk van de metadata van jouw mediaspeler.

## Bestaande installaties en test

De integratie gebruikt bestaande HendrikPlayer-opslag en neemt eerder opgeslagen Player Black-gegevens over als er nog geen HendrikPlayer-opslag is. Laat de oude Player Black-integratie en eventuele handmatige JavaScript-resource niet tegelijk actief. Test een overstap op een kopie en bewaar een back-up van je configuratie.

Controleer op een schone instantie: integratie toevoegen zonder YAML, kaart toevoegen met een willekeurige mediaspeler, vanuit een lege lijst een zender opslaan, herordenen en afspelen. Controleer het volume en beide popups ook in de Companion-app. Bij verwijderen of uitschakelen: herstart Home Assistant om de globale kaart- en WebSocket-registraties te verwijderen.
