/**
 * Utility functions for product management
 */

/**
 * Get appropriate unit based on product category and name
 * @param {string} category - Product category
 * @param {string} name - Product name
 * @returns {string} - Appropriate unit
 */
const getAppropriateUnit = (category, name) => {
  const lowerName = name.toLowerCase();
  
  // Specific product name mappings
  if (lowerName.includes('banana') || lowerName.includes('egg')) {
    return 'dozen';
  }
  
  if (lowerName.includes('milk') || lowerName.includes('juice') || lowerName.includes('oil') || lowerName.includes('honey')) {
    return 'liter';
  }
  
  if (lowerName.includes('herb') || lowerName.includes('mint') || lowerName.includes('coriander') || lowerName.includes('curry leaves')) {
    return 'bundle';
  }
  
  // Category-based mappings
  switch (category) {
    case 'dairy':
      if (lowerName.includes('milk') || lowerName.includes('buttermilk') || lowerName.includes('lassi')) {
        return 'liter';
      }
      if (lowerName.includes('cheese') || lowerName.includes('butter') || lowerName.includes('paneer')) {
        return 'kg';
      }
      return 'piece'; // for items like yogurt cups
      
    case 'fruits':
      if (lowerName.includes('banana') || lowerName.includes('orange') || lowerName.includes('apple')) {
        return 'dozen';
      }
      if (lowerName.includes('grape') || lowerName.includes('cherry') || lowerName.includes('berry')) {
        return 'kg';
      }
      return 'kg'; // default for fruits
      
    case 'vegetables':
      if (lowerName.includes('potato') || lowerName.includes('onion') || lowerName.includes('tomato')) {
        return 'kg';
      }
      if (lowerName.includes('cauliflower') || lowerName.includes('cabbage') || lowerName.includes('lettuce')) {
        return 'piece';
      }
      return 'kg'; // default for vegetables
      
    case 'herbs':
      return 'bundle';
      
    case 'organic':
      // For organic category, check the name for specific items
      if (lowerName.includes('milk') || lowerName.includes('juice')) {
        return 'liter';
      }
      if (lowerName.includes('banana') || lowerName.includes('egg')) {
        return 'dozen';
      }
      return 'kg'; // default for organic
      
    default:
      return 'kg'; // default unit
  }
};

/**
 * Get unit display text
 * @param {string} unit - Unit code
 * @returns {string} - Display text for unit
 */
const getUnitDisplayText = (unit) => {
  const unitMap = {
    'kg': 'kg',
    'gram': 'g',
    'liter': 'L',
    'ml': 'ml',
    'piece': 'piece',
    'dozen': 'dozen',
    'bundle': 'bundle'
  };
  
  return unitMap[unit] || unit;
};

/**
 * Format price with unit
 * @param {number} price - Price value
 * @param {string} unit - Unit code
 * @returns {string} - Formatted price string
 */
const formatPriceWithUnit = (price, unit) => {
  const displayUnit = getUnitDisplayText(unit);
  return `₹${price} per ${displayUnit}`;
};

module.exports = {
  getAppropriateUnit,
  getUnitDisplayText,
  formatPriceWithUnit
};
