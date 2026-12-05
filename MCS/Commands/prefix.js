
'use strict';

/**
 * ☠️ DARK PREFIX CONTROL
 * Framework: BADOL-BOT V5
 * Credit: MOHAMMAD BADOL
 */

const fs = require('fs');
const path = require('path');

const CONFIG_PATH = path.join(
  process.cwd(),
  'config.json'
);

const CACHE_DIR = path.join(
  process.cwd(),
  'cache'
);

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

const IMG_URL =
  'https://drive.google.com/uc?export=download&id=10q2CJtU8G3MGJ-xG4NONauam1FFov_6q';

const IMG_PATH = path.join(
  CACHE_DIR,
  'horror_prefix.png'
);

function readConfig() {
  try {
    return JSON.parse(
      fs.readFileSync(CONFIG_PATH, 'utf8')
    );
  } catch (error) {
    throw new Error(
      `Config read error: ${error.message}`
    );
  }
}

function isAdmin(senderID, config) {
  const admins = config.ADMIN_SYSTEM?.ADMINS || [];

  return admins.some(admin => {
    const id =
      typeof admin === 'object'
        ? admin.uid || admin.id || admin.userID
        : admin;

    return String(id) === String(senderID);
  });
}

async function getImage() {
  try {
    fs.mkdirSync(CACHE_DIR, {
      recursive: true
    });

    if (
      fs.existsSync(IMG_PATH) &&
      fs.statSync(IMG_PATH).size > 0
    ) {
      return IMG_PATH;
    }

    const response = await fetch(IMG_URL, {
      headers: {
        'User-Agent': 'Mozilla/5.0'
      },
      signal: AbortSignal.timeout(15000)
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const buffer = Buffer.from(
      await response.arrayBuffer()
    );

    if (
      !buffer.length ||
      buffer.length > MAX_IMAGE_BYTES
    ) {
      throw new Error('Invalid image size');
    }

    // Google Drive HTML response যেন ছবি হিসেবে না যায়
    const isImage =
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47;

    if (!isImage) {
      throw new Error(
        'Image URL did not return a PNG file'
      );
    }

    const tempPath = `${IMG_PATH}.tmp`;

    fs.writeFileSync(tempPath, buffer);
    fs.renameSync(tempPath, IMG_PATH);

    return IMG_PATH;

  } catch (error) {
    console.log(
      '[PREFIX IMAGE ERROR]',
      error.message
    );

    return null;
  }
}

function makeMenu(config) {
  const currentPrefix =
    config.BOT_INFO?.PREFIX || '/';

  const botName =
    config.BOT_INFO?.BOT_NAME || 'HRRR_BOT_S';

  return `╔══════════════════════════╗
       ☠️ 𝐃𝐀𝐑𝐊 𝐒𝐘𝐒𝐓𝐄𝐌 ☠️
╚══════════════════════════╝

        🩸 𝐇𝐎𝐑𝐑𝐎𝐑 𝐏𝐑𝐄𝐅𝐈𝐗 🩸

╭━━━━━━━━━━━━━━━━━━━━╮
┃ 👹 𝐁𝐎𝐓 : ${botName}
┃
┃ ☠️ 𝐏𝐑𝐄𝐅𝐈𝐗 : [ ${currentPrefix} ]
┃
┃ 💀 𝐂𝐎𝐌𝐌𝐀𝐍𝐃 : ${currentPrefix}help
┃
┃ 🩸 𝐂𝐑𝐄𝐀𝐓𝐎𝐑 : SAJU_ISLAM
╰━━━━━━━━━━━━━━━━━━━━╯

       𖤐 𝐖𝐄𝐋𝐂𝐎𝐌𝐄 𝐓𝐎 𝐇𝐄𝐋𝐋 𖤐

☠️ Change Prefix:
${currentPrefix}prefix set !

🩸 Your commands. Your darkness.
       ⚰️ 𝐇𝐑𝐑𝐑_𝐁𝐎𝐓_𝐒 ⚰️`;
}

module.exports = {
  config: {
    name: 'prefix',
    aliases: ['prefixinfo', 'pref'],
    version: '2.0.0',
    credit: 'MOHAMMAD BADOL',
    prefix: false,
    role: 0,
    cooldown: 3,
    description: 'Dark Prefix Information and Control',
    category: 'Information'
  },

  onStartBadol: async (api, event, args = []) => {
    const {
      threadID,
      messageID,
      senderID
    } = event;

    if (!threadID) return;

    try {
      const config = readConfig();

      const action = String(
        args[0] || ''
      ).toLowerCase();

      const currentPrefix =
        config.BOT_INFO?.PREFIX || '/';

      // PREFIX INFORMATION
      if (
        !['set', 'change'].includes(action)
      ) {
        const message = makeMenu(config);

        const image = await getImage();

        if (!image) {
          return api.sendMessage(
            message,
            threadID,
            messageID
          );
        }

        return api.sendMessage(
          {
            body: message,
            attachment: fs.createReadStream(image)
          },
          threadID,
          messageID
        );
      }

      // ADMIN PERMISSION
      if (!isAdmin(senderID, config)) {
        return api.sendMessage(
`╔══════════════════════════╗
       ⛔ 𝐀𝐂𝐂𝐄𝐒𝐒 𝐃𝐄𝐍𝐈𝐄𝐃
╚══════════════════════════╝

☠️ You are not authorized!

🩸 Only system administrators
can change the bot prefix.

⚰️ 𝐇𝐑𝐑𝐑_𝐁𝐎𝐓_𝐒`,
          threadID,
          messageID
        );
      }

      // NEW PREFIX
      const newPrefix = String(
        args[1] || ''
      ).trim();

      if (!newPrefix) {
        return api.sendMessage(
          `☠️ Missing Prefix!\n\nExample: ${currentPrefix}prefix set !`,
          threadID,
          messageID
        );
      }

      if (newPrefix.length > 3) {
        return api.sendMessage(
          '🩸 Prefix cannot be longer than 3 characters!',
          threadID,
          messageID
        );
      }

      if (/\s/.test(newPrefix)) {
        return api.sendMessage(
          '☠️ Prefix cannot contain spaces!',
          threadID,
          messageID
        );
      }

      if (/[a-zA-Z0-9]/.test(newPrefix)) {
        return api.sendMessage(
          '☠️ Prefix cannot contain English letters or numbers!',
          threadID,
          messageID
        );
      }

      if (!config.BOT_INFO) {
        config.BOT_INFO = {};
      }

      config.BOT_INFO.PREFIX = newPrefix;

      // CONFIG UPDATE
      try {
        const tempConfig = `${CONFIG_PATH}.tmp`;

        fs.writeFileSync(
          tempConfig,
          JSON.stringify(config, null, 4),
          'utf8'
        );

        fs.renameSync(
          tempConfig,
          CONFIG_PATH
        );

        if (
          typeof global.reloadConfig === 'function'
        ) {
          global.reloadConfig();
        }

        const successMessage =
`╔══════════════════════════╗
       🩸 𝐃𝐀𝐑𝐊 𝐔𝐏𝐃𝐀𝐓𝐄 🩸
╚══════════════════════════╝

       ☠️ 𝐏𝐑𝐄𝐅𝐈𝐗 𝐂𝐇𝐀𝐍𝐆𝐄𝐃 ☠️

╭━━━━━━━━━━━━━━━━━━━━╮
┃ 🩸 OLD : [ ${currentPrefix} ]
┃
┃ 💀 NEW : [ ${newPrefix} ]
┃
┃ 👹 STATUS : SUCCESS
╰━━━━━━━━━━━━━━━━━━━━╯

⚰️ New command:
${newPrefix}help

𖤐 DARKNESS HAS BEEN UPDATED 𖤐

       ☠️ HRRR_BOT_S ☠️`;

        return api.sendMessage(
          successMessage,
          threadID,
          messageID
        );

      } catch (error) {
        console.error(
          '[PREFIX SAVE ERROR]',
          error
        );

        return api.sendMessage(
          `☠️ SYSTEM ERROR\n\n${error.message}`,
          threadID,
          messageID
        );
      }

    } catch (error) {
      console.error(
        '[PREFIX COMMAND ERROR]',
        error
      );

      return api.sendMessage(
        `☠️ SYSTEM ERROR\n\n${error.message}`,
        threadID,
        messageID
      );
    }
  }
};
