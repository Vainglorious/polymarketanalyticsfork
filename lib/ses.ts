import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';

const ses = new SESClient({
  region: process.env.AWS_SES_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!
  }
});

const FROM_EMAIL = process.env.SES_FROM_EMAIL || 'noreply@polymarketanalytics.com';

export async function sendOtpEmail(email: string, code: string) {
  const command = new SendEmailCommand({
    Source: FROM_EMAIL,
    Destination: { ToAddresses: [email] },
    Message: {
      Subject: { Data: `Your Polymarket Analytics login code: ${code}` },
      Body: {
        Html: {
          Data: `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 480px; margin: 0 auto; padding: 40px 20px;">
              <h2 style="color: #18181b; margin-bottom: 8px;">Sign in to Polymarket Analytics</h2>
              <p style="color: #71717a; font-size: 14px; margin-bottom: 24px;">Enter this code to complete your login:</p>
              <div style="background: #f4f4f5; border-radius: 8px; padding: 20px; text-align: center; margin-bottom: 24px;">
                <span style="font-size: 32px; font-weight: 700; letter-spacing: 6px; color: #18181b;">${code}</span>
              </div>
              <p style="color: #a1a1aa; font-size: 12px;">This code expires in 10 minutes. If you didn't request this, you can safely ignore this email.</p>
            </div>
          `
        },
        Text: {
          Data: `Your Polymarket Analytics login code is: ${code}\n\nThis code expires in 10 minutes.`
        }
      }
    }
  });

  await ses.send(command);
}
