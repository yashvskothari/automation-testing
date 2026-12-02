const { exec } = require('child_process');
const fs = require('fs');

console.log(' Lab 9: Parameterized User Behavior Tests');
console.log('===========================================\n');

// Read and display test data
const userData = require('./userData.json');

console.log('TEST DATA OVERVIEW:');
console.log(`Registration test cases: ${userData.registrationData.length}`);
userData.registrationData.forEach((test, index) => {
    console.log(`   ${index + 1}. ${test.testName}`);
});

console.log(`\n Login test cases: ${userData.loginData.length}`);
userData.loginData.forEach((test, index) => {
    console.log(`  ${index + 1}. ${test.testName}`);
});

console.log('\n Starting tests in 3 seconds...\n');

setTimeout(async () => {
    try {
        // Run registration tests
        console.log('1. RUNNING REGISTRATION TESTS...');
        require('./parameterizedRegistration.js');
        
        // Wait a bit before login tests
        setTimeout(() => {
            console.log('\n2. RUNNING LOGIN TESTS...');
            require('./parameterizedLogin.js');
        }, 5000);
        
    } catch (error) {
        console.log(' Error running tests:', error.message);
    }
}, 3000);


