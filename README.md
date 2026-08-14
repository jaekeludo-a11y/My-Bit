# Obsidian Vault Connection

Ein Obsidian-Plugin zur Verbindung und Synchronisation mit einem externen Vault.

## Features

- ✅ Vault-Verbindung konfigurieren
- ✅ Dateien mit Vault synchronisieren
- ✅ Automatische Synchronisation (konfigurierbar)
- ✅ Einstellungen-UI

## Installation

```bash
npm install
npm run build
```

## Verwendung

### Befehle

- **Connect to Vault**: Verbindet mit dem konfigurierten Vault
- **Sync with Vault**: Synchronisiert alle Dateien mit dem Vault

### Einstellungen

In den Plugin-Einstellungen kannst du folgendes konfigurieren:

- **Vault Path**: Pfad zum Vault-Verzeichnis (Standard: `./vault`)
- **Vault URL**: Remote-Vault URL (optional)
- **Auto Sync**: Automatische Synchronisation aktivieren/deaktivieren
- **Sync Interval**: Synchronisationsintervall in Millisekunden (Standard: 300000ms = 5 Minuten)

## Development

```bash
npm run dev
```

Dies startet den Watch-Modus für kontinuierliche Entwicklung.

## Struktur

- `main.ts`: Hauptplugin-Code
- `manifest.json`: Plugin-Metadaten
- `package.json`: Dependencies und Scripts
