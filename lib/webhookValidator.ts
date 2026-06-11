import twilio from 'twilio'

/**
 * Validates an incoming Twilio webhook request using the X-Twilio-Signature header.
 * Should be called at the top of every webhook route handler.
 *
 * Returns true if the signature is valid, false otherwise.
 * In non-production environments, validation is skipped and always returns true
 * to allow testing without a real Twilio signature.
 */
export function verifyTwilioSignature(
  signature: string,
  url: string,
  params: Record<string, string>
): boolean {
  if (process.env.NODE_ENV !== 'production') {
    return true
  }

  return twilio.validateRequest(
    process.env.TWILIO_AUTH_TOKEN!,
    signature,
    url,
    params
  )
}
