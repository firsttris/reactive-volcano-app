<div align="center">

<h1>Dein Vaporizer, in deinem Browser.</h1>

<img src="docs/hero.png" alt="Die Steuerung für einen Tisch-Vaporizer, ein Handgerät mit Boost-Modi und ein Handgerät mit Akkuanzeige" width="900">

**Inoffizielle Open-Source-App für Volcano Hybrid, Venty, Veazy und Crafty von Storz & Bickel, über Web Bluetooth.**

Live-Temperatur, Heizung und Pumpe, Aufheiz-Workflows, Verlauf, Geräteeinstellungen und Selbstdiagnose.
Kein App-Store, kein Konto, kein Server: Seite öffnen, verbinden, fertig. Deine Daten bleiben in deinem Browser.

[![Build](https://github.com/firsttris/reactive-volcano-app/actions/workflows/build.yml/badge.svg?branch=main&event=push)](https://github.com/firsttris/reactive-volcano-app/actions/workflows/build.yml)
[![Release](https://img.shields.io/github/v/release/firsttris/reactive-volcano-app?logo=github&label=release)](https://github.com/firsttris/reactive-volcano-app/releases/latest)
[![Lizenz: AGPL-3.0](https://img.shields.io/badge/Lizenz-AGPL--3.0-blue)](LICENSE)
[![Doku](https://img.shields.io/badge/Doku-Website-4f46e5)](https://firsttris.github.io/reactive-volcano-app/docs/)
[![Docker Pulls](https://img.shields.io/docker/pulls/tristanteu/reactive-volcano-app?logo=docker&logoColor=white)](https://hub.docker.com/r/tristanteu/reactive-volcano-app)

[Warum?](#warum-diese-app) •
[Funktionen](#funktionen) •
[Loslegen](#loslegen) •
[FAQ](#faq) •
[Dokumentation](https://firsttris.github.io/reactive-volcano-app/docs/) •
[Entwicklung](#entwicklung)

▶️ **[App öffnen](https://firsttris.github.io/reactive-volcano-app/)**: in Chrome, Edge oder Opera, ohne Installation

🖼️ **[Rundgang in Bildern](https://firsttris.github.io/reactive-volcano-app/docs/)**: Steuerung, Workflows, Boost und Einstellungen, ohne Gerät in der Hand

🤖 **Von einem Agenten einrichten lassen**: für deine eigene Instanz gibst du Claude Code oder einem anderen Coding-Agenten dieses Repository und SSH-Zugang zu deinem Server, siehe [Loslegen](#loslegen)

<sub>English: [README.md](README.md)</sub>

</div>

> [!WARNING]
> **Inoffizielles, unabhängiges Projekt.** Es steht in keiner Verbindung zur Storz & Bickel GmbH und
> wird von ihr weder unterstützt noch autorisiert. *VOLCANO*, *VENTY*, *VEAZY*, *CRAFTY* und
> *STORZ & BICKEL* sind Marken ihres jeweiligen Inhabers und werden hier nur genannt, um zu beschreiben,
> mit welchen Geräten die App kompatibel ist. Die App kommt ohne Gewährleistung; offizielle App,
> Firmware und Support gibt es beim Hersteller. Siehe [Rechtliche Hinweise](https://firsttris.github.io/reactive-volcano-app/docs/legal.html).

## Warum diese App?

**Dein Gerät, dein Browser, nichts dazwischen.**

Volcano Hybrid, Venty, Veazy und Crafty sprechen Bluetooth Low Energy, und moderne Browser können über
die [Web Bluetooth API](https://developer.mozilla.org/docs/Web/API/Web_Bluetooth_API) direkt mit ihnen
reden. Dieses Projekt macht daraus eine schnelle, aufgeräumte App, die überall läuft, wo Chrome oder
Edge läuft, als Alternative zur App des Herstellers.

**Für wen?** Alle mit Volcano Hybrid, Venty, Veazy, Crafty oder Crafty+, die ihr Gerät vom Laptop, Tablet
oder Handy aus steuern wollen, ohne etwas zu installieren, und alle, die die App auf ihrem eigenen Server
betreiben wollen.

- **Nichts zu installieren**: eine Webseite, die auf Wunsch als App auf dem Startbildschirm landet.
  Läuft auf Android, Windows, macOS, ChromeOS und Linux, auf iOS mit einem Web-Bluetooth-Browser.
- **Live**: Temperatur und Zustand kommen als Bluetooth-Benachrichtigung, sobald das Gerät sie sendet
  (Handgeräte mit nur einem Steuerkanal werden zweimal pro Sekunde abgefragt), und jede Änderung ist in
  Sekundenbruchteilen geschrieben.
- **Workflows**: automatisiere eine Session am Tischgerät: auf 170 °C heizen, halten, Pumpe laufen
  lassen, auf 175 °C erhöhen und so weiter. Eigene Abläufe bauen und als JSON teilen.
- **Privat von Grund auf**: Es gibt kein Backend. Die App spricht nur mit deinem Gerät, speichert ihre
  Daten in deinem Browser und hat kein Tracking, keine Analyse und keine Konten.

## Funktionen

Kurz je Bereich; die Details stehen auf der verlinkten Seite der [Dokumentation](https://firsttris.github.io/reactive-volcano-app/docs/) (englisch).

| Bereich | Was die App kann |
|---|---|
| 🌡️ [Steuerung](https://firsttris.github.io/reactive-volcano-app/docs/usage.html#common-to-all-devices) | Aktuelle und Zieltemperatur live, Aufheizfortschritt mit Restzeit, Heizung an/aus, Luftpumpe am Volcano, eigene Voreinstellungen, Temperaturkurve live |
| 🚀 [Boost](https://firsttris.github.io/reactive-volcano-app/docs/usage.html#portable-venty-and-veazy) | Heizmodi mit Boost- und Superboost-Offset an Venty und Veazy, Boost am Crafty |
| 🔁 [Workflows](https://firsttris.github.io/reactive-volcano-app/docs/workflows.html) | Mehrstufig Heizen, Halten und Pumpen am Volcano; starten, pausieren, fortsetzen, bearbeiten, als Link oder JSON teilen |
| 📈 Verlauf | Sessions werden aufgezeichnet, solange die Heizung an ist: Aufheizzeit, Höchsttemperatur, Pumpzyklen, letzte 7 Tage, Export als CSV |
| ⚙️ [Einstellungen](https://firsttris.github.io/reactive-volcano-app/docs/usage.html) | Helligkeit, Vibration, °C / °F, Abschaltzeit, Öko-Laden, Dauer-Boost, Bluetooth dauerhaft an, Lade-LED |
| 🩺 [Selbstdiagnose](https://firsttris.github.io/reactive-volcano-app/docs/usage.html#self-diagnosis) | Liest die Statusregister des Geräts und macht verständliche Hinweise daraus, mit Fehlerbericht für den Support |
| 🧪 [Ohne Gerät](https://firsttris.github.io/reactive-volcano-app/docs/usage.html#without-a-device) | Demo von Volcano, Venty und Crafty, Workflows bearbeiten, Verlauf ansehen |
| 💾 [Sicherung](https://firsttris.github.io/reactive-volcano-app/docs/usage.html#app-settings-and-backup) | Workflows, Verlauf und Voreinstellungen in einer Datei, etwa für ein neues Handy |
| ℹ️ Gerät | Akku und Laden, Seriennummer, Firmware, Betriebszeit, Gerät finden, Werkseinstellungen |

Außerdem: Benachrichtigung und Ton, wenn die Zieltemperatur erreicht ist, automatisches Wiederverbinden,
wenn die Verbindung abreißt, der Bildschirm bleibt an, solange geheizt wird oder ein Workflow läuft, hell
und dunkel (folgt dem System), Deutsch und Englisch (folgt dem Browser oder deiner Wahl), installierbare
[PWA](https://firsttris.github.io/reactive-volcano-app/docs/getting-started.html#install-as-an-app) mit Offline-Start,
[selbst hostbar](https://firsttris.github.io/reactive-volcano-app/docs/self-hosting.html) als ein kleiner Container.
Jede Seite ist in der [Bedienung](https://firsttris.github.io/reactive-volcano-app/docs/usage.html) beschrieben.

### Welches Gerät was kann

| | Tischgerät · *Volcano Hybrid* | Handgerät · *Venty* / *Veazy* | Handgerät · *Crafty / Crafty+* |
|---|:---:|:---:|:---:|
| 🌡️ Aktuelle und Zieltemperatur live, mit Aufheizfortschritt | ✅ | ✅ | ✅ |
| 🔥 Heizung an/aus | ✅ | ✅ | ✅ |
| 💨 Luftpumpe an/aus | ✅ | | |
| 🚀 Boost- und Superboost-Offsets, Heizmodi | | ✅ | Boost |
| 🔁 Workflows: mehrstufig Heizen / Halten / Pumpen, JSON-Import & -Export | ✅ | | |
| 🔋 Akkustand und Ladezustand | | ✅ | ✅ |
| 🔆 Helligkeit, Vibration, °C / °F | ✅ | ✅ | ✅ |
| ⏱️ Abschaltzeit | ✅ | | ✅ |
| 🔌 Öko-Laden (Ladestrom, Ladespannung), Dauer-Boost | | ✅ | |
| 📶 Bluetooth dauerhaft an | | Veazy | ✅ |
| 💡 Lade-LED | | | ✅ |
| 📍 Gerät finden | | Veazy | Crafty+ |
| 🩺 Selbstdiagnose mit verständlichen Hinweisen | ✅ | ✅ | ✅ |
| ℹ️ Seriennummer, Firmware, Betriebszeit | ✅ | ✅ | ✅ |
| ♻️ Werkseinstellungen | | ✅ | ✅ |

Crafty-Geräte mit Firmware älter als 2.51 liefern weniger Werte: Ziel- und aktuelle Temperatur,
Boost, Helligkeit und Akku funktionieren, der Rest wird ausgeblendet.

## Screenshots

<table>
  <tr>
    <td width="33%"><img src="docs/screenshot-connect.png" alt="Verbinden-Seite mit den unterstützten Geräten und Hilfe, wenn kein Gerät gefunden wird"><br><sub><b>Verbinden</b>: ein Tipp, mit Hilfe, falls nichts gefunden wird</sub></td>
    <td width="33%"><img src="docs/screenshot-volcano-workflows.png" alt="Workflow-Liste mit vier Workflows und ihren Temperaturstufen"><br><sub><b>Workflows</b>: starten, bearbeiten, importieren, exportieren</sub></td>
    <td width="33%"><img src="docs/screenshot-volcano-settings.png" alt="Einstellungen des Tischgeräts"><br><sub><b>Einstellungen</b>: Optionen, Infos und Diagnose</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshot-venty-settings.png" alt="Einstellungen des Handgeräts: Helligkeit, Vibration, Boost, Öko-Laden"><br><sub><b>Handgerät</b>: Boost und Öko-Laden</sub></td>
    <td><img src="docs/screenshot-crafty-settings.png" alt="Einstellungen des Crafty"><br><sub><b>Crafty</b>: Abschaltzeit, LED, Bluetooth</sub></td>
    <td><picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshot-volcano.png"><img src="docs/screenshot-volcano-light.png" alt="Die Steuerung des Tischgeräts: aktuelle Temperatur, Ziel mit Voreinstellungen, Heizung und Pumpe"></picture><br><sub><b>Steuerung</b>: hell oder dunkel, folgt deinem System</sub></td>
  </tr>
</table>

## Die App und die Alternativen

Die Reactive Volcano App ersetzt die Werkzeuge des Herstellers nicht; sie ist ein weiterer Weg zu
denselben Einstellungen, quelloffen und ohne Konto.

| | Was es ist | Im Vergleich zu dieser App |
|---|---|---|
| Die App des Herstellers | Offizielle App von Storz & Bickel | Zuständig für Firmware-Updates und offiziellen Support; beides macht diese App nicht und wird es nie |
| Die Tasten am Gerät | Temperatur, Heizung und Boost direkt am Gerät | Immer da; die App bringt Live-Werte auf einem großen Bildschirm, Workflows, Verlauf, Diagnose und die Einstellungen, die die Tasten nicht erreichen |

## Loslegen

Die App ist eine statische Webseite. Du brauchst einen Browser mit Web Bluetooth (Chrome, Edge oder
Opera; Bluefy auf iOS) und dein Gerät eingeschaltet und **nicht mit einem anderen Handy oder einer
anderen App verbunden**.

Such dir den Weg aus, der zu dir passt:

- **Im Browser:** **[firsttris.github.io/reactive-volcano-app](https://firsttris.github.io/reactive-volcano-app/)**
  öffnen, **Gerät verbinden** tippen und das Gerät im Bluetooth-Dialog des Browsers auswählen.
- **Als App:** aus dem Browser auf den Startbildschirm oder in den App-Starter installieren; dann startet
  sie auch offline, siehe [Install as an app](https://firsttris.github.io/reactive-volcano-app/docs/getting-started.html#install-as-an-app).
- **Auf deinem eigenen Server:** ein nginx-Container für `linux/amd64` und `linux/arm64` von
  [Docker Hub](https://hub.docker.com/r/tristanteu/reactive-volcano-app), auf Port 8080:
  `docker run -d --name vaporizer-app -p 8080:8080 --restart unless-stopped tristanteu/reactive-volcano-app:latest`.
  Docker Compose, Podman Quadlet und statisches Hosting stehen in [Self-hosting](https://firsttris.github.io/reactive-volcano-app/docs/self-hosting.html).
- **Von einem Agenten:** Gib Claude Code oder einem anderen Coding-Agenten dieses Repository und
  SSH-Zugang zu deinem Server und sag: „Setz die Reactive Volcano App auf meinem Server hinter HTTPS
  auf, nach der [Self-hosting-Anleitung](https://firsttris.github.io/reactive-volcano-app/docs/self-hosting.html).“

| Plattform | Funktioniert mit | Hinweis |
|---|---|---|
| Android, Windows, macOS, ChromeOS | Chrome, Edge, Opera | Web Bluetooth ist standardmäßig an |
| Linux | Chrome, Chromium | einmal `chrome://flags/#enable-web-bluetooth` aktivieren, siehe [Getting started](https://firsttris.github.io/reactive-volcano-app/docs/getting-started.html#linux) |
| iOS, iPadOS | [Bluefy](https://apps.apple.com/app/bluefy-web-ble-browser/id1492822055) | Safari kann kein Web Bluetooth |
| Firefox, Safari | ❌ | kein Web Bluetooth |

Gerät wird nicht gefunden? Die [Fehlersuche](https://firsttris.github.io/reactive-volcano-app/docs/troubleshooting.html) beginnt mit Chromes eingebauter
Seite `chrome://bluetooth-internals` und zeigt in drei Schritten, ob Adapter, Browser oder Gerät das
Problem ist.

> [!IMPORTANT]
> Browser erlauben Bluetooth nur in einem **sicheren Kontext**: `https://…` oder `http://localhost`.
> Wer seine eigene Instanz von einem anderen Gerät aus nutzen will, braucht einen Reverse Proxy mit
> HTTPS. Beispiele für Caddy, nginx und Traefik und den Betrieb unter einem Unterpfad stehen in
> [Self-hosting](https://firsttris.github.io/reactive-volcano-app/docs/self-hosting.html).

## FAQ

<details>
<summary><b>Was kostet die App?</b></summary>

Nichts. Die App ist kostenlos und quelloffen (AGPL-3.0). Die öffentliche Instanz läuft auf GitHub Pages;
für eine eigene reicht ein statischer Webserver oder ein kleiner Container.
</details>

<details>
<summary><b>Ist das die offizielle App?</b></summary>

Nein. Es ist ein unabhängiges Open-Source-Projekt ohne Verbindung zum Hersteller. Siehe
[Rechtliche Hinweise](https://firsttris.github.io/reactive-volcano-app/docs/legal.html).
</details>

<details>
<summary><b>Sammelt die App Daten?</b></summary>

Nein. Es gibt keinen Server, keine Analyse und kein Tracking. Workflows, Verlauf und Einstellungen
bleiben in deinem Browser. Beim Laden der öffentlichen Instanz verarbeitet GitHub als Hoster die üblichen
Anfragedaten; eine selbst gehostete Instanz kommt ganz ohne Dritte aus. Siehe
[Privacy & security](https://firsttris.github.io/reactive-volcano-app/docs/privacy-security.html).
</details>

<details>
<summary><b>Geht das ohne Internet?</b></summary>

Nach dem ersten Besuch ja: Der Service Worker hält die App vor, und mit dem Gerät spricht sie nur über
Bluetooth.
</details>

<details>
<summary><b>Geht das auf dem iPhone?</b></summary>

Ja, mit [Bluefy](https://apps.apple.com/app/bluefy-web-ble-browser/id1492822055): Apple erlaubt kein Web
Bluetooth in Safari, und jeder Browser auf iOS nutzt Safaris Engine. Nimm Bluefys eigenes Lesezeichen,
nicht „Zum Home-Bildschirm“ aus Safari, siehe
[iOS and iPadOS](https://firsttris.github.io/reactive-volcano-app/docs/getting-started.html#ios-and-ipados).
</details>

<details>
<summary><b>Kann die App die Firmware aktualisieren?</b></summary>

Nein, und das wird sie auch nicht. Für Firmware-Updates gibt es die offiziellen Werkzeuge des Herstellers.
</details>

<details>
<summary><b>Gefährdet die App meine Garantie?</b></summary>

Die App nutzt die Bluetooth-Schnittstelle nur für dieselben Einstellungen, die auch die Tasten am Gerät
bieten. Wie der Hersteller Apps von Dritten im Garantiefall sieht, entscheidet er; frag dort nach, wenn
dir das wichtig ist. Die App selbst kommt ohne Gewährleistung, siehe
[Rechtliche Hinweise](https://firsttris.github.io/reactive-volcano-app/docs/legal.html).
</details>

<details>
<summary><b>Welche anderen Geräte werden unterstützt?</b></summary>

Nur die aus der [Tabelle oben](#welches-gerät-was-kann). Ältere Modelle ohne Bluetooth lassen sich nicht
unterstützen. Für andere braucht es ihr Bluetooth-Protokoll, siehe
[Adding a device](https://firsttris.github.io/reactive-volcano-app/docs/development.html#adding-a-device).
</details>

<details>
<summary><b>Ist das sicher?</b></summary>

Der Code ist offen, du kannst ihn also selbst prüfen. Ein unabhängiges Audit gibt es nicht.

- **Kein Backend:** kein Server, in den man einbrechen könnte, und außer dem Laden der Seite verlässt
  nichts dein Gerät.
- **Festgelegte Abhängigkeiten:** installiert aus `bun.lock` mit `--frozen-lockfile` in der CI und im
  Docker-Build; Renovate bringt Updates als Pull Request durch die CI.
- **Vor jedem Ausrollen geprüft:** Typprüfung, Unit-Tests und End-to-End-Tests gegen einen simulierten
  Bluetooth-Stack.
- **Gehärteter Container:** nginx ohne Root, mit Security-Headern.
- **Vertraulich melden:** bitte über [private vulnerability reporting](https://github.com/firsttris/reactive-volcano-app/security/advisories/new),
  nicht als öffentliches Issue.
</details>

<details>
<summary><b>Wird die App mit KI entwickelt?</b></summary>

Ja, zu einem großen Teil mit Coding-Agenten, aber nicht ungeprüft: Protokollcode ist rein und mit
Byte-Fixtures getestet, jede Änderung läuft durch Unit- und End-to-End-Tests in der CI, und gemergt wird
von einem Menschen. Rückmeldungen von echten Geräten bleiben der beste Test, siehe [Mitwirken](#mitwirken).
</details>

## Dokumentation

Alles im Detail, mit Suche (englisch): **https://firsttris.github.io/reactive-volcano-app/docs/**. Zum
Einstieg [Getting started](https://firsttris.github.io/reactive-volcano-app/docs/getting-started.html) und
[Usage](https://firsttris.github.io/reactive-volcano-app/docs/usage.html), für die eigene Instanz
[Self-hosting](https://firsttris.github.io/reactive-volcano-app/docs/self-hosting.html), wenn etwas nicht
klappt [Troubleshooting & FAQ](https://firsttris.github.io/reactive-volcano-app/docs/troubleshooting.html),
zum Hintergrund die [Architecture](https://firsttris.github.io/reactive-volcano-app/docs/architecture.html)
und das [Bluetooth-Protokoll](https://firsttris.github.io/reactive-volcano-app/docs/protocol.html) je Gerätefamilie.

## Entwicklung

[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Bun](https://img.shields.io/badge/Bun-000000?logo=bun&logoColor=white)](https://bun.sh)
[![SolidJS](https://img.shields.io/badge/SolidJS-2c4f7c?logo=solid&logoColor=white)](https://www.solidjs.com/)
[![Vite](https://img.shields.io/badge/Vite-646cff?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06b6d4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![PWA](https://img.shields.io/badge/PWA-5a0fc8?logo=pwa&logoColor=white)](https://vite-pwa-org.netlify.app/)

Voraussetzungen: [Bun](https://bun.sh) in der Version aus `packageManager` in `package.json` und Git. Bun
ist Laufzeit und Paketmanager zugleich.

```bash
git clone https://github.com/firsttris/reactive-volcano-app.git && cd reactive-volcano-app
bun install
bun run dev        # http://localhost:5173
bun run typecheck && bun run lint && bun run test && bun run test:e2e
```

Kein Gerät zur Hand? Die End-to-End-Tests lassen die ganze App gegen einen simulierten
Web-Bluetooth-Stack laufen; mit `bun run test:e2e:ui` kann man sich durchklicken.

**Stack**: SolidJS mit `@solidjs/router` · Tailwind CSS 4 und [solid-ui](https://www.solid-ui.com)
(Kobalte) · Paraglide JS für Deutsch und Englisch · `p-queue`, das jeden GATT-Zugriff serialisiert ·
`vite-plugin-pwa` · Vitest, Playwright und Biome. Wie es zusammenspielt, beschreibt die
[Architecture](https://firsttris.github.io/reactive-volcano-app/docs/architecture.html), alles Weitere
[Development](https://firsttris.github.io/reactive-volcano-app/docs/development.html).

| Teil | Inhalt |
|---|---|
| `src/devices/<familie>/protocol.ts` | Reines Kodieren und Dekodieren der Bluetooth-Werte je Gerätefamilie (`volcano`, `ventyVeazy`, `crafty`), mit Byte-Fixtures getestet |
| `src/devices/<familie>/driver.ts`, `store.ts` | GATT-Verbindung über die Queue und der reaktive Store mit entprellten Schreibzugriffen |
| `src/devices/shared` | Gemeinsamer Code der Familien: Characteristic-Geräte, entprelltes Schreiben, Analyse |
| `src/provider` | Bluetooth-Verbindung, Geräte-Stores, Workflows und ihr Ablauf, Verlauf, Theme, Meldungen |
| `src/Views`, `src/components` | Seiten je Gerät und die Oberfläche aus solid-ui-Komponenten |
| `messages` | Texte der Oberfläche auf Deutsch und Englisch für Paraglide JS |
| `e2e` | Playwright-Tests gegen den simulierten Bluetooth-Stack, auch für die Screenshots |
| `docs` | Die Dokumentations-Website und ihre Seiten |

## Mitwirken

Fehlerberichte, Ideen und Pull Requests sind willkommen, siehe [CONTRIBUTING.md](CONTRIBUTING.md). Am
meisten helfen Rückmeldungen von echten Geräten: bitte Gerät, Firmware-Version (unter *Einstellungen*),
Browser und Betriebssystem angeben. Für Arbeit am Protokoll gilt nur, was du an der Bluetooth-Schnittstelle
deines eigenen Geräts beobachtest, siehe [Rechtliche Hinweise](https://firsttris.github.io/reactive-volcano-app/docs/legal.html).

---

<div align="center">

⭐ **Gefällt dir die Reactive Volcano App?** Ein [Stern auf GitHub](https://github.com/firsttris/reactive-volcano-app) hilft anderen, sie zu finden.

[Fehler melden](https://github.com/firsttris/reactive-volcano-app/issues/new) &nbsp;·&nbsp; [Idee vorschlagen](https://github.com/firsttris/reactive-volcano-app/issues/new) &nbsp;·&nbsp; [App öffnen](https://firsttris.github.io/reactive-volcano-app/)

<sub>Lizenz: <a href="LICENSE">AGPL-3.0</a> · © Tristan Teufel und Mitwirkende · <a href="README.md">English version</a><br>
Wer eine veränderte Version weitergibt oder für andere betreibt, muss ihren Quellcode unter der AGPL anbieten; eine kommerzielle Lizenz ohne diese Pflichten gibt es über <a href="https://teufel-it.de">teufel-it.de</a>.<br>
Unabhängiges, inoffizielles Open-Source-Projekt. Es steht in keiner Verbindung zur Storz &amp; Bickel GmbH und wird von ihr weder unterstützt, gesponsert noch autorisiert.<br>
STORZ &amp; BICKEL, VOLCANO, VOLCANO HYBRID, VENTY, VEAZY und CRAFTY sind Marken der Storz &amp; Bickel GmbH und werden nur zur Beschreibung der Kompatibilität genannt.<br>
Bereitgestellt „wie besehen“, ohne Gewährleistung. Nutzung auf eigene Gefahr. <a href="https://firsttris.github.io/reactive-volcano-app/docs/legal.html">Rechtliche Hinweise</a></sub>

</div>
