/**
 * Template loader - Loads HTML templates with dynamic content replacement
 */

// Cache templates to avoid multiple fetches
const templateCache = new Map();

/**
 * Loads an HTML template and replaces placeholders
 * @param {string} templatePath - Path to the template file
 * @param {object} replacements - Object with key-value pairs for replacements
 * @returns {Promise<string>} - The processed HTML string
 */
export async function loadTemplate(templatePath, replacements = {}) {
  try {
    // Check cache first
    let html;
    if (templateCache.has(templatePath)) {
      html = templateCache.get(templatePath);
    } else {
      const response = await fetch(templatePath);
      if (!response.ok) {
        throw new Error(`Failed to load template: ${templatePath}`);
      }
      html = await response.text();
      templateCache.set(templatePath, html);
    }
    
    // Replace all placeholders with their values
    for (const [key, value] of Object.entries(replacements)) {
      const placeholder = new RegExp(`{{${key}}}`, 'g');
      html = html.replace(placeholder, value);
    }
    
    return html;
  } catch (error) {
    console.error('Error loading template:', error);
    return null;
  }
}

/**
 * Initializes a game using the base template
 * @param {object} config - Configuration with gameTitle, gameScript, and gameContent
 */
export async function initGameTemplate(config) {
  try {
    // Default config values
    const defaults = {
      gameTitle: 'Educational Game',
      gameScript: 'game',
      gameContent: '<div>Game content not provided</div>'
    };
    
    // Merge with defaults
    const mergedConfig = { ...defaults, ...config };
    
    // Load the base template
    const html = await loadTemplate('../../_shared/templates/game-base.html', mergedConfig);
    if (!html) {
      throw new Error('Failed to load base template');
    }
    
    // Replace the entire document
    document.open();
    document.write(html);
    document.close();
    
    console.log(`Game template initialized: ${mergedConfig.gameTitle}`);
  } catch (error) {
    console.error('Error initializing game template:', error);
    document.body.innerHTML = `
      <div style="color: red; padding: 20px;">
        <h1>Error Loading Game</h1>
        <p>${error.message}</p>
      </div>
    `;
  }
}