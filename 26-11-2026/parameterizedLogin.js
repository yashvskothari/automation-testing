const { Builder, By, until } = require('selenium-webdriver');
const assert = require('assert');
const userData = require('./userData.json');

async function runParameterizedLoginTests() {
    console.log(' Starting Parameterized Login Tests...\n');
    
    let driver = await new Builder()
        .forBrowser('chrome')
        .build();

    try {
        const testCases = userData.loginData;
        let passedTests = 0;
        let failedTests = 0;

        console.log(` Running ${testCases.length} login test cases...\n`);

        for (let i = 0; i < testCases.length; i++) {
            const testCase = testCases[i];
            
            console.log(`- Test Case ${i + 1}: ${testCase.testName} -`);
            console.log(` Credentials: ${testCase.email} / ${testCase.password}`);

            try {
                // Navigate to demo login page
                await driver.get('https://demoqa.com/login');
                await driver.sleep(2000);

                // Fill login form with parameterized data
                await driver.findElement(By.id('userName')).sendKeys(testCase.email);
                await driver.findElement(By.id('password')).sendKeys(testCase.password);
                
                // Click login button
                await driver.findElement(By.id('login')).click();
                await driver.sleep(2000);

                // Verify results based on expected outcome
                if (testCase.expectedResult === 'success') {
                    // Check for successful login indicators
                    try {
                        // Look for successful login elements
                        await driver.wait(until.urlContains('profile'), 3000);
                        console.log(' Login SUCCESSFUL - Redirected to profile');
                        console.log(' Test Case PASSED\n');
                        passedTests++;
                        
                        // Logout for next test
                        await driver.findElement(By.id('submit')).click();
                        await driver.sleep(1000);
                        
                    } catch (error) {
                        console.log(' Expected success but login failed');
                        failedTests++;
                    }
                    
                } else {
                    // Check for error messages
                    try {
                        const errorMessage = await driver.findElement(By.id('name')).getText();
                        console.log(` Login FAILED as expected - Error: ${errorMessage}`);
                        console.log(' Test Case PASSED\n');
                        passedTests++;
                        
                    } catch (error) {
                        console.log(' Expected error but login might have succeeded');
                        failedTests++;
                    }
                }

            } catch (error) {
                console.log(` Test Case execution error: ${error.message}\n`);
                failedTests++;
            }
        }

        // Test Summary
        console.log(' ===== LOGIN TEST SUMMARY =====');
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
runParameterizedLoginTests();


