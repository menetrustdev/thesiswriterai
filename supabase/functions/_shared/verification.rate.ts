
export class RateLimitService {
    constructor(private supabase: any) { }

    async checkRateLimit(email: string, eventType: string, limit: number, windowSeconds: number): Promise<boolean> {
        const timeWindow = new Date(Date.now() - windowSeconds * 1000).toISOString();

        const { count, error } = await this.supabase
            .from('verification_audit_logs')
            .select('*', { count: 'exact', head: true })
            .eq('email', email)
            .eq('event_type', eventType)
            .gte('created_at', timeWindow);

        if (error) {
            console.error('Rate limit check failed:', error);
            return false; // Fail closed if we can't check
        }

        return (count || 0) < limit;
    }

    async canSendCode(email: string): Promise<boolean> {
        // Max 3 sends per 10 minutes
        return this.checkRateLimit(email, 'send_code', 3, 600);
    }

    async canResendCode(email: string): Promise<boolean> {
        // Max 1 resend per 60 seconds
        return this.checkRateLimit(email, 'resend_code', 1, 60);
    }

    async canAttemptVerify(email: string): Promise<boolean> {
        // Max 5 attempts per 15 minutes
        return this.checkRateLimit(email, 'verify_failure', 5, 900);
    }
}
