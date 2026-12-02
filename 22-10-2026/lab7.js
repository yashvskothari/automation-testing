'use strict';

const os = require('os');
const path = require('path');
const fs = require('fs');
const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');

// ==========================================
// CONFIGURATION
// ==========================================

const PRODUCTS_URL = 'https://www.automationexercise.com/products';
const TIMEOUT = 15000;

const CANDIDATE_CHROME_BINARIES = [
    '/opt/google/chrome/chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser'
];

// Test statistics
let driver;
let passed = 0;
let failed = 0;
let notRun = 0;

function resolveChromeBinary() {
    for (const binPath of CANDIDATE_CHROME_BINARIES) {
        if (fs.existsSync(binPath)) {
            return binPath;
        }
    }
    return null; // Let Selenium Manager / system PATH resolve Chrome
}

// ==========================================
// OPEN PRODUCTS PAGE
// ==========================================

async function openProductsPage() {
    await driver.get(PRODUCTS_URL);

    await driver.wait(
        until.elementLocated(By.id('search_product')),
        TIMEOUT
    );
}

// ==========================================
// SEARCH FOR PRODUCTS
// ==========================================

async function searchProduct(query) {
    await openProductsPage();

    const searchBox = await driver.findElement(By.id('search_product'));
    await searchBox.clear();
    await searchBox.sendKeys(query);

    const searchButton = await driver.findElement(By.id('submit_search'));
    await searchButton.click();

    await driver.wait(
        until.elementLocated(By.css('.features_items')),
        TIMEOUT
    );

    await driver.sleep(1000);

    return await driver.findElements(
        By.css('.features_items .product-image-wrapper')
    );
}

// ==========================================
// TEST EXECUTION AND REPORTING
// ==========================================

async function runTest(name, testFunction) {
    console.log('\n----------------------------------------');
    console.log('Test: ' + name);

    try {
        await testFunction();
        console.log('Result: PASSED');
        passed++;
    } catch (error) {
        console.log('Result: FAILED');
        console.log('Reason: ' + error.message);
        failed++;
    }
}

// ==========================================
// TESTS
// ==========================================

async function testSearchBox() {
    await openProductsPage();

    const searchBox = await driver.findElement(By.id('search_product'));

    if (!(await searchBox.isDisplayed())) {
        throw new Error('Search box is not visible.');
    }

    if (!(await searchBox.isEnabled())) {
        throw new Error('Search box is disabled.');
    }

    console.log('Search box is visible and enabled.');
}

async function testExactSearch() {
    const products = await searchProduct('Blue Top');

    const nameElements = await driver.findElements(
        By.css('.features_items .productinfo p')
    );

    const names = await Promise.all(
        nameElements.map(element => element.getText())
    );

    const found = names.some(
        name => name.trim().toLowerCase() === 'blue top'
    );

    if (products.length === 0 || !found) {
        throw new Error('Exact product "Blue Top" was not found.');
    }

    console.log('Exact product "Blue Top" found.');
}

async function testPartialSearch() {
    const products = await searchProduct('Blue');

    if (products.length === 0) {
        throw new Error('Partial search returned no products.');
    }

    console.log('Products found: ' + products.length);
}

async function testUppercaseSearch() {
    const products = await searchProduct('BLUE TOP');

    if (products.length === 0) {
        throw new Error('Uppercase search returned no products.');
    }

    console.log('Products found: ' + products.length);
}

async function testInvalidSearch() {
    const products = await searchProduct('XYZ123NONEXISTENT');

    if (products.length > 0) {
        throw new Error('Unexpected products found for an invalid search.');
    }

    console.log('No products found for the invalid search.');
}

async function testProductDetails() {
    const products = await searchProduct('Blue Top');

    if (products.length === 0) {
        throw new Error('No products available for validation.');
    }

    const nameElements = await driver.findElements(
        By.css('.features_items .productinfo p')
    );

    const priceElements = await driver.findElements(
        By.css('.features_items .productinfo h2')
    );

    if (nameElements.length === 0 || priceElements.length === 0) {
        throw new Error('Product names or prices are missing.');
    }

    const count = Math.min(nameElements.length, priceElements.length);

    for (let i = 0; i < count; i++) {
        const name = (await nameElements[i].getText()).trim();
        const price = (await priceElements[i].getText()).trim();

        if (!name) {
            throw new Error('Product name is empty.');
        }

        if (!/^Rs\.\s*[\d,]+(?:\.\d{1,2})?$/.test(price)) {
            throw new Error('Invalid price for "' + name + '": ' + price);
        }

        console.log('Product: ' + name + ' | Price: ' + price);
    }
}

// ==========================================
// MAIN FUNCTION
// ==========================================

async function lab7() {
    const tests = [
        ['Search box visibility and enabled state', testSearchBox],
        ['Exact product search', testExactSearch],
        ['Partial product search', testPartialSearch],
        ['Uppercase product search', testUppercaseSearch],
        ['Invalid product search', testInvalidSearch],
        ['Product details and price validation', testProductDetails]
    ];

    const profileDir = path.join(
        os.tmpdir(),
        `selenium-chrome-${process.pid}-${Date.now()}`
    );

    try {
        fs.mkdirSync(profileDir, { recursive: true });

        const chromeBinary = resolveChromeBinary();
        console.log(
            'Chrome binary:',
            chromeBinary || 'Auto-detect (PATH / Selenium Manager)'
        );
        console.log('Profile directory:', profileDir);

        const options = new chrome.Options();

        if (chromeBinary) {
            options.setChromeBinaryPath(chromeBinary);
        }

        options.addArguments(
            '--headless=new',
            '--no-sandbox',
            '--disable-dev-shm-usage',
            '--disable-gpu',
            '--window-size=1366,900',
            `--user-data-dir=${profileDir}`
        );

        console.log('\nStarting Chrome...');

        driver = await new Builder()
            .forBrowser('chrome')
            .setChromeOptions(options)
            .build();

        console.log('Chrome started successfully.');

        await driver.manage().setTimeouts({
            implicit: 0,
            pageLoad: 30000,
            script: 15000
        });

        for (const [name, testFunction] of tests) {
            await runTest(name, testFunction);
        }
    } catch (error) {
        console.error('\nBrowser or execution error:');
        console.error(error.stack || error.message);
    } finally {
        if (driver) {
            try {
                await driver.quit();
                console.log('\nBrowser closed successfully.');
            } catch (error) {
                console.error('Error closing browser: ' + error.message);
            }
        }

        if (profileDir && fs.existsSync(profileDir)) {
            try {
                fs.rmSync(profileDir, {
                    recursive: true,
                    force: true,
                    maxRetries: 5,
                    retryDelay: 200
                });
            } catch (error) {
                console.warn('Could not remove temp profile:', error.message);
            }
        }

        notRun = Math.max(0, tests.length - passed - failed);

        console.log('\n========== Lab 7 Test Report ==========');
        console.log('Total tests: ' + tests.length);
        console.log('Passed: ' + passed);
        console.log('Failed: ' + failed);
        console.log('Not run: ' + notRun);
        console.log('=======================================');

        if (failed > 0 || notRun > 0) {
            process.exitCode = 1;
        }
    }
}

lab7();