import { URL } from 'url';

// Private and reserved IP ranges to prevent SSRF vulnerabilities
const BLOCKED_IP_PATTERNS = [
  /^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/,                // Loopback (127.0.0.0/8)
  /^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/,                 // Private class A (10.0.0.0/8)
  /^172\.(1[6-9]|2[0-9]|3[0-1])\.\d{1,3}\.\d{1,3}$/,  // Private class B (172.16.0.0/12)
  /^192\.168\.\d{1,3}\.\d{1,3}$/,                    // Private class C (192.168.0.0/16)
  /^169\.254\.\d{1,3}\.\d{1,3}$/,                    // Link-local / Cloud Metadata (169.254.0.0/16)
  /^0\.0\.0\.0$/,                                    // All interfaces
  /^::1$/,                                           // IPv6 Loopback
  /^fe80:/i,                                         // IPv6 Link-local
  /^fc00:/i,                                         // IPv6 Unique local
];

const BLOCKED_HOSTNAMES = [
  'localhost',
  'metadata.google.internal',
  '169.254.169.254',
];

export interface SSRFValidationResult {
  valid: boolean;
  reason?: string;
  sanitizedUrl?: string;
}

/**
 * Validates a target URL against SSRF threats (private IPs, internal hostnames, metadata endpoints).
 */
export function validateUrlForSSRF(inputUrl: string): SSRFValidationResult {
  if (!inputUrl || typeof inputUrl !== 'string') {
    return { valid: false, reason: 'URL string is required' };
  }

  let parsed: URL;
  try {
    parsed = new URL(inputUrl.trim());
  } catch {
    return { valid: false, reason: 'Invalid URL format' };
  }

  // Enforce HTTP / HTTPS protocol only
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { valid: false, reason: `Unsupported protocol: ${parsed.protocol}. Only http and https are allowed.` };
  }

  const hostname = parsed.hostname.toLowerCase();

  // Block known internal hostnames
  if (BLOCKED_HOSTNAMES.includes(hostname)) {
    return { valid: false, reason: 'Access to internal hostnames and metadata endpoints is forbidden' };
  }

  // Block private IP addresses
  for (const pattern of BLOCKED_IP_PATTERNS) {
    if (pattern.test(hostname)) {
      return { valid: false, reason: 'Access to private and internal IP ranges is forbidden' };
    }
  }

  return {
    valid: true,
    sanitizedUrl: parsed.toString(),
  };
}
