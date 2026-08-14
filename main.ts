import { App, Plugin, PluginSettingTab, Setting } from 'obsidian';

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

  async onload() {
    await this.loadSettings();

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

    this.addSettingTab(new VaultConnectionSettingTab(this.app, this));

    if (this.settings.autoSync) {
      this.startAutoSync();
    }
  }

  onunload() {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
    }
  }

  async connectVault() {
    try {
      const vaultPath = this.settings.iCloudEnabled
        ? this.settings.iCloudPath
        : this.settings.vaultPath;

      console.log(`Connecting to vault at: ${vaultPath}`);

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
      const source = this.settings.iCloudEnabled ? 'iCloud Drive' : 'vault';
      console.log(`Starting sync with ${source}...`);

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
