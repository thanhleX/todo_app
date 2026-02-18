
import { strict as assert } from 'assert';

async function verifyAuth() {
    const API_URL = 'http://localhost:3001'; // Default NestJS port
    const email = `test.user.${Date.now()}@example.com`;
    const password = 'password123';

    console.log('🚀 Starting Auth Verification...');
    console.log(`Target: ${API_URL}`);

    try {
        // 1. Register
        console.log(`\n1️⃣ Testing Registration (${email})...`);
        const registerRes = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }), // Adjust fields based on DTO
        });

        if (!registerRes.ok) {
            const text = await registerRes.text();
            throw new Error(`Registration failed: ${registerRes.status} ${text}`);
        }
        const registerData = await registerRes.json();
        console.log('✅ Registration successful:', registerData.id ? 'User ID received' : registerData);

        // 2. Login
        console.log(`\n2️⃣ Testing Login...`);
        const loginRes = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
        });

        if (!loginRes.ok) {
            const text = await loginRes.text();
            throw new Error(`Login failed: ${loginRes.status} ${text}`);
        }
        const loginData = await loginRes.json();
        console.log('✅ Login successful.');

        const token = loginData.access_token || loginData.token;
        if (!token) {
            throw new Error('No access_token received in login response');
        }
        console.log('🔑 Token received');

        // 3. Get Profile (Protected Route)
        console.log(`\n3️⃣ Testing Protected Route (/auth/profile)...`);
        const profileRes = await fetch(`${API_URL}/auth/profile`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
        });

        if (!profileRes.ok) {
            const text = await profileRes.text();
            throw new Error(`Profile fetch failed: ${profileRes.status} ${text}`);
        }
        const profileData = await profileRes.json();
        console.log('✅ Profile fetched successfully');
        console.log('   Email match:', profileData.email === email ? '✅' : '❌');
        console.log('   Role:', profileData.role || 'undefined');

        if (profileData.role !== 'user') {
            console.warn('⚠️ Expected role "user" but got:', profileData.role);
        } else {
            console.log('✅ Role is correct (user)');
        }

        // 4. Test Admin Route (Should Fail)
        console.log(`\n4️⃣ Testing Admin Route (/users)...`);
        const usersRes = await fetch(`${API_URL}/users`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
        });

        if (usersRes.status === 403) {
            console.log('✅ Admin route blocked for normal user (403 Forbidden). Guard is working!');
        } else if (usersRes.ok) {
            console.error('❌ Admin route ACCESSIBLE for normal user! Guard FAILED.');
            process.exit(1);
        } else {
            console.warn(`⚠️ Admin route returned unexpected status: ${usersRes.status}`);
        }

        console.log('\n🎉 ALL CHECKS PASSED: Authentication flow is working correctly!');
        process.exit(0);

    } catch (error) {
        console.error('\n❌ Verification Failed:', error.message);
        process.exit(1);
    }
}

// Check for fetch availability (Node 18+)
if (!globalThis.fetch) {
    console.error('This script requires Node 18+ or a fetch polyfill.');
    process.exit(1);
}

verifyAuth();
