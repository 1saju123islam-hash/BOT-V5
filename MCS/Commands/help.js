
'use strict';

/**
 * SAJU-HRRR-BOT / BADOL-BOT V5
 * Credit: MOHAMMAD BADOL
 */

const fs = require('fs');
const path = require('path');

const SEND_VIDEO = true;

const VIDEOS = [
  'https://i.imgur.com/ecXDl4n.mp4',
  'https://i.imgur.com/3RN6ojn.mp4',
  'https://i.imgur.com/rkcppUj.mp4'
];

const CACHE_DIR = path.join(process.cwd(), 'cache');
const MAX_BYTES = 25 * 1024 * 1024;

const CATEGORY_ICONS = {
  admin: '⚙️',
  'ai core': '🧠',
  'ai image': '🪄',
  anime: '👹',
  chat: '💬',
  config: '🔧',
  economy: '💰',
  fun: '🩸',
  game: '🎮',
  group: '🛡️',
  image: '🖼️',
  info: '🧿',
  information: '👑',
  media: '🎬',
  other: '🌀',
  owner: '🏆',
  system: '🕸️'
};

const COMMAND_ICONS = {
  bby: '👻',
  owner: '🕴️',
  help: '📜',
  admin: '🛡️',
  kick: '🔨',
  prefix: '⚡',
  download: '📥',
  weather: '🌩️'
};

const normalize = value =>
  String(value || '')
    .trim()
    .toLowerCase()
    .replace(/\.js$/i, '');

function readConfig() {
  try {
    return JSON.parse(
      fs.readFileSync(
        path.join(process.cwd(), 'config.json'),
        'utf8'
      )
    );
  } catch (error) {
    console.error('[HELP] Config error:', error.message);
    return {};
  }
}

function getCommandMap() {
  const commands = global.commands;

  if (commands instanceof Map) {
    return [...commands.values()];
  }

  if (Array.isArray(commands)) {
    return commands;
  }

  if (commands && typeof commands === 'object') {
    return Object.values(commands);
  }

  return [];
}

function commandName(command) {
  return command?.config?.name
    ? String(command.config.name)
    : '';
}

function getCategory(config) {
  return String(
    config.commandCategory ||
    config.category ||
    'Other'
  );
}

/* VIDEO CACHE */

function videoPath(index) {
  return path.join(
    CACHE_DIR,
    `help_video_${index}.mp4`
  );
}

async function downloadVideo(index) {
  if (typeof fetch !== 'function') {
    throw new Error('Node fetch unavailable');
  }

  fs.mkdirSync(CACHE_DIR, {
    recursive: true
  });

  const response = await fetch(VIDEOS[index], {
    headers: {
      'User-Agent': 'Mozilla/5.0'
    },
    signal: AbortSignal.timeout(35000)
  });

  if (!response.ok) {
    throw new Error(`Video HTTP ${response.status}`);
  }

  const declaredSize =
    Number(response.headers.get('content-length')) || 0;

  if (declaredSize > MAX_BYTES) {
    throw new Error('Video too large');
  }

  const buffer = Buffer.from(
    await response.arrayBuffer()
  );

  if (!buffer.length || buffer.length > MAX_BYTES) {
    throw new Error('Invalid video size');
  }

  const destination = videoPath(index);
  const temporary = `${destination}.tmp`;

  fs.writeFileSync(temporary, buffer);
  fs.renameSync(temporary, destination);

  return destination;
}

/*
 * প্রতিবার পরের ভিডিও নির্বাচন করবে।
 * সিরিয়াল cache ফাইলে থাকবে, তাই restart হলেও থাকবে।
 */
async function pickVideo() {
  if (!SEND_VIDEO || !VIDEOS.length) {
    return null;
  }

  try {
    fs.mkdirSync(CACHE_DIR, {
      recursive: true
    });

    const indexFile = path.join(
      CACHE_DIR,
      'help_video_index.txt'
    );

    let index = 0;

    if (fs.existsSync(indexFile)) {
      const saved = parseInt(
        fs.readFileSync(indexFile, 'utf8').trim(),
        10
      );

      if (Number.isInteger(saved) && saved >= 0) {
        index = saved % VIDEOS.length;
      }
    }

    const nextIndex = (index + 1) % VIDEOS.length;

    const tempIndex = `${indexFile}.tmp`;

    fs.writeFileSync(
      tempIndex,
      String(nextIndex)
    );

    fs.renameSync(tempIndex, indexFile);

    const cachedFile = videoPath(index);

    if (
      fs.existsSync(cachedFile) &&
      fs.statSync(cachedFile).size > 0
    ) {
      return cachedFile;
    }

    return await downloadVideo(index);

  } catch (error) {
    console.log(
      '[HELP] Video error:',
      error.message
    );

    return null;
  }
}

/* MENU HEADER */

function buildHeader(
  total,
  categoryCount,
  prefix,
  page,
  pages,
  botName
) {
  return [
    '┏━━━━━━━━━━━━━━━━━━━━━━━━━━┓',
    `┃ ☠️ 𓆩 💀 ${botName} 💀 𓆪 ☠️`,
    '┃ 🕯️ 𝐓𝐇𝐄 𝐂𝐇𝐀𝐌𝐁𝐄𝐑 𝐎𝐅 𝐂𝐎𝐌𝐌𝐀𝐍𝐃𝐒',
    '┣━━━━━━━━━━━━━━━━━━━━━━━━━━┫',
    `┃ 🩸 COMMANDS    ⟢ ${total}`,
    `┃ 👁️ CATEGORIES  ⟢ ${categoryCount}`,
    `┃ ⚡ PREFIX      ⟢ ${prefix}`,
    `┃ 📜 PAGE        ⟢ ${page}/${pages}`,
    '┗━━━━━━━━━━━━━━━━━━━━━━━━━━┛'
  ].join('\n');
}

function buildFooter(prefix) {
  return [
    '',
    '┏━━━━━━━━━━━━━━━━━━━━━━━━━━┓',
    `┃ 🩸 ${prefix}help ⤷ মেনু`,
    `┃ 👁️ ${prefix}help <কমান্ড> ⤷ বিস্তারিত`,
    `┃ 📜 ${prefix}help 2 ⤷ পরের পেজ`,
    '┃ ☠️ STAY ALIVE... IF YOU CAN',
    '┗━━━━━━━━━━━━━━━━━━━━━━━━━━┛'
  ].join('\n');
}

/* COMMAND PAGINATION */

function paginate(categories, budget) {
  const pages = [];
  let body = '';

  for (const category of Object.keys(categories).sort()) {
    const names = categories[category]
      .slice()
      .sort((a, b) => a.localeCompare(b));

    const icon =
      CATEGORY_ICONS[category.toLowerCase()] || '🕷️';

    let section =
      `\n\n╭─⫷ ${icon} ${category.toUpperCase()} ⌗ ${names.length} ⫸\n`;

    for (let i = 0; i < names.length; i += 2) {
      const a = names[i];
      const b = names[i + 1];

      const ia =
        COMMAND_ICONS[a.toLowerCase()] || '🕷️';

      const ib = b
        ? COMMAND_ICONS[b.toLowerCase()] || '🕷️'
        : '';

      const row =
        `┊ ${ia} ${a}` +
        (b ? ` ⟡ ${ib} ${b}` : '') +
        '\n';

      if (
        body &&
        body.length + section.length + row.length > budget
      ) {
        pages.push(body);
        body = '';
      }

      if (!body && section.length + row.length > budget) {
        section = '';
      }

      if (!body && section) {
        body = section;
      }

      if (body && body.length + row.length > budget) {
        pages.push(body);
        body = section;
      }

      body += row;
      section = '';
    }
  }

  if (body) {
    pages.push(body);
  }

  return pages.length
    ? pages
    : ['\nকোনো কমান্ড পাওয়া যায়নি।'];
}

/* COMMAND DETAILS */

function buildDetails(cfg, prefix) {
  const aliases =
    Array.isArray(cfg.aliases) && cfg.aliases.length
      ? cfg.aliases.join(', ')
      : 'নেই';

  const usage = String(
    cfg.usage || `${prefix}${cfg.name || 'command'}`
  )
    .replace(/\{prefix\}|\{pn\}/g, prefix)
    .replace(/\{name\}/g, cfg.name || 'command');

  return [
    '┏━━━━━━━━━━━━━━━━━━━━━━━━━━┓',
    '┃ ☠️ 𓆩 💀 COMMAND DETAILS 💀 𓆪',
    '┣━━━━━━━━━━━━━━━━━━━━━━━━━━┫',
    `┃ 🏷️ নাম: ${cfg.name || 'Unknown'}`,
    `┃ 📦 ভার্সন: ${cfg.version || 'N/A'}`,
    `┃ 👑 লেখক: ${cfg.credit || cfg.author || 'অজানা'}`,
    `┃ 🗂️ ক্যাটাগরি: ${getCategory(cfg)}`,
    `┃ 🔗 Alias: ${aliases}`,
    `┃ ⏳ Cooldown: ${cfg.cooldown || cfg.cooldowns || 0}`,
    '┣━━━━━━━━━━━━━━━━━━━━━━━━━━┫',
    `┃ 📝 ${cfg.description || 'বর্ণনা নেই'}`,
    `┃ 📜 ব্যবহার: ${usage}`,
    '┗━━━━━━━━━━━━━━━━━━━━━━━━━━┛'
  ].join('\n');
}

/* MAIN COMMAND */

module.exports = {
  config: {
    name: 'help',
    aliases: ['menu', 'cmds'],
    credit: 'MOHAMMAD BADOL',
    prefix: true,
    role: 0,
    cooldown: 3,
    description: 'Horror command menu with rotating videos'
  },

  onStartBadol: async (api, event, args = []) => {
    const threadID = event && event.threadID;
    const messageID = event && event.messageID;

    if (!threadID) return;

    try {
      const config = readConfig();

      const prefix = String(
        config.BOT_INFO?.PREFIX ||
        config.prefix ||
        '.'
      );

      const botName = String(
        config.BOT_INFO?.BOT_NAME ||
        config.botName ||
        'SAJU-HRRR-BOT'
      );

      const commands = getCommandMap()
        .filter(command => commandName(command));

      if (!commands.length) {
        return api.sendMessage(
          '⚠️ কোনো কমান্ড পাওয়া যায়নি।',
          threadID,
          messageID
        );
      }

      const first = String(
        args[0] || ''
      ).trim().toLowerCase();

      /* COMMAND DETAILS */

      if (
        first &&
        first !== 'page' &&
        !/^\d+$/.test(first)
      ) {
        const target = normalize(first);

        const found = commands.find(command => {
          const cfg = command.config;

          return (
            normalize(cfg.name) === target ||
            (
              Array.isArray(cfg.aliases) &&
              cfg.aliases.some(
                alias => normalize(alias) === target
              )
            )
          );
        });

        if (!found) {
          return api.sendMessage(
            `⚠️ "${args[0]}" নামে কোনো কমান্ড পাওয়া যায়নি।\n` +
            `📜 মেনু দেখতে: ${prefix}help`,
            threadID,
            messageID
          );
        }

        return api.sendMessage(
          buildDetails(found.config, prefix),
          threadID,
          messageID
        );
      }

      /* CATEGORY LIST */

      const categories = Object.create(null);

      for (const command of commands) {
        const category = getCategory(command.config);

        if (!categories[category]) {
          categories[category] = [];
        }

        categories[category].push(
          command.config.name
        );
      }

      const maxLength =
        Number(config.safety?.maxMessageLength) || 2000;

      const pages = paginate(
        categories,
        Math.max(350, maxLength - 600)
      );

      let page = 1;

      if (first === 'page') {
        page = parseInt(args[1], 10) || 1;
      } else if (/^\d+$/.test(first)) {
        page = parseInt(first, 10) || 1;
      }

      page = Math.max(
        1,
        Math.min(page, pages.length)
      );

      const message =
        buildHeader(
          commands.length,
          Object.keys(categories).length,
          prefix,
          page,
          pages.length,
          botName
        ) +
        pages[page - 1] +
        buildFooter(prefix);

      /* SEND MENU WITH NEXT VIDEO */

      const video = await pickVideo();

      if (!video) {
        return api.sendMessage(
          message,
          threadID,
          messageID
        );
      }

      return api.sendMessage(
        {
          body: message,
          attachment: fs.createReadStream(video)
        },
        threadID,
        messageID
      );

    } catch (error) {
      console.error('[HELP COMMAND ERROR]', error);

      return api.sendMessage(
        '❌ Help Menu চালাতে সমস্যা হয়েছে। Console log পরীক্ষা করো।',
        threadID,
        messageID
      );
    }
  }
};
