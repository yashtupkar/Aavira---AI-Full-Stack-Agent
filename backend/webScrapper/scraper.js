const puppeteer = require("puppeteer");

async function scrapeWebsite(url) {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();

  await page.goto(url, { waitUntil: "networkidle0" });

  // Extract HTML structure
  const htmlContent = await page.content();

  // Capture screenshot for AI analysis
  const screenshot = await page.screenshot({
    path: "screenshot.png",
    fullPage: true,
  });

  // Extract CSS styles
  const styles = await page.evaluate(() => {
    const styleSheets = Array.from(document.styleSheets);
    return styleSheets.map((sheet) => sheet.href);
  });

  await browser.close();
  return { htmlContent, screenshot, styles };
}
module.exports = { scrapeWebsite };