import nodemailer from "nodemailer";
import { env } from "../config/env.js";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: env.emailUser,
    pass: env.emailPass
  }
});

const buildOtpHtml = (name, otp) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Verify your PlaceMux account</title>
</head>
<body style="margin:0;padding:0;background-color:#090d16;font-family:'Inter',system-ui,sans-serif;-webkit-font-smoothing:antialiased;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#090d16;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:540px;background-color:#0f172a;border-radius:24px;border:1px solid #1e293b;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,0.4);">
          
          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg, #022c22 0%, #064e3b 100%);padding:32px;border-bottom:1px solid #115e59;">
              <div style="font-size:24px;font-weight:900;color:#ffffff;letter-spacing:-0.5px;">PlaceMux</div>
              <div style="font-size:12px;color:#a7f3d0;font-weight:600;text-transform:uppercase;letter-spacing:1px;margin-top:4px;">Secure Skill Verification</div>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:40px 36px;background-color:#0f172a;">
              <h2 style="margin:0 0 16px;font-size:20px;font-weight:800;color:#ffffff;letter-spacing:-0.3px;">Email Verification</h2>
              <p style="margin:0 0 28px;font-size:15px;color:#94a3b8;line-height:1.6;font-weight:500;">
                Hi <strong>${name}</strong>, welcome to PlaceMux! Use the security OTP below to verify your email address and activate your account.
              </p>

              <!-- OTP Box -->
              <div style="background-color:#022c22;border:1px solid #047857;border-radius:16px;padding:32px;text-align:center;margin-bottom:28px;box-shadow:inset 0 2px 4px rgba(0,0,0,0.2);">
                <div style="font-size:12px;font-weight:700;color:#34d399;letter-spacing:1.5px;text-transform:uppercase;margin-bottom:12px;">Verification Code</div>
                <div style="font-size:48px;font-weight:900;letter-spacing:10px;color:#10b981;font-variant-numeric:tabular-nums;margin-left:10px;">${otp}</div>
                <div style="margin-top:16px;font-size:12px;color:#a7f3d0;font-weight:600;">⏱ Expires in <strong>5 minutes</strong></div>
              </div>

              <p style="margin:0;font-size:13px;color:#64748b;line-height:1.6;">
                If you did not register for a PlaceMux account, you can safely ignore this email. This link and code will deactivate automatically.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#090d16;padding:24px 36px;text-align:center;border-top:1px solid #1e293b;">
              <div style="font-size:11px;color:#475569;font-weight:500;">© ${new Date().getFullYear()} PlaceMux Inc · Adaptive Skill Assessment Suite.</div>
              <div style="font-size:11px;color:#475569;margin-top:4px;">Do not reply to this automated security message.</div>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

const buildResetOtpHtml = (name, otp) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Reset your PlaceMux password</title>
</head>
<body style="margin:0;padding:0;background-color:#090d16;font-family:'Inter',system-ui,sans-serif;-webkit-font-smoothing:antialiased;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#090d16;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:540px;background-color:#0f172a;border-radius:24px;border:1px solid #1e293b;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,0.4);">
          
          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg, #1e1b4b 0%, #311005 100%);padding:32px;border-bottom:1px solid #3730a3;">
              <div style="font-size:24px;font-weight:900;color:#ffffff;letter-spacing:-0.5px;">PlaceMux</div>
              <div style="font-size:12px;color:#c7d2fe;font-weight:600;text-transform:uppercase;letter-spacing:1px;margin-top:4px;">Security & Credentials Manager</div>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:40px 36px;background-color:#0f172a;">
              <h2 style="margin:0 0 16px;font-size:20px;font-weight:800;color:#ffffff;letter-spacing:-0.3px;">Reset Password Request</h2>
              <p style="margin:0 0 28px;font-size:15px;color:#94a3b8;line-height:1.6;font-weight:500;">
                Hi <strong>${name}</strong>, we received a request to reset your PlaceMux account password. Use the security code below to complete the setup.
              </p>

              <!-- OTP Box -->
              <div style="background-color:#1e1b4b;border:1px solid #4f46e5;border-radius:16px;padding:32px;text-align:center;margin-bottom:28px;box-shadow:inset 0 2px 4px rgba(0,0,0,0.2);">
                <div style="font-size:12px;font-weight:700;color:#818cf8;letter-spacing:1.5px;text-transform:uppercase;margin-bottom:12px;">Reset Security Code</div>
                <div style="font-size:48px;font-weight:900;letter-spacing:10px;color:#818cf8;font-variant-numeric:tabular-nums;margin-left:10px;">${otp}</div>
                <div style="margin-top:16px;font-size:12px;color:#c7d2fe;font-weight:600;">⏱ Expires in <strong>5 minutes</strong></div>
              </div>

              <p style="margin:0;font-size:13px;color:#64748b;line-height:1.6;">
                Never share this code. PlaceMux security and support officers will never ask for your passwords or OTP codes. If you didn't request a reset, you can safely ignore this.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#090d16;padding:24px 36px;text-align:center;border-top:1px solid #1e293b;">
              <div style="font-size:11px;color:#475569;font-weight:500;">© ${new Date().getFullYear()} PlaceMux Inc · Adaptive Skill Assessment Suite.</div>
              <div style="font-size:11px;color:#475569;margin-top:4px;">Do not reply to this automated security message.</div>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

export const sendOtpEmail = async (email, name, otp) => {
  await transporter.sendMail({
    from: `"PlaceMux" <${env.emailUser}>`,
    to: email,
    subject: "Your PlaceMux Verification Code",
    html: buildOtpHtml(name, otp)
  });
};

export const sendResetOtpEmail = async (email, name, otp) => {
  await transporter.sendMail({
    from: `"PlaceMux" <${env.emailUser}>`,
    to: email,
    subject: "Reset your PlaceMux password",
    html: buildResetOtpHtml(name, otp)
  });
};

const buildCredentialHtml = (name, organizationName, role, tempPassword) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Welcome to PlaceMux</title>
</head>
<body style="margin:0;padding:0;background-color:#090d16;font-family:'Inter',system-ui,sans-serif;-webkit-font-smoothing:antialiased;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#090d16;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:540px;background-color:#0f172a;border-radius:24px;border:1px solid #1e293b;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,0.4);">
          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%);padding:32px;border-bottom:1px solid #1e3a8a;">
              <div style="font-size:24px;font-weight:900;color:#ffffff;letter-spacing:-0.5px;">PlaceMux</div>
              <div style="font-size:12px;color:#bfdbfe;font-weight:600;text-transform:uppercase;letter-spacing:1px;margin-top:4px;">Organization Access Granted</div>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding:40px 36px;background-color:#0f172a;">
              <h2 style="margin:0 0 16px;font-size:20px;font-weight:800;color:#ffffff;letter-spacing:-0.3px;">Welcome, ${organizationName}!</h2>
              <p style="margin:0 0 28px;font-size:15px;color:#94a3b8;line-height:1.6;font-weight:500;">
                Hi <strong>${name}</strong>, your organization's request has been approved. You have been assigned the <strong>${role}</strong> role. Use the temporary password below to log in.
              </p>
              <!-- Credentials Box -->
              <div style="background-color:#172554;border:1px solid #1e40af;border-radius:16px;padding:32px;text-align:center;margin-bottom:28px;box-shadow:inset 0 2px 4px rgba(0,0,0,0.2);">
                <div style="font-size:12px;font-weight:700;color:#60a5fa;letter-spacing:1.5px;text-transform:uppercase;margin-bottom:12px;">Temporary Password</div>
                <div style="font-size:32px;font-weight:900;letter-spacing:4px;color:#93c5fd;font-variant-numeric:tabular-nums;margin-left:10px;">${tempPassword}</div>
                <div style="margin-top:16px;font-size:12px;color:#bfdbfe;font-weight:600;">⚠️ You will be forced to change this upon first login.</div>
              </div>
              <p style="margin:0;font-size:13px;color:#64748b;line-height:1.6;">
                Please log in at https://placemux.com/login and update your credentials immediately to secure your organization's portal.
              </p>
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="background-color:#090d16;padding:24px 36px;text-align:center;border-top:1px solid #1e293b;">
              <div style="font-size:11px;color:#475569;font-weight:500;">© ${new Date().getFullYear()} PlaceMux Inc.</div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

export const sendCredentialEmail = async (email, name, organizationName, role, tempPassword) => {
  await transporter.sendMail({
    from: `"PlaceMux Security" <${env.emailUser}>`,
    to: email,
    subject: "Your PlaceMux Organization Credentials",
    html: buildCredentialHtml(name, organizationName, role, tempPassword)
  });
};
