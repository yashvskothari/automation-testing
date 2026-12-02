const { Builder, By, Key, until } = require('selenium-webdriver');
require('chromedriver');

async function simpleSearchTest() {
    let driver = await new Builder().forBrowser('chrome').build();
    
    try {
        // 1. Go to Amazon
        await driver.get('https://www.amazon.com');
        await driver.sleep(2000);

        // 2. Find search box
        let searchBox = await driver.findElement(By.id('twotabsearchtextbox'));

        // 3. Search for laptop
        await searchBox.sendKeys('laptop', Key.RETURN);

        // 4. Wait for results
        await driver.wait(until.titleContains('laptop'), 10000);
        //await driver.sleep(5000);

        // 5. Get results
        let results = await driver.findElements(By.css('[data-component-type="s-search-result"]'));
        
        // 6. Display first 3 results
        console.log(`Found ${results.length} products\n`);
        
        for (let i = 0; i < Math.min(3, results.length); i++) {
            try {
                let titleElement = await results[i].findElement(By.css('h2'));
                let title = await titleElement.getText();
                console.log(`${i + 1}. ${title}`);
            } catch (error) {
                console.log(`${i + 1}. [Title not available]`);
            }
        }

        console.log('\nTest completed successfully!');

    } catch (error) {
        console.log('Error:', error.message);
    } finally {
        await driver.quit();
    }
}

// Run the test
simpleSearchTest();