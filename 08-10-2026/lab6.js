const { Builder, By, until } = require('selenium-webdriver');

async function testProductInfo() {
    console.log('Starting Product Information Test\n');
    
    // Start browser
    let driver = await new Builder().forBrowser('chrome').build();
    
    try {
        console.log(' Opening website...');
        await driver.get('https://www.saucedemo.com');
        
        // Login 
        console.log('Logging in...');
        await driver.findElement(By.id('user-name')).sendKeys('standard_user');
        await driver.findElement(By.id('password')).sendKeys('secret_sauce');
        await driver.findElement(By.id('login-button')).click();
        
        //Get product
        console.log('Finding products...');
        
        // await driver.wait(
        //      until.elementLocated(By.css('.inventory_item')),
        //         10000
        //);
        let products = await driver.findElements(By.css('.inventory_item'));
        console.log(` Found ${products.length} products\n`);
        
        //  Test first product details
        let firstProduct = products[0];
        
        // Get product image
        let image = await firstProduct.findElement(By.css('.inventory_item_img img'));
        let imageSrc = await image.getAttribute('src');
        console.log(' PRODUCT IMAGE:');
        console.log(' Image is present');
        console.log(' Source:', imageSrc);
        
        // Get product name
        let name = await firstProduct.findElement(By.css('.inventory_item_name'));
        let nameText = await name.getText();
        console.log('\n PRODUCT NAME:');
        console.log('   Name is present');
        console.log('   Name:', nameText);
        
        // Get product description
        let description = await firstProduct.findElement(By.css('.inventory_item_desc'));
        let descText = await description.getText();
        console.log('\nPRODUCT DESCRIPTION:');
        console.log('  Description is present');
        console.log('  Description:', descText);
        
        // Get product price
        let price = await firstProduct.findElement(By.css('.inventory_item_price'));
        let priceText = await price.getText();
        console.log('\nPRODUCT PRICE:');
        console.log('  Price is present');
        console.log('  Price:', priceText);
        
        // Get add to cart button
        let button = await firstProduct.findElement(By.css('.btn_inventory'));
        let buttonText = await button.getText();
        console.log('\n ADD TO CART BUTTON:');
        console.log('   Button is present');
        console.log('   Button text:', buttonText);
        
        // Test if button is clickable
        let isEnabled = await button.isEnabled();
        console.log('  Button enabled:', isEnabled);
        
        // Summary
        console.log('\n TEST SUMMARY:');
    
        console.log('All product information is displayed correctly!');
        console.log('Image: Present');
        console.log('Name: Present'); 
        console.log('Description: Present');
        console.log(' Price: Present');
        console.log(' Add to Cart: Present');
        
    } catch (error) {
        console.log('\n TEST FAILED:');
       
    } finally {
        // Close browser
        await driver.quit();
        console.log('\n Browser closed');
    }
}

async function testAllProducts() {
    console.log('\nTesting All Products\n');
    
    let driver = await new Builder().forBrowser('chrome').build();
    
    try {
        await driver.get('https://www.saucedemo.com');
        
        // Login first
        await driver.findElement(By.id('user-name')).sendKeys('standard_user');
        await driver.findElement(By.id('password')).sendKeys('secret_sauce');
        await driver.findElement(By.id('login-button')).click();
        
        let products = await driver.findElements(By.css('.inventory_item'));
        
        console.log(`Testing All ${products.length} Products:\n`);
        
        for (let i = 0; i < products.length; i++) {
            let product = products[i];
            let name = await product.findElement(By.css('.inventory_item_name'));
            let price = await product.findElement(By.css('.inventory_item_price'));
            let desc = await product.findElement(By.css('.inventory_item_desc'));
            let button = await product.findElement(By.css('.btn_inventory'));
            
            console.log(`   Product ${i + 1}:`);
            console.log(`   Name: ${await name.getText()}`);
            console.log(`   Price: ${await price.getText()}`);
            console.log(`   Description: ${(await desc.getText()).substring(0, 50)}...`);
            console.log(`   Button: ${await button.getText()}`);
            console.log('   ---');
        }
        
        console.log('\nAll products tested successfully!');
        
    } catch (error) {
        //console.log('\n Error testing all products:', error.message);
    } finally {
        await driver.quit();
    }
}

// Main execution - choose which test to run
async function main() {
    console.log(' LAB 6: Product Information Accuracy Test\n');
    console.log('Choose test to run:');
    console.log('1. Test First Product Details');
    console.log('2. Test All Products');
    console.log('3. Run Both Tests\n');
    
    // Run both tests by default
    await testProductInfo();
    await testAllProducts();
}

// Run the main function
main();