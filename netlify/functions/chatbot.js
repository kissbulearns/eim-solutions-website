// Netlify Function to handle chatbot messages with email via Resend
// Environment variables needed:
// - GEMINI_API_KEY: Your Gemini API key
// - RESEND_API_KEY: Your Resend API key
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

    // Handle preflight
    if (event.httpMethod === 'OPTIONS') {
        return { statusCode: 204, headers, body: '' };
    }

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
        const RESEND_API_KEY = process.env.RESEND_API_KEY;
        const CONTACT_EMAIL = process.env.CONTACT_EMAIL || 'kissbulearns@gmail.com';

        const timestamp = new Date().toISOString();
        const formattedDate = new Date().toLocaleString('en-US', {
            dateStyle: 'full',
            timeStyle: 'short'
        });

        // Send email via Resend
        let emailSent = false;
        if (RESEND_API_KEY) {
            try {
                const emailResponse = await fetch('https://api.resend.com/emails', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${RESEND_API_KEY}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        from: 'EIM Website <onboarding@resend.dev>',
                        to: CONTACT_EMAIL,
                        subject: `🤖 New Chat Message from ${email || 'Website Visitor'}`,
                        html: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <div style="background: linear-gradient(135deg, #00d4ff, #0099ff); padding: 20px; border-radius: 10px 10px 0 0;">
                  <h1 style="color: white; margin: 0; font-size: 24px;">💬 New Chatbot Message</h1>
                </div>
                <div style="background: #f9fafb; padding: 20px; border: 1px solid #e5e7eb;">
                  <p style="color: #6b7280; font-size: 14px; margin: 0 0 20px 0;">
                    Received on ${formattedDate}
                  </p>
                  
                  <div style="background: white; padding: 15px; border-radius: 8px; border-left: 4px solid #00d4ff; margin-bottom: 15px;">
                    <p style="margin: 0 0 5px 0; font-weight: bold; color: #374151;">From:</p>
                    <p style="margin: 0; color: #111827;">${email || 'Not provided'}</p>
                  </div>
                  
                  <div style="background: white; padding: 15px; border-radius: 8px; border-left: 4px solid #0099ff;">
                    <p style="margin: 0 0 5px 0; font-weight: bold; color: #374151;">Message:</p>
                    <p style="margin: 0; color: #111827; white-space: pre-wrap;">${message}</p>
                  </div>
                </div>
                <div style="background: #1f2937; padding: 15px; border-radius: 0 0 10px 10px; text-align: center;">
                  <p style="color: #9ca3af; margin: 0; font-size: 12px;">
                    This message was sent from EIM Solutions website chatbot
                  </p>
                </div>
              </div>
            `,
                        text: `New Chatbot Message\n\nFrom: ${email || 'Not provided'}\nTime: ${formattedDate}\n\nMessage:\n${message}`
                    }),
                });

                if (emailResponse.ok) {
                    emailSent = true;
                    console.log('Email sent successfully via Resend');
                } else {
                    const errorData = await emailResponse.json();
                    console.error('Resend error:', errorData);
                }
            } catch (emailError) {
                console.error('Email sending error:', emailError.message);
            }
        } else {
            console.log('RESEND_API_KEY not configured, skipping email');
        }

        // Log the submission
        console.log('Chatbot message received:', {
            email: email || 'Not provided',
            message: message,
            timestamp: timestamp,
            emailSent: emailSent
        });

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
                  
A user with email "${email}" sent this message: "${message}"

Respond politely in 1-2 sentences. Since the welcome already mentioned you're under development, just:
1. Confirm you've received their message
2. Let them know the team will reach out to them at their email
3. Thank them

Keep it professional, warm, and brief. Don't repeat that you're under development.`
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
            "Got it! ✅ Your message has been received and forwarded to our team. We'll reach out to you at the email provided. Thank you for your patience! 🙏";

        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({
                success: true,
                response: botResponse,
                emailSent: emailSent,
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
