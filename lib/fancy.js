// ============================================================
//  Fancy Unicode fonts for WhatsApp messages & console output.
//  Usage: import { bold, mono, smallCaps, script } from './fancy.js'
// ============================================================

const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const DIGITS = '0123456789';

function makeMapper(upper, lower, digits) {
    const map = new Map();
    const U = [...upper], L = [...lower], D = digits ? [...digits] : [];
    [...UPPER].forEach((c, i) => U[i] && map.set(c, U[i]));
    [...LOWER].forEach((c, i) => L[i] && map.set(c, L[i]));
    [...DIGITS].forEach((c, i) => D[i] && map.set(c, D[i]));
    return (text = '') => [...String(text)].map(ch => map.get(ch) || ch).join('');
}

// 𝗕𝗼𝗹𝗱 𝗦𝗮𝗻𝘀
export const bold = makeMapper(
    '𝗔𝗕𝗖𝗗𝗘𝗙𝗚𝗛𝗜𝗝𝗞𝗟𝗠𝗡𝗢𝗣𝗤𝗥𝗦𝗧𝗨𝗩𝗪𝗫𝗬𝗭',
    '𝗮𝗯𝗰𝗱𝗲𝗳𝗴𝗵𝗶𝗷𝗸𝗹𝗺𝗻𝗼𝗽𝗾𝗿𝘀𝘁𝘂𝘃𝘄𝘅𝘆𝘇',
    '𝟬𝟭𝟮𝟯𝟰𝟱𝟲𝟳𝟴𝟵'
);

// 𝘽𝙤𝙡𝙙 𝙄𝙩𝙖𝙡𝙞𝙘
export const boldItalic = makeMapper(
    '𝘼𝘽𝘾𝘿𝙀𝙁𝙂𝙃𝙄𝙅𝙆𝙇𝙈𝙉𝙊𝙋𝙌𝙍𝙎𝙏𝙐𝙑𝙒𝙓𝙔𝙕',
    '𝙖𝙗𝙘𝙙𝙚𝙛𝙜𝙝𝙞𝙟𝙠𝙡𝙢𝙣𝙤𝙥𝙦𝙧𝙨𝙩𝙪𝙫𝙬𝙭𝙮𝙯',
    '𝟬𝟭𝟮𝟯𝟰𝟱𝟲𝟳𝟴𝟵'
);

// 𝚖𝚘𝚗𝚘𝚜𝚙𝚊𝚌𝚎
export const mono = makeMapper(
    '𝙰𝙱𝙲𝙳𝙴𝙵𝙶𝙷𝙸𝙹𝙺𝙻𝙼𝙽𝙾𝙿𝚀𝚁𝚂𝚃𝚄𝚅𝚆𝚇𝚈𝚉',
    '𝚊𝚋𝚌𝚍𝚎𝚏𝚐𝚑𝚒𝚓𝚔𝚕𝚖𝚗𝚘𝚙𝚚𝚛𝚜𝚝𝚞𝚟𝚠𝚡𝚢𝚣',
    '𝟶𝟷𝟸𝟹𝟺𝟻𝟼𝟽𝟾𝟿'
);

// 𝓢𝓬𝓻𝓲𝓹𝓽
export const script = makeMapper(
    '𝓐𝓑𝓒𝓓𝓔𝓕𝓖𝓗𝓘𝓙𝓚𝓛𝓜𝓝𝓞𝓟𝓠𝓡𝓢𝓣𝓤𝓥𝓦𝓧𝓨𝓩',
    '𝓪𝓫𝓬𝓭𝓮𝓯𝓰𝓱𝓲𝓳𝓴𝓵𝓶𝓷𝓸𝓹𝓺𝓻𝓼𝓽𝓾𝓿𝔀𝔁𝔂𝔃'
);

// ꜱᴍᴀʟʟ ᴄᴀᴘꜱ
const SMALL = { a:'ᴀ',b:'ʙ',c:'ᴄ',d:'ᴅ',e:'ᴇ',f:'ꜰ',g:'ɢ',h:'ʜ',i:'ɪ',j:'ᴊ',k:'ᴋ',l:'ʟ',m:'ᴍ',n:'ɴ',o:'ᴏ',p:'ᴘ',q:'ǫ',r:'ʀ',s:'ꜱ',t:'ᴛ',u:'ᴜ',v:'ᴠ',w:'ᴡ',x:'x',y:'ʏ',z:'ᴢ' };
export const smallCaps = (text = '') => [...String(text)].map(ch => SMALL[ch.toLowerCase()] || ch).join('');

// Pretty title line, e.g. ━━〔 𝗜𝗡𝗧𝗜𝗠𝗜𝗗𝗔𝗧𝗢𝗥 𝗠𝗗 〕━━
export const title = (text) => `━━〔 ${bold(String(text).toUpperCase())} 〕━━`;
