// Available AI phone numbers for purchase
// Each phone number costs $50

export const AVAILABLE_PHONE_NUMBERS = [
  { id: 'phone_1', number: '+15551234567', displayNumber: '+1 (555) 123-4567', areaCode: '555', state: 'New York' },
  { id: 'phone_2', number: '+15552345678', displayNumber: '+1 (555) 234-5678', areaCode: '555', state: 'New York' },
  { id: 'phone_3', number: '+15553456789', displayNumber: '+1 (555) 345-6789', areaCode: '555', state: 'New York' },
  { id: 'phone_4', number: '+13101234567', displayNumber: '+1 (310) 123-4567', areaCode: '310', state: 'California' },
  { id: 'phone_5', number: '+13102345678', displayNumber: '+1 (310) 234-5678', areaCode: '310', state: 'California' },
  { id: 'phone_6', number: '+13103456789', displayNumber: '+1 (310) 345-6789', areaCode: '310', state: 'California' },
  { id: 'phone_7', number: '+13121234567', displayNumber: '+1 (312) 123-4567', areaCode: '312', state: 'Illinois' },
  { id: 'phone_8', number: '+13122345678', displayNumber: '+1 (312) 234-5678', areaCode: '312', state: 'Illinois' },
  { id: 'phone_9', number: '+13123456789', displayNumber: '+1 (312) 345-6789', areaCode: '312', state: 'Illinois' },
  { id: 'phone_10', number: '+14151234567', displayNumber: '+1 (415) 123-4567', areaCode: '415', state: 'California' },
  { id: 'phone_11', number: '+14152345678', displayNumber: '+1 (415) 234-5678', areaCode: '415', state: 'California' },
  { id: 'phone_12', number: '+14153456789', displayNumber: '+1 (415) 345-6789', areaCode: '415', state: 'California' },
  { id: 'phone_13', number: '+17131234567', displayNumber: '+1 (713) 123-4567', areaCode: '713', state: 'Texas' },
  { id: 'phone_14', number: '+17132345678', displayNumber: '+1 (713) 234-5678', areaCode: '713', state: 'Texas' },
  { id: 'phone_15', number: '+17133456789', displayNumber: '+1 (713) 345-6789', areaCode: '713', state: 'Texas' },
  { id: 'phone_16', number: '+13051234567', displayNumber: '+1 (305) 123-4567', areaCode: '305', state: 'Florida' },
  { id: 'phone_17', number: '+13052345678', displayNumber: '+1 (305) 234-5678', areaCode: '305', state: 'Florida' },
  { id: 'phone_18', number: '+13053456789', displayNumber: '+1 (305) 345-6789', areaCode: '305', state: 'Florida' },
  { id: 'phone_19', number: '+12061234567', displayNumber: '+1 (206) 123-4567', areaCode: '206', state: 'Washington' },
  { id: 'phone_20', number: '+12062345678', displayNumber: '+1 (206) 234-5678', areaCode: '206', state: 'Washington' },
];

// Price configuration for AI phone numbers
export const AI_PHONE_NUMBER_PRICE = {
  amount: 5000, // $50 in cents
  currency: 'usd',
  displayPrice: '$50'
};

// Get a random available phone number
export const getRandomPhoneNumber = () => {
  const randomIndex = Math.floor(Math.random() * AVAILABLE_PHONE_NUMBERS.length);
  return AVAILABLE_PHONE_NUMBERS[randomIndex];
};

// Filter phone numbers by state
export const getPhoneNumbersByState = (state) => {
  return AVAILABLE_PHONE_NUMBERS.filter(phone => phone.state === state);
};

// Filter phone numbers by area code
export const getPhoneNumbersByAreaCode = (areaCode) => {
  return AVAILABLE_PHONE_NUMBERS.filter(phone => phone.areaCode === areaCode);
};

// Get unique states
export const getUniqueStates = () => {
  return [...new Set(AVAILABLE_PHONE_NUMBERS.map(phone => phone.state))];
};

// Get unique area codes
export const getUniqueAreaCodes = () => {
  return [...new Set(AVAILABLE_PHONE_NUMBERS.map(phone => phone.areaCode))];
};

// Format phone number for display
export const formatPhoneNumber = (phoneNumber) => {
  // Remove all non-digit characters except +
  const cleaned = phoneNumber.replace(/[^\d+]/g, '');
  
  // Check if it starts with +1 (US number)
  if (cleaned.startsWith('+1') && cleaned.length === 12) {
    const countryCode = cleaned.slice(0, 2);
    const areaCode = cleaned.slice(2, 5);
    const firstPart = cleaned.slice(5, 8);
    const secondPart = cleaned.slice(8, 12);
    return `${countryCode} (${areaCode}) ${firstPart}-${secondPart}`;
  }
  
  return phoneNumber; // Return original if format doesn't match
};

