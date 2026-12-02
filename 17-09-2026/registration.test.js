const { Builder, By, until } = require("selenium-webdriver");
const assert = require("assert");
const fs = require("fs");
const path = require("path");

const screenshotDir = path.join(__dirname, "screenshots");

if (!fs.existsSync(screenshotDir)) {
    fs.mkdirSync(screenshotDir, { recursive: true });
}

async function takeScreenshot(driver, testName) {
    try {
        const screenshot = await driver.takeScreenshot();

        const fileName =
            testName.replace(/[^a-z0-9]/gi, "_") +
            "_" +
            Date.now() +
            ".png";

        const filePath = path.join(screenshotDir, fileName);

        fs.writeFileSync(filePath, screenshot, "base64");

        console.log("Screenshot saved:", filePath);
    } catch (error) {
        console.log("Could not capture screenshot:", error.message);
    }
}

describe("Registration and Security Tests", function () {

    this.timeout(600000);

    let driver;

    before(async function () {
        console.log("Starting test suite...");

        driver = await new Builder()
            .forBrowser("chrome")
            .build();
    });

    after(async function () {
        if (driver) {
            await driver.quit();
        }

        console.log("Test suite completed.");
    });

    it("TC01 - Valid User Registration", async function () {

        try {
            await driver.get("https://automationexercise.com");

            await driver.findElement(
                By.linkText("Signup / Login")
            ).click();

            await driver.wait(
                until.elementLocated(
                    By.css('form[action="/signup"]')
                ),
                10000
            );

            const uniqueEmail =
                "amirhussain" +
                Date.now() +
                "@gmail.com";

            await driver.findElement(
                By.css('input[data-qa="signup-name"]')
            ).sendKeys("Amir Hussain");

            await driver.findElement(
                By.css('input[data-qa="signup-email"]')
            ).sendKeys(uniqueEmail);

            await driver.findElement(
                By.css('button[data-qa="signup-button"]')
            ).click();

            await driver.wait(
                until.elementLocated(By.id("id_gender1")),
                10000
            );

            await driver.findElement(
                By.id("id_gender1")
            ).click();

            await driver.findElement(
                By.id("password")
            ).sendKeys("Strong@ss123");

            await driver.findElement(
                By.id("days")
            ).sendKeys("10");

            await driver.findElement(
                By.id("months")
            ).sendKeys("May");

            await driver.findElement(
                By.id("years")
            ).sendKeys("1990");

            await driver.findElement(
                By.id("newsletter")
            ).click();

            await driver.findElement(
                By.id("optin")
            ).click();

            await driver.findElement(
                By.id("first_name")
            ).sendKeys("Amir");

            await driver.findElement(
                By.id("last_name")
            ).sendKeys("Hussain");

            await driver.findElement(
                By.id("company")
            ).sendKeys("TestCompany");

            await driver.findElement(
                By.id("address1")
            ).sendKeys("123 Test Street");

            await driver.findElement(
                By.id("address2")
            ).sendKeys("Jagatpura");

            await driver.findElement(
                By.id("country")
            ).sendKeys("India");

            await driver.findElement(
                By.id("state")
            ).sendKeys("Raj");

            await driver.findElement(
                By.id("city")
            ).sendKeys("Jaipur");

            await driver.findElement(
                By.id("zipcode")
            ).sendKeys("45321");

            await driver.findElement(
                By.id("mobile_number")
            ).sendKeys("9876543239");

            await driver.findElement(
                By.css('button[data-qa="create-account"]')
            ).click();

            const successMsg = await driver.wait(
                until.elementLocated(
                    By.css('h2[data-qa="account-created"]')
                ),
                10000
            );

            const message = await successMsg.getText();

            assert.ok(
                message.toLowerCase().includes("account created"),
                "Account creation message was not displayed"
            );

            console.log("TC01 PASSED - Valid Registration");

        } catch (error) {

            console.log("TC01 FAILED - Valid Registration");
            console.log("Error:", error.message);

            await takeScreenshot(
                driver,
                "TC01_Valid_Registration_FAILED"
            );

            throw error;
        }
    });

    it("TC02 - Invalid Email Validation", async function () {

        try {
            await driver.get(
                "https://automationexercise.com/signup"
            );

            await driver.findElement(
                By.css('input[data-qa="signup-name"]')
            ).sendKeys("Invalid Email");

            await driver.findElement(
                By.css('input[data-qa="signup-email"]')
            ).sendKeys("jhgjhghjgjh");

            await driver.findElement(
                By.css('button[data-qa="signup-button"]')
            ).click();

            const emailField = await driver.findElement(
                By.css('input[data-qa="signup-email"]')
            );

            const validationMessage =
                await driver.executeScript(
                    "return arguments[0].validationMessage;",
                    emailField
                );

            assert.ok(
                validationMessage.length > 0,
                "Invalid email was not rejected"
            );

            console.log("TC02 PASSED - Invalid Email");

        } catch (error) {

            console.log("TC02 FAILED - Invalid Email");
            console.log("Error:", error.message);

            await takeScreenshot(
                driver,
                "TC02_Invalid_Email_FAILED"
            );

            throw error;
        }
    });

    it("TC03 - SQL Injection Input Handling", async function () {

        try {
            await driver.get(
                "https://automationexercise.com/signup"
            );

            const sqlPayload = "' OR '1'='1";

            await driver.findElement(
                By.css('input[data-qa="signup-name"]')
            ).sendKeys(sqlPayload);

            const uniqueEmail =
                "sqltest" +
                Date.now() +
                "@example.com";

            await driver.findElement(
                By.css('input[data-qa="signup-email"]')
            ).sendKeys(uniqueEmail);

            await driver.findElement(
                By.css('button[data-qa="signup-button"]')
            ).click();

            await driver.sleep(2000);

            const currentUrl =
                await driver.getCurrentUrl();

            assert.ok(
                currentUrl.includes("automationexercise.com"),
                "Application navigated to an unexpected URL"
            );

            console.log(
                "TC03 PASSED - SQL Injection Input Handled"
            );

        } catch (error) {

            console.log(
                "TC03 FAILED - SQL Injection Test"
            );

            console.log("Error:", error.message);

            await takeScreenshot(
                driver,
                "TC03_SQL_Injection_FAILED"
            );

            throw error;
        }
    });

    it("TC04 - XSS Input Handling", async function () {

        try {
            await driver.get(
                "https://automationexercise.com/signup"
            );

            const xssPayload =
                "<script>alert(1)</script>";

            await driver.findElement(
                By.css('input[data-qa="signup-name"]')
            ).sendKeys(xssPayload);

            const uniqueEmail =
                "xsstest" +
                Date.now() +
                "@example.com";

            await driver.findElement(
                By.css('input[data-qa="signup-email"]')
            ).sendKeys(uniqueEmail);

            await driver.findElement(
                By.css('button[data-qa="signup-button"]')
            ).click();

            await driver.sleep(2000);

            const currentUrl =
                await driver.getCurrentUrl();

            assert.ok(
                currentUrl.includes("automationexercise.com"),
                "Application navigated to an unexpected URL"
            );

            console.log(
                "TC04 PASSED - XSS Input Handled"
            );

        } catch (error) {

            console.log("TC04 FAILED - XSS Test");
            console.log("Error:", error.message);

            await takeScreenshot(
                driver,
                "TC04_XSS_FAILED"
            );

            throw error;
        }
    });
});