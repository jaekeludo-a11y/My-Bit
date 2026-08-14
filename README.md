# Obsidian Vault Connection

Ein Obsidian-Plugin zur sicheren Verbindung und Synchronisation mit einem Vault in iCloud Drive oder lokal.

## Features

- ✅ **iCloud Authentication** - Sichere Anmeldung mit iCloud-Credentials
- ✅ **Session Management** - 24h gültige Sessions mit Token-Authentifizierung
- ✅ **iCloud Drive Integration** (macOS)
- ✅ **Lokale Vault-Verbindung**
- ✅ **Dateien mit Vault synchronisieren**
- ✅ **Automatische Synchronisation** (konfigurierbar)
- ✅ **Multi-Session Support**
- ✅ **Benutzer-freundliche Einstellungen-UI**

## Installation

```bash
npm install
npm run build
```

## Verwendung

### Befehle

**Authentifizierung**
- **Login to Vault**: Öffnet das Login-Modal
- **Logout from Vault**: Beendet die aktuelle Sitzung
- **Show Vault Status**: Zeigt Benutzerstatus und Ablaufzeit

**Vault-Operationen**
- **Connect to Vault**: Verbindet mit dem konfigurierten Vault (erfordert Login)
- **Sync with Vault**: Synchronisiert alle Dateien mit dem Vault (erfordert Login)

### Einstellungen

#### iCloud Drive (Standard)
- **Use iCloud Drive**: Aktiviert/Deaktiviert iCloud-Integration
- **iCloud Drive Path**: Pfad zum Vault in iCloud Drive
  - Standard: `~/Library/Mobile Documents/com~apple~CloudDocs/`
  - Funktioniert auf macOS mit aktiviertem iCloud Drive

#### Lokale Vault (Alternative)
- **Vault Path**: Pfad zum lokalen Vault-Verzeichnis
- **Vault URL**: Remote-Vault URL (optional)

#### Synchronisation
- **Auto Sync**: Automatische Synchronisation aktivieren/deaktivieren
- **Sync Interval**: Synchronisationsintervall in Millisekunden (Standard: 300000ms = 5 Minuten)

## Development

```bash
npm run dev
```

Dies startet den Watch-Modus für kontinuierliche Entwicklung.

## Struktur

- `main.ts`: Plugin-Logik mit Login & iCloud-Integration
- `auth.ts`: Authentifizierung & Session Management
- `manifest.json`: Plugin-Metadaten
- `package.json`: Build-Konfiguration
- `tsconfig.json`: TypeScript-Konfiguration

## Dokumentation

- **README.md** - Dieses Übersichtsdokument
- **AUTH_SETUP.md** - Anleitung zur Authentifizierung
- **ICLOUD_SETUP.md** - iCloud Drive Setup-Anleitung

## iCloud Drive Integration

### Aktivierung (macOS)

Das Plugin nutzt automatisch iCloud Drive, wenn diese Option aktiviert ist:

1. Stelle sicher, dass iCloud Drive auf macOS aktiviert ist
2. Öffne die Plugin-Einstellungen
3. Aktiviere "Use iCloud Drive"
4. Gib den Pfad zu deinem Vault in iCloud Drive ein

### Standardpfad

```
~/Library/Mobile Documents/com~apple~CloudDocs/
```

### Erstellung eines Vaults in iCloud Drive

```bash
mkdir -p ~/Library/Mobile\ Documents/com~apple~CloudDocs/MyVault
```
