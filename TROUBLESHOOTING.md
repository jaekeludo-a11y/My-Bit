# Troubleshooting Guide

## Error: authentication_failed

### Symptome
- "❌ Login failed" Benachrichtigung
- "Error: authentication_failed" in der Obsidian-Console
- Kann sich nicht mit iCloud anmelden

### Häufige Ursachen & Lösungen

#### 1. **Ungültige Email-Adresse**

**Fehler:**
```
Authentication failed: Invalid email format. Please use a valid iCloud email.
```

**Lösung:**
- Gültige iCloud-Email verwenden (z.B. `name@icloud.com`)
- Keine Leerzeichen vor/nach der Email
- Überprüfe, dass es eine gültige Email ist

#### 2. **Passwort zu kurz**

**Fehler:**
```
Authentication failed: Password must be at least 6 characters
```

**Lösung:**
- Mindestens 6 Zeichen verwenden
- Überprüfe auf Tippfehler
- Beachte Groß-/Kleinschreibung

#### 3. **Leere Eingabefelder**

**Fehler:**
```
❌ Please enter email and password
```

**Lösung:**
- Beide Felder ausfüllen (Email UND Passwort)
- Keine Leerzeichen nur

#### 4. **localStorage nicht verfügbar**

**Warnung in Console:**
```
⚠️ localStorage not available, sessions won't persist
```

**Lösung:**
- Obsidian neustarten
- Im Browser-Kontext prüfen, ob localStorage aktiviert ist
- Prüfe Datenschutz-Einstellungen des Browsers

### Debug-Schritte

#### 1. Console-Logs prüfen

```
Obsidian > Einstellungen > Über
→ Entwicklungstools öffnen (F12 oder Cmd+Shift+I)
→ Console Tab
→ Suche nach: "❌ Login" oder "Error"
```

#### 2. Session-Status überprüfen

Command Palette: "Show Vault Status"
- Zeigt aktuellen Login-Status
- Zeigt Ablaufzeit der Session
- Zeigt benutzerdefinierte Session-ID

#### 3. Logs kopieren

Wenn du Support brauchst, kopiere diese Logs aus der Console:
```javascript
// In Obsidian Console eingeben:
console.log('Current logs:', document.body.innerHTML)
```

## Authentication_failed - Häufigste Lösungen

### ✓ Schritt 1: Neustart
```
1. Obsidian schließen
2. Warten Sie 10 Sekunden
3. Obsidian erneut öffnen
4. Versuchen Sie erneut zu loggen
```

### ✓ Schritt 2: Plugin neu laden

```
Obsidian > Community Plugins > Vault Connection
→ Deaktivieren
→ Obsidian neustarten
→ Plugin erneut aktivieren
```

### ✓ Schritt 3: Sessions löschen

```
Command Palette: "Logout from Vault"
→ Alle Sessions beenden
→ Erneut mit "Login to Vault" anmelden
```

### ✓ Schritt 4: Plugin neu installieren

```
1. Plugin deaktivieren
2. Plug-in-Dateien löschen
3. Neu installieren
4. Erneut konfigurieren
```

## Console-Ausgaben verstehen

### Erfolgreicher Login ✓
```
✓ Logged in as user@icloud.com
✓ Session ID: session_1234567890_abc123xyz
✓ Session expires at: 8/15/2026, 5:35:12 PM
✓ Sessions saved (1 session(s))
```

### Fehlerhafte Authentifizierung ❌
```
❌ Login failed: Invalid email format. Please use a valid iCloud email.
❌ Login error: Authentication failed: Password must be at least 6 characters
```

### Warnung bei localStorage
```
⚠️ localStorage not available, sessions won't persist
```

## Session Management Issues

### Session abgelaufen

**Problem:** "No active session" obwohl gerade angemeldet

**Lösung:**
- Sessions laufen nach 24 Stunden ab
- Erneut anmelden mit "Login to Vault"
- Neue 24h-Session wird erstellt

### Multiple Sessions

**Problem:** Mehrere Geräte/Browser-Tabs aktiv

**Lösung:**
```
Command Palette: "Show Vault Status"
→ Überprüfe alle aktiven Sessions
→ Logout und neu anmelden wenn nötig
```

## Weitere Hilfe

Wenn das Problem weiterhin besteht:

1. **Überprüfe deine iCloud-Einstellungen**
   - Ist iCloud Drive aktiviert?
   - Ist die Vault in iCloud Drive sichtbar?

2. **Obsidian neustarten**
   - Manchmal können Cache-Probleme auftreten

3. **Plugin-Logs anschauen**
   - Öffne Entwickler-Console
   - Suche nach Fehlern oder Warnungen

4. **Alternative Login-Methode**
   - Versuche mit anderer iCloud-Email
   - Überprüfe Passwort in iCloud-Einstellungen

## Sicherheit

⚠️ **WICHTIG:**
- Passwort wird lokal gespeichert (nicht hochgeladen)
- Sessions laufen nach 24h automatisch ab
- Logout beendet aktuelle Sitzung sofort
- Token sind eindeutig pro Session

Wenn du Sicherheitsbedenken hast:
- Ändere Passwort in iCloud-Einstellungen
- Logout und neu anmelden
- Logout vor Gerätewechsel
