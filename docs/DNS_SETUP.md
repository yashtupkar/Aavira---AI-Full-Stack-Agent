# DNS Setup Guide for Devplex.in Subdomain Publishing

This guide explains how to configure DNS for wildcard subdomain publishing on devplex.in using Netlify.

## Overview

To enable subdomain publishing (e.g., `myproject.devplex.in`), you need to configure DNS to point all subdomains (`*.devplex.in`) to Netlify's servers. This allows Netlify to automatically handle SSL certificates and routing for any subdomain.

## Prerequisites

- Domain `devplex.in` registered with a DNS provider
- Netlify account with API access
- Access to DNS management for devplex.in

## Step 1: Configure Netlify DNS

### Option A: Use Netlify as DNS Provider (Recommended)

1. **Add Domain to Netlify:**
   - Go to [Netlify Dashboard](https://app.netlify.com)
   - Navigate to **Domain settings** → **Add custom domain**
   - Add `devplex.in` as your domain

2. **Configure DNS Records:**
   - Netlify will provide you with DNS nameservers
   - Update your domain registrar to use Netlify's nameservers:
     ```
     dns1.p01.nsone.net
     dns2.p01.nsone.net
     dns3.p01.nsone.net
     dns4.p01.nsone.net
     ```
   - Note: Actual nameservers may vary - check Netlify dashboard for your specific nameservers

3. **Add Wildcard DNS Record:**
   - In Netlify DNS settings, add an A record:
     ```
     Type: A
     Name: *
     Value: [Netlify's IP addresses - see below]
     ```
   - Or use CNAME (if supported):
     ```
     Type: CNAME
     Name: *
     Value: [Your Netlify site domain]
     ```

### Option B: Use External DNS Provider

If you prefer to keep DNS management with your current provider:

1. **Get Netlify's IP Addresses:**
   - Netlify uses multiple IP addresses for load balancing
   - Current IPs (verify in Netlify dashboard):
     
   - Note: These IPs may change. Check Netlify's documentation for current IPs.

2. **Add Wildcard A Record:**
   - In your DNS provider's control panel:
     ```
     Type: A
     Name: *
     Host: *
     Value: 75.2.60.5
     TTL: 3600 (or default)
     ```

3. **Add Main Domain A Record (if needed):**
   ```
   Type: A
   Name: @
   Value: 75.2.60.5
   ```

## Step 2: Verify DNS Configuration

### Test DNS Resolution

1. **Check Wildcard DNS:**
   ```bash
   # Test random subdomain
   nslookup test123.devplex.in
   
   # Should return Netlify's IP address
   ```

2. **Check DNS Propagation:**
   - Use online tools like:
     - [whatsmydns.net](https://www.whatsmydns.net)
     - [dnschecker.org](https://dnschecker.org)
   - Search for `*.devplex.in` or a test subdomain like `test.devplex.in`
   - Wait for DNS propagation (can take 24-48 hours, usually much faster)

### Common DNS Providers

#### Cloudflare
1. Go to DNS settings
2. Add A record:
   - Name: `*`
   - IPv4 address: `75.2.60.5`
   - Proxy status: DNS only (gray cloud)
   - TTL: Auto

#### AWS Route 53
1. Create hosted zone for `devplex.in`
2. Create A record:
   - Record name: `*`
   - Record type: A
   - Value: `75.2.60.5`
   - TTL: 300

#### Google Domains / GoDaddy
1. Navigate to DNS management
2. Add A record:
   - Host: `*`
   - Points to: `75.2.60.5`
   - TTL: 3600

## Step 3: Configure Netlify for Custom Domain

1. **Add Domain to Netlify Site:**
   - In Netlify dashboard, go to your site settings
   - Navigate to **Domain settings**
   - Click **Add custom domain**
   - Add `devplex.in` (main domain)
   - Netlify will automatically handle `*.devplex.in` subdomains

2. **Verify Domain Ownership:**
   - Netlify may require domain verification
   - Add the verification TXT record to your DNS if prompted

3. **Enable Automatic HTTPS:**
   - Netlify automatically provisions SSL certificates for all subdomains
   - This happens automatically when domains are added via API

## Step 4: Environment Variables

Ensure your backend has the following environment variables:

```env
# Netlify API Token
NETLIFY_TOKEN=your_netlify_api_token_here

# Base domain for subdomains
PUBLISH_BASE_DOMAIN=devplex.in

# Optional: Netlify Account ID (for team deployments)
NETLIFY_ACCOUNT_ID=your_account_id
```

### Getting Netlify API Token

1. Go to [Netlify User Settings](https://app.netlify.com/user/applications)
2. Navigate to **Applications** → **New access token**
3. Create a token with appropriate permissions
4. Copy the token to your `.env` file

## Step 5: Testing

1. **Deploy a Test Project:**
   - Use the deployment feature in Devplex
   - Deploy a project with a test subdomain
   - Wait for deployment to complete

2. **Verify Subdomain:**
   - Visit `https://[subdomain].devplex.in`
   - Should load your deployed project
   - Check SSL certificate (should be valid)

3. **Check DNS Propagation:**
   - If subdomain doesn't resolve immediately, wait for DNS propagation
   - Can take a few minutes to 48 hours (usually 15-30 minutes)

## Troubleshooting

### Subdomain Not Resolving

1. **Check DNS Records:**
   ```bash
   dig *.devplex.in
   nslookup test.devplex.in
   ```

2. **Verify Wildcard Record:**
   - Ensure wildcard (`*`) A record exists
   - Check TTL hasn't expired
   - Verify IP address is correct

3. **Check DNS Propagation:**
   - Use DNS checker tools
   - Wait for propagation if recently added

### SSL Certificate Issues

1. **Wait for Certificate Provisioning:**
   - Netlify automatically provisions SSL certificates
   - Can take 5-10 minutes after domain is added

2. **Check Netlify Dashboard:**
   - Go to Domain settings
   - Verify domain is verified
   - Check SSL certificate status

3. **Force Certificate Provision:**
   - In Netlify dashboard, trigger certificate provisioning
   - Or wait for automatic provisioning

### Deployment Fails with Domain Error

1. **Check Netlify API Token:**
   - Verify token is valid
   - Check token has necessary permissions

2. **Verify Domain in Netlify:**
   - Ensure `devplex.in` is added to Netlify
   - Check domain verification status

3. **Check API Limits:**
   - Netlify has rate limits on API calls
   - Wait and retry if rate limited

### Common DNS Errors

**Error: "Domain not found"**
- Domain not added to Netlify
- DNS not pointing to Netlify

**Error: "DNS not configured"**
- Wildcard DNS record missing
- DNS propagation not complete

**Error: "SSL certificate pending"**
- Wait 5-10 minutes for automatic provisioning
- Check domain verification in Netlify

## Security Considerations

1. **Rate Limiting:**
   - Implement rate limiting on deployment endpoints
   - Prevent abuse of subdomain creation

2. **Subdomain Validation:**
   - System validates subdomain format
   - Reserved subdomains are blocked (www, api, admin, etc.)

3. **Access Control:**
   - Only project owners can deploy
   - Authentication required for all deployment operations

## Maintenance

1. **Monitor DNS:**
   - Regularly check DNS resolution
   - Monitor for DNS propagation issues

2. **Update IP Addresses:**
   - Netlify IPs may change
   - Update DNS records if IPs change

3. **SSL Certificate Renewal:**
   - Netlify handles automatic renewal
   - No manual intervention needed

## Additional Resources

- [Netlify DNS Documentation](https://docs.netlify.com/domains-https/custom-domains/configure-external-dns/)
- [Netlify API Documentation](https://docs.netlify.com/api/get-started/)
- [Wildcard DNS Guide](https://en.wikipedia.org/wiki/Wildcard_DNS_record)

## Support

If you encounter issues:
1. Check Netlify dashboard for domain status
2. Verify DNS configuration
3. Check backend logs for deployment errors
4. Review Netlify API response for detailed error messages

