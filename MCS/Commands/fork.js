
'use strict';

module.exports = {
    config: {
        name: "fork",
        aliases: ["repo", "source", "github"],
        version: "1.0.0",
        credit: "SAJU_ISLAM",
        prefix: true,
        role: 0,
        cooldown: 5,
        description: "Dark Horror Bot Information",
        category: "INFO",
        usages: "fork"
    },

    onStartBadol: async (api, event) => {
        const videoLink = "https://files.catbox.moe/uf2j1w.mp4";

        const message = `╔════════════════════════════╗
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

        try {
            api.sendMessage(
                message,
                event.threadID,
                (err) => {
                    if (err) {
                        console.error("[FORK] Message error:", err);
                        return;
                    }

                    api.sendMessage(
                        videoLink,
                        event.threadID,
                        (videoErr) => {
                            if (videoErr) {
                                console.error("[FORK] Video error:", videoErr);
                            }
                        }
                    );
                },
                event.messageID
            );
        } catch (error) {
            console.error("[FORK ERROR]", error);

            return api.sendMessage(
                "❌ Bot information পাঠানো যায়নি।",
                event.threadID,
                event.messageID
            );
        }
    }
};
