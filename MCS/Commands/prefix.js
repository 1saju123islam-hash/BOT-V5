const fs = require("fs");
const path = require("path");
const axios = require("axios");

module.exports = {
    config: {
        name: "prefix",
        aliases: ["prefixinfo", "pref"],
        credit: "SAJU_ISLAM",
        prefix: false,
        role: 0,
        cooldown: 3,
        description: "☠️ HRRR_BOT_S Dark Prefix Control"
    },

    onStartBadol: async (api, event, args) => {
        const { threadID, messageID, senderID } = event;

        const CONFIG_PATH = path.join(process.cwd(), "config.json");
        const CACHE_DIR = path.join(process.cwd(), "cache");

        let config = {};

        try {
            config = JSON.parse(fs.readFileSync(CONFIG_PATH, "utf-8"));
        } catch (e) {
            return api.sendMessage(
                "☠️ [ SYSTEM ERROR ]\n\nThe dark configuration file could not be opened!",
                threadID,
                messageID
            );
        }

        const currentPrefix = config.BOT_INFO?.PREFIX || "/";
        const botName = config.BOT_INFO?.BOT_NAME || "HRRR_BOT_S";
        const ownerName = "SAJU_ISLAM";

        const imgURL = "https://drive.google.com/uc?export=download&id=10q2CJtU8G3MGJ-xG4NONauam1FFov_6q";

        const action = String(args[0] || "").toLowerCase();

        // ━━━━━━━━━ DARK PREFIX INFORMATION ━━━━━━━━━

        if (!["set", "change"].includes(action)) {
            const msg =
`╔══════════════════════════╗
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
┃ 🩸 𝐂𝐑𝐄𝐀𝐓𝐎𝐑 : ${ownerName}
╰━━━━━━━━━━━━━━━━━━━━╯

       𖤐 𝐖𝐄𝐋𝐂𝐎𝐌𝐄 𝐓𝐎 𝐇𝐄𝐋𝐋 𖤐

☠️ Change Prefix:
${currentPrefix}prefix set !

🩸 Your commands. Your darkness.
       ⚰️ 𝐇𝐑𝐑𝐑_𝐁𝐎𝐓_𝐒 ⚰️`;

            const imgPath = path.join(
                CACHE_DIR,
                `horror_prefix_${Date.now()}.png`
            );

            try {
                if (!fs.existsSync(CACHE_DIR)) {
                    fs.mkdirSync(CACHE_DIR, { recursive: true });
                }

                const response = await axios.get(imgURL, {
                    responseType: "arraybuffer",
                    timeout: 7000
                });

                fs.writeFileSync(imgPath, Buffer.from(response.data));

                return api.sendMessage(
                    {
                        body: msg,
                        attachment: fs.createReadStream(imgPath)
                    },
                    threadID,
                    () => {
                        try {
                            if (fs.existsSync(imgPath)) {
                                fs.unlinkSync(imgPath);
                            }
                        } catch (e) {}
                    },
                    messageID
                );

            } catch (err) {
                return api.sendMessage(msg, threadID, messageID);
            }
        }

        // ━━━━━━━━━ ADMIN PERMISSION ━━━━━━━━━

        if (["set", "change"].includes(action)) {
            const admins = config.ADMIN_SYSTEM?.ADMINS || [];
            const isAdmin = admins.map(String).includes(String(senderID));

            if (!isAdmin) {
                return api.sendMessage(
`╔══════════════════════════╗
       ⛔ 𝐀𝐂𝐂𝐄𝐒𝐒 𝐃𝐄𝐍𝐈𝐄𝐃
╚══════════════════════════╝

☠️ You are not authorized!

🩸 Only the dark system administrators
can change the bot prefix.

⚰️ 𝐇𝐑𝐑𝐑_𝐁𝐎𝐓_𝐒`,
                    threadID,
                    messageID
                );
            }

            const newPrefix = args[1];

            if (!newPrefix) {
                return api.sendMessage(
                    `☠️ Missing Prefix!\n\nExample: ${currentPrefix}prefix set !`,
                    threadID,
                    messageID
                );
            }

            if (newPrefix.length > 3) {
                return api.sendMessage(
                    "🩸 Prefix cannot be longer than 3 characters!",
                    threadID,
                    messageID
                );
            }

            if (/\s/.test(newPrefix)) {
                return api.sendMessage(
                    "☠️ Prefix cannot contain spaces!",
                    threadID,
                    messageID
                );
            }

            if (!config.BOT_INFO) {
                config.BOT_INFO = {};
            }

            config.BOT_INFO.PREFIX = newPrefix;

            try {
                fs.writeFileSync(
                    CONFIG_PATH,
                    JSON.stringify(config, null, 4),
                    "utf-8"
                );

                if (typeof global.reloadConfig === "function") {
                    global.reloadConfig();
                }

                const successMsg =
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
                    successMsg,
                    threadID,
                    messageID
                );

            } catch (err) {
                return api.sendMessage(
                    `☠️ SYSTEM ERROR\n\n${err.message}`,
                    threadID,
                    messageID
                );
            }
        }
    }
};
