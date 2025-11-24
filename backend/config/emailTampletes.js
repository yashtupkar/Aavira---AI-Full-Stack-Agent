const EMAIL_VERIFY_TEMPLATE = `
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml">
<head>
  <title>Verify Your Email - DevPlex</title>
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet" type="text/css">
  <style type="text/css">
    body {
      margin: 0;
      padding: 0;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Inter', 'SF Pro Display', Roboto, sans-serif;
      background: #F8F9FA;
      color: #1F2937;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }
    table, td {
      border-collapse: collapse;
    }
    .email-wrapper {
      width: 100%;
      padding: 48px 20px;
      background: #F8F9FA;
    }
    .container {
      width: 100%;
      max-width: 580px;
      margin: 0 auto;
      background-color: #FFFFFF;
      border-radius: 8px;
      overflow: hidden;
      border: 1px solid #E5E7EB;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
    }
    .logo-section {
      padding: 32px 40px 24px;
      text-align: left;
      background: #FFFFFF;
      border-bottom: 1px solid #E5E7EB;
    }
    .logo {
      max-width: 64px;
      height: auto;
      margin: 0;
      display: block;
      border-radius: 8px;
    }
    .header {
      padding: 32px 40px 24px;
      background: #FFFFFF;
    }
    .main-content {
      padding: 0 40px 32px;
      background: #FFFFFF;
    }
    .footer {
      padding: 24px 40px;
      background: #FAFBFC;
      text-align: left;
      font-size: 12px;
      color: #6B7280;
      border-top: 1px solid #E5E7EB;
    }
    .otp-container {
      background: #F9FAFB;
      padding: 24px;
      border-radius: 6px;
      margin: 24px 0;
      text-align: center;
      border: 1px solid #E5E7EB;
    }
    .otp-code {
      font-size: 32px;
      font-weight: 600;
      letter-spacing: 8px;
      color: #111827;
      padding: 20px 24px;
      font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
      background: #FFFFFF;
      border-radius: 6px;
      margin: 12px auto;
      display: inline-block;
      border: 1px solid #D1D5DB;
      min-width: 240px;
    }
    .email-highlight {
      background: #F9FAFB;
      padding: 12px 16px;
      border-radius: 6px;
      margin: 20px 0;
      font-weight: 500;
      color: #111827;
      text-align: center;
      border: 1px solid #E5E7EB;
      font-size: 14px;
    }
    .security-note {
      background: #FEF3C7;
      border-left: 3px solid #F59E0B;
      padding: 12px 16px;
      border-radius: 4px;
      margin: 20px 0;
      font-size: 12px;
      color: #92400E;
    }
    .footer-link {
      color: #4B5563;
      text-decoration: none;
      font-weight: 400;
    }
    .footer-link:hover {
      text-decoration: underline;
      color: #111827;
    }
    .divider {
      height: 1px;
      background: #E5E7EB;
      margin: 24px 0;
    }
    @media only screen and (max-width: 600px) {
      .email-wrapper {
        padding: 24px 12px;
      }
      .container {
        border-radius: 6px;
      }
      .logo-section, .header, .main-content, .footer {
        padding: 24px 20px;
      }
      .otp-code {
        font-size: 28px;
        letter-spacing: 6px;
        padding: 16px 20px;
        min-width: 200px;
      }
    }
  </style>
</head>
<body>
  <table width="100%" cellspacing="0" cellpadding="0" border="0" class="email-wrapper">
    <tbody>
      <tr>
        <td valign="top" align="center">
          <table class="container" width="600" cellspacing="0" cellpadding="0" border="0">
            <tbody>
              <!-- Logo Section -->
              <tr>
                <td class="logo-section">
                  <img src="https://devplex.in/assets/DevplexLogo.png" alt="DevPlex Logo" class="logo" />
                </td>
              </tr>
              <!-- Header Section -->
              <tr>
                <td class="header">
                  <h1 style="margin: 0 0 8px; font-size: 24px; font-weight: 600; color: #111827; letter-spacing: -0.02em;">Verify your email</h1>
                  <p style="margin: 0; color: #6B7280; font-size: 14px; font-weight: 400; line-height: 1.5;">We need to verify your email address to secure your DevPlex account.</p>
                </td>
              </tr>
              <!-- Main Content -->
              <tr>
                <td class="main-content">
                  <table width="100%" cellspacing="0" cellpadding="0" border="0">
                    <tbody>
                      <tr>
                        <td style="padding: 0 0 16px; font-size: 15px; line-height: 1.6; color: #374151;">
                          Hello,
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 0 0 20px; font-size: 15px; line-height: 1.6; color: #374151;">
                          Use the verification code below to complete your email verification for:
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <div class="email-highlight">{{email}}</div>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 24px 0 12px; font-size: 13px; line-height: 1.5; text-align: center; font-weight: 500; color: #6B7280; text-transform: uppercase; letter-spacing: 0.5px;">
                          Verification Code
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <div class="otp-container">
                            <div class="otp-code">{{otp}}</div>
                            <p style="margin: 16px 0 0; font-size: 12px; color: #9CA3AF; font-weight: 400;">This code expires in 24 hours</p>
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 20px 0 0; font-size: 13px; line-height: 1.6; color: #6B7280;">
                          If you didn't request this code, you can safely ignore this email. For security reasons, never share this code with anyone.
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </td>
              </tr>
              <!-- Footer -->
              <tr>
                <td class="footer">
                  <table width="100%" cellspacing="0" cellpadding="0" border="0">
                    <tbody>
                      <tr>
                        <td style="padding: 0 0 8px;">
                          <a href="mailto:support@devplex.com" class="footer-link">support@devplex.com</a>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 0 0 8px;">
                          <a href="https://devplex.in/privacy" class="footer-link">Privacy</a> • 
                          <a href="https://devplex.in/terms" class="footer-link">Terms</a>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 0; font-size: 12px; color: #9CA3AF;">
                          © ${new Date().getFullYear()} DevPlex
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </td>
              </tr>
            </tbody>
          </table>
        </td>
      </tr>
    </tbody>
  </table>
</body>
</html>
`;

// Simple collaborator invitation template (reuses design tokens from other templates)
const COLLAB_INVITE_TEMPLATE = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>DevPlex Invitation</title>
  <style>
    body { font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin:0; padding:0; background:#F8F9FA; color:#111827; }
    .wrapper { max-width:600px; margin:24px auto; background:#fff; border:1px solid #E5E7EB; border-radius:12px; overflow:hidden; box-shadow:0 1px 3px rgba(0,0,0,.06); }
    .header { padding:24px; border-bottom:1px solid #E5E7EB; }
    .content { padding:24px; }
    .btn { display:inline-block; background:#4F46E5; color:#ffffff !important; padding:12px 18px; border-radius:8px; text-decoration:none; font-weight:600; }
    .muted { color:#6B7280; font-size:14px; }
    .footer { padding:20px 24px; background:#FAFBFC; font-size:12px; color:#6B7280; border-top:1px solid #E5E7EB; }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="header">
      <img src="https://devplex.in/assets/DevplexLogo.png" alt="DevPlex" style="height:40px; border-radius:8px" />
    </div>
    <div class="content">
      <h2 style="margin:0 0 8px">You're invited to collaborate</h2>
      <p class="muted" style="margin:0 0 16px">{{inviterName}} invited <strong>{{inviteeEmail}}</strong> to join <strong>{{projectTitle}}</strong> as a <strong>{{role}}</strong>.</p>
      <p style="margin:0 0 16px">Click the button below to accept the invitation. It will expire in {{expiresIn}}.</p>
      <p style="margin:0 0 20px "><a class="btn" href="{{acceptUrl}}">Accept invitation</a></p>
      <p class="muted">If you weren't expecting this invitation, you can ignore this email.</p>
    </div>
    <div class="footer">
      Need help? Contact <a href="mailto:support@devplex.com">support@devplex.com</a>
    </div>
  </div>
</body>
</html>`;

const PASSWORD_RESET_TEMPLATE = `
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml">
<head>
  <title>Password Reset - DevPlex</title>
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet" type="text/css">
  <style type="text/css">
    body {
      margin: 0;
      padding: 0;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Inter', 'SF Pro Display', Roboto, sans-serif;
      background: #F8F9FA;
      color: #1F2937;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }
    table, td {
      border-collapse: collapse;
    }
    .email-wrapper {
      width: 100%;
      padding: 48px 20px;
      background: #F8F9FA;
    }
    .container {
      width: 100%;
      max-width: 580px;
      margin: 0 auto;
      background-color: #FFFFFF;
      border-radius: 8px;
      overflow: hidden;
      border: 1px solid #E5E7EB;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
    }
    .logo-section {
      padding: 32px 40px 24px;
      text-align: left;
      background: #FFFFFF;
      border-bottom: 1px solid #E5E7EB;
    }
    .logo {
      max-width: 64px;
      height: auto;
      margin: 0;
      display: block;
      border-radius: 8px;
    }
    .header {
      padding: 32px 40px 24px;
      background: #FFFFFF;
    }
    .main-content {
      padding: 0 40px 32px;
      background: #FFFFFF;
    }
    .footer {
      padding: 24px 40px;
      background: #FAFBFC;
      text-align: left;
      font-size: 12px;
      color: #6B7280;
      border-top: 1px solid #E5E7EB;
    }
    .otp-container {
      background: #F9FAFB;
      padding: 24px;
      border-radius: 6px;
      margin: 24px 0;
      text-align: center;
      border: 1px solid #E5E7EB;
    }
    .otp-code {
      font-size: 32px;
      font-weight: 600;
      letter-spacing: 8px;
      color: #111827;
      padding: 20px 24px;
      font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
      background: #FFFFFF;
      border-radius: 6px;
      margin: 12px auto;
      display: inline-block;
      border: 1px solid #D1D5DB;
      min-width: 240px;
    }
    .email-highlight {
      background: #F9FAFB;
      padding: 12px 16px;
      border-radius: 6px;
      margin: 20px 0;
      font-weight: 500;
      color: #111827;
      text-align: center;
      border: 1px solid #E5E7EB;
      font-size: 14px;
    }
    .security-note {
      background: #FEF3C7;
      border-left: 3px solid #F59E0B;
      padding: 12px 16px;
      border-radius: 4px;
      margin: 20px 0;
      font-size: 12px;
      color: #92400E;
    }
    .footer-link {
      color: #4B5563;
      text-decoration: none;
      font-weight: 400;
    }
    .footer-link:hover {
      text-decoration: underline;
      color: #111827;
    }
    .divider {
      height: 1px;
      background: #E5E7EB;
      margin: 24px 0;
    }
    @media only screen and (max-width: 600px) {
      .email-wrapper {
        padding: 24px 12px;
      }
      .container {
        border-radius: 6px;
      }
      .logo-section, .header, .main-content, .footer {
        padding: 24px 20px;
      }
      .otp-code {
        font-size: 28px;
        letter-spacing: 6px;
        padding: 16px 20px;
        min-width: 200px;
      }
    }
  </style>
</head>
<body>
  <table width="100%" cellspacing="0" cellpadding="0" border="0" class="email-wrapper">
    <tbody>
      <tr>
        <td valign="top" align="center">
          <table class="container" width="600" cellspacing="0" cellpadding="0" border="0">
            <tbody>
              <!-- Logo Section -->
              <tr>
                <td class="logo-section">
                  <img src="https://devplex.in/assets/DevplexLogo.png" alt="DevPlex Logo" class="logo" />
                </td>
              </tr>
              <!-- Header Section -->
              <tr>
                <td class="header">
                  <h1 style="margin: 0 0 8px; font-size: 24px; font-weight: 600; color: #111827; letter-spacing: -0.02em;">Reset your password</h1>
                  <p style="margin: 0; color: #6B7280; font-size: 14px; font-weight: 400; line-height: 1.5;">Use the code below to reset your DevPlex account password.</p>
                </td>
              </tr>
              <!-- Main Content -->
              <tr>
                <td class="main-content">
                  <table width="100%" cellspacing="0" cellpadding="0" border="0">
                    <tbody>
                      <tr>
                        <td style="padding: 0 0 16px; font-size: 15px; line-height: 1.6; color: #374151;">
                          Hello,
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 0 0 20px; font-size: 15px; line-height: 1.6; color: #374151;">
                          Use the code below to reset your password for:
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <div class="email-highlight">
                            <strong>{{email}}</strong>
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 24px 0 12px; font-size: 13px; line-height: 1.5; text-align: center; font-weight: 500; color: #6B7280; text-transform: uppercase; letter-spacing: 0.5px;">
                          Reset Code
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <div class="otp-container">
                            <div class="otp-code">{{otp}}</div>
                            <p style="margin: 16px 0 0; font-size: 12px; color: #9CA3AF; font-weight: 400;">This code expires in 15 minutes</p>
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 20px 0 0; font-size: 13px; line-height: 1.6; color: #6B7280;">
                          If you didn't request this code, you can safely ignore this email. Never share this code with anyone.
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </td>
              </tr>
              <!-- Footer -->
              <tr>
                <td class="footer">
                  <table width="100%" cellspacing="0" cellpadding="0" border="0">
                    <tbody>
                      <tr>
                        <td style="padding: 0 0 8px;">
                          <a href="mailto:support@devplex.com" class="footer-link">support@devplex.com</a>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 0 0 8px;">
                          <a href="https://devplex.in/privacy" class="footer-link">Privacy</a> • 
                          <a href="https://devplex.in/terms" class="footer-link">Terms</a>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 0; font-size: 12px; color: #9CA3AF;">
                          © ${new Date().getFullYear()} DevPlex
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </td>
              </tr>
            </tbody>
          </table>
        </td>
      </tr>
    </tbody>
  </table>
</body>
</html>
`;

const ADMIN_VERIFY_TEMPLATE = `
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml">
<head>
  <title>Admin Portal Verification - DevPlex</title>
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet" type="text/css">
  <style type="text/css">
    body {
      margin: 0;
      padding: 0;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      background-attachment: fixed;
      color: #334155;
    }
    table, td {
      border-collapse: collapse;
    }
    .email-wrapper {
      width: 100%;
      padding: 40px 20px;
    }
    .container {
      width: 100%;
      max-width: 600px;
      margin: 0 auto;
      background-color: #ffffff;
      border-radius: 20px;
      overflow: hidden;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
    }
    .logo-section {
      padding: 30px 30px 20px;
      text-align: center;
      background: #ffffff;
    }
    .logo {
      max-width: 80px;
      height: auto;
      margin: 0 auto 20px;
      display: block;
      border-radius: 12px;
      border: 1px solid #E2E8F0;
    }
    .header {
      padding: 0 30px 30px;
      text-align: center;
      color: #1E293B;
      background: #ffffff;
    }
    .main-content {
      padding: 40px 30px;
    }
    .footer {
      padding: 30px;
      background: #F8FAFC;
      text-align: center;
      font-size: 13px;
      color: #64748B;
      border-top: 1px solid #E2E8F0;
    }
    .otp-container {
      background: #F8FAFC;
      padding: 32px 24px;
      border-radius: 16px;
      margin: 32px 0;
      text-align: center;
      border: 1px solid #E2E8F0;
    }
    .otp-code {
      font-size: 42px;
      font-weight: 700;
      letter-spacing: 16px;
      color: #6366F1;
      padding: 24px 32px;
      font-family: 'Courier New', 'SF Mono', 'Monaco', monospace;
      background: linear-gradient(135deg, #EEF2FF 0%, #E0E7FF 100%);
      border-radius: 12px;
      margin: 16px auto;
      display: inline-block;
      border: 2px solid #C7D2FE;
      min-width: 280px;
      box-shadow: 0 4px 12px rgba(99, 102, 241, 0.1);
    }
    .email-highlight {
      background: linear-gradient(135deg, #F1F5F9 0%, #E2E8F0 100%);
      padding: 16px 20px;
      border-radius: 12px;
      margin: 20px 0;
      font-weight: 600;
      color: #6366F1;
      text-align: center;
      border: 2px solid #E2E8F0;
      font-size: 16px;
    }
    .security-note {
      background: #FEE2E2;
      border-left: 4px solid #EF4444;
      padding: 16px;
      border-radius: 8px;
      margin: 20px 0;
      font-size: 13px;
      color: #991B1B;
    }
    .footer-link {
      color: #6366F1;
      text-decoration: none;
      font-weight: 500;
    }
    .footer-link:hover {
      text-decoration: underline;
    }
    @media only screen and (max-width: 600px) {
      .email-wrapper {
        padding: 20px 10px;
      }
      .container {
        border-radius: 16px;
      }
      .logo-section, .header, .main-content, .footer {
        padding: 24px 20px;
      }
      .otp-code {
        font-size: 32px;
        letter-spacing: 10px;
        padding: 20px 24px;
        min-width: 240px;
      }
    }
  </style>
</head>
<body>
  <table width="100%" cellspacing="0" cellpadding="0" border="0" class="email-wrapper">
    <tbody>
      <tr>
        <td valign="top" align="center">
          <table class="container" width="600" cellspacing="0" cellpadding="0" border="0">
            <tbody>
              <!-- Logo Section -->
              <tr>
                <td class="logo-section">
                  <img src="https://devplex.in/assets/DevplexLogo.png" alt="DevPlex Logo" class="logo" />
                </td>
              </tr>
              <!-- Header Section -->
              <tr>
                <td class="header">
                  <h1 style="margin: 0 0 8px; font-size: 24px; font-weight: 600; color: #111827; letter-spacing: -0.02em;">Admin portal access</h1>
                  <p style="margin: 0; color: #6B7280; font-size: 14px; font-weight: 400; line-height: 1.5;">Verify your admin credentials to access the DevPlex admin dashboard.</p>
                </td>
              </tr>
              <!-- Main Content -->
              <tr>
                <td class="main-content">
                  <table width="100%" cellspacing="0" cellpadding="0" border="0">
                    <tbody>
                      <tr>
                        <td style="padding: 0 0 16px; font-size: 15px; line-height: 1.6; color: #374151;">
                          Hello,
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 0 0 20px; font-size: 15px; line-height: 1.6; color: #374151;">
                          You requested access to the admin dashboard. Use the code below to verify:
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <div class="email-highlight">
                            <strong>{{email}}</strong>
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 24px 0 12px; font-size: 13px; line-height: 1.5; text-align: center; font-weight: 500; color: #6B7280; text-transform: uppercase; letter-spacing: 0.5px;">
                          Verification Code
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <div class="otp-container">
                            <div class="otp-code">{{otp}}</div>
                            <p style="margin: 16px 0 0; font-size: 12px; color: #9CA3AF; font-weight: 400;">This code expires in {{expiry}}</p>
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 20px 0 0; font-size: 13px; line-height: 1.6; color: #6B7280;">
                          If you didn't request this code, you can safely ignore this email. Never share this code with anyone.
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </td>
              </tr>
              <!-- Footer -->
              <tr>
                <td class="footer">
                  <table width="100%" cellspacing="0" cellpadding="0" border="0">
                    <tbody>
                      <tr>
                        <td style="padding: 0 0 8px;">
                          <a href="mailto:support@devplex.com" class="footer-link">support@devplex.com</a>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 0 0 8px;">
                          <a href="https://devplex.in/privacy" class="footer-link">Privacy</a> • 
                          <a href="https://devplex.in/terms" class="footer-link">Terms</a>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 0; font-size: 12px; color: #9CA3AF;">
                          © ${new Date().getFullYear()} DevPlex
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </td>
              </tr>
            </tbody>
          </table>
        </td>
      </tr>
    </tbody>
  </table>
</body>
</html>
`;

const NEW_USER_WELCOME_TEMPLATE = `
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml">
<head>
  <title>Welcome to DevPlex</title>
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet" type="text/css">
  <style type="text/css">
    body {
      margin: 0;
      padding: 0;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      background-attachment: fixed;
      color: #334155;
    }
    table, td {
      border-collapse: collapse;
    }
    .email-wrapper {
      width: 100%;
      padding: 40px 20px;
    }
    .container {
      width: 100%;
      max-width: 600px;
      margin: 0 auto;
      background-color: #ffffff;
      border-radius: 20px;
      overflow: hidden;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
    }
    .logo-section {
      padding: 30px 30px 20px;
      text-align: center;
      background: #ffffff;
    }
    .logo {
      max-width: 80px;
      height: auto;
      margin: 0 auto 20px;
      display: block;
      border-radius: 12px;
      border: 1px solid #E2E8F0;
    }
    .header {
      padding: 0 30px 30px;
      text-align: center;
      color: #1E293B;
      background: #ffffff;
    }
    .main-content {
      padding: 40px 30px;
    }
    .footer {
      padding: 30px;
      background: #F8FAFC;
      text-align: center;
      font-size: 13px;
      color: #64748B;
      border-top: 1px solid #E2E8F0;
    }
    .account-info {
      background: #F9FAFB;
      padding: 20px;
      border-radius: 6px;
      margin: 24px 0;
      border: 1px solid #E5E7EB;
    }
    .info-item {
      padding: 10px 0;
      border-bottom: 1px solid #E5E7EB;
      font-size: 14px;
    }
    .info-item:last-child {
      border-bottom: none;
    }
    .info-label {
      font-weight: 500;
      color: #6B7280;
      display: inline-block;
      width: 120px;
    }
    .info-value {
      font-weight: 500;
      color: #111827;
    }
    .feature-item {
      background: #F9FAFB;
      padding: 12px 16px;
      border-radius: 6px;
      margin: 8px 0;
      border: 1px solid #E5E7EB;
      font-size: 14px;
    }
    .feature-icon {
      color: #374151;
      font-weight: 600;
      margin-right: 8px;
    }
    .feature-text {
      color: #374151;
      font-weight: 400;
    }
    .cta-button {
      display: inline-block;
      background: #111827;
      color: #FFFFFF !important;
      padding: 12px 24px;
      text-decoration: none;
      border-radius: 6px;
      font-weight: 500;
      font-size: 14px;
      text-align: center;
      margin: 24px 0;
    }
    .security-note {
      background: #FEF3C7;
      border-left: 4px solid #F59E0B;
      padding: 16px;
      border-radius: 8px;
      margin: 24px 0;
      font-size: 13px;
      color: #92400E;
    }
    .footer-link {
      color: #6366F1;
      text-decoration: none;
      font-weight: 500;
    }
    .footer-link:hover {
      text-decoration: underline;
    }
    @media only screen and (max-width: 600px) {
      .email-wrapper {
        padding: 20px 10px;
      }
      .container {
        border-radius: 16px;
      }
      .logo-section, .header, .main-content, .footer {
        padding: 24px 20px;
      }
      .info-label {
        width: auto;
        display: block;
        margin-bottom: 4px;
      }
    }
  </style>
</head>
<body>
  <table width="100%" cellspacing="0" cellpadding="0" border="0" class="email-wrapper">
    <tbody>
      <tr>
        <td valign="top" align="center">
          <table class="container" width="600" cellspacing="0" cellpadding="0" border="0">
            <tbody>
              <!-- Logo Section -->
              <tr>
                <td class="logo-section">
                  <img src="https://devplex.in/assets/DevplexLogo.png" alt="DevPlex Logo" class="logo" />
                </td>
              </tr>
              <!-- Header Section -->
              <tr>
                <td class="header">
                  <h1 style="margin: 0 0 8px; font-size: 24px; font-weight: 600; color: #111827; letter-spacing: -0.02em;">Welcome to DevPlex</h1>
                  <p style="margin: 0; color: #6B7280; font-size: 14px; font-weight: 400; line-height: 1.5;">Your account has been successfully created and is ready to use.</p>
                </td>
              </tr>
              <!-- Main Content -->
              <tr>
                <td class="main-content">
                  <table width="100%" cellspacing="0" cellpadding="0" border="0">
                    <tbody>
                      <tr>
                        <td style="padding: 0 0 16px; font-size: 15px; line-height: 1.6; color: #374151;">
                          Hello {{userName}},
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 0 0 24px; font-size: 15px; line-height: 1.6; color: #374151;">
                          Your account has been successfully created. Here are your account details:
                        </td>
                      </tr>
                      <!-- Account Information -->
                      <tr>
                        <td>
                          <div class="account-info">
                            <table width="100%" cellspacing="0" cellpadding="0" border="0">
                              <tbody>
                                <tr>
                                  <td class="info-item">
                                    <span class="info-label">Email:</span>
                                    <span class="info-value">{{userEmail}}</span>
                                  </td>
                                </tr>
                                <tr>
                                  <td class="info-item">
                                    <span class="info-label">Name:</span>
                                    <span class="info-value">{{userName}}</span>
                                  </td>
                                </tr>
                                <tr>
                                  <td class="info-item">
                                    <span class="info-label">Password:</span>
                                    <span class="info-value">{{passWord}}</span>
                                  </td>
                                </tr>
                                <tr>
                                  <td style="padding: 8px 0; font-size: 12px; color: #DC2626; font-weight: 500;">
                                    Please change your password after first login.
                                  </td>
                                </tr>
                                <tr>
                                  <td class="info-item">
                                    <span class="info-label">Account Type:</span>
                                    <span class="info-value">{{accountType}}</span>
                                  </td>
                                </tr>
                                <tr>
                                  <td class="info-item">
                                    <span class="info-label">Status:</span>
                                    <span class="info-value">{{verificationStatus}}</span>
                                  </td>
                                </tr>
                                <tr>
                                  <td class="info-item">
                                    <span class="info-label">Login URL:</span>
                                    <a href="https://devplex.in/login" style="color: #111827; text-decoration: none; font-weight: 500;">https://devplex.in/login</a>
                                  </td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </td>
                      </tr>
                      <!-- Features -->
                      <tr>
                        <td style="padding: 20px 0 12px; font-size: 14px; font-weight: 600; color: #111827;">
                          What you can do:
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <div class="feature-item">
                            <span class="feature-icon">✓</span>
                            <span class="feature-text">Create and manage multiple projects</span>
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <div class="feature-item">
                            <span class="feature-icon">✓</span>
                            <span class="feature-text">Collaborate with team members in real-time</span>
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <div class="feature-item">
                            <span class="feature-icon">✓</span>
                            <span class="feature-text">Access advanced analytics and reporting</span>
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <div class="feature-item">
                            <span class="feature-icon">✓</span>
                            <span class="feature-text">24/7 customer support</span>
                          </div>
                        </td>
                      </tr>
                      <!-- CTA Button -->
                      <tr>
                        <td style="text-align: center; padding: 24px 0;">
                          <a href="{{loginUrl}}" class="cta-button">Get Started Now</a>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 20px 0 0; font-size: 13px; line-height: 1.6; color: #6B7280;">
                          If you have any questions, reach out to our support team.
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 20px 0 0; font-size: 13px; line-height: 1.6; color: #374151;">
                          Best regards,<br>The DevPlex Team
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </td>
              </tr>
              <!-- Footer -->
              <tr>
                <td class="footer">
                  <table width="100%" cellspacing="0" cellpadding="0" border="0">
                    <tbody>
                      <tr>
                        <td style="padding: 0 0 12px;">
                          <a href="https://devplex.in/help" class="footer-link">Help Center</a> • 
                          <a href="https://devplex.in/privacy" class="footer-link">Privacy Policy</a> • 
                          <a href="https://devplex.in/terms" class="footer-link">Terms of Service</a>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 0 0 12px;">
                          Need help? Contact our support team at <a href="mailto:support@devplex.com" class="footer-link">support@devplex.com</a>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 0 0 12px; font-size: 12px;">
                          © ${new Date().getFullYear()} DevPlex. All rights reserved.
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </td>
              </tr>
            </tbody>
          </table>
        </td>
      </tr>
    </tbody>
  </table>
</body>
</html>
`;

const JOIN_WAITING_LIST_TEMPLATE = `
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml">
<head>
  <title>Welcome to DevPlex Waitlist</title>
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet" type="text/css">
  <style type="text/css">
    body {
      margin: 0;
      padding: 0;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      background-attachment: fixed;
      color: #334155;
    }
    table, td {
      border-collapse: collapse;
    }
    .email-wrapper {
      width: 100%;
      padding: 40px 20px;
    }
    .container {
      width: 100%;
      max-width: 600px;
      margin: 0 auto;
      background-color: #ffffff;
      border-radius: 20px;
      overflow: hidden;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
    }
    .logo-section {
      padding: 30px 30px 20px;
      text-align: center;
      background: #ffffff;
    }
    .logo {
      max-width: 80px;
      height: auto;
      margin: 0 auto 20px;
      display: block;
      border-radius: 12px;
      border: 1px solid #E2E8F0;
    }
    .header {
      padding: 0 30px 30px;
      text-align: center;
      color: #1E293B;
      background: #ffffff;
    }
    .main-content {
      padding: 40px 30px;
    }
    .footer {
      padding: 30px;
      background: #F8FAFC;
      text-align: center;
      font-size: 13px;
      color: #64748B;
      border-top: 1px solid #E2E8F0;
    }
    .email-highlight {
      background: linear-gradient(135deg, #F1F5F9 0%, #E2E8F0 100%);
      padding: 16px 20px;
      border-radius: 12px;
      margin: 20px 0;
      font-weight: 600;
      color: #6366F1;
      text-align: center;
      border: 2px solid #E2E8F0;
      font-size: 16px;
    }
    .benefit-item {
      background: #F9FAFB;
      padding: 12px 16px;
      border-radius: 6px;
      margin: 8px 0;
      border: 1px solid #E5E7EB;
      font-size: 14px;
    }
    .benefit-icon {
      color: #374151;
      font-weight: 600;
      margin-right: 8px;
    }
    .benefit-text {
      color: #374151;
      font-weight: 400;
    }
    .footer-link {
      color: #6366F1;
      text-decoration: none;
      font-weight: 500;
    }
    .footer-link:hover {
      text-decoration: underline;
    }
    @media only screen and (max-width: 600px) {
      .email-wrapper {
        padding: 20px 10px;
      }
      .container {
        border-radius: 16px;
      }
      .logo-section, .header, .main-content, .footer {
        padding: 24px 20px;
      }
    }
  </style>
</head>
<body>
  <table width="100%" cellspacing="0" cellpadding="0" border="0" class="email-wrapper">
    <tbody>
      <tr>
        <td valign="top" align="center">
          <table class="container" width="600" cellspacing="0" cellpadding="0" border="0">
            <tbody>
              <!-- Logo Section -->
              <tr>
                <td class="logo-section">
                  <img src="https://devplex.in/assets/DevplexLogo.png" alt="DevPlex Logo" class="logo" />
                </td>
              </tr>
              <!-- Header Section -->
              <tr>
                <td class="header">
                  <h1 style="margin: 0 0 8px; font-size: 24px; font-weight: 600; color: #111827; letter-spacing: -0.02em;">You're on the waitlist</h1>
                  <p style="margin: 0; color: #6B7280; font-size: 14px; font-weight: 400; line-height: 1.5;">Thank you for joining. We'll notify you as soon as DevPlex launches.</p>
                </td>
              </tr>
              <!-- Main Content -->
              <tr>
                <td class="main-content">
                  <table width="100%" cellspacing="0" cellpadding="0" border="0">
                    <tbody>
                      <tr>
                        <td style="padding: 0 0 16px; font-size: 15px; line-height: 1.6; color: #374151;">
                          Hello there,
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 0 0 20px; font-size: 15px; line-height: 1.6; color: #374151;">
                          Thank you for joining the DevPlex waitlist. We've added your email to our list:
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <div class="email-highlight">
                            <strong>{{email}}</strong>
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 24px 0 12px; font-size: 18px; line-height: 170%; font-weight: 600; color: #1E293B;">
                          What happens next?
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <div class="benefit-item">
                            <span class="benefit-icon">✅</span>
                            <span class="benefit-text">We'll notify you as soon as DevPlex launches</span>
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <div class="benefit-item">
                            <span class="benefit-icon">✅</span>
                            <span class="benefit-text">You'll get early access to all templates and resources</span>
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <div class="benefit-item">
                            <span class="benefit-icon">✅</span>
                            <span class="benefit-text">Exclusive launch discounts will be sent to you</span>
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 24px 0 0; font-size: 13px; line-height: 1.6; color: #6B7280;">
                          Follow us on social media for updates and sneak peeks.
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </td>
              </tr>
              <!-- Footer -->
              <tr>
                <td class="footer">
                  <table width="100%" cellspacing="0" cellpadding="0" border="0">
                    <tbody>
                      <tr>
                        <td style="padding: 0 0 16px;">
                          <a href="https://twitter.com/devplex" class="footer-link">Twitter</a> • 
                          <a href="https://linkedin.com/company/devplex" class="footer-link">LinkedIn</a> • 
                          <a href="https://instagram.com/devplex" class="footer-link">Instagram</a>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 0 0 12px;">
                          Need help? Contact our support team at <a href="mailto:support@devplex.com" class="footer-link">support@devplex.com</a>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 0 0 12px; font-size: 12px;">
                          © ${new Date().getFullYear()} DevPlex. All rights reserved.
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <a href="https://devplex.in/unsubscribe" class="footer-link">Unsubscribe</a> • 
                          <a href="https://devplex.in/privacy" class="footer-link">Privacy Policy</a>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </td>
              </tr>
            </tbody>
          </table>
        </td>
      </tr>
    </tbody>
  </table>
</body>
</html>
`;

module.exports = {
  EMAIL_VERIFY_TEMPLATE,
  PASSWORD_RESET_TEMPLATE,
  ADMIN_VERIFY_TEMPLATE,
  JOIN_WAITING_LIST_TEMPLATE,
  NEW_USER_WELCOME_TEMPLATE,
  COLLAB_INVITE_TEMPLATE,
};
