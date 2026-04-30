import { Redis } from 'ioredis';

const redis = new Redis();
const API_URL = 'http://localhost:3000/api/v1/user';

async function runTests() {
  console.log('--- STARTING CONCURRENCY TESTS ---');

  // Test 1: Concurrent Signup (Same Email)
  console.log('\n[Test 1] Concurrent Signup with Same Email');
  const testEmail = `test_${Date.now()}@example.com`;
  const signupPayload = {
    name: 'Test User',
    email: testEmail,
    password: 'password123',
  };

  const signupPromises = [];
  for (let i = 0; i < 5; i++) {
    signupPromises.push(
      fetch(`${API_URL}/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(signupPayload),
      }).then(async (res) => {
        const data = await res.json();
        return { status: res.status, data };
      })
    );
  }

  const signupResults = await Promise.all(signupPromises);
  const successfulSignups = signupResults.filter((r) => r.status === 201);
  const failedSignups = signupResults.filter((r) => r.status !== 201);

  console.log(`Expected 1 success, got: ${successfulSignups.length}`);
  console.log(`Expected 4 failures, got: ${failedSignups.length}`);

  if (successfulSignups.length !== 1) {
    console.error('❌ Concurrent signup failed to enforce uniqueness!');
    return;
  }
  console.log('✅ Concurrent signup passed!');

  const userId = successfulSignups[0].data.user;

  // Test 2: Concurrent Logins (10 simultaneous logins)
  console.log('\n[Test 2] Concurrent Logins (10 simultaneous requests)');
  const loginPayload = {
    email: testEmail,
    password: 'password123',
  };

  const loginPromises = [];
  for (let i = 0; i < 10; i++) {
    loginPromises.push(
      fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginPayload),
      }).then(async (res) => {
        // Capture cookies to see deviceTokens if needed, but not strictly necessary here
        const data = await res.json();
        return { status: res.status, data };
      })
    );
  }

  const loginResults = await Promise.all(loginPromises);
  const successfulLogins = loginResults.filter((r) => r.status === 201);
  
  console.log(`Expected 10 successful logins, got: ${successfulLogins.length}`);
  if (successfulLogins.length !== 10) {
    console.error('❌ Not all concurrent logins succeeded!');
  }

  // Verification: Check Redis active devices
  const activeDevicesKey = `user:${userId}:activedevices`;
  const deviceCount = await redis.zcard(activeDevicesKey);
  
  console.log(`\nActive Devices in Redis: ${deviceCount} (Expected: 2)`);
  if (deviceCount === 2) {
    console.log('✅ Concurrency perfectly handled! Device limit strictly enforced to 2.');
  } else {
    console.error(`❌ Concurrency failure! Device count is ${deviceCount}`);
  }

  // Cleanup
  await redis.del(`user:${userId}:sessions`);
  await redis.del(`user:${userId}:activedevices`);
  console.log('\n--- TESTS COMPLETE ---');
  process.exit(0);
}

runTests().catch(console.error);
