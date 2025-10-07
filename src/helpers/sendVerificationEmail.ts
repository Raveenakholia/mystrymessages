/** @format */

import { resend } from '@/lib/resend';
import VerificationEmail from '../../emails/VerificationEmail';
import { ApiResponse } from '@/types/ApiResponse';
export async function sendVerificationEmail(
  email: string,
  username: string,
  verifyCode: string
): Promise<ApiResponse> {
  try {
    //const emailHtml = render(VerificationEmail({ username, otp: verifyCode }));
    await resend.emails.send({
      from: 'onboarding@resend.dev',
      to: email,
      subject: 'Mystry Message |Verification Code',
      react: VerificationEmail({ username, otp: verifyCode }),
    });
    return { success: true, message: 'verification email send successfully' };
  } catch (emailError) {
    console.error('Error sending verification email:', emailError);
    const errorMessage =
      emailError instanceof Error
        ? emailError.message
        : typeof emailError === 'string'
          ? emailError
          : JSON.stringify(emailError);

    return {
      success: false,
      error: errorMessage,
      message: 'Error sending verification email',
    };
  }
}
