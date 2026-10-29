const DEV_NUMBER = (process.env.DEV_NUMBER || '27845933163').replace(/[^0-9]/g, '');

export default {
  name: 'owner',
  alias: ['dev', 'developer'],
  description: 'Show the Intimidator MD developer contact.',
  async execute(sock, msg) {
    const chatId = msg.key.remoteJid;
    const vcard =
      'BEGIN:VCARD\n' +
      'VERSION:3.0\n' +
      'FN:Intimidator MD Developer\n' +
      'ORG:Intimidator MD;Development\n' +
      `TEL;type=CELL;type=VOICE;waid=${DEV_NUMBER}:+${DEV_NUMBER}\n` +
      'END:VCARD';

    await sock.sendMessage(chatId, {
      contacts: {
        displayName: 'Intimidator MD Developer',
        contacts: [{ vcard }]
      }
    }, { quoted: msg });
  }
};
