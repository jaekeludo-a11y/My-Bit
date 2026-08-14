# iCloud Authentication Setup

Anleitung zur Einrichtung der iCloud-Authentifizierung für den Obsidian Vault Connection.

## Übersicht

Das Plugin unterstützt sichere iCloud-Authentifizierung mit:
- ✅ Session-Management (24h Gültigkeit)
- ✅ Token-basierte Authentifizierung
- ✅ Automatisches Session-Speichern
- ✅ Multi-Session Support
- ✅ Sichere Logout-Funktionalität

## Befehle

### Login / Logout

**Login to Vault**
- Command Palette: `Login to Vault`
- Öffnet ein Login-Modal
- E-Mail (iCloud-Adresse) eingeben
- Passwort eingeben
- Optional: "Remember me" aktivieren

**Logout from Vault**
- Command Palette: `Logout from Vault`
- Beendet die aktuelle Sitzung

**Show Vault Status**
- Command Palette: `Show Vault Status`
- Zeigt den aktuellen Login-Status
- Displays: E-Mail, Ablaufzeit

## Session Management

### Automatische Sitzungsverwaltung

- **Sitzungsdauer**: 24 Stunden
- **Token-Regenerierung**: Bei jeder Aktualisierung neu generiert
- **Persistierung**: Lokal in Obsidian gespeichert
- **Multi-Sitzung**: Mehrere Login-Sitzungen möglich

### Sitzungen anzeigen

```typescript
// Alle aktiven Sitzungen auflisten
authManager.listSessions()

// Aktuelle Sitzung abrufen
authManager.getCurrentSession()

// Sitzung überprüfen
authManager.verifyToken(token)
```

## Workflow

### 1. Erstes Login

```
1. Öffne Obsidian
2. Command Palette (Cmd+P)
3. Tippe: "Login to Vault"
4. Gib iCloud E-Mail ein
5. Gib Passwort ein
6. Klicke "Login"
7. ✓ Erfolgreich eingeloggt!
```

### 2. Vault verbinden

Nach erfolgreicher Authentifizierung:

```
1. Command Palette: "Connect to Vault"
2. Plugin prüft Sitzung
3. Verbindet mit iCloud Drive Vault
4. ✓ Verbindung hergestellt!
```

### 3. Synchronisation

```
1. Command Palette: "Sync with Vault"
2. Plugin prüft Sitzung
3. Synchronisiert Dateien
4. ✓ Synchronisation abgeschlossen!
```

### 4. Logout

```
1. Command Palette: "Logout from Vault"
2. Sitzung wird beendet
3. ✓ Erfolgreich abgemeldet!
```

## Sicherheit

### Sichere Speicherung

- Sessions werden lokal gespeichert (nicht im Plugin-Code)
- Tokens sind eindeutig pro Sitzung
- Alte Sitzungen werden automatisch gelöscht

### Session-Überprüfung

```typescript
// Automatische Überprüfung vor allen Operationen
if (!authManager.getCurrentSession()) {
  // Benutzer muss sich einloggen
  openLoginModal()
}
```

### Token-Refresh

Tokens werden bei Bedarf neu generiert:

```typescript
authManager.refreshToken()
```

## Troubleshooting

### "Please login first"

**Problem**: Nachricht erscheint beim Verbinden oder Synchronisieren

**Lösung**:
1. Command Palette: "Login to Vault"
2. Gültige iCloud-Credentials eingeben
3. Erneut versuchen

### Sitzung abgelaufen

**Problem**: Sitzung ist älter als 24 Stunden

**Lösung**:
1. Beende und öffne Obsidian neu, ODER
2. Logout und erneut Login
3. Neue 24h Sitzung wird erstellt

### Mehrere Sitzungen

**Problem**: Du hast mehrere Geräte oder Browser-Tab

**Lösung**:
1. Command Palette: "Show Vault Status"
2. Überprüfe aktive Sitzungen
3. Bei Bedarf andere Sitzungen beenden

## Tipps

- ✅ Nutze "Remember me" für dein primäres Gerät
- ✅ Logout vor dem Wechsel zu einem anderen Benutzer
- ✅ Überprüfe Vault Status regelmäßig
- ✅ Sessions ablaufen nach 24h automatisch

## Weitere Ressourcen

- [Obsidian Plugin Docs](https://docs.obsidian.md/Plugins/Getting+started/Build+a+plugin)
- [iCloud Security](https://support.apple.com/de-de/HT204025)
- [Session Management Best Practices](https://owasp.org/www-community/attacks/Session_fixation)
