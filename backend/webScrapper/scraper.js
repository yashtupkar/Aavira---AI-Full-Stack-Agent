// const puppeteer = require("puppeteer");

// async function scrapeWebsite(url) {
//   let browser;
//   try {
//     browser = await puppeteer.launch({
//       headless: true,
//       args: ["--no-sandbox", "--disable-setuid-sandbox"],
//     });

//     const page = await browser.newPage();
//     await page.goto(url, { waitUntil: "networkidle2", timeout: 60000 });

//     // Wait for visible content to render
//     await new Promise((r) => setTimeout(r, 1000));

//     // ✅ Extract only visible DOM + inline CSS
//     const cleanHtml = await page.evaluate(async () => {
//       const fetchCSS = async (url) => {
//         try {
//           const res = await fetch(url);
//           return await res.text();
//         } catch {
//           return "";
//         }
//       };

//       // Inline CSS
//       const linkTags = Array.from(
//         document.querySelectorAll("link[rel='stylesheet']")
//       );
//       for (const link of linkTags) {
//         const css = await fetchCSS(link.href);
//         const styleTag = document.createElement("style");
//         styleTag.textContent = css;
//         link.replaceWith(styleTag);
//       }

//       // Remove unnecessary tags
//       document
//         .querySelectorAll(
//           "script, iframe, meta, noscript, link[rel='icon'], style[data-emotion], svg[aria-hidden='true']"
//         )
//         .forEach((el) => el.remove());

//       // Remove hidden elements
//       document.querySelectorAll("*").forEach((el) => {
//         const style = window.getComputedStyle(el);
//         if (
//           style.display === "none" ||
//           style.visibility === "hidden" ||
//           style.opacity === "0"
//         ) {
//           el.remove();
//         }
//       });

//       // Return only body inner HTML (core UI)
//       return document.body.innerHTML.trim();
//     });

//     // ✅ Screenshot (optional but useful for UI reconstruction)
//  const screenshot = await page.screenshot({
//    encoding: "base64",
//    fullPage: false,
//    type: "jpeg",
//    quality: 50,
//  });


//     await browser.close();

//     return {
//       html: cleanHtml,
//       screenshot: screenshot,
//     };
//   } catch (error) {
//     if (browser) await browser.close();
//     console.error("Error scraping website:", error.message);
//     throw error;
//   }
// }

// module.exports = { scrapeWebsite };



// const puppeteer = require("puppeteer");

// async function scrapeWebsite(url) {
//   let browser;
//   try {
//     browser = await puppeteer.launch({
//       headless: true,
//       args: ["--no-sandbox", "--disable-setuid-sandbox"],
//     });

//     const page = await browser.newPage();

//     // Set viewport for consistent screenshots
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

//       // Inline CSS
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
//         ) {
//           el.remove();
//         }
//       });

//       // Extract component structure for AI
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
//           text: text.substring(0, 100), // Limit text length
//           hasChildren: element.children.length > 0,
//         };
//       };

//       const mainContent =
//         document.querySelector("main, [role='main'], #main, .main") ||
//         document.body;

//       return {
//         html: document.body.innerHTML.trim(),
//         structure: Array.from(mainContent.querySelectorAll("*"))
//           .slice(0, 200) // Limit to first 200 elements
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
//           .substring(0, 50000), // Limit CSS size
//       };
//     });

//     // ✅ Optimized screenshot with compression
//     const screenshot = await page.screenshot({
//       encoding: "base64",
//       fullPage: false,
//       type: "jpeg",
//       quality: 40, // Lower quality = smaller size
//       clip: {
//         x: 0,
//         y: 0,
//         width: 1280,
//         height: 800, // Only capture above-the-fold
//       },
//     });

//     await browser.close();

//     return {
//       html: structuredData.html,
//       structure: structuredData.structure, // Semantic structure for AI
//       styles: structuredData.styles,
//       screenshot: screenshot,
//       metadata: {
//         timestamp: new Date().toISOString(),
//         url: url,
//       },
//     };
//   } catch (error) {
//     if (browser) await browser.close();
//     console.error("Error scraping website:", error.message);
//     throw error;
//   }
// }

// module.exports = { scrapeWebsite };


const puppeteer = require("puppeteer");

async function scrapeWebsite(url) {
  let browser;
  try {
    browser = await puppeteer.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });

    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 800 });
   

    await page.goto(url, { waitUntil: "networkidle2", timeout: 60000 });
    await new Promise((r) => setTimeout(r, 1000));

    // ✅ Extract structured data for AI conversion
    const structuredData = await page.evaluate(async () => {
      const fetchCSS = async (url) => {
        try {
          const res = await fetch(url);
          return await res.text();
        } catch {
          return "";
        }
      };

      // Inline external CSS
      const linkTags = Array.from(
        document.querySelectorAll("link[rel='stylesheet']")
      );
      for (const link of linkTags) {
        const css = await fetchCSS(link.href);
        const styleTag = document.createElement("style");
        styleTag.textContent = css;
        link.replaceWith(styleTag);
      }

      // Remove unnecessary elements
      document
        .querySelectorAll(
          "script, iframe, meta, noscript, link[rel='icon'], style[data-emotion], svg[aria-hidden='true'], [role='presentation']"
        )
        .forEach((el) => el.remove());

      // Remove hidden elements
      document.querySelectorAll("*").forEach((el) => {
        const style = window.getComputedStyle(el);
        if (
          style.display === "none" ||
          style.visibility === "hidden" ||
          style.opacity === "0"
        )
          el.remove();
      });

      // Extract structure
      const extractComponentStructure = (element) => {
        const tag = element.tagName.toLowerCase();
        const classes = element.className || "";
        const id = element.id || "";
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

      const mainContent =
        document.querySelector("main, [role='main'], #main, .main") ||
        document.body;

      return {
        html: document.body.innerHTML.trim(),
        structure: Array.from(mainContent.querySelectorAll("*"))
          .slice(0, 200)
          .map(extractComponentStructure),
        styles: Array.from(document.styleSheets)
          .map((sheet) => {
            try {
              return Array.from(sheet.cssRules)
                .map((rule) => rule.cssText)
                .join("\n");
            } catch {
              return "";
            }
          })
          .join("\n")
          .substring(0, 50000),
      };
    });

    // ✅ Optimized screenshot with compression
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
      styles: structuredData.styles,
      url: url,
      screenshot,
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
