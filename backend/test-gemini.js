const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

async function testGemini() {
    const apiKey = process.env.GEMINI_API_KEY;
    console.log('Testing API Key:', apiKey ? 'Present' : 'Missing');
    console.log('Key (first 5 chars):', apiKey?.substring(0, 5));

    try {
        const genAI = new GoogleGenerativeAI(apiKey);
        // Try to use direct REST API to list models because SDK might mask the error
        const fetch = require('node-fetch'); // You might need to install this or use built-in fetch in Node 18+

        // Node.js 18+ has native fetch, so we can use it directly if available, otherwise fallback
        const fetchFn = global.fetch || require('node-fetch');

        const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;

        console.log('\nListing available models via REST API...');
        try {
            const response = await fetchFn(url);
            const data = await response.json();

            if (data.error) {
                console.error('API Error:', data.error);
            } else if (data.models) {
                console.log('Available Models:');
                data.models.forEach(m => console.log(`- ${m.name.replace('models/', '')}`));
            } else {
                console.log('No models found or unexpected response:', data);
            }
        } catch (err) {
            console.error('Fetch error:', err.message);
        }
        const modelsToTest = ["gemini-2.5-flash", "gemini-flash-latest", "gemini-1.5-flash-001"];

        for (const modelName of modelsToTest) {
            console.log(`\nTesting model: ${modelName}...`);
            try {
                const model = genAI.getGenerativeModel({ model: modelName });
                const result = await model.generateContent("Hello, are you working?");
                const response = await result.response;
                console.log(`✅ Success with ${modelName}!`);
                console.log('Response:', response.text());
                break; // Stop after first success
            } catch (error) {
                console.log(`❌ Failed with ${modelName}:`, error.message.split('\n')[0]);
                if (error.message.includes('429')) console.log('(Quota exceeded)');
            }
        }
    } catch (error) {
        console.error('Error with gemini-1.5-flash:', error.message);

        // Try listing models (if possible, though the SDK doesn't always expose this easily without a valid client)
        console.log('Full error:', error);
    }
}

testGemini();
