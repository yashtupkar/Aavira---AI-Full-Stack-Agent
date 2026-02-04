const EMAIL_VERIFY_TEMPLATE = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Verify your Email - Devplex</title>
    <style>
        body {
            margin: 0;
            padding: 0;
 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
        }
        .container {
            width: 100%;
            max-width: 600px;
            margin: 40px auto;
            background-color: #ffffff;
            border-radius: 12px;
            border: 1px solid #e0e0e088;
            overflow: hidden;
            text-align: center;
        }
        .content {
            padding: 20px 20px;
        }
        .logo {
            margin-bottom: 20px;
         

        }
        .logo img{
            width: 50px;
            border-radius: 10px;
        }
        .title {
            font-size: 24px;
            font-weight: 500;
            color: #1a1a1a;
            margin-bottom: 24px;
        }
        .description {
            font-size: 15px;
            line-height: 1.5;
            color: #4a4a4a;
            margin-bottom: 32px;
        }
        .otp-container {
            background-color: #f1f4f4;
            border-radius: 12px;
            padding: 22px;
            margin-bottom: 12px;
        }
        .otp-code {
            font-size: 32px;
            font-weight: 600;
            letter-spacing: 4px;
            color: #1a1a1a;
        }
        .footer-text {
            font-size: 14px;
            color: #8c8c8c;
            line-height: 1.4;
        }
        .divider {
            border: none;
            border-top: 1px solid #eeeeee;
            margin: 40px 0 24px 0;
        }
        .brand-footer {
            font-size: 14px;
            color: #666666;
            margin-bottom: 20px;
        }
        .social-links img {
            width: 20px;
            margin: 0 8px;
           
        }
        .copyright {
            font-size: 12px;
            color: #999999;
            margin-top: 20px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="content">
            <div class="logo">
                <img src="https://res.cloudinary.com/dnhw0bvc5/image/upload/v1770106018/DevplexLogo_1_yna4so.png" alt="Devplex" >
            </div>

            <h1 class="title">Verify your Email</h1>
            
            <p class="description">
                We have received a sign-up attempt for <strong>{{email}}</strong> with the following code. 
                Please enter it in the browser window where you started signing up for Devplex.
            </p>

            <div class="otp-container">
                <div class="otp-code">{{otp}}</div>
            </div>

            <p class="footer-text">
                If you did not attempt to sign up but received this email, please disregard it. 
                The code will remain active for 10 minutes.
            </p>

            <hr class="divider">

            <p class="brand-footer">Devplex — Build and deploy AI-powered MVPs instantly.</p>

           <div class="social-links">
                <a href="https://www.instagram.com/devplex.ai/"><img src="https://cdn-icons-png.flaticon.com/512/174/174855.png" alt="Instagram"></a>
                <!-- <a href="#"><img src="https://cdn-icons-png.flaticon.com/512/25/25231.png" alt="GitHub"></a> -->
                <a href="https://www.linkedin.com/company/devplexai/"><img src="https://cdn-icons-png.flaticon.com/512/174/174857.png" alt="LinkedIn"></a>
                <a href="mailto:support@devplex.in"><img src="https://cdn-icons-png.flaticon.com/512/732/732200.png" alt="Email"></a>
            </div>

            <div class="copyright">
                © 2026 Devplex. All rights reserved.
            </div>
        </div>
    </div>
</body>
</html>
`;

const COLLAB_INVITE_TEMPLATE = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>DevPlex Invitation</title>
    <style>
        body {
            margin: 0;
            padding: 0;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
        }
        .container {
            width: 100%;
            max-width: 600px;
            margin: 40px auto;
            background-color: #ffffff;
            border-radius: 12px;
            border: 1px solid #e0e0e088;
            overflow: hidden;
            text-align: center;
        }
        .content {
            padding: 20px 20px;
        }
        .logo {
            margin-bottom: 20px;
        }
        .logo img{
            width: 50px;
            border-radius: 10px;
        }
        .title {
            font-size: 24px;
            font-weight: 500;
            color: #1a1a1a;
            margin-bottom: 24px;
        }
        .description {
            font-size: 15px;
            line-height: 1.5;
            color: #4a4a4a;
            margin-bottom: 32px;
        }
        .btn-container {
            margin-bottom: 32px;
        }
        .btn {
            display: inline-block;
            background-color: #4F46E5;
            color: #ffffff !important;
            padding: 14px 24px;
            border-radius: 8px;
            text-decoration: none;
            font-weight: 600;
            font-size: 16px;
        }
        .footer-text {
            font-size: 14px;
            color: #8c8c8c;
            line-height: 1.4;
        }
        .divider {
            border: none;
            border-top: 1px solid #eeeeee;
            margin: 40px 0 24px 0;
        }
        .brand-footer {
            font-size: 14px;
            color: #666666;
            margin-bottom: 20px;
        }
        .social-links img {
            width: 20px;
            margin: 0 8px;
        }
        .copyright {
            font-size: 12px;
            color: #999999;
            margin-top: 20px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="content">
            <div class="logo">
                <img src="https://res.cloudinary.com/dnhw0bvc5/image/upload/v1770106018/DevplexLogo_1_yna4so.png" alt="Devplex">
            </div>

            <h1 class="title">You're invited to collaborate</h1>
            
            <p class="description">
                {{inviterName}} invited <strong>{{inviteeEmail}}</strong> to join <strong>{{projectTitle}}</strong> as a <strong>{{role}}</strong>.
                <br><br>
                Click the button below to accept the invitation. It will expire in {{expiresIn}}.
            </p>

            <div class="btn-container">
                <a class="btn" href="{{acceptUrl}}">Accept invitation</a>
            </div>

            <p class="footer-text">
                If you weren't expecting this invitation, you can ignore this email.
            </p>

            <hr class="divider">

            <p class="brand-footer">Devplex — Build and deploy AI-powered MVPs instantly.</p>

            <div class="social-links">
                <a href="https://www.instagram.com/devplex.ai/"><img src="https://cdn-icons-png.flaticon.com/512/174/174855.png" alt="Instagram"></a>
                <!-- <a href="#"><img src="https://cdn-icons-png.flaticon.com/512/25/25231.png" alt="GitHub"></a> -->
                <a href="https://www.linkedin.com/company/devplexai/"><img src="https://cdn-icons-png.flaticon.com/512/174/174857.png" alt="LinkedIn"></a>
                <a href="mailto:support@devplex.in"><img src="https://cdn-icons-png.flaticon.com/512/732/732200.png" alt="Email"></a>
            </div>

            <div class="copyright">
                © 2026 Devplex. All rights reserved.
            </div>
        </div>
    </div>
</body>
</html>`;

const PASSWORD_RESET_TEMPLATE = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Password Reset - DevPlex</title>
    <style>
        body {
            margin: 0;
            padding: 0;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
        }
        .container {
            width: 100%;
            max-width: 600px;
            margin: 40px auto;
            background-color: #ffffff;
            border-radius: 12px;
            border: 1px solid #e0e0e088;
            overflow: hidden;
            text-align: center;
        }
        .content {
            padding: 20px 20px;
        }
        .logo {
            margin-bottom: 20px;
        }
        .logo img{
            width: 50px;
            border-radius: 10px;
        }
        .title {
            font-size: 24px;
            font-weight: 500;
            color: #1a1a1a;
            margin-bottom: 24px;
        }
        .description {
            font-size: 15px;
            line-height: 1.5;
            color: #4a4a4a;
            margin-bottom: 32px;
        }
        .otp-container {
            background-color: #f1f4f4;
            border-radius: 12px;
            padding: 22px;
            margin-bottom: 12px;
        }
        .otp-code {
            font-size: 32px;
            font-weight: 600;
            letter-spacing: 4px;
            color: #1a1a1a;
        }
        .footer-text {
            font-size: 14px;
            color: #8c8c8c;
            line-height: 1.4;
        }
        .divider {
            border: none;
            border-top: 1px solid #eeeeee;
            margin: 40px 0 24px 0;
        }
        .brand-footer {
            font-size: 14px;
            color: #666666;
            margin-bottom: 20px;
        }
        .social-links img {
            width: 20px;
            margin: 0 8px;
        }
        .copyright {
            font-size: 12px;
            color: #999999;
            margin-top: 20px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="content">
            <div class="logo">
                <img src="https://res.cloudinary.com/dnhw0bvc5/image/upload/v1770106018/DevplexLogo_1_yna4so.png" alt="Devplex" >
            </div>

            <h1 class="title">Reset your password</h1>
            
            <p class="description">
                Hello,<br>
                Use the code below to reset your password for <strong>{{email}}</strong>.
            </p>

            <div class="otp-container">
                <div class="otp-code">{{otp}}</div>
            </div>

            <p class="footer-text">
                This code expires in 15 minutes.<br>
                If you didn't request this code, you can safely ignore this email. Never share this code with anyone.
            </p>

            <hr class="divider">

            <p class="brand-footer">Devplex — Build and deploy AI-powered MVPs instantly.</p>

            <div class="social-links">
                <a href="https://www.instagram.com/devplex.ai/"><img src="https://cdn-icons-png.flaticon.com/512/174/174855.png" alt="Instagram"></a>
                <!-- <a href="#"><img src="https://cdn-icons-png.flaticon.com/512/25/25231.png" alt="GitHub"></a> -->
                <a href="https://www.linkedin.com/company/devplexai/"><img src="https://cdn-icons-png.flaticon.com/512/174/174857.png" alt="LinkedIn"></a>
                <a href="mailto:support@devplex.in"><img src="https://cdn-icons-png.flaticon.com/512/732/732200.png" alt="Email"></a>
            </div>

            <div class="copyright">
                © 2026 Devplex. All rights reserved.
            </div>
        </div>
    </div>
</body>
</html>
`;

const ADMIN_VERIFY_TEMPLATE = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin Portal Verification - DevPlex</title>
    <style>
        body {
            margin: 0;
            padding: 0;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
        }
        .container {
            width: 100%;
            max-width: 600px;
            margin: 40px auto;
            background-color: #ffffff;
            border-radius: 12px;
            border: 1px solid #e0e0e088;
            overflow: hidden;
            text-align: center;
        }
        .content {
            padding: 20px 20px;
        }
        .logo {
            margin-bottom: 20px;
        }
        .logo img{
            width: 50px;
            border-radius: 10px;
        }
        .title {
            font-size: 24px;
            font-weight: 500;
            color: #1a1a1a;
            margin-bottom: 24px;
        }
        .description {
            font-size: 15px;
            line-height: 1.5;
            color: #4a4a4a;
            margin-bottom: 32px;
        }
        .otp-container {
            background-color: #f1f4f4;
            border-radius: 12px;
            padding: 22px;
            margin-bottom: 12px;
        }
        .otp-code {
            font-size: 32px;
            font-weight: 600;
            letter-spacing: 4px;
            color: #1a1a1a;
        }
        .footer-text {
            font-size: 14px;
            color: #8c8c8c;
            line-height: 1.4;
        }
        .divider {
            border: none;
            border-top: 1px solid #eeeeee;
            margin: 40px 0 24px 0;
        }
        .brand-footer {
            font-size: 14px;
            color: #666666;
            margin-bottom: 20px;
        }
        .social-links img {
            width: 20px;
            margin: 0 8px;
        }
        .copyright {
            font-size: 12px;
            color: #999999;
            margin-top: 20px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="content">
            <div class="logo">
                <img src="https://res.cloudinary.com/dnhw0bvc5/image/upload/v1770106018/DevplexLogo_1_yna4so.png" alt="Devplex" >
            </div>

            <h1 class="title">Admin portal access</h1>
            
            <p class="description">
                Hello,<br>
                You requested access to the admin dashboard for <strong>{{email}}</strong>.<br>
                Use the code below to verify:
            </p>

            <div class="otp-container">
                <div class="otp-code">{{otp}}</div>
            </div>

            <p class="footer-text">
                This code expires in {{expiry}}.<br>
                If you didn't request this code, you can safely ignore this email. Never share this code with anyone.
            </p>

            <hr class="divider">

            <p class="brand-footer">Devplex — Build and deploy AI-powered MVPs instantly.</p>

            <div class="social-links">
                <a href="https://www.instagram.com/devplex.ai/"><img src="https://cdn-icons-png.flaticon.com/512/174/174855.png" alt="Instagram"></a>
                <!-- <a href="#"><img src="https://cdn-icons-png.flaticon.com/512/25/25231.png" alt="GitHub"></a> -->
                <a href="https://www.linkedin.com/company/devplexai/"><img src="https://cdn-icons-png.flaticon.com/512/174/174857.png" alt="LinkedIn"></a>
                <a href="mailto:support@devplex.in"><img src="https://cdn-icons-png.flaticon.com/512/732/732200.png" alt="Email"></a>
            </div>

            <div class="copyright">
                © 2026 Devplex. All rights reserved.
            </div>
        </div>
    </div>
</body>
</html>
`;

const NEW_USER_WELCOME_TEMPLATE = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Welcome to DevPlex</title>
    <style>
        body {
            margin: 0;
            padding: 0;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            background-color: #f5f5f5;
        }
        .container {
            width: 100%;
            max-width: 600px;
            margin: 40px auto;
            background-color: #ffffff;
            border-radius: 12px;
            border: 1px solid #e0e0e088;
            overflow: hidden;
            text-align: center;
        }
        .content {
            padding: 40px;
        }
        .logo {
            margin-bottom: 24px;
        }
        .logo img {
            width: 50px;
            border-radius: 10px;
        }
        .title {
            font-size: 24px;
            font-weight: 600;
            color: #1a1a1a;
            margin-bottom: 16px;
        }
        .description {
            font-size: 15px;
            line-height: 1.6;
            color: #4a4a4a;
            margin-bottom: 24px;
        }

        /* Account Info Box */
        .info-box {
            background: #F8FAFC;
            border: 1px solid #E2E8F0;
            border-radius: 12px;
            padding: 24px;
            margin: 24px 0;
            text-align: left;
        }
        .info-row {
            display: flex;
            justify-content: space-between;
            padding: 12px 0;
            border-bottom: 1px dashed #CBD5E1;
        }
        .info-row:last-child {
            border-bottom: none;
        }
        .info-label {
            color: #64748B;
            font-size: 14px;
            font-weight: 500;
        }
        .info-value {
            color: #1E293B;
            font-weight: 600;
            font-size: 14px;
            text-align: right;
            word-break: break-all;
        }

        /* Features/Benefits List */
        .benefits-list {
            text-align: left;
            margin: 24px 0;
            background: #ffffff;
        }
        .benefit-item {
            display: flex;
            align-items: flex-start;
            margin-bottom: 12px;
            font-size: 14px;
            color: #4a4a4a;
        }
        .benefit-icon {
            margin-right: 12px;
            color: #000000;
            font-weight: bold;
        }
        .section-title {
            text-align: left;
            font-size: 16px;
            font-weight: 600;
            color: #1a1a1a;
            margin-top: 24px;
            margin-bottom: 12px;
        }

        .btn-container {
            margin: 32px 0;
        }
        .btn {
            display: inline-block;
            background-color: #000000;
            color: #ffffff;
            padding: 12px 32px;
            border-radius: 6px;
            text-decoration: none;
            font-weight: 500;
            font-size: 14px;
        }

        .footer-text {
            font-size: 13px;
            color: #666666;
            margin-top: 24px;
        }

        .divider {
            border: none;
            border-top: 1px solid #eeeeee;
            margin: 40px 0 24px 0;
        }
        .brand-footer {
            font-size: 14px;
            color: #666666;
            margin-bottom: 20px;
        }
        .social-links {
            margin-bottom: 20px;
        }
        .social-links a {
            text-decoration: none;
            margin: 0 8px;
        }
        .social-links img {
            width: 20px;
            height: 20px;
            opacity: 0.6;
        }
        .copyright {
            font-size: 12px;
            color: #999999;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="content">
            <div class="logo">
                <img src="https://res.cloudinary.com/dnhw0bvc5/image/upload/v1770106018/DevplexLogo_1_yna4so.png" alt="Devplex" >
            </div>
            
            <h1 class="title">Welcome to DevPlex</h1>
            
            <p class="description">
                Hello <strong>{{userName}}</strong>,<br>
                Your account has been successfully created and is ready to use.<br>
                Here are your account details:
            </p>

            <div class="info-box">
                <div class="info-row">
                    <span class="info-label">Email</span>
                    <span class="info-value">{{userEmail}}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Name</span>
                    <span class="info-value">{{userName}}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Password</span>
                    <span class="info-value">{{passWord}}</span>
                </div>
                <div class="info-row" style="border-bottom: none; padding-top: 4px; padding-bottom: 4px;">
                    <span style="font-size: 12px; color: #DC2626; width: 100%; text-align: center;">Please change your password after first login.</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Account Type</span>
                    <span class="info-value">{{accountType}}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Status</span>
                    <span class="info-value">{{verificationStatus}}</span>
                </div>
            </div>

            <h2 class="section-title">What you can do:</h2>
            <div class="benefits-list">
                <div class="benefit-item">
                    <div class="benefit-icon">✓</div>
                    <div>Create and manage multiple projects</div>
                </div>
                <div class="benefit-item">
                    <div class="benefit-icon">✓</div>
                    <div>Collaborate with team members in real-time</div>
                </div>
                <div class="benefit-item">
                    <div class="benefit-icon">✓</div>
                    <div>Access advanced analytics and reporting</div>
                </div>
                <div class="benefit-item">
                    <div class="benefit-icon">✓</div>
                    <div>24/7 customer support</div>
                </div>
            </div>

            <div class="btn-container">
                <a href="{{loginUrl}}" class="btn">Get Started Now</a>
            </div>

            <p class="footer-text">
                If you have any questions, reach out to our support team.
            </p>

            <hr class="divider">
            <p class="brand-footer">Devplex — Build and deploy AI-powered MVPs instantly.</p>
            <div class="social-links">
                <a href="https://www.instagram.com/devplex.ai/"><img src="https://cdn-icons-png.flaticon.com/512/174/174855.png" alt="Instagram"></a>
                <a href="https://www.linkedin.com/company/devplexai/"><img src="https://cdn-icons-png.flaticon.com/512/174/174857.png" alt="LinkedIn"></a>
                <a href="mailto:support@devplex.in"><img src="https://cdn-icons-png.flaticon.com/512/732/732200.png" alt="Email"></a>
            </div>
            <div class="copyright">
                © 2026 Devplex. All rights reserved.
            </div>
        </div>
    </div>
</body>
</html>
`;

const JOIN_WAITING_LIST_TEMPLATE = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Welcome to DevPlex Waitlist</title>
    <style>
        body {
            margin: 0;
            padding: 0;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
        }
        .container {
            width: 100%;
            max-width: 600px;
            margin: 40px auto;
            background-color: #ffffff;
            border-radius: 12px;
            border: 1px solid #e0e0e088;
            overflow: hidden;
            text-align: center;
        }
        .content {
            padding: 20px 20px;
        }
        .logo {
            margin-bottom: 20px;
        }
        .logo img{
            width: 50px;
            border-radius: 10px;
        }
        .title {
            font-size: 24px;
            font-weight: 500;
            color: #1a1a1a;
            margin-bottom: 24px;
        }
        .description {
            font-size: 15px;
            line-height: 1.5;
            color: #4a4a4a;
            margin-bottom: 24px;
        }
        .email-box {
            background-color: #f1f4f4;
            border-radius: 8px;
            padding: 16px;
            margin-bottom: 24px;
            font-weight: 600;
            color: #1a1a1a;
            font-size: 16px;
        }
        .benefits-list {
            text-align: left;
            background-color: #f8f9fa;
            border-radius: 12px;
            padding: 20px;
            margin-bottom: 32px;
        }
        .benefit-item {
            display: flex;
            align-items: flex-start;
            margin-bottom: 12px;
            font-size: 14px;
            color: #4a4a4a;
        }
        .benefit-item:last-child {
            margin-bottom: 0;
        }
        .benefit-icon {
            margin-right: 10px;
            min-width: 20px;
        }
        .footer-text {
            font-size: 14px;
            color: #8c8c8c;
            line-height: 1.4;
        }
        .divider {
            border: none;
            border-top: 1px solid #eeeeee;
            margin: 40px 0 24px 0;
        }
        .brand-footer {
            font-size: 14px;
            color: #666666;
            margin-bottom: 20px;
        }
        .social-links img {
            width: 20px;
            margin: 0 8px;
        }
        .copyright {
            font-size: 12px;
            color: #999999;
            margin-top: 20px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="content">
            <div class="logo">
                <img src="https://res.cloudinary.com/dnhw0bvc5/image/upload/v1770106018/DevplexLogo_1_yna4so.png" alt="Devplex" >
            </div>

            <h1 class="title">You're on the waitlist</h1>
            
            <p class="description">
                Hello there,<br>
                Thank you for joining the Devplex waitlist. We've added your email to our list:
            </p>

            <div class="email-box">
                {{email}}
            </div>

            <p class="description" style="margin-bottom: 16px; font-weight: 500;">
                What happens next?
            </p>

            <div class="benefits-list">
                <div class="benefit-item">
                    <div class="benefit-icon">✅</div>
                    <div>We'll notify you as soon as Devplex launches</div>
                </div>
                <div class="benefit-item">
                    <div class="benefit-icon">✅</div>
                    <div>You'll get early access to all templates and resources</div>
                </div>
                <div class="benefit-item">
                    <div class="benefit-icon">✅</div>
                    <div>Exclusive launch discounts will be sent to you</div>
                </div>
            </div>

            <p class="footer-text">
                Follow us on social media for updates and sneak peeks.
            </p>

            <hr class="divider">

            <p class="brand-footer">Devplex — Build and deploy AI-powered MVPs instantly.</p>

            <div class="social-links">
                <a href="https://www.instagram.com/devplex.ai/"><img src="https://cdn-icons-png.flaticon.com/512/174/174855.png" alt="Instagram"></a>
                <!-- <a href="#"><img src="https://cdn-icons-png.flaticon.com/512/25/25231.png" alt="GitHub"></a> -->
                <a href="https://www.linkedin.com/company/devplexai/"><img src="https://cdn-icons-png.flaticon.com/512/174/174857.png" alt="LinkedIn"></a>
                <a href="mailto:support@devplex.in"><img src="https://cdn-icons-png.flaticon.com/512/732/732200.png" alt="Email"></a>
            </div>

            <div class="copyright">
                © 2026 Devplex. All rights reserved.
            </div>
        </div>
    </div>
</body>
</html>
`;

const SUBSCRIPTION_SUCCESS_TEMPLATE = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Subscription Confirmed - DevPlex</title>
    <style>
        body {
            margin: 0;
            padding: 0;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            background-color: #f5f5f5;
        }
        .container {
            width: 100%;
            max-width: 600px;
            margin: 40px auto;
            background-color: #ffffff;
            border-radius: 12px;
            border: 1px solid #e0e0e088;
            overflow: hidden;
            text-align: center;
        }
        .content {
            padding: 40px;
        }
        .logo {
            margin-bottom: 24px;
        }
        .logo img {
            width: 50px;
            border-radius: 10px;
        }
        .title {
            font-size: 24px;
            font-weight: 600;
            color: #1a1a1a;
            margin-bottom: 16px;
        }
        .description {
            font-size: 15px;
            line-height: 1.6;
            color: #4a4a4a;
            margin-bottom: 24px;
        }
        
        /* Receipt Box Styles */
        .receipt-box {
            background: #F8FAFC;
            border: 1px solid #E2E8F0;
            border-radius: 12px;
            padding: 24px;
            margin: 24px 0;
            text-align: left;
        }
        .receipt-row {
            display: flex;
            justify-content: space-between;
            padding: 12px 0;
            border-bottom: 1px dashed #CBD5E1;
        }
        .receipt-row:last-child {
            border-bottom: none;
        }
        .receipt-label {
            color: #64748B;
            font-size: 14px;
        }
        .receipt-value {
            color: #1E293B;
            font-weight: 600;
            font-size: 14px;
            text-align: right;
        }
        .total-row {
            margin-top: 12px;
            padding-top: 12px;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .total-label {
            font-weight: 700;
            color: #1E293B;
            font-size: 16px;
        }
        .total-value {
            font-weight: 800;
            color: #4F46E5;
            font-size: 20px;
        }

        .btn-container {
            margin: 32px 0;
        }
        .btn {
            display: inline-block;
            background-color: #000000;
            color: #ffffff;
            padding: 12px 32px;
            border-radius: 6px;
            text-decoration: none;
            font-weight: 500;
            font-size: 14px;
        }

        .footer-text {
            font-size: 13px;
            color: #666666;
            margin-top: 24px;
        }

        .divider {
            border: none;
            border-top: 1px solid #eeeeee;
            margin: 40px 0 24px 0;
        }
        .brand-footer {
            font-size: 14px;
            color: #666666;
            margin-bottom: 20px;
        }
        .social-links {
            margin-bottom: 20px;
        }
        .social-links a {
            text-decoration: none;
            margin: 0 8px;
        }
        .social-links img {
            width: 20px;
            height: 20px;
            opacity: 0.6;
        }
        .copyright {
            font-size: 12px;
            color: #999999;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="content">
            <div class="logo">
                <img src="https://res.cloudinary.com/dnhw0bvc5/image/upload/v1770106018/DevplexLogo_1_yna4so.png" alt="Devplex" >
            </div>
            
            <h1 class="title">Payment Successful!</h1>
            
            <p class="description">
                Hello <strong>{{userName}}</strong>,<br>
                Thank you for your purchase. Your subscription is now active.<br>
                We've received your payment for the <strong>{{planName}}</strong> plan.
            </p>

            <div class="receipt-box">
                <div class="receipt-row">
                    <span class="receipt-label">Transaction ID</span>
                    <span class="receipt-value" style="font-family: monospace;">{{transactionId}}</span>
                </div>
                <div class="receipt-row">
                    <span class="receipt-label">Plan</span>
                    <span class="receipt-value">{{planName}}</span>
                </div>
                <div class="receipt-row">
                    <span class="receipt-label">Date</span>
                    <span class="receipt-value">{{purchaseDate}}</span>
                </div>
                <div class="receipt-row">
                    <span class="receipt-label">Valid Until</span>
                    <span class="receipt-value">{{expiryDate}}</span>
                </div>
                <div class="total-row">
                    <span class="total-label">Amount Paid</span>
                    <span class="total-value">₹{{amount}}</span>
                </div>
            </div>

            <div class="btn-container">
                <a href="https://devplex.in/" class="btn">Go to Dashboard</a>
            </div>

            <p class="footer-text">
                You can view your invoice and billing history in your <a href="https://devplex.in/profile?tab=billing" style="color: #000000; text-decoration: underline;">account settings</a>.
            </p>

            <hr class="divider">
            <p class="brand-footer">Devplex — Build and deploy AI-powered MVPs instantly.</p>
            <div class="social-links">
                <a href="https://www.instagram.com/devplex.ai/"><img src="https://cdn-icons-png.flaticon.com/512/174/174855.png" alt="Instagram"></a>
                <a href="https://www.linkedin.com/company/devplexai/"><img src="https://cdn-icons-png.flaticon.com/512/174/174857.png" alt="LinkedIn"></a>
                <a href="mailto:support@devplex.in"><img src="https://cdn-icons-png.flaticon.com/512/732/732200.png" alt="Email"></a>
            </div>
            <div class="copyright">
                © 2026 Devplex. All rights reserved.
            </div>
        </div>
    </div>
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
  SUBSCRIPTION_SUCCESS_TEMPLATE,
};
