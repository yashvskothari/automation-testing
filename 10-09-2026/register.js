const { Builder, By, until } = require("selenium-webdriver");
require("chromedriver");

(async function secureRegistrationAutomation() {
  let driver = await new Builder().forBrowser("chrome").build();

  try {
    await driver.get("https://automationexercise.com");
    await driver.findElement(By.linkText("Signup / Login")).click();
    await driver.wait(
      until.elementLocated(By.css('form[action="/signup"]')),
      10000,
    );

    let uniqueEmail = "yashvsk" + Date.now() + "@example.com";
    await driver
      .findElement(By.css('input[data-qa="signup-name"]'))
      .sendKeys("yash vardhan");
    await driver
      .findElement(By.css('input[data-qa="signup-email"]'))
      .sendKeys("yashktohari2605@gmail.com");
    await driver.findElement(By.css('button[data-qa="signup-button"]')).click();

    await driver.wait(until.elementLocated(By.id("id_gender1")), 10000);
    await driver.findElement(By.id("id_gender1")).click();
    await driver.findElement(By.id("password")).sendKeys("Strong@ss123");
    await driver.findElement(By.id("days")).sendKeys("10");
    await driver.findElement(By.id("months")).sendKeys("May");
    await driver.findElement(By.id("years")).sendKeys("1990");
    await driver.findElement(By.id("newsletter")).click();
    await driver.findElement(By.id("optin")).click();
    await driver.findElement(By.id("first_name")).sendKeys("Yash");
    await driver.findElement(By.id("last_name")).sendKeys("Kothari");
    await driver.findElement(By.id("company")).sendKeys("TestCompany");
    await driver.findElement(By.id("address1")).sendKeys("123 Test Street");
    await driver.findElement(By.id("address2")).sendKeys("jagatpura");
    await driver.findElement(By.id("country")).sendKeys("India");
    await driver.findElement(By.id("state")).sendKeys("raj");
    await driver.findElement(By.id("city")).sendKeys("jaipur");
    await driver.findElement(By.id("zipcode")).sendKeys("45321");
    await driver.findElement(By.id("mobile_number")).sendKeys("9876543239");
    await driver
      .findElement(By.css('button[data-qa="create-account"]'))
      .click();

    let successMsg = await driver.wait(
      until.elementLocated(By.css('h2[data-qa="account-created"]')),
      10000,
    );
    console.log("Valid Registration:", await successMsg.getText());

    await driver.get("https://automationexercise.com/signup");
    await driver
      .findElement(By.css('input[data-qa="signup-name"]'))
      .sendKeys("Invalid Email");
    await driver
      .findElement(By.css('input[data-qa="signup-email"]'))
      .sendKeys("jhgjhghjgjh");
    await driver.findElement(By.css('button[data-qa="signup-button"]')).click();
    console.log("Invalid Email Test Completed");

    await driver.get("https://automationexercise.com/signup");
    await driver
      .findElement(By.css('input[data-qa="signup-name"]'))
      .sendKeys("' OR '1'='1");
    await driver
      .findElement(By.css('input[data-qa="signup-email"]'))
      .sendKeys("sqltest" + Date.now() + "@example.com");
    await driver.findElement(By.css('button[data-qa="signup-button"]')).click();
    console.log("SQL Injection Test Completed");

    await driver.get("https://automationexercise.com/signup");
    await driver
      .findElement(By.css('input[data-qa="signup-name"]'))
      .sendKeys("<script>alert(1)</script>");
    await driver
      .findElement(By.css('input[data-qa="signup-email"]'))
      .sendKeys("xsstest" + Date.now() + "@example.com");
    await driver.findElement(By.css('button[data-qa="signup-button"]')).click();
    console.log("XSS Test Completed");
  } catch (err) {
    console.error(" Test Failed:", err);
  } finally {
    await driver.quit();
  }
})();
