const TWILIO_TEST_NUMBER = '+15005550006'

export function assertSendable(number: string): void {
  if (process.env.NODE_ENV !== 'production') {
    const allowedNumbers = [
      TWILIO_TEST_NUMBER,
      process.env.DEV_ALLOWLIST_PHONE,
    ].filter(Boolean) as string[]

    if (!allowedNumbers.includes(number)) {
      throw new Error(
        `Phone guard blocked send to ${number}. Add to DEV_ALLOWLIST_PHONE or use the Twilio test number.`
      )
    }
  }
}
