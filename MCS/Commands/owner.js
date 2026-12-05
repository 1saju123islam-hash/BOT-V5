'use strict';

/**
 * 💀 OWNER HORROR PROFILE
 * Framework: BADOL-BOT V5
 * Credit: MOHAMMAD BADOL
 */

const fs = require('fs');
const path = require('path');

const GIF_URL = 'https://i.imgur.com/BBdlyL3.gif';

const CACHE_DIR = path.join(__dirname, '..', 'cache');
const MAX_BYTES = 20 * 1024 * 1024;

const OWNER_TEXT = `☠️━━━〔 𝐎𝐖𝐍𝐄𝐑 𝐏𝐑𝐎𝐅𝐈𝐋𝐄 〕━━━☠️

  🩸 𓆩 💀 𝐒𝐀𝐉𝐔_𝐈𝐒𝐋𝐀𝐌 💀 𓆪 🩸
     𝐓𝐇𝐄 𝐃𝐀𝐑𝐊𝐍𝐄𝐒𝐒 𝐁𝐄𝐇𝐈𝐍𝐃

🕯️━━━━━━━━━━━━━━━━━━🕯️

👁️━━〔 𝐏𝐄𝐑𝐒𝐎𝐍𝐀𝐋 〕━━👁️

  🩸 𝐍𝐀𝐌𝐄        : SAJU ISLAM
  🩸 𝐔𝐒𝐄𝐑𝐍𝐀𝐌𝐄    : saju_islam
  🩸 𝐂𝐎𝐔𝐍𝐓𝐑𝐘     : BANGLADESH 🇧🇩
  🩸 𝐋𝐀𝐍𝐆𝐔𝐀𝐆𝐄    : BANGLA / ENGLISH
  🩸 𝐏𝐄𝐑𝐒𝐎𝐍𝐀𝐋𝐈𝐓𝐘 : CALM & DEADLY 🖤
  🩸 𝐌𝐈𝐍𝐃𝐒𝐄𝐓     : DREAM BIG ⚡

🦇━━〔 𝐃𝐄𝐕𝐄𝐋𝐎𝐏𝐄𝐑 〕━━🦇

  🕷️ 𝐃𝐄𝐕𝐄𝐋𝐎𝐏𝐄𝐑 𝐁𝐘 : 𝐒𝐀𝐉𝐔_𝐈𝐒𝐋𝐀𝐌 💻
  🕷️ 𝐅𝐑𝐀𝐌𝐄𝐖𝐎𝐑𝐊   : BADOL-BOT V5
  🕷️ 𝐂𝐑𝐄𝐃𝐈𝐓      : MOHAMMAD BADOL
  🕷️ 𝐒𝐊𝐈𝐋𝐋       : JAVASCRIPT
  🕷️ 𝐑𝐔𝐍𝐓𝐈𝐌𝐄     : NODE.JS
  🕷️ 𝐏𝐑𝐎𝐉𝐄𝐂𝐓     : SAJU-HRRR-BOT
  🕷️ 𝐇𝐎𝐒𝐓𝐈𝐍𝐆     : RENDER 🚀

⚰️━━〔 𝐂𝐎𝐍𝐓𝐀𝐂𝐓 〕━━⚰️

  📘 𝐅𝐀𝐂𝐄𝐁𝐎𝐎𝐊
  https://www.facebook.com/share/1JzvB27bM6/

  📱 𝐖𝐇𝐀𝐓𝐒𝐀𝐏𝐏
  https://wa.me/qr/VTLBHG2IKAZFG1

  ✈️ 𝐓𝐄𝐋𝐄𝐆𝐑𝐀𝐌
  https://t.me/Saju_404

  🔢 𝐈𝐌𝐎 𝐈𝐃
  imoid_sqj8aBi4n5

  📧 𝐄𝐌𝐀𝐈𝐋
  1saju123islam@gmail.com

🕯️━━〔 𝐌𝐘 𝐌𝐈𝐍𝐃𝐒𝐄𝐓 〕━━🕯️

  ❝ কথা কম, কাজ বেশি 🖇️
    অন্ধকারই আমার ঘর, ভয় আমার সঙ্গী 💀 ❞

     𓆩 𝐏𝐎𝐖𝐄𝐑𝐄𝐃 𝐁𝐘 𓆪
       𝐒𝐀𝐉𝐔_𝐈𝐒𝐋𝐀𝐌

   ☠️ 𝐒𝐓𝐀𝐘 𝐀𝐋𝐈𝐕𝐄... 𝐈𝐅 𝐘𝐎𝐔 𝐂𝐀𝐍 ☠️`;

async function getCached(url, fileName) {
  try {
    fs.mkdirSync(CACHE_DIR, { recursive: true });

    const file = path.join(CACHE_DIR, fileName);

    if (fs.existsSync(file) && fs.statSync(file).size > 0) {
      return file;
    }

    const response = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      signal: AbortSignal.timeout(20000)
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const buffer = Buffer.from(await response.arrayBuffer());

    if (!buffer.length || buffer.length > MAX_BYTES) {
      throw new Error('Invalid file size');
    }

    const tempFile = `${file}.tmp`;

    fs.writeFileSync(tempFile, buffer);
    fs.renameSync(tempFile, file);

    return file;
  } catch (error) {
    console.error('[OWNER] Media download failed:', error.message);
    return null;
  }
}

module.exports = {
  config: {
    name: 'owner',
    aliases: ['admin', 'creator', 'dev'],
    version: '8.1.0',
    credit: 'MOHAMMAD BADOL',
    prefix: true,
    role: 1,
    cooldown: 5,
    description: 'Owner horror profile card',
    category: 'Information',
    usage: '{prefix}owner'
  },

  onStartBadol: async (api, event, args = []) => {
    const threadID = event.threadID;
    const messageID = event.messageID;

    try {
      const media = await getCached(
        GIF_URL,
        'owner_horror.gif'
      );

      if (!media) {
        return api.sendMessage(
          OWNER_TEXT,
          threadID,
          messageID
        );
      }

      return api.sendMessage(
        {
          body: OWNER_TEXT,
          attachment: fs.createReadStream(media)
        },
        threadID,
        messageID
      );

    } catch (error) {
      console.error('[OWNER COMMAND ERROR]', error);

      return api.sendMessage(
        OWNER_TEXT,
        threadID,
        messageID
      );
    }
  }
};
