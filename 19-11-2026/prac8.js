// prac8_all_products.js
// Lab 8: Validating Product Display Consistency Across Pages for ALL Products

const { Builder, By, until } = require("selenium-webdriver");
const chrome = require("selenium-webdriver/chrome");

function createChromeOptions() {
  const options = new chrome.Options();
  options.addArguments("--start-maximized");

  // Optional: set binary path only if Chrome is not on default PATH
  // if (process.env.CHROME_BIN) {
  //   options.setChromeBinaryPath(process.env.CHROME_BIN);
  // }

  return options;
}

(async function validateAllProductDetails() {
  const driver = await new Builder()
    .forBrowser("chrome")
    .setChromeOptions(createChromeOptions())
    .build();

  const normalizePrice = (priceText) => priceText.replace(/[^\d.]/g, "");

  try {
    console.log("Opening SauceDemo store...");
    await driver.get("https://www.saucedemo.com/");

    // Log in with standard demo credentials
    await driver.wait(until.elementLocated(By.id("user-name")), 10000);
    await driver.findElement(By.id("user-name")).sendKeys("standard_user");
    await driver.findElement(By.id("password")).sendKeys("secret_sauce");
    await driver.findElement(By.id("login-button")).click();

    // Wait for inventory products to load
    await driver.wait(until.elementsLocated(By.css(".inventory_item")), 10000);
    const initialItems = await driver.findElements(By.css(".inventory_item"));
    const totalProducts = initialItems.length;
    console.log(`Found ${totalProducts} products.`);

    for (let i = 0; i < totalProducts; i++) {
      console.log(`\n=== Validating Product ${i + 1} of ${totalProducts} ===`);

      // Re-fetch elements each iteration to avoid StaleElementReferenceError
      await driver.wait(until.elementsLocated(By.css(".inventory_item")), 10000);
      const currentItems = await driver.findElements(By.css(".inventory_item"));
      const item = currentItems[i];

      const listName = (
        await item.findElement(By.css(".inventory_item_name")).getText()
      ).trim();
      const listPrice = (
        await item.findElement(By.css(".inventory_item_price")).getText()
      ).trim();
      const listDesc = (
        await item.findElement(By.css(".inventory_item_desc")).getText()
      ).trim();

      console.log(`Catalog Page -> Name: ${listName} | Price: ${listPrice}`);

      // Click product title to open details page
      const nameLink = item.findElement(By.css(".inventory_item_name"));
      await driver.executeScript("arguments[0].scrollIntoView({ block: 'center' });", nameLink);
      await nameLink.click();

      // Wait for product details view
      await driver.wait(until.elementLocated(By.css(".inventory_details_name")), 10000);

      const detailName = (
        await driver.findElement(By.css(".inventory_details_name")).getText()
      ).trim();
      const detailPrice = (
        await driver.findElement(By.css(".inventory_details_price")).getText()
      ).trim();

      let detailDesc = "";
      try {
        detailDesc = (
          await driver.findElement(By.css(".inventory_details_desc")).getText()
        ).trim();
      } catch {
        detailDesc = "";
      }

      console.log(`Details Page -> Name: ${detailName} | Price: ${detailPrice}`);

      // Consistency assertions
      if (listName.toLowerCase() === detailName.toLowerCase()) {
        console.log("✔ Product name is consistent.");
      } else {
        console.log(`✖ Product name mismatch! ("${listName}" vs "${detailName}")`);
      }

      if (normalizePrice(listPrice) === normalizePrice(detailPrice)) {
        console.log("✔ Product price is consistent.");
      } else {
        console.log(`✖ Product price mismatch! ("${listPrice}" vs "${detailPrice}")`);
      }

      if (detailDesc.length > 0 && listDesc === detailDesc) {
        console.log("✔ Product description is present and consistent.");
      } else if (detailDesc.length > 0) {
        console.log("⚠ Product description present, but differs from catalog summary.");
      } else {
        console.log("✖ Product description missing!");
      }

      // Return to products list for next iteration
      const backBtn = await driver.wait(
        until.elementLocated(By.id("back-to-products")),
        10000
      );
      await backBtn.click();
    }
  } catch (err) {
    console.error("Test failed due to:", err.message);
  } finally {
    await driver.quit();
    console.log("\nValidation run complete. Browser closed.");
  }
})();