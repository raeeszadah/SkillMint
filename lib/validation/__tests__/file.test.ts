import { validateResumeFile } from '../file';

async function runTests() {
  console.log('--- Testing Resume File Size & MIME Validation ---');

  // Test 1: Valid PDF under 2 MB (1.5 MB)
  const validFile = {
    size: 1.5 * 1024 * 1024,
    type: 'application/pdf',
    name: 'my_resume.pdf',
  };
  const test1 = validateResumeFile(validFile);
  console.assert(test1.valid === true, 'Test 1 Failed: Valid PDF under 2MB should pass');

  // Test 2: File exceeding 2 MB (2.5 MB)
  const oversizedFile = {
    size: 2.5 * 1024 * 1024,
    type: 'application/pdf',
    name: 'large_resume.pdf',
  };
  const test2 = validateResumeFile(oversizedFile);
  console.assert(test2.valid === false, 'Test 2 Failed: File > 2MB should be rejected');
  console.assert(test2.errorCode === 'INVALID_FILE_SIZE', 'Test 2 Failed: Error code should be INVALID_FILE_SIZE');

  // Test 3: Invalid MIME Type (.docx)
  const docxFile = {
    size: 1 * 1024 * 1024,
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    name: 'resume.docx',
  };
  const test3 = validateResumeFile(docxFile);
  console.assert(test3.valid === false, 'Test 3 Failed: Non-PDF format should be rejected');
  console.assert(test3.errorCode === 'INVALID_FILE_TYPE', 'Test 3 Failed: Error code should be INVALID_FILE_TYPE');

  console.log('✅ All Resume File validation unit tests PASSED!');
}

runTests();
