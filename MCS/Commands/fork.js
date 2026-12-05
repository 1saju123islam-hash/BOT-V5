module.exports = {
    config: {
        name: "fork",
        aliases: ["repo", "source", "github"],
        version: "1.0.0",
        author: "SAJU_ISLAM",
        countDown: 5,
        role: 0,
        shortDescription: "Dark Horror Bot Information",
        longDescription: "HRRR_BOT_S Horror Information System",
        category: "INFO",
        guide: "{pn}"
    },

    onStart: async function ({ api, event }) {
        const videoLink = "https://files.catbox.moe/uf2j1w.mp4";

        const message =
`╔════════════════════════════╗
       ☠️ 𝐖𝐄𝐋𝐂𝐎𝐌𝐄 𝐓𝐎 𝐇𝐄𝐋𝐋 ☠️
╚════════════════════════════╝

👹 𝐁𝐎𝐓 𝐍𝐀𝐌𝐄 : HRRR_BOT_S
🩸 𝐂𝐑𝐄𝐀𝐓𝐎𝐑 : SAJU_ISLAM
⚰️ 𝐒𝐓𝐘𝐋𝐄 : DARK HORROR

━━━━━━━━━━━━━━━━━━━━━━

𖤐 𝐄𝐍𝐓𝐄𝐑 𝐓𝐇𝐄 𝐃𝐀𝐑𝐊𝐍𝐄𝐒𝐒 𖤐

☠️ এই Bot শুধু একটি Bot নয়,
এটি অন্ধকার জগতের এক ভয়ংকর নাম!

🩸 𝐂𝐎𝐍𝐓𝐀𝐂𝐓:
📞 8801863098227

━━━━━━━━━━━━━━━━━━━━━━
      ⚰️ 𝐇𝐑𝐑𝐑_𝐁𝐎𝐓_𝐒 ⚰️`;

        return api.sendMessage(
            {
                body: message,
                attachment: null
            },
            event.threadID,
            event.messageID
        ).then(() => {
            if (videoLink !== "VIDEO_LINK_HERE") {
                return api.sendMessage(videoLink, event.threadID);
            }
        });
    }
};
