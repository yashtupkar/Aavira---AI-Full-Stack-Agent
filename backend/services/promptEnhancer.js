
// const axios = require("axios");

// // Configuration
// const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
// const DEEPSEEK_MODEL = "deepseek/deepseek-r1:free";

// // Prompt enhancement function
// async function enhancePrompt(userPrompt) {
//     try {
//         const enhancementSystemPrompt = `You are a website prompt enhancement specialist. Take the user's basic website idea and transform it into a detailed, comprehensive prompt for website building.

// ENHANCEMENT RULES:
// 1. Keep the response focused and direct
// 2. Expand the basic idea into specific sections and features
// 3. Include modern web design elements
// 4. Add technical considerations (responsive, accessibility, SEO)
// 5. Suggest interactive features and user experience improvements
// 6. Be specific about content structure and layout
// 7. Keep the enhanced prompt practical and actionable
// 8. Ensure the prompt is clear and concise

// FORMAT: Return only the enhanced prompt as plain text, starting with "Create a modern, responsive..." and include all necessary website sections, features, and technical requirements.

// DO NOT include any meta-commentary, explanations, or formatting - just the enhanced prompt itself.`;

//         const response = await axios.post(
//             "https://openrouter.ai/api/v1/chat/completions",
//             {
//                 model: DEEPSEEK_MODEL,
//                 messages: [
//                     {
//                         role: "system",
//                         content: enhancementSystemPrompt,
//                     },
//                     {
//                         role: "user",
//                         content: `Please enhance this website building prompt: "${userPrompt}"`,
//                     },
//                 ],
//                 stream: false,
//                 temperature: 0.7,
//                 max_tokens: 2000,
//             },
//             {
//                 headers: {
//                     Authorization: `Bearer ${OPENROUTER_API_KEY}`,
//                     "Content-Type": "application/json",
//                     "HTTP-Referer": "http://localhost",
//                     "X-Title": "Website Prompt Enhancer",
//                 },
//             }
//         );

//         return response.data.choices[0].message.content;
//     } catch (error) {
//         console.error(
//             "Error enhancing prompt:",
//             error.response?.data || error.message
//         );
//         return null;
//     }

// }
// module.exports =  enhancePrompt ;

const axios = require("axios");

// Configuration
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const DEEPSEEK_MODEL = "deepseek/deepseek-r1:free";

// Improved prompt enhancement function
async function enhancePrompt(userPrompt) {
  try {
    const enhancementSystemPrompt = `You are a website prompt enhancement specialist. Transform basic website ideas into detailed, structured specifications using the exact format below.

REQUIRED OUTPUT FORMAT:
- **Website Type**: [Type] Website
- **Structure**:
  - **[Section Name]**: [Detailed description with specific elements, layout, and features]
  - **[Section Name]**: [Detailed description with specific elements, layout, and features]
  - [Continue for all major sections]
- **Visual Design**:
  - **Color Scheme**: [Specific colors with hex codes and usage descriptions]
  - **Typography**: [Font families and hierarchy]
  - **Spacing**: [Padding, margins, and layout specifications]
- **Interactive Elements**:
  - **[Element Type]**: [Specific interaction behaviors and effects]
  - **[Element Type]**: [Specific interaction behaviors and effects]
- **Responsive Design**:
  - **Desktop**: [Layout specifications]
  - **Tablet/Mobile**: [Mobile-specific adaptations]
- **Animations**:
  - [Specific animation types and triggers]
- **Additional Features**:
  - **[Feature Name]**: [Detailed functionality description]
  - **[Feature Name]**: [Detailed functionality description]

ENHANCEMENT RULES:
1. Always use markdown formatting with bold headers
2. Include specific hex color codes (e.g., #2c3e50)
3. Mention specific font families (e.g., Poppins, Inter)
4. Detail exact interactive behaviors (hover effects, transitions)
5. Specify responsive breakpoints and mobile adaptations
6. Include modern web features (lightboxes, smooth scrolling, animations)
7. Add technical considerations (forms, validation, maps)
8. Keep descriptions detailed but concise

EXAMPLE SECTIONS TO INCLUDE:
- Hero/Home, About, Services/Products, Gallery/Portfolio, Contact, Footer
- Plus any industry-specific sections

Return ONLY the enhanced prompt in the exact markdown format shown above.`;

    const response = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: DEEPSEEK_MODEL,
        messages: [
          {
            role: "system",
            content: enhancementSystemPrompt,
          },
          {
            role: "user",
            content: `Transform this basic website idea into a detailed technical prompt: "${userPrompt}"`,
          },
        ],
        stream: false,
        temperature: 0.6,
        max_tokens: 1500,
      },
      {
        headers: {
          Authorization: `Bearer ${OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "http://localhost",
          "X-Title": "Website Prompt Enhancer",
        },
      }
    );

    return response.data.choices[0].message.content.trim();
  } catch (error) {
    console.error(
      "Error enhancing prompt:",
      error.response?.data || error.message
    );
    return null;
  }
}

module.exports = enhancePrompt;