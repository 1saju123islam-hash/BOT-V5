const fs = require('fs');
const path = require('path');

const SEND_VIDEO = true;
const VIDEOS = [
  'https://i.imgur.com/ecXDl4n.mp4',
  'https://i.imgur.com/3RN6ojn.mp4',
  'https://i.imgur.com/rkcppUj.mp4'
];

const CACHE_DIR = path.join(__dirname, '..', 'cache');
const MAX_BYTES = 25 * 1024 * 1024;

const CATEGORY_ICONS = {
  admin: '⚙️',
  ai: '🧠',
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
  owner: '🏆',
  system: '🕸️',
  other: '🌀'
};

const COMMAND_ICONS = {
  help: '📜',
  owner: '👑',
  admin: '🛡️',
  kick: '🔨',
  prefix: '⚡',
  download: '📥',
  weather: '🌩️'
};

const normalize = value =>
  String(value || '').trim().toLowerCase().replace(/\.js$/i, '');

function getCommands() {
  const client = global.client || global.GoatBot;
  const commands = client && client.commands;

  if (commands instanceof Map) return [...commands.values()];
  if (Array.isArray(commands)) return commands;

  return [];
}

function getCommandPermission(command) {
  const cfg = command.config || {};

  return Number(
    cfg.hasPermssion ??
    cfg.hasPermission ??
    cfg.permission ??
    0
  );
}

function getCategory(command) {
  const cfg = command.config || {};

  return String(
    cfg.commandCategory ||
    cfg.category ||
    'Other'
  );
}

function videoFile(index) {
  return path.join(CACHE_DIR, `help_video_${index}.mp4`);
}

async function downloadVideo(index) {
  const file = videoFile(index);
  const temp = `${file}.tmp`;

  const response = await fetch(VIDEOS[index], {
    headers: { 'User-Agent': 'Mozilla/5.0' },
    signal: AbortSignal.timeout(30000)
  });

  if (!response.ok) throw new Error(`HTTP ${response.status}`);

  const declaredSize = Number(response.headers.get('content-length')) || 0;

  if (declaredSize > MAX_BYTES) {
    throw new Error('Video too large');
  }

  const buffer = Buffer.from(await response.arrayBuffer());

  if (!buffer.length || buffer.length > MAX_BYTES) {
    throw new Error('Invalid video size');
  }

  fs.mkdirSync(CACHE_DIR, { recursive: true });
  fs.writeFileSync(temp, buffer);
  fs.renameSync(temp, file);

  return file;
}

async function pickVideo() {
  if (!SEND_VIDEO || !VIDEOS.length) return null;

  try {
    fs.mkdirSync(CACHE_DIR, { recursive: true });

    const cached = VIDEOS
      .map((_, index) => index)
      .filter(index => {
        const file = videoFile(index);
        return fs.existsSync(file) && fs.statSync(file).size > 0;
      });

    if (cached.length) {
      const index = cached[Math.floor(Math.random() * cached.length)];
      return videoFile(index);
    }

    const index = Math.floor(Math.random() * VIDEOS.length);
    return await downloadVideo(index);
  } catch (error) {
    console.log('[HELP VIDEO]', error.message);
    return null;
  }
}

function buildHeader(total, categories, prefix, page, pages) {
  return [
    '┏━━━━━━━━━━━━━━━━━━━━━━━━━━┓',
    '┃ ☠️ 𓆩 💀 𝐒𝐀𝐉𝐔-𝐇𝐑𝐑𝐑-𝐁𝐎𝐓 💀 𓆪 ☠️',
    '┃ 🕯️ 𝐓𝐇𝐄 𝐂𝐇𝐀𝐌𝐁𝐄𝐑 𝐎𝐅 𝐂𝐎𝐌𝐌𝐀𝐍𝐃𝐒',
    '┣━━━━━━━━━━━━━━━━━━━━━━━━━━┫',
    `┃ 🩸 COMMANDS    ⟢ ${total}`,
    `┃ 👁️ CATEGORIES  ⟢ ${categories}`,
    `┃ ⚡ PREFIX      ⟢ ${prefix}`,
    `┃ 📜 PAGE        ⟢ ${page}/${pages}`,
    '┗━━━━━━━━━━━━━━━━━━━━━━━━━━┛'
  ].join('\n');
}

function buildFooter(prefix) {
  return [
    '',
    '┏━━━━━━━━━━━━━━━━━━━━━━━━━━┓',
    `┃ 🩸 ${prefix}help ⤷ Menu`,
    `┃ 👁️ ${prefix}help owner ⤷ Details`,
    `┃ 📜 ${prefix}help 2 ⤷ Next page`,
    '┃ ☠️ STAY ALIVE... IF YOU CAN',
    '┗━━━━━━━━━━━━━━━━━━━━━━━━━━┛'
  ].join('\n');
}

function buildDetails(cfg, prefix) {
  const name = cfg.name || 'Unknown';
  const aliases = Array.isArray(cfg.aliases)
    ? cfg.aliases.join(', ')
    : 'নেই';

  const usage = String(cfg.usage || `${prefix}${name}`)
    .replace(/\{prefix\}|\{pn\}/g, prefix)
    .replace(/\{name\}/g, name);

  return [
    '┏━━━━━━━━━━━━━━━━━━━━━━━━━━┓',
    '┃ ☠️ 𓆩 💀 COMMAND DETAILS 💀 𓆪',
    '┣━━━━━━━━━━━━━━━━━━━━━━━━━━┫',
    `┃ 🏷️ নাম: ${name}`,
    `┃ 📦 ভার্সন: ${cfg.version || 'N/A'}`,
    `┃ 👑 লেখক: ${cfg.author || 'অজানা'}`,
    `┃ 🗂️ ক্যাটাগরি: ${getCategory({ config: cfg })}`,
    `┃ 🔗 Alias: ${aliases}`,
    `┃ ⏳ Cooldown: ${cfg.cooldowns || cfg.cooldown || 0}`,
    '┣━━━━━━━━━━━━━━━━━━━━━━━━━━┫',
    `┃ 📝 ${cfg.description || 'বর্ণনা নেই'}`,
    `┃ 📜 ব্যবহার: ${usage}`,
    '┗━━━━━━━━━━━━━━━━━━━━━━━━━━┛'
  ].join('\n');
}

function paginate(categories, budget) {
  const pages = [];
  let current = '';

  for (const category of Object.keys(categories).sort()) {
    const names = categories[category].slice().sort();
    const icon = CATEGORY_ICONS[category.toLowerCase()] || '🕷️';

    let section = `\n\n╭─⫷ ${icon} ${category.toUpperCase()} ⌗ ${names.length} ⫸\n`;

    for (let i = 0; i < names.length; i += 2) {
      const first = names[i];
      const second = names[i + 1];

      const firstIcon = COMMAND_ICONS[first.toLowerCase()] || '🕷️';
      const secondIcon = second
        ? COMMAND_ICONS[second.toLowerCase()] || '🕷️'
        : '';

      const row =
        `┊ ${firstIcon} ${first}` +
        (second ? ` ⟡ ${secondIcon} ${second}` : '') +
        '\n';

      if (current && current.length + section.length + row.length > budget) {
        pages.push(current);
        current = '';
      }

      if (section.length + row.length > budget) {
        section = '';
      }

      if (!current && section) current += section;

      if (current && current.length + row.length > budget) {
        pages.push(current);
        current = section;
      }

      current += row;
      section = '';
    }
  }

  if (current) pages.push(current);

  return pages.length ? pages : ['\nকোনো কমান্ড পাওয়া যায়নি।'];
}

module.exports = {
  config: {
    name: 'help',
    aliases: ['menu', 'cmds'],
    version: '7.0.0',
    author: 'SAJU_ISLAM',
    cooldown: 3,
    hasPermssion: 0,
    commandCategory: 'info',
    category: 'info',
    description: 'Horror command menu',
    usage: '{prefix}help | {prefix}help 2 | {prefix}help <command>'
  },

  run: async function ({ api, event, args, permssion }) {
    try {
      const { threadID, messageID } = event;

      const config = global.config || {};
      const client = global.client || global.GoatBot;

      const prefix =
        config.PREFIX ||
        config.prefix ||
        '.';

      const maxLength =
        Number(config.safety?.maxMessageLength) || 2000;

      const commands = getCommands();

      if (!commands.length) {
        return api.sendMessage(
          '⚠️ কোনো কমান্ড পাওয়া যায়নি।',
          threadID,
          messageID
        );
      }

      // Permission অনুযায়ী কমান্ড দেখাবে
      const visible = commands.filter(command => {
        if (!command || !command.config || !command.config.name) {
          return false;
        }

        return getCommandPermission(command) <= Number(permssion || 0);
      });

      const first = String(args[0] || '').toLowerCase();

      // Command details
      if (first && first !== 'page' && !/^\d+$/.test(first)) {
        const target = normalize(first);

        const found = visible.find(command => {
          const cfg = command.config;

          return (
            normalize(cfg.name) === target ||
            (Array.isArray(cfg.aliases) &&
              cfg.aliases.some(alias => normalize(alias) === target))
          );
        });

        if (!found) {
          return api.sendMessage(
            `⚠️ "${args[0]}" নামে কোনো কমান্ড পাওয়া যায়নি।\n` +
            `📜 মেনু দেখতে ${prefix}help লিখো।`,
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

      // Category collection
      const categories = Object.create(null);

      for (const command of visible) {
        const category = getCategory(command);

        if (!categories[category]) {
          categories[category] = [];
        }

        categories[category].push(command.config.name);
      }

      const footer = buildFooter(prefix);
      const budget = Math.max(300, maxLength - 550);

      const pages = paginate(categories, budget);

      let page = 1;

      if (first === 'page') {
        page = parseInt(args[1], 10) || 1;
      } else if (/^\d+$/.test(first)) {
        page = parseInt(first, 10) || 1;
      }

      page = Math.max(1, Math.min(page, pages.length));

      const header = buildHeader(
        visible.length,
        Object.keys(categories).length,
        prefix,
        page,
        pages.length
      );

      const message =
        header +
        pages[page - 1] +
        footer;

      // Video optional; video fail হলেও menu যাবে
      const video = await pickVideo();

      if (!video) {
        return api.sendMessage(message, threadID, messageID);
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
        event.threadID,
        event.messageID
      );
    }
  }
};
