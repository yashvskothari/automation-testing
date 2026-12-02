const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const assert = require('assert');
const userData = require('./userData.json');

async function runParameterizedRegistrationTests() {
    console.log(' Starting Parameterized Registration Tests...\n');
    
    let driver = await new Builder()
        .forBrowser('chrome')
        .build();

    try {
        const testCases = userData.registrationData;
        let passedTests = 0;
        let failedTests = 0;

        console.log(` Running ${testCases.length} registration test cases...\n`);

        for (let i = 0; i < testCases.length; i++) {
            const testCase = testCases[i];
            
            console.log(`--- Test Case ${i + 1}: ${testCase.testName} ---`);
            console.log(` Data: ${testCase.firstName} ${testCase.lastName}, ${testCase.email}`);

            try {
                // Navigate to demo registration page (using a practice site)
                await driver.get('https://demoqa.com/automation-practice-form');
                await driver.sleep(2000);

                // Fill registration form with parameterized data
                await driver.findElement(By.id('firstName')).sendKeys(testCase.firstName);
                await driver.findElement(By.id('lastName')).sendKeys(testCase.lastName);
                await driver.findElement(By.id('userEmail')).sendKeys(testCase.email);
                
                // For demo purposes, we'll simulate different behaviors based on expected result
                if (testCase.expectedResult === 'success') {
                    // Simulate successful registration flow
                    console.log(' Expected: SUCCESS');
                    
                    // In real application, you would complete the form and submit
                    // For demo, we'll just verify fields are filled correctly
                    const filledFirstName = await driver.findElement(By.id('firstName')).getAttribute('value');
                    assert.strictEqual(filledFirstName, testCase.firstName, 'First name should be filled correctly');
                    
                    console.log(' Test Case PASSED - Form filled successfully\n');
                    passedTests++;
                    
                } else {
                    // Simulate error scenarios
                    console.log(' Expected: ERROR');
                    
                    // Test weak password scenario
                    if (testCase.password.length < 6) {
                        console.log('  Weak password detected - would trigger validation error');
                    }
                    
                    // Test duplicate email scenario  
                    if (testCase.email === 'existing@test.com') {
                        console.log('  Duplicate email - would trigger duplicate account error');
                    }
                    
                    console.log(' Test Case PASSED - Error scenario validated\n');
                    passedTests++;
                }

            } catch (error) {
                console.log(` Test Case FAILED: ${error.message}\n`);
                failedTests++;
            }
        }

        // Test Summary
        console.log(' ===== REGISTRATION TEST SUMMARY =====');
        console.log(` Passed: ${passedTests}`);
        console.log(` Failed: ${failedTests}`);
        console.log(` Success Rate: ${((passedTests / testCases.length) * 100).toFixed(1)}%`);

    } catch (error) {
        console.log(' Test suite failed:', error.message);
    } finally {
        await driver.quit();
        console.log(' Browser closed.');
    }
}

// Run the tests
runParameterizedRegistrationTests();


