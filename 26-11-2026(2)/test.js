const { remote } = require('webdriverio');
const fs = require('fs');
const csv = require('csv-parser');

// Test Data Setup
function setupTestData() {
    
    const csvData = `username,password,expected_result,test_type
standard_user,secret_sauce,success,valid
locked_out_user,secret_sauce,failure,locked_user
problem_user,secret_sauce,success,valid
performance_glitch_user,secret_sauce,success,valid
,secret_sauce,failure,empty_username
standard_user,,failure,empty_password
wrong_user,wrong_pass,failure,invalid_credentials`;

    // Updated product data with correct title for the last product
    const productData = `product_index,expected_title_contains,expected_price_range
0,Backpack,29.99
1,Bike Light,9.99
2,Bolt T-Shirt,15.99
3,Fleece Jacket,49.99
4,Onesie,7.99
5,Test.allTheThings(),15.99`;

    fs.writeFileSync('users.csv', csvData);
    fs.writeFileSync('product_data.csv', productData);
    console.log('Test data files created successfully!');
}

// Data Reading Functions
async function readCSVData(filePath) {
    return new Promise((resolve, reject) => {
        const results = [];
        fs.createReadStream(filePath)
            .pipe(csv())
            .on('data', (data) => results.push(data))
            .on('end', () => resolve(results))
            .on('error', (error) => reject(error));
    });
}

// Ecommerce Tester Class
class EcommerceTester {
    constructor(browser) {
        this.browser = browser;
    }

    // Login function
    async login(username, password) {
        try {
            await this.browser.url('https://www.saucedemo.com/');
            
            // Enter credentials
            const usernameField = await this.browser.$('#user-name');
            const passwordField = await this.browser.$('#password');
            const loginButton = await this.browser.$('#login-button');
            
            if (username) await usernameField.setValue(username);
            if (password) await passwordField.setValue(password);
            await loginButton.click();
            
            // Wait for page to load
            await this.browser.pause(2000);
            
            // Check login result
            const currentUrl = await this.browser.getUrl();
            
            if (currentUrl.includes('inventory.html')) {
                return 'success';
            } else {
                const errorElement = await this.browser.$('[data-test="error"]');
                if (await errorElement.isDisplayed()) {
                    const errorText = await errorElement.getText();
                    return `failure: ${errorText}`;
                }
            }
            return 'unknown';
            
        } catch (error) {
            return `error: ${error.message}`;
        }
    }

    // Get product count on inventory page
    async getProductCount() {
        try {
            const productElements = await this.browser.$$('.inventory_item');
            return productElements.length;
        } catch (error) {
            return 0;
        }
    }

    // Product viewing function
    async viewProduct(productIndex = 0) {
        try {
            const productElements = await this.browser.$$('.inventory_item_name');
            
            if (productElements.length > productIndex) {
                // Get product name before clicking
                const productName = await productElements[productIndex].getText();
                await productElements[productIndex].click();
                await this.browser.pause(1000);
                
                // Verify we're on product details page
                const productTitle = await this.browser.$('.inventory_details_name');
                if (await productTitle.isDisplayed()) {
                    const title = await productTitle.getText();
                    const price = await this.browser.$('.inventory_details_price').getText();
                    
                    return {
                        success: true,
                        title: title,
                        price: price,
                        expectedName: productName
                    };
                }
            }
            return { success: false };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // Add to cart functionality
    async addToCart() {
        try {
            const addToCartButton = await this.browser.$('[data-test*="add-to-cart"]');
            await addToCartButton.click();
            await this.browser.pause(500);
            
            // Check if item was added (button should change to remove)
            const removeButton = await this.browser.$('[data-test*="remove"]');
            return await removeButton.isDisplayed();
        } catch (error) {
            return false;
        }
    }

    // Go back to inventory
    async backToInventory() {
        await this.browser.back();
        await this.browser.pause(1000);
    }
}

// Main Test Execution
async function runDataDrivenTests() {
    console.log('Starting Data-Driven eCommerce Tests...');
    
    const browser = await remote({
        capabilities: {
            browserName: 'chrome',
            'goog:chromeOptions': {
                args: ['--headless', '--disable-gpu', '--window-size=1920,1080']
            }
        },
        logLevel: 'error'
    });

    try {
        const tester = new EcommerceTester(browser);
        
        // TEST 1: DATA-DRIVEN LOGIN TESTS
        console.log('TEST 1: Data-Driven Login Tests');
        console.log('==================================================');
        
        const loginTestData = await readCSVData('users.csv');
        let loginPassed = 0;
        let loginFailed = 0;
        
        for (const [index, testCase] of loginTestData.entries()) {
            console.log('Test Case ' + (index + 1) + ': ' + testCase.test_type);
            console.log('   Username: ' + (testCase.username || '(empty)'));
            console.log('   Password: ' + (testCase.password || '(empty)'));
            console.log('   Expected: ' + testCase.expected_result);
            
            const result = await tester.login(testCase.username, testCase.password);
            console.log('   Actual: ' + result);
            
            const passed = result.includes(testCase.expected_result);
            console.log('   Status: ' + (passed ? 'PASS' : 'FAIL'));
            
            if (passed) loginPassed++; else loginFailed++;
            
            // Reset for next test
            if (result === 'success') {
                await browser.url('https://www.saucedemo.com/');
            }
        }

        // TEST 2: PRODUCT INVENTORY VALIDATION
        console.log('TEST 2: Product Inventory Validation');
        console.log('==================================================');
        
        // Login with valid user first
        await tester.login('standard_user', 'secret_sauce');
        
        const productCount = await tester.getProductCount();
        console.log('Total products found: ' + productCount);
        console.log('   Status: ' + (productCount === 6 ? 'PASS' : 'FAIL'));
        
        if (productCount === 6) {
            console.log('   Correct number of products displayed');
        } else {
            console.log('   Expected 6 products');
        }

        // TEST 3: DATA-DRIVEN PRODUCT VIEWING
        console.log('TEST 3: Data-Driven Product Viewing');
        console.log('==================================================');
        
        const productTestData = await readCSVData('product_data.csv');
        let productPassed = 0;
        let productFailed = 0;
        
        for (const [index, testCase] of productTestData.entries()) {
            console.log('Product ' + (parseInt(testCase.product_index) + 1));
            console.log('   Expected to contain: "' + testCase.expected_title_contains + '"');
            console.log('   Expected price: $' + testCase.expected_price_range);
            
            const productDetails = await tester.viewProduct(parseInt(testCase.product_index));
            
            if (productDetails.success) {
                console.log('   Product loaded successfully');
                console.log('   Title: ' + productDetails.title);
                console.log('   Price: ' + productDetails.price);
                
                // Verify title contains expected text
                const titleMatch = productDetails.title.includes(testCase.expected_title_contains);
                const priceMatch = productDetails.price.includes(testCase.expected_price_range);
                
                if (titleMatch && priceMatch) {
                    console.log('   Title and price match expectations');
                    productPassed++;
                    
                    // Test add to cart functionality
                    const cartSuccess = await tester.addToCart();
                    console.log('   Add to cart: ' + (cartSuccess ? 'Success' : 'Failed'));
                    
                } else {
                    console.log('   Title or price does not match expectations');
                    productFailed++;
                }
            } else {
                console.log('   Failed to load product');
                productFailed++;
            }
            
            // Go back to product list
            await tester.backToInventory();
        }

        // COMPREHENSIVE TEST SUMMARY
        console.log('COMPREHENSIVE TEST SUMMARY');
        console.log('==================================================');
        console.log('LOGIN TESTS:');
        console.log('   Passed: ' + loginPassed);
        console.log('   Failed: ' + loginFailed);
        console.log('   Success Rate: ' + ((loginPassed/loginTestData.length)*100).toFixed(1) + '%');
        
        console.log('INVENTORY TEST:');
        console.log('   ' + (productCount === 6 ? 'PASS' : 'FAIL') + ' - Product count: ' + productCount + '/6');
        
        console.log('PRODUCT TESTS:');
        console.log('   Passed: ' + productPassed);
        console.log('   Failed: ' + productFailed);
        console.log('   Success Rate: ' + ((productPassed/productTestData.length)*100).toFixed(1) + '%');
        
        console.log('OVERALL ASSESSMENT:');
        console.log('   Data-Driven Testing Framework Working');
        console.log('   External CSV Data Files Used');
        console.log('   Complete eCommerce Journey Tested');
        console.log('   Login -> Inventory -> Product View -> Add to Cart Workflow');

    } catch (error) {
        console.log('Error during test execution: ' + error.message);
    } finally {
        await browser.deleteSession();
    }
}

// Setup and Execution
async function main() {
    try {
        console.log('Setting up test data files...');
        setupTestData();
        
        // Check dependencies
        try {
            require('webdriverio');
            require('csv-parser');
        } catch (e) {
            console.log('Please install required packages:');
            console.log('   npm install webdriverio csv-parser');
            return;
        }
        
        await runDataDrivenTests();
        
    } catch (error) {
        console.log('Setup failed: ' + error.message);
    }
}

console.log(`
DATA-DRIVEN TESTING - QUICK START
=============================================

WHAT IS FIXED:
- Uses REAL saucedemo.com test credentials
- Removed search functionality (not available on saucedemo)
- Added product inventory validation
- Improved error handling and reporting
- Added add-to-cart functionality testing
- Comprehensive test summary with metrics

SETUP STEPS:
1. Save this file as 'ecommerce-data-driven-fixed.js'
2. Run: npm install webdriverio csv-parser
3. Run: node ecommerce-data-driven-fixed.js

WHAT THIS VERSION TESTS:
- Multiple login scenarios (valid, invalid, locked users)
- Product inventory count validation
- Product details viewing for all 6 products
- Add to cart functionality
- Data-driven testing with CSV files

LEARNING OUTCOMES:
- Real-world data-driven testing
- Handling different test scenarios
- Working with actual eCommerce elements
- Comprehensive test reporting
`);

// Start the execution
if (require.main === module) {
    main();
}

module.exports = { EcommerceTester, setupTestData, readCSVData };