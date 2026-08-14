# iCloud Drive Vault Setup

Anleitung zur Einrichtung eines Obsidian Vaults mit iCloud Drive Synchronisation.

## Voraussetzungen

- macOS mit iCloud Drive aktiviert
- Obsidian installiert
- Dieses Plugin installiert

## Schritt-für-Schritt Setup

### 1. iCloud Drive auf macOS aktivieren

```bash
# Überprüfe, ob iCloud Drive aktiviert ist
ls -la ~/Library/Mobile\ Documents/
```

Falls das Verzeichnis nicht existiert:
- Systemeinstellungen > iCloud > iCloud Drive (aktivieren)
- Warten Sie, bis iCloud Drive synchronisiert ist

### 2. Vault in iCloud Drive erstellen

```bash
# Erstelle einen Vault-Ordner in iCloud Drive
mkdir -p ~/Library/Mobile\ Documents/com~apple~CloudDocs/ObsidianVault
```

### 3. Obsidian-Plugin konfigurieren

1. Öffne Obsidian
2. Gehe zu Einstellungen > Community Plugins
3. Installiere "Vault Connection" Plugin
4. Klicke auf die Plugin-Einstellungen
5. Aktiviere "Use iCloud Drive"
6. Gib folgenden Pfad ein:
   ```
   ~/Library/Mobile Documents/com~apple~CloudDocs/ObsidianVault
   ```

### 4. Vault verbinden

1. Öffne die Command Palette (Cmd+P)
2. Suche nach "Connect to Vault"
3. Drücke Enter
4. Du solltest eine Bestätigung sehen: "✓ Vault connected to iCloud Drive!"

### 5. Synchronisation einrichten

1. Öffne die Plugin-Einstellungen erneut
2. Aktiviere "Auto Sync"
3. Stelle das Sync-Intervall ein (Standard: 300000ms = 5 Minuten)

## Synchronisation manuell starten

- Command Palette (Cmd+P)
- Suche nach "Sync with Vault"
- Drücke Enter

## Fehlerbehandlung

### iCloud Drive-Verzeichnis nicht gefunden

```bash
# Überprüfe den korrekten Pfad
ls -la ~/Library/Mobile\ Documents/com~apple~CloudDocs/
```

### Sync funktioniert nicht

1. Überprüfe die Console (Obsidian > Entwicklungstools)
2. Stelle sicher, dass der Pfad korrekt ist
3. Versuche, den Vault manuell zu verbinden

### Dateien werden nicht synchronisiert

- Prüfe, ob Auto Sync aktiviert ist
- Starte manuell eine Synchronisation
- Überprüfe die Berechtigungen auf dem iCloud-Ordner

## Tipps

- **Sicherung**: iCloud Drive bietet automatische Versionierung
- **Offline-Zugriff**: Dateien sind auf deinem Mac verfügbar, auch ohne Internetverbindung
- **Mehrere Geräte**: Mit iCloud Drive kannst du deinen Vault auf mehreren Apple-Geräten nutzen

## Weitere Ressourcen

- [Obsidian Dokumentation](https://help.obsidian.md)
- [iCloud Drive Hilfe](https://support.apple.com/de-de/HT204025)
