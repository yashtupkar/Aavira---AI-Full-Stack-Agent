
// const puppeteer = require("puppeteer-core");

// async function scrapeWebsite(url) {
//   let browser;
//   try {
//     const executablePath = process.env.PUPPETEER_EXECUTABLE_PATH || "/usr/bin/chromium";
//     console.log("Launching Puppeteer with executablePath:", executablePath);

//     browser = await puppeteer.launch({
//       headless: true,
//       executablePath: executablePath,
//       args: [
//         "--no-sandbox",
//         "--disable-setuid-sandbox",
//         "--disable-dev-shm-usage",
//         "--disable-gpu",
//       ],
//     });

//     const page = await browser.newPage();
//     await page.setViewport({ width: 1280, height: 800 });
   

//     await page.goto(url, { waitUntil: "networkidle2", timeout: 60000 });
//     await new Promise((r) => setTimeout(r, 1000));

//     // ✅ Extract structured data for AI conversion
//     const structuredData = await page.evaluate(async () => {
//       const fetchCSS = async (url) => {
//         try {
//           const res = await fetch(url);
//           return await res.text();
//         } catch {
//           return "";
//         }
//       };

//       // Inline external CSS
//       const linkTags = Array.from(
//         document.querySelectorAll("link[rel='stylesheet']")
//       );
//       for (const link of linkTags) {
//         const css = await fetchCSS(link.href);
//         const styleTag = document.createElement("style");
//         styleTag.textContent = css;
//         link.replaceWith(styleTag);
//       }

//       // Remove unnecessary elements
//       document
//         .querySelectorAll(
//           "script, iframe, meta, noscript, link[rel='icon'], style[data-emotion], svg[aria-hidden='true'], [role='presentation']"
//         )
//         .forEach((el) => el.remove());

//       // Remove hidden elements
//       document.querySelectorAll("*").forEach((el) => {
//         const style = window.getComputedStyle(el);
//         if (
//           style.display === "none" ||
//           style.visibility === "hidden" ||
//           style.opacity === "0"
//         )
//           el.remove();
//       });

//       // Extract structure
//       const extractComponentStructure = (element) => {
//         const tag = element.tagName.toLowerCase();
//         const classes = element.className || "";
//         const id = element.id || "";
//         const text = Array.from(element.childNodes)
//           .filter((n) => n.nodeType === 3)
//           .map((n) => n.textContent.trim())
//           .filter((t) => t.length > 0)
//           .join(" ");

//         return {
//           tag,
//           classes,
//           id,
//           text: text.substring(0, 100),
//           hasChildren: element.children.length > 0,
//         };
//       };

//       const mainContent =
//         document.querySelector("main, [role='main'], #main, .main") ||
//         document.body;

//       return {
//         html: document.body.innerHTML.trim(),
//         structure: Array.from(mainContent.querySelectorAll("*"))
//           .slice(0, 200)
//           .map(extractComponentStructure),
//         styles: Array.from(document.styleSheets)
//           .map((sheet) => {
//             try {
//               return Array.from(sheet.cssRules)
//                 .map((rule) => rule.cssText)
//                 .join("\n");
//             } catch {
//               return "";
//             }
//           })
//           .join("\n")
//           .substring(0, 50000),
//       };
//     });

//     // ✅ Optimized screenshot with compression
//     const screenshot = await page.screenshot({
//       encoding: "base64",
//       fullPage: false,
//       type: "jpeg",
//       quality: 40,
//       clip: { x: 0, y: 0, width: 1280, height: 800 },
//     });

//     await browser.close();

//     return {
//       htmlContent: structuredData.html,
//       structure: structuredData.structure,
//       styles: structuredData.styles,
//       url: url,
//       screenshot,
//       metadata: {
//         timestamp: new Date().toISOString(),
//         url,
//       },
//     };
//   } catch (error) {
//     if (browser) await browser.close();
//     console.error("Error scraping website:", error.message);
//     throw error;
//   }
// }

// module.exports = { scrapeWebsite };


const puppeteer = require("puppeteer-core");

async function scrapeWebsite(url) {
  let browser;
  try {
    // configured in Dockerfile: ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium
    let executablePath = process.env.PUPPETEER_EXECUTABLE_PATH;
    
    // Auto-detect local Chrome on Windows if path not provided
    if (!executablePath && process.platform === "win32") {
        const fs = require('fs');
        const paths = [
            "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
            "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
            process.env.LOCALAPPDATA + "\\Google\\Chrome\\Application\\chrome.exe"
        ];
        for (const p of paths) {
            if (fs.existsSync(p)) {
                executablePath = p;
                break;
            }
        }
    }

    // Default for Docker/Linux
    if (!executablePath) {
        executablePath = "/usr/bin/chromium";
    }

    console.log("Launching Puppeteer with executablePath:", executablePath);

    browser = await puppeteer.launch({
      headless: "new",
      executablePath: executablePath,
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-gpu",
      ],
      defaultViewport: { width: 1280, height: 800 }
    });

    const page = await browser.newPage();
    
    // Block unnecessary resources to speed up
    await page.setRequestInterception(true);
    page.on('request', (req) => {
        const resourceType = req.resourceType();
        if (['image', 'stylesheet', 'font', 'media'].includes(resourceType)) {
            req.abort();
        } else {
            req.continue();
        }
    });

    await page.goto(url, { waitUntil: "networkidle2", timeout: 60000 });
    
    // Evaluate page content
    const structuredData = await page.evaluate(async () => {
      // Helper to remove unwanted elements
      const cleanup = () => {
        const selector = "script, iframe, meta, noscript, link[rel='icon'], style[data-emotion], svg[aria-hidden='true'], [role='presentation']";
        document.querySelectorAll(selector).forEach(el => el.remove());
        
        // Remove hidden elements
        document.querySelectorAll("*").forEach(el => {
          const style = window.getComputedStyle(el);
          if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") {
             el.remove();
          }
        });
      };
      
      cleanup();

      const extractComponentStructure = (element) => {
        const tag = element.tagName.toLowerCase();
        const classes = element.className || "";
        const id = element.id || "";
        // Get direct text content only
        const text = Array.from(element.childNodes)
          .filter((n) => n.nodeType === 3)
          .map((n) => n.textContent.trim())
          .filter((t) => t.length > 0)
          .join(" ");

        return {
          tag,
          classes,
          id,
          text: text.substring(0, 100),
          hasChildren: element.children.length > 0,
        };
      };

      const mainContent = document.querySelector("main, [role='main'], #main, .main") || document.body;

      return {
        html: document.body.innerHTML.trim(),
        structure: Array.from(mainContent.querySelectorAll("*"))
          .slice(0, 200)
          .map(extractComponentStructure),
      };
    });

    // Capture screenshot
    const screenshot = await page.screenshot({
      encoding: "base64",
      fullPage: false,
      type: "jpeg",
      quality: 40,
      clip: { x: 0, y: 0, width: 1280, height: 800 },
    });

    await browser.close();

    return {
      htmlContent: structuredData.html,
      structure: structuredData.structure,
      styles: "", // CSS extraction is often heavy/unreliable in simple scrapes, omitting for stability unless requested
      screenshot,
      url: url,
      metadata: {
        timestamp: new Date().toISOString(),
        url,
      },
    };
  } catch (error) {
    if (browser) await browser.close();
    console.error("Error scraping website:", error.message);
    throw error;
  }
}

module.exports = { scrapeWebsite };
