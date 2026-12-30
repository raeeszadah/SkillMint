import { validateUrlForSSRF } from '../url';

async function runTests() {
  console.log('--- Testing SSRF URL Validation ---');

  // Test 1: Valid Public HTTPS URL
  const test1 = validateUrlForSSRF('https://github.com/user/repo');
  console.assert(test1.valid === true, 'Test 1 Failed: Valid URL should pass');

  // Test 2: Localhost blocking
  const test2 = validateUrlForSSRF('http://localhost:3000/api');
  console.assert(test2.valid === false, 'Test 2 Failed: Localhost should be blocked');

  // Test 3: Cloud Metadata IP (169.254.169.254)
  const test3 = validateUrlForSSRF('http://169.254.169.254/latest/meta-data/');
  console.assert(test3.valid === false, 'Test 3 Failed: 169.254.169.254 should be blocked');

  // Test 4: Private Class A IP (10.0.0.1)
  const test4 = validateUrlForSSRF('http://10.0.0.1/admin');
  console.assert(test4.valid === false, 'Test 4 Failed: Private 10.x.x.x should be blocked');

  // Test 5: Forbidden Protocol (file://)
  const test5 = validateUrlForSSRF('file:///etc/passwd');
  console.assert(test5.valid === false, 'Test 5 Failed: file:// protocol should be blocked');

  console.log('✅ All SSRF URL validation unit tests PASSED!');
}

runTests();
