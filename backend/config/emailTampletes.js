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
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: #f8fafc;
      color: #334155;
    }

    table, td {
      border-collapse: collapse;
    }

    .container {
      width: 100%;
      max-width: 500px;
      margin: 40px auto;
      background-color: #ffffff;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.05), 0 5px 10px rgba(0, 0, 0, 0.05);
    }

    .header {
      background: linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%);
      padding: 40px 30px 30px;
      text-align: center;
      color: white;
    }

    .main-content {
      padding: 40px 30px;
    }

    .footer {
      padding: 24px 30px;
      background: #F8FAFC;
      text-align: center;
      font-size: 12px;
      color: #64748B;
    }

    .otp-container {
      background: #F1F5F9;
      padding: 20px;
      border-radius: 12px;
      margin: 24px 0;
      text-align: center;
    }

    .otp-code {
      font-size: 32px;
      font-weight: 700;
      letter-spacing: 8px;
      color: #6366F1;
      padding: 16px 0;
      font-family: 'Courier New', monospace;
    }

    .icon {
      font-size: 48px;
      margin-bottom: 16px;
      display: inline-block;
    }

    .email-highlight {
      background: #F1F5F9;
      padding: 12px 16px;
      border-radius: 8px;
      margin: 16px 0;
      font-weight: 500;
      color: #6366F1;
      text-align: center;
    }

    @media only screen and (max-width: 480px) {
      .container {
        width: 90% !important;
        margin: 20px auto;
      }
      
      .header, .main-content, .footer {
        padding: 24px 20px;
      }
      
      .otp-code {
        font-size: 24px;
        letter-spacing: 6px;
      }
    }
  </style>
</head>

<body>
  <table width="100%" cellspacing="0" cellpadding="0" border="0" align="center" bgcolor="#f8fafc">
    <tbody>
      <tr>
        <td valign="top" align="center">
          <table class="container" width="600" cellspacing="0" cellpadding="0" border="0">
            <tbody>
              <!-- Header Section -->
              <tr>
                <td class="header">
                  <table width="100%" cellspacing="0" cellpadding="0" border="0">
                    <tbody>
                      <tr>
                        <td>
                          <div class="icon">✅</div>
                          <h1 style="margin: 0 0 8px; font-size: 28px; font-weight: 700;">Verify Your Email</h1>
                          <p style="margin: 0; opacity: 0.9; font-size: 16px; font-weight: 400;">Secure your DevPlex account</p>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </td>
              </tr>
              
              <!-- Main Content -->
              <tr>
                <td class="main-content">
                  <table width="100%" cellspacing="0" cellpadding="0" border="0">
                    <tbody>
                      <tr>
                        <td style="padding: 0 0 16px; font-size: 16px; line-height: 160%;">
                          Hello,
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 0 0 16px; font-size: 16px; line-height: 160%;">
                          You're just one step away from verifying your DevPlex account. We've sent this verification code to:
                        </td>
                      </tr>
                      
                      <!-- Email Highlight -->
                      <tr>
                        <td>
                          <div class="email-highlight">
                            <strong>{{email}}</strong>
                          </div>
                        </td>
                      </tr>
                      
                      <tr>
                        <td style="padding: 16px 0 8px; font-size: 16px; line-height: 160%; text-align: center;">
                          <strong>Your verification code:</strong>
                        </td>
                      </tr>
                      
                      <!-- OTP Container -->
                      <tr>
                        <td>
                          <div class="otp-container">
                            <div class="otp-code">{{otp}}</div>
                            <p style="margin: 0; font-size: 14px; color: #64748B;">This code will expire in 24 hours</p>
                          </div>
                        </td>
                      </tr>
                      
                      <tr>
                        <td style="padding: 16px 0 8px; font-size: 14px; line-height: 160%; color: #64748B;">
                          For security reasons, please do not share this code with anyone. DevPlex will never ask you for your verification code.
                        </td>
                      </tr>
                      
                      <tr>
                        <td style="padding: 24px 0 8px; font-size: 14px; line-height: 160%;">
                          If you didn't request this code, please ignore this email or contact our support team if you have concerns.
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
                          Need help? Contact our support team at <a href="mailto:support@devplex.com" style="color: #6366F1; text-decoration: none;">support@devplex.com</a>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 0 0 8px;">
                          © 2023 DevPlex. All rights reserved.
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <a href="#" style="color: #64748B; text-decoration: underline;">Privacy Policy</a> • 
                          <a href="#" style="color: #64748B; text-decoration: underline;">Terms of Service</a>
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

const PASSWORD_RESET_TEMPLATE = `

<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml">

<head>
  <title>Password Reset</title>
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link href="https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;600&display=swap" rel="stylesheet" type="text/css">
  <style type="text/css">
    body {
      margin: 0;
      padding: 0;
      font-family: 'Open Sans', sans-serif;
      background: #E5E5E5;
    }

    table, td {
      border-collapse: collapse;
    }

    .container {
      width: 100%;
      max-width: 500px;
      margin: 70px 0px;
      background-color: #ffffff;
    }

    .main-content {
      padding: 48px 30px 40px;
      color: #000000;
    }

    .button {
      width: 100%;
      background: #22D172;
      text-decoration: none;
      display: inline-block;
      padding: 10px 0;
      color: #fff;
      font-size: 14px;
      text-align: center;
      font-weight: bold;
      border-radius: 7px;
    }

    @media only screen and (max-width: 480px) {
      .container {
        width: 80% !important;
      }

      .button {
        width: 50% !important;
      }
    }
  </style>
</head>

<body>
  <table width="100%" cellspacing="0" cellpadding="0" border="0" align="center" bgcolor="#F6FAFB">
    <tbody>
      <tr>
        <td valign="top" align="center">
          <table class="container" width="600" cellspacing="0" cellpadding="0" border="0">
            <tbody>
              <tr>
                <td class="main-content">
                  <table width="100%" cellspacing="0" cellpadding="0" border="0">
                    <tbody>
                      <tr>
                        <td style="padding: 0 0 24px; font-size: 18px; line-height: 150%; font-weight: bold;">
                          Forgot your password?
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 0 0 10px; font-size: 14px; line-height: 150%;">
                          We received a password reset request for your account: <span style="color: #4C83EE;">{{email}}</span>.
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 0 0 16px; font-size: 14px; line-height: 150%; font-weight: 700;">
                          Use the OTP below to reset the password.
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 0 0 24px;">
                          <p class="button" >{{otp}}</p>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 0 0 10px; font-size: 14px; line-height: 150%;">
                          The password reset otp is only valid for the next 15 minutes.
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
  <title>Admin Portal Verification</title>
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link href="https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;600&display=swap" rel="stylesheet" type="text/css">
  <style type="text/css">
    body {
      margin: 0;
      padding: 0;
      font-family: 'Open Sans', sans-serif;
      background: #f8fafc;
    }

    table, td {
      border-collapse: collapse;
    }

    .container {
      width: 100%;
      max-width: 500px;
      margin: 70px auto;
      background-color: #ffffff;
      border-radius: 8px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
    }

    .header {
      background-color: #1a365d;
      padding: 20px;
      text-align: center;
      border-radius: 8px 8px 0 0;
    }

    .main-content {
      padding: 32px;
      color: #2d3748;
    }

    .otp-display {
      background: #ebf8ff;
      color: #2b6cb0;
      font-size: 24px;
      font-weight: bold;
      text-align: center;
      padding: 16px 0;
      border-radius: 6px;
      margin: 20px 0;
      letter-spacing: 2px;
    }

    .security-note {
      background: #fff5f5;
      border-left: 4px solid #fc8181;
      padding: 12px;
      margin: 20px 0;
      font-size: 13px;
    }

    .footer {
      padding: 16px;
      text-align: center;
      font-size: 12px;
      color: #718096;
      border-top: 1px solid #e2e8f0;
    }

    @media only screen and (max-width: 480px) {
      .container {
        width: 90% !important;
        margin: 20px auto !important;
      }
    }
  </style>
</head>

<body>
  <table width="100%" cellspacing="0" cellpadding="0" border="0" align="center" bgcolor="#f8fafc">
    <tbody>
      <tr>
        <td valign="top" align="center">
          <table class="container" width="600" cellspacing="0" cellpadding="0" border="0">
            <tbody>
              <tr>
                <td class="header">
                  <h1 style="color: white; margin: 0;">Admin Portal Access</h1>
                </td>
              </tr>
              <tr>
                <td class="main-content">
                  <table width="100%" cellspacing="0" cellpadding="0" border="0">
                    <tbody>
                      <tr>
                        <td style="padding-bottom: 16px; font-size: 16px; line-height: 150%;">
                          You requested access to the <strong>Admin Dashboard</strong> with this email: <span style="color: #3182ce;">{{email}}</span>.
                        </td>
                      </tr>
                      <tr>
                        <td style="padding-bottom: 8px; font-size: 15px; line-height: 150%;">
                          Your one-time verification code:
                        </td>
                      </tr>
                      <tr>
                        <td class="otp-display">{{otp}}</td>
                      </tr>
                      <tr>
                        <td style="padding-bottom: 16px; font-size: 14px; line-height: 150%;">
                          This code will expire in <strong>{{expiry}}</strong>.
                        </td>
                      </tr>
                      <tr>
                        <td class="security-note">
                          <strong>Security Alert:</strong> Never share this code with anyone. Our team will never ask for your verification code.
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </td>
              </tr>
              <tr>
                <td class="footer">
                  <p>If you didn't request this, please secure your account immediately.</p>
                  <p>© ${new Date().getFullYear()} Your Company Name. All rights reserved.</p>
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

const NEW_USER_WELCOME_TEMPLATE = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Welcome to Our Platform</title>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
        
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.6;
            color: #333;
            background-color: #f8fafc;
        }
        
        .container {
            max-width: 600px;
            margin: 0 auto;
            background: #ffffff;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
        }
        
        .header {
            background: linear-gradient(135deg, #10b981 0%, #059669 100%);
            padding: 40px 30px;
            text-align: center;
            color: white;
        }
        
        .logo {
            font-size: 28px;
            font-weight: 700;
            margin-bottom: 10px;
        }
        
        .welcome-title {
            font-size: 32px;
            font-weight: 700;
            margin-bottom: 10px;
        }
        
        .welcome-subtitle {
            font-size: 16px;
            opacity: 0.9;
            font-weight: 400;
        }
        
        .content {
            padding: 40px 30px;
        }
        
        .greeting {
            font-size: 18px;
            font-weight: 600;
            color: #1f2937;
            margin-bottom: 20px;
        }
        
        .account-info {
            background: #f8fafc;
            border-radius: 8px;
            padding: 24px;
            margin: 24px 0;
            border-left: 4px solid #10b981;
        }
        
        .info-item {
            display: flex;
            justify-content: space-between;
            padding: 8px 0;
            border-bottom: 1px solid #e5e7eb;
        }
        
        .info-item:last-child {
            border-bottom: none;
        }
        
        .info-label {
            font-weight: 500;
            color: #6b7280;
        }
        
        .info-value {
            font-weight: 600;
            color: #1f2937;
        }
        
        .features {
            display: grid;
            grid-template-columns: 1fr;
            gap: 16px;
            margin: 30px 0;
        }
        
        .feature-item {
            display: flex;
            align-items: flex-start;
            gap: 12px;
            padding: 16px;
            background: #f0fdf4;
            border-radius: 8px;
            border: 1px solid #dcfce7;
        }
        
        .feature-icon {
            width: 20px;
            height: 20px;
            color: #10b981;
            flex-shrink: 0;
            margin-top: 2px;
        }
        
        .feature-text {
            color: #166534;
            font-weight: 500;
        }
        
        .cta-button {
            display: inline-block;
            background: linear-gradient(135deg, #10b981 0%, #059669 100%);
            color: white;
            padding: 14px 32px;
            text-decoration: none;
            border-radius: 8px;
            font-weight: 600;
            font-size: 16px;
            text-align: center;
            margin: 20px 0;
            transition: all 0.3s ease;
        }
        
        .cta-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 10px 20px rgba(16, 185, 129, 0.3);
        }
        
        .security-note {
            background: #fef3c7;
            border: 1px solid #fcd34d;
            border-radius: 8px;
            padding: 16px;
            margin: 24px 0;
            text-align: center;
        }
        
        .security-text {
            color: #92400e;
            font-size: 14px;
            font-weight: 500;
        }
        
        .footer {
            background: #f8fafc;
            padding: 30px;
            text-align: center;
            border-top: 1px solid #e5e7eb;
        }
        
        .footer-links {
            display: flex;
            justify-content: center;
            gap: 20px;
            margin-bottom: 20px;
        }
        
        .footer-link {
            color: #6b7280;
            text-decoration: none;
            font-size: 14px;
            transition: color 0.3s ease;
        }
        
        .footer-link:hover {
            color: #10b981;
        }
        
        .copyright {
            color: #9ca3af;
            font-size: 12px;
            margin-top: 10px;
        }
        
        .support {
            color: #6b7280;
            font-size: 14px;
            margin: 15px 0;
        }
        
        @media (max-width: 600px) {
            .container {
                margin: 10px;
                border-radius: 8px;
            }
            
            .header {
                padding: 30px 20px;
            }
            
            .content {
                padding: 30px 20px;
            }
            
            .footer-links {
                flex-direction: column;
                gap: 10px;
            }
            
            .info-item {
                flex-direction: column;
                gap: 4px;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <!-- Header -->
        <div class="header">
            <div class="logo">Devplex</div>
            <h1 class="welcome-title">Welcome Aboard!</h1>
            <p class="welcome-subtitle">Your account has been successfully created</p>
        </div>
        
        <!-- Content -->
        <div class="content">
            <p class="greeting">Hello {{userName}},</p>
            
            <p>Welcome to Devplex! We're excited to have you on board. Your account has been successfully created and is ready to use.</p>
            
            <!-- Account Information -->
            <div class="account-info">
                <div class="info-item">
                    <span class="info-label">Email:</span>
                    <span class="info-value">{{userEmail}}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Name:</span>
                    <span class="info-value">{{userName}}</span>
                </div>
                  <div class="info-item">
                    <span class="info-label">Password:</span>
                    <span class="info-value">{{passWord}}</span>
                </div>
                <p>Please chnage the password after access.</p>
                <div class="info-item">
                    <span class="info-label">Account Type:</span>
                    <span class="info-value">{{accountType}}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Status:</span>
                    <span class="info-value">{{verificationStatus}}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Login URL:</span>
                    <a href="https://devplex.in/login">https://devplex.in/login</a>
                </div>
            </div>
            
            <!-- Features -->
            <div class="features">
                <div class="feature-item">
                    <div class="feature-icon">✓</div>
                    <div class="feature-text">Create and manage multiple projects</div>
                </div>
                <div class="feature-item">
                    <div class="feature-icon">✓</div>
                    <div class="feature-text">Collaborate with team members in real-time</div>
                </div>
                <div class="feature-item">
                    <div class="feature-icon">✓</div>
                    <div class="feature-text">Access advanced analytics and reporting</div>
                </div>
                <div class="feature-item">
                    <div class="feature-icon">✓</div>
                    <div class="feature-text">24/7 customer support</div>
                </div>
            </div>
            
            <!-- CTA Button -->
            <div style="text-align: center;">
                <a href="{{loginUrl}}" class="cta-button">Get Started Now</a>
            </div>
            
            <!-- Security Note -->
            <div class="security-note">
                <p class="security-text">🔒 For security reasons, please keep your login credentials confidential and do not share them with anyone.</p>
            </div>
            
            <p>If you have any questions or need assistance, don't hesitate to reach out to our support team.</p>
            
            <p>Best regards,<br><strong>The YourPlatform Team</strong></p>
        </div>
        
        <!-- Footer -->
        <div class="footer">
            <div class="footer-links">
                <a href="#" class="footer-link">Help Center</a>
                <a href="#" class="footer-link">Privacy Policy</a>
                <a href="#" class="footer-link">Terms of Service</a>
                <a href="#" class="footer-link">Contact Us</a>
            </div>
            <p class="support">Need help? Contact our support team at <a href="mailto:support@yourplatform.com" style="color: #10b981;">support@yourplatform.com</a></p>
            <p class="copyright">© 2024 YourPlatform. All rights reserved.</p>
        </div>
    </div>
</body>
</html>`;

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
      background: #f8fafc;
      color: #334155;
    }

    table, td {
      border-collapse: collapse;
    }

    .container {
      width: 100%;
      max-width: 600px;
      margin: 40px auto;
      background-color: #ffffff;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.05), 0 5px 10px rgba(0, 0, 0, 0.05);
    }

    .header {
      background: linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%);
      padding: 40px 30px 30px;
      text-align: center;
      color: white;
    }

    .main-content {
      padding: 40px 30px;
    }

    .footer {
      padding: 24px 30px;
      background: #F8FAFC;
      text-align: center;
      font-size: 12px;
      color: #64748B;
    }

    .highlight {
      background: #F1F5F9;
      padding: 16px;
      border-radius: 12px;
      margin: 20px 0;
      text-align: center;
      font-weight: 500;
    }

    .icon {
      font-size: 48px;
      margin-bottom: 16px;
      display: inline-block;
    }

    .social-links a {
      display: inline-block;
      margin: 0 8px;
      color: #6366F1;
      text-decoration: none;
    }

    @media only screen and (max-width: 480px) {
      .container {
        width: 90% !important;
        margin: 20px auto;
      }
      
      .header, .main-content, .footer {
        padding: 24px 20px;
      }
    }
  </style>
</head>

<body>
  <table width="100%" cellspacing="0" cellpadding="0" border="0" align="center" bgcolor="#f8fafc">
    <tbody>
      <tr>
        <td valign="top" align="center">
          <table class="container" width="600" cellspacing="0" cellpadding="0" border="0">
            <tbody>
              <!-- Header Section -->
              <tr>
                <td class="header">
                  <table width="100%" cellspacing="0" cellpadding="0" border="0">
                    <tbody>
                      <tr>
                        <td>
                          <div class="icon">🚀</div>
                          <h1 style="margin: 0 0 8px; font-size: 28px; font-weight: 700;">You're on the Waitlist!</h1>
                          <p style="margin: 0; opacity: 0.9; font-size: 16px; font-weight: 400;">Thank you for joining DevPlex</p>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </td>
              </tr>
              
              <!-- Main Content -->
              <tr>
                <td class="main-content">
                  <table width="100%" cellspacing="0" cellpadding="0" border="0">
                    <tbody>
                      <tr>
                        <td style="padding: 0 0 16px; font-size: 16px; line-height: 160%;">
                          Hello there,
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 0 0 16px; font-size: 16px; line-height: 160%;">
                          Thank you for joining the DevPlex waitlist! We're excited to have you on board and can't wait to show you what we've been building.
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 0 0 16px; font-size: 16px; line-height: 160%;">
                          We've added the following email address to our waitlist:
                        </td>
                      </tr>
                      
                      <!-- Email Highlight -->
                      <tr>
                        <td>
                          <div class="highlight">
                            <strong style="font-size: 18px; color: #6366F1;">{{email}}</strong>
                          </div>
                        </td>
                      </tr>
                      
                      <tr>
                        <td style="padding: 16px 0 8px; font-size: 16px; line-height: 160%;">
                          <strong>What happens next?</strong>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 0 0 4px; font-size: 15px; line-height: 160%;">
                          ✅ We'll notify you as soon as DevPlex launches
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 0 0 4px; font-size: 15px; line-height: 160%;">
                          ✅ You'll get early access to all templates and resources
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 0 0 4px; font-size: 15px; line-height: 160%;">
                          ✅ Exclusive launch discounts will be sent to you
                        </td>
                      </tr>
                      
                      <tr>
                        <td style="padding: 24px 0 8px; font-size: 16px; line-height: 160%;">
                          In the meantime, follow us on social media to stay updated with our progress and get a sneak peek of what's coming!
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
                          <div class="social-links">
                            <a href="#" style="color: #6366F1; text-decoration: none; font-weight: 500;">Twitter</a> • 
                            <a href="#" style="color: #6366F1; text-decoration: none; font-weight: 500;">LinkedIn</a> • 
                            <a href="#" style="color: #6366F1; text-decoration: none; font-weight: 500;">Instagram</a>
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 0 0 8px;">
                          © 2023 DevPlex. All rights reserved.
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <a href="#" style="color: #64748B; text-decoration: underline;">Unsubscribe</a> • 
                          <a href="#" style="color: #64748B; text-decoration: underline;">Privacy Policy</a>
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
</html>`;


module.exports = {
  EMAIL_VERIFY_TEMPLATE,
  PASSWORD_RESET_TEMPLATE,
  ADMIN_VERIFY_TEMPLATE,
  JOIN_WAITING_LIST_TEMPLATE,
  NEW_USER_WELCOME_TEMPLATE
};
