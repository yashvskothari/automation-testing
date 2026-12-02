
const { Builder, By } = require('selenium-webdriver');

async function testProduct() {
    let driver = await new Builder().forBrowser('chrome').build();

    try {
        await driver.get('https://www.saucedemo.com');

        // Login
        await driver.findElement(By.id('user-name'))
            .sendKeys('standard_user');
        await driver.findElement(By.id('password'))
            .sendKeys('secret_sauce');
        await driver.findElement(By.id('login-button')).click();

        // Get first product
        let p = (await driver.findElements(
            By.css('.inventory_item')))[0];

        let image = await p.findElement(By.css('img'));
        let name = await p.findElement(
            By.css('.inventory_item_name'));
        let desc = await p.findElement(
            By.css('.inventory_item_desc'));
        let price = await p.findElement(
            By.css('.inventory_item_price'));
        let button = await p.findElement(
            By.css('.btn_inventory'));

        console.log('Image:', await image.isDisplayed());
        console.log('Name:', await name.getText());
        console.log('Description:', await desc.getText());
        console.log('Price:', await price.getText());
        console.log('Availability:', await button.isEnabled());

    } finally {
        await driver.quit();
    }
}

testProduct();
