// Netlify Function to handle chatbot messages
// Environment variables needed:
// - GEMINI_API_KEY: Your Gemini API key
// - CONTACT_EMAIL: Email to send messages to

export async function handler(event) {
    // Only allow POST requests
    if (event.httpMethod !== 'POST') {
        return {
            statusCode: 405,
            body: JSON.stringify({ error: 'Method not allowed' })
        };
    }

    // CORS headers
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Content-Type': 'application/json'
    };

    try {
        const { message, email, name } = JSON.parse(event.body);

        if (!message) {
            return {
                statusCode: 400,
                headers,
                body: JSON.stringify({ error: 'Message is required' })
            };
        }

        // Get environment variables
        const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
        const CONTACT_EMAIL = process.env.CONTACT_EMAIL || 'kissbulearns@gmail.com';

        // Send email using Netlify's built-in email or a simple webhook
        // For production, you'd use SendGrid, Resend, or similar
        // For now, we'll log and use a webhook approach

        // Create a simple email notification via a webhook service
        // You can configure this in Netlify dashboard under Forms
        const timestamp = new Date().toISOString();
        const submissionData = {
            name: name || 'Website Visitor',
            email: email || 'Not provided',
            message: message,
            timestamp: timestamp,
            source: 'EIM Solutions Chatbot'
        };

        // Log the submission (visible in Netlify function logs)
        console.log('New chatbot message:', JSON.stringify(submissionData, null, 2));

        // Try to use Gemini API for a smart response (optional enhancement)
        let aiResponse = null;
        if (GEMINI_API_KEY) {
            try {
                const geminiResponse = await fetch(
                    `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`,
                    {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            contents: [{
                                parts: [{
                                    text: `You are a friendly assistant for EIM Solutions, an SAP consulting company. You are currently under development. 
                  
A user sent this message: "${message}"

Respond politely in 1-2 sentences, acknowledging their message and letting them know:
1. You're still under development
2. Their message has been forwarded to the concerned team
3. Someone will get back to them soon

Keep it professional, warm, and brief.`
                                }]
                            }]
                        })
                    }
                );

                if (geminiResponse.ok) {
                    const data = await geminiResponse.json();
                    aiResponse = data.candidates?.[0]?.content?.parts?.[0]?.text;
                }
            } catch (aiError) {
                console.log('Gemini API error (using fallback):', aiError.message);
            }
        }

        // Fallback response if Gemini fails or no API key
        const botResponse = aiResponse ||
            "Thank you for reaching out! I'm currently under development, but your message has been forwarded to our team. A representative will get back to you shortly. We appreciate your patience!";

        // Store the message (you can integrate with Supabase later)
        // For now, we'll use Netlify's form submissions

        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({
                success: true,
                response: botResponse,
                messageId: `msg_${Date.now()}`
            })
        };

    } catch (error) {
        console.error('Chatbot function error:', error);
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({
                error: 'Something went wrong',
                response: "I apologize, but I'm experiencing some technical difficulties. Please try again later or contact us directly through our website."
            })
        };
    }
}
