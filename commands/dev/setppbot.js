export default {
  name: 'setppbot',
  alias: ['setpp'],
  ownerOnly: true,
  devOnly: true,
  description: "Set the bot's WhatsApp profile picture (developer only). Reply to an image.",
  async execute(sock, msg, args, prefix, ctx) {
    const chatId = msg.key.remoteJid;
    if (!ctx?.isDeveloper?.()) return sock.sendMessage(chatId, { text: '⛔ PROFILE PICTURE LOCKED — only the developer may change it.' }, { quoted: msg });
    const quoted = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    const imageMsg = quoted?.imageMessage || msg.message?.imageMessage;
    if (!imageMsg) return sock.sendMessage(chatId, { text: '❌ Reply to (or send with caption) an image to use as the profile picture.' }, { quoted: msg });
    try {
      const { downloadContentFromMessage } = await import('@whiskeysockets/baileys');
      const stream = await downloadContentFromMessage(imageMsg, 'image');
      const chunks = [];
      for await (const chunk of stream) chunks.push(chunk);
      const buffer = Buffer.concat(chunks);
      await sock.updateProfilePicture(sock.user.id, buffer);
      await sock.sendMessage(chatId, { text: '✅ Bot profile picture updated.' }, { quoted: msg });
    } catch (error) {
      await sock.sendMessage(chatId, { text: `❌ Failed to update picture: ${error.message}` }, { quoted: msg });
    }
  }
};
