export async function POST(req) {
    const { request } = await req.json();

    const prompt = `
Convert the user request into a MongoDB operation.

Collection: users

Allowed operations:
insertOne
updateOne
deleteOne
find

Return ONLY the MongoDB query.
Do NOT return JSON.
Do NOT explain anything.

be very strict about what to delete and what to update. If the user request is not clear, ask for clarification instead of making assumptions.

Example format:

{"db":"aitest", "collection":"users", "operation":"insertOne", "data": {"name": "John", "age": 30}}

you can change the data fields according to the user request

User request:
${request}
`;

    try {
        const ai = await fetch(
            "https://openrouter.ai/api/v1/chat/completions",
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    model: "arcee-ai/trinity-large-preview:free",
                    messages: [{ role: "user", content: prompt }],
                }),
            }
        );

        const data = await ai.json();


        const aiMessage = data.choices[0].message.content;
        let aiResponse;
        try {
            aiResponse = JSON.parse(aiMessage);
        } catch (e) {
            aiResponse = null;
        }
        console.log("Parsed AI response:", aiMessage);
        let query = aiMessage.trim();

        if (query.startsWith('"') && query.endsWith('"')) {
            query = JSON.parse(query);
        }

        return Response.json({query});

    } catch (error) {
        return Response.json({ error: error.message });
    }
}