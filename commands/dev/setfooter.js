import { getGlobalSettings, setGlobalSetting } from '../../lib/settingsStore.js';

export default {
  name: 'setfooter',
  ownerOnly: true,
  devOnly: true,
  description: "Developer-only: change the footer line shown at the bottom of .menu. Usage: .setfooter <text>",
  async execute(sock, msg, args, prefix, ctx) {
    const chatId = msg.key.remoteJid;
    if (!ctx?.isDeveloper?.()) return sock.sendMessage(chatId, { text: '⛔ DEVELOPER LOCK — only the configured developer can change the footer.' }, { quoted: msg });
    const text = args.join(' ').trim();
    if (!text) {
      const settings = getGlobalSettings();
      return sock.sendMessage(chatId, { text: `ℹ️ Current menu footer: *${settings.menuFooter}*\nUsage: .setfooter <text>` }, { quoted: msg });
    }
    setGlobalSetting('menuFooter', text);
    await sock.sendMessage(chatId, { text: `✅ Menu footer set to: *${text}*` }, { quoted: msg });
  }
};
