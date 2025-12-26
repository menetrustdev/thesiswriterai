import { createClient } from "jsr:@supabase/supabase-js@2";

export type VerificationEventType =
    | 'send_code'
    | 'resend_code'
    | 'verify_attempt'
    | 'verify_success'
    | 'verify_failure';

export class AuditService {
    constructor(private supabase: any) { }

    async log(
        email: string,
        eventType: VerificationEventType,
        metadata: any = {},
        userId?: string
    ) {
        try {
            await this.supabase.from('verification_audit_logs').insert({
                email,
                event_type: eventType,
                user_id: userId,
                metadata,
                ip_address: metadata.ip,
                user_agent: metadata.userAgent
            });
        } catch (error) {
            console.error('Audit log failed:', error);
            // Fail open: don't block auth flow if logging fails, but log to console
        }
    }
}
