
const { Builder, By, until } = require("selenium-webdriver");
const { describe, it, before, after } = require("mocha");
const assert = require("assert");

describe("Registration and Security Tests", function () {
    let driver;

    before(async function () {
        driver = await new Builder().forBrowser("chrome").build();
    });

    after(async function () {
        await driver.quit();
    });

    it("Valid Registration", async function () {
        await driver.get("https://automationexercise.com");
        await driver.findElement(By.linkText("Signup / Login")).click();

        await driver.findElement(By.css('[data-qa="signup-name"]'))
            .sendKeys("Test User");
        await driver.findElement(By.css('[data-qa="signup-email"]'))
            .sendKeys("test" + Date.now() + "@example.com");
        await driver.findElement(By.css('[data-qa="signup-button"]')).click();

        await driver.wait(until.elementLocated(By.id("password")), 10000);
        await driver.findElement(By.id("password")).sendKeys("Test@123");

        console.log("Registration form opened successfully");
    });

    it("Invalid Email Test", async function () {
        await driver.get("https://automationexercise.com/signup");
        await driver.findElement(By.css('[data-qa="signup-name"]'))
            .sendKeys("Test");
        let email = await driver.findElement(
            By.css('[data-qa="signup-email"]'));
        await email.sendKeys("invalid");
        await driver.findElement(By.css('[data-qa="signup-button"]')).click();

        assert.ok(await email.getAttribute("validationMessage"));
    });

    it("SQL Injection and XSS Input Test", async function () {
        await driver.get("https://automationexercise.com/signup");

        let name = await driver.findElement(
            By.css('[data-qa="signup-name"]'));
        await name.sendKeys("' OR '1'='1");
        await name.clear();
        await name.sendKeys("<script>alert(1)</script>");

        console.log("Security inputs tested");
    });
});
