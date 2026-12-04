
export default async function handler(req, res) {
    if (req.method !== "POST") {
        return res.status(405).json({
            error: "Method not allowed"
        });
    }

    try {
        const { name, paragraph } = req.body || {};

        // Validate input types
        if (
            typeof name !== "string" ||
            typeof paragraph !== "string"
        ) {
            return res.status(400).json({
                error: "Invalid input"
            });
        }

        const cleanName = name.trim();
        const cleanParagraph = paragraph.trim();

        // Count words
        const words = cleanParagraph
            ? cleanParagraph.split(/\s+/)
            : [];

        // Validate submission
        if (
            !cleanName ||
            cleanName.length > 100 ||
            words.length < 1 ||
            words.length > 15 ||
            cleanParagraph.length > 2000
        ) {
            return res.status(400).json({
                error: "Please enter a name and a paragraph of 1–15 words."
            });
        }

        // Environment variables
        const token = process.env.BOT_TOKEN;
        const chatId = process.env.CHAT_ID;

        if (!token || !chatId) {
            return res.status(500).json({
                error: "Server not configured"
            });
        }

        // Send to Telegram
        const telegram = await fetch(
            `https://api.telegram.org/bot${token}/sendMessage`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    chat_id: chatId,
                    text:
                        `📝 NEW SUBMISSION\n\n` +
                        `👤 Name: ${cleanName}\n` +
                        `📄 Paragraph: ${cleanParagraph}\n` +
                        `🔢 Words: ${words.length}/15`
                })
            }
        );

        const result = await telegram.json();

        if (!telegram.ok || !result.ok) {
            throw new Error("Telegram delivery failed");
        }

        return res.status(200).json({
            success: true,
            message: "Submission received successfully!"
        });

    } catch (error) {
        console.error("Submission error:", error);

        return res.status(500).json({
            error: "Submission failed"
        });
    }
}
