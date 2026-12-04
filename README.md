# Player Black 0.1.0 · testversie

## Installeren

Plaats het ZIP-bestand in de configuratiemap van je testinstallatie. Gebruik
een terminal met Python 3 die toegang heeft tot diezelfde configuratiemap.
Pak het ZIP-bestand niet uit.

```sh
python3 /config/player-black-0.1.0-test.zip
```

Het commando installeert de integratie en registreert haar in
`configuration.yaml`. Wanneer de Home Assistant CLI in dezelfde terminal
beschikbaar is, controleert het commando de configuratie en herstart het
Home Assistant. Anders herstart je Home Assistant zelf. Gebruik bij een
andere configuratiemap `--config /pad/naar/config`. Met `--no-restart` kun
je de herstart uitstellen. De eerste wijziging van `configuration.yaml`
maakt een reservekopie in dezelfde map.

Ververs de browser na de herstart. Voeg in een dashboard een kaart toe,
zoek **Player Black** en selecteer de gewenste mediaspeler. De integratie
schrijft zelf geen dashboard of voorbeeldzenders naar je installatie.

## Radiozender beheren

Open de visuele editor van de kaart en klap **Radiozender beheren** open.
Voeg een naam en stream-URL toe en vul desgewenst een logo-URL in. Open
een zenderregel om deze te wijzigen, of sleep de regels om de volgorde
aan te passen. Bevestig wijzigingen met **Zenderlijst opslaan**. De
standaardknop van de Home Assistant-kaarteditor bewaart de mediaspeler.

Het beheer is ook bereikbaar vanuit de popup **Zenders**. In die popup
slaat het verslepen van een pictogram de centrale volgorde meteen op.
Met Alt en de pijltjestoetsen kun je de volgorde ook wijzigen. Gebruik
een streamformaat dat de gekozen mediaspeler ondersteunt.
Wil je een eigen radiotab zoals `/dashboard-styling/radio`, voeg daar de
optionele kaart **Radiozender beheren** toe. Die gebruikt dezelfde lijst.

## Stijl en delen

Open de bewerkpopup met de toonarm. **bg** bevat Kleurverloop, Lines en LP.
**img** bevat Gloed en Rand. Kleur, regelaars en Rotate worden centraal
opgeslagen en doorgestuurd naar andere Player Black-kaarten. De tien
kleursnelkeuzes gelden per browser. Rotatie loopt tijdens afspelen.
Spotify-hoesweergave vereist dat de mediaspeler Spotify en hoesmetadata
rapporteert.

Een beheerder kan de gedeelde lijst en stijl wijzigen. Andere gebruikers
kunnen luisteren voor zover hun Home Assistant-account de gekozen
mediaspeler mag bedienen.

## Testvolgorde

1. Voeg de kaart toe en kies een mediaspeler in de visuele editor.
2. Voeg twee zenders toe en open de kaart in twee browsers.
3. Versleep de zenders in één popup en controleer de andere browser.
4. Wijzig Rotate bij Lines, LP en één kleurverlooponderdeel.
5. Controleer afspelen en pauzeren op de gekozen mediaspeler.

Dit is een zelfstandige eerste testversie voor recente Home Assistant
OS-, Supervised- en Container-installaties met de standaardfrontend.
Er zijn geen losse kaartafhankelijkheden. Een echte installatie- en
spelertest op een schone Home Assistant is onderdeel van de testfase.
