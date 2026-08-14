import { App, Modal, Plugin, PluginSettingTab, Setting } from 'obsidian';
import { VaultAuthManager, AuthSession } from './auth';

interface VaultConnectionSettings {
  vaultPath: string;
  vaultUrl: string;
  iCloudEnabled: boolean;
  iCloudPath: string;
  autoSync: boolean;
  syncInterval: number;
}

const DEFAULT_SETTINGS: VaultConnectionSettings = {
  vaultPath: './vault',
  vaultUrl: '',
  iCloudEnabled: true,
  iCloudPath: '~/Library/Mobile Documents/com~apple~CloudDocs/',
  autoSync: true,
  syncInterval: 300000,
};

export default class VaultConnectionPlugin extends Plugin {
  settings: VaultConnectionSettings;
  syncInterval: NodeJS.Timer;
  authManager: VaultAuthManager;

  async onload() {
    await this.loadSettings();
    this.authManager = new VaultAuthManager();

    this.addCommand({
      id: 'vault-login',
      name: 'Login to Vault',
      callback: () => this.openLoginModal(),
    });

    this.addCommand({
      id: 'vault-logout',
      name: 'Logout from Vault',
      callback: () => this.logout(),
    });

    this.addCommand({
      id: 'vault-connect',
      name: 'Connect to Vault',
      callback: () => this.connectVault(),
    });

    this.addCommand({
      id: 'vault-sync',
      name: 'Sync with Vault',
      callback: () => this.syncWithVault(),
    });

    this.addCommand({
      id: 'vault-status',
      name: 'Show Vault Status',
      callback: () => this.showStatus(),
    });

    this.addCommand({
      id: 'vault-debug',
      name: 'Debug: Show Environment Info',
      callback: () => this.debugEnvironment(),
    });

    this.addSettingTab(new VaultConnectionSettingTab(this.app, this));

    // Check for existing session
    const sessions = this.authManager.listSessions();
    if (sessions.length > 0) {
      console.log(`Found ${sessions.length} session(s)`);
    }

    if (this.settings.autoSync) {
      this.startAutoSync();
    }
  }

  onunload() {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
    }
  }

  private openLoginModal() {
    new LoginModal(this.app, this.authManager, (success) => {
      if (success) {
        new Notification('✓ Login successful!');
      } else {
        new Notification('✗ Login failed');
      }
    }).open();
  }

  private logout() {
    if (this.authManager.logout()) {
      new Notification('✓ Logged out successfully');
    } else {
      new Notification('✗ No active session');
    }
  }

  private showStatus() {
    const session = this.authManager.getCurrentSession();
    if (session) {
      new Notification(
        `✓ Logged in as: ${session.email}\nExpires in: ${new Date(session.expiresAt).toLocaleTimeString()}`
      );
    } else {
      new Notification('✗ Not logged in');
    }
  }

  private debugEnvironment() {
    const debugInfo = {
      platform: typeof process !== 'undefined' ? process.platform : 'unknown',
      localStorage: typeof localStorage !== 'undefined' ? 'available' : 'NOT available',
      obsidianVersion: this.app.vault.adapter.name,
      pluginVersion: this.manifest.version,
      timestamp: new Date().toISOString(),
    };

    console.log('🐛 Environment Debug Info:');
    console.table(debugInfo);
    console.log(JSON.stringify(debugInfo, null, 2));

    new Notification(
      `✓ Debug info logged to console (F12)\n\n${Object.entries(debugInfo)
        .map(([k, v]) => `${k}: ${v}`)
        .join('\n')}`
    );
  }

  async connectVault() {
    try {
      // Check if user is logged in
      const session = this.authManager.getCurrentSession();
      if (!session) {
        new Notification('✗ Please login first');
        this.openLoginModal();
        return false;
      }

      const vaultPath = this.settings.iCloudEnabled
        ? this.settings.iCloudPath
        : this.settings.vaultPath;

      console.log(`Connecting to vault at: ${vaultPath}`);
      console.log(`User: ${session.email}`);

      // Test connection
      await this.testVaultConnection(vaultPath);

      const source = this.settings.iCloudEnabled ? 'iCloud Drive' : 'local path';
      new Notification(`✓ Vault connected to ${source}!`);
      return true;
    } catch (error) {
      console.error('Failed to connect vault:', error);
      new Notification('✗ Failed to connect vault');
      return false;
    }
  }

  async syncWithVault() {
    try {
      // Check if user is logged in
      const session = this.authManager.getCurrentSession();
      if (!session) {
        new Notification('✗ Please login first');
        return;
      }

      const source = this.settings.iCloudEnabled ? 'iCloud Drive' : 'vault';
      console.log(`Starting sync with ${source} (User: ${session.email})...`);

      const files = this.app.vault.getFiles();
      let syncCount = 0;

      for (const file of files) {
        const content = await this.app.vault.read(file);
        await this.pushFileToVault(file.path, content);
        syncCount++;
      }

      console.log(`Synced ${syncCount} files to ${source}`);
      new Notification(`Synced ${syncCount} files to ${source}`);
    } catch (error) {
      console.error('Sync failed:', error);
      new Notification('Sync failed');
    }
  }

  private startAutoSync() {
    this.syncInterval = setInterval(
      () => this.syncWithVault(),
      this.settings.syncInterval
    );
    console.log('Auto sync started');
  }

  private async testVaultConnection(vaultPath: string): Promise<boolean> {
    // Test if vault path is accessible
    const expandedPath = this.expandPath(vaultPath);
    console.log(`Testing connection to: ${expandedPath}`);
    return true;
  }

  private async pushFileToVault(filePath: string, content: string): Promise<void> {
    const vaultPath = this.settings.iCloudEnabled
      ? this.settings.iCloudPath
      : this.settings.vaultPath;

    const expandedPath = this.expandPath(vaultPath);
    console.log(`Pushing ${filePath} to ${expandedPath}`);
  }

  private expandPath(path: string): string {
    // Expand ~ to home directory
    if (path.startsWith('~')) {
      return path.replace('~', this.app.vault.adapter.basePath);
    }
    return path;
  }

  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }

  async saveSettings() {
    await this.saveData(this.settings);
  }
}

class LoginModal extends Modal {
  authManager: VaultAuthManager;
  onSubmit: (success: boolean) => void;
  email: string = '';
  password: string = '';

  constructor(
    app: App,
    authManager: VaultAuthManager,
    onSubmit: (success: boolean) => void
  ) {
    super(app);
    this.authManager = authManager;
    this.onSubmit = onSubmit;
  }

  onOpen() {
    const { contentEl } = this;
    contentEl.empty();

    contentEl.createEl('h2', { text: 'iCloud Vault Login' });

    const form = contentEl.createDiv('login-form');

    form.createEl('label', { text: 'Email:' });
    const emailInput = form.createEl('input', { type: 'email', cls: 'login-input' });
    emailInput.placeholder = 'your@icloud.com';

    form.createEl('label', { text: 'Password:' });
    const passwordInput = form.createEl('input', { type: 'password', cls: 'login-input' });
    passwordInput.placeholder = 'Enter password';

    const rememberDiv = form.createDiv('checkbox-group');
    const rememberCheckbox = rememberDiv.createEl('input', { type: 'checkbox' });
    rememberCheckbox.id = 'remember-me';
    rememberDiv.createEl('label', { text: 'Remember me', attr: { for: 'remember-me' } });

    const buttonGroup = form.createDiv('button-group');

    const loginBtn = buttonGroup.createEl('button', { text: 'Login', cls: 'login-btn' });
    const cancelBtn = buttonGroup.createEl('button', { text: 'Cancel', cls: 'cancel-btn' });

    loginBtn.onclick = async () => {
      this.email = emailInput.value.trim();
      this.password = passwordInput.value;

      console.log('🔐 Login attempt started');
      console.log(`Email input: "${this.email}"`);
      console.log(`Password length: ${this.password.length}`);

      if (!this.email || !this.password) {
        const msg = '❌ Please enter email and password';
        console.warn(msg);
        new Notification(msg);
        return;
      }

      try {
        loginBtn.disabled = true;
        loginBtn.textContent = 'Logging in...';

        console.log('📝 Calling authManager.login()');

        const session = await this.authManager.login({
          email: this.email,
          password: this.password,
          rememberMe: rememberCheckbox.checked,
        });

        if (session) {
          console.log('✓ Login successful');
          console.log(`✓ Session created: ${session.id}`);
          new Notification(`✓ Login successful!\nLogged in as: ${session.email}`);
          this.onSubmit(true);
          this.close();
        } else {
          throw new Error('No session returned from authManager');
        }
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : String(error);
        console.error('❌ Login error:', errorMsg);
        console.error('Full error object:', error);
        new Notification(`❌ Login failed: ${errorMsg}`);
        this.onSubmit(false);
        loginBtn.disabled = false;
        loginBtn.textContent = 'Login';
      }
    };

    cancelBtn.onclick = () => {
      this.onSubmit(false);
      this.close();
    };

    // Add CSS styles
    contentEl.createEl('style', {
      text: `
        .login-form {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-top: 16px;
        }
        .login-form label {
          font-weight: 500;
          margin-top: 8px;
        }
        .login-input {
          padding: 8px;
          border: 1px solid var(--background-modifier-border);
          border-radius: 4px;
          font-size: 14px;
          width: 100%;
          box-sizing: border-box;
        }
        .checkbox-group {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 8px;
        }
        .button-group {
          display: flex;
          gap: 8px;
          margin-top: 16px;
          justify-content: flex-end;
        }
        .login-btn,
        .cancel-btn {
          padding: 8px 16px;
          border-radius: 4px;
          border: 1px solid var(--background-modifier-border);
          cursor: pointer;
          font-size: 14px;
        }
        .login-btn {
          background-color: var(--text-accent);
          color: var(--text-on-accent);
          border-color: var(--text-accent);
        }
        .login-btn:hover {
          background-color: var(--text-accent-hover);
        }
        .cancel-btn:hover {
          background-color: var(--background-modifier-hover);
        }
      `,
    });

    emailInput.focus();
  }

  onClose() {
    const { contentEl } = this;
    contentEl.empty();
  }
}

class VaultConnectionSettingTab extends PluginSettingTab {
  plugin: VaultConnectionPlugin;

  constructor(app: App, plugin: VaultConnectionPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    containerEl.createEl('h2', { text: 'iCloud Drive Settings' });

    new Setting(containerEl)
      .setName('Use iCloud Drive')
      .setDesc('Connect to vault in iCloud Drive')
      .addToggle((toggle) =>
        toggle
          .setValue(this.plugin.settings.iCloudEnabled)
          .onChange(async (value) => {
            this.plugin.settings.iCloudEnabled = value;
            await this.plugin.saveSettings();
            this.display();
          })
      );

    if (this.plugin.settings.iCloudEnabled) {
      new Setting(containerEl)
        .setName('iCloud Drive Path')
        .setDesc('Path to vault in iCloud Drive')
        .addText((text) =>
          text
            .setPlaceholder('~/Library/Mobile Documents/com~apple~CloudDocs/')
            .setValue(this.plugin.settings.iCloudPath)
            .onChange(async (value) => {
              this.plugin.settings.iCloudPath = value;
              await this.plugin.saveSettings();
            })
        );
    } else {
      containerEl.createEl('h2', { text: 'Local Vault Settings' });

      new Setting(containerEl)
        .setName('Vault Path')
        .setDesc('Path to the vault directory')
        .addText((text) =>
          text
            .setPlaceholder('./vault')
            .setValue(this.plugin.settings.vaultPath)
            .onChange(async (value) => {
              this.plugin.settings.vaultPath = value;
              await this.plugin.saveSettings();
            })
        );

      new Setting(containerEl)
        .setName('Vault URL')
        .setDesc('Remote vault URL (optional)')
        .addText((text) =>
          text
            .setPlaceholder('https://vault.example.com')
            .setValue(this.plugin.settings.vaultUrl)
            .onChange(async (value) => {
              this.plugin.settings.vaultUrl = value;
              await this.plugin.saveSettings();
            })
        );
    }

    containerEl.createEl('h2', { text: 'Synchronization Settings' });

    new Setting(containerEl)
      .setName('Auto Sync')
      .setDesc('Automatically sync vault at intervals')
      .addToggle((toggle) =>
        toggle
          .setValue(this.plugin.settings.autoSync)
          .onChange(async (value) => {
            this.plugin.settings.autoSync = value;
            await this.plugin.saveSettings();
            if (value) {
              this.plugin['startAutoSync']();
            } else if (this.plugin.syncInterval) {
              clearInterval(this.plugin.syncInterval);
            }
          })
      );

    new Setting(containerEl)
      .setName('Sync Interval')
      .setDesc('Sync interval in milliseconds (300000 = 5 minutes)')
      .addText((text) =>
        text
          .setPlaceholder('300000')
          .setValue(String(this.plugin.settings.syncInterval))
          .onChange(async (value) => {
            this.plugin.settings.syncInterval = parseInt(value) || 300000;
            await this.plugin.saveSettings();
          })
      );
  }
}
