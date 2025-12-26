
export class EmailService {
    private resendApiKey: string;
    private fromEmail: string;

    constructor() {
        this.resendApiKey = Deno.env.get('RESEND_API_KEY') || '';
        this.fromEmail = Deno.env.get('RESEND_FROM_EMAIL') || 'onboarding@resend.dev';
    }

    async sendVerificationEmail(email: string, code: string) {
        if (!this.resendApiKey) {
            console.error('RESEND_API_KEY is not set');
            throw new Error('Email service non-functional');
        }

        const res = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.resendApiKey}`,
            },
            body: JSON.stringify({
                from: this.fromEmail,
                to: email,
                subject: 'Your Verification Code',
                html: `
          <div style="font-family: sans-serif; max-w: 600px; margin: 0 auto;">
            <h2>Verify your email</h2>
            <p>Your verification code is:</p>
            <h1 style="background: #f4f4f5; padding: 20px; text-align: center; letter-spacing: 10px; border-radius: 8px;">${code}</h1>
            <p>This code will expire in 10 minutes.</p>
            <p>If you didn't request this, purely ignore this email.</p>
          </div>
        `,
            }),
        });

        if (!res.ok) {
            const text = await res.text();
            console.error('Resend API Error:', text);
            throw new Error('Failed to send email');
        }

        return await res.json();
    }
}
