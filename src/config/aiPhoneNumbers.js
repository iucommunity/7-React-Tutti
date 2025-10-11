// Available AI phone numbers for purchase
// Each phone number costs $50

export const AVAILABLE_PHONE_NUMBERS = [
  { id: 'phone_1', number: '+1 (555) 123-4567', areaCode: '555', state: 'New York' },
  { id: 'phone_2', number: '+1 (555) 234-5678', areaCode: '555', state: 'New York' },
  { id: 'phone_3', number: '+1 (555) 345-6789', areaCode: '555', state: 'New York' },
  { id: 'phone_4', number: '+1 (310) 123-4567', areaCode: '310', state: 'California' },
  { id: 'phone_5', number: '+1 (310) 234-5678', areaCode: '310', state: 'California' },
  { id: 'phone_6', number: '+1 (310) 345-6789', areaCode: '310', state: 'California' },
  { id: 'phone_7', number: '+1 (312) 123-4567', areaCode: '312', state: 'Illinois' },
  { id: 'phone_8', number: '+1 (312) 234-5678', areaCode: '312', state: 'Illinois' },
  { id: 'phone_9', number: '+1 (312) 345-6789', areaCode: '312', state: 'Illinois' },
  { id: 'phone_10', number: '+1 (415) 123-4567', areaCode: '415', state: 'California' },
  { id: 'phone_11', number: '+1 (415) 234-5678', areaCode: '415', state: 'California' },
  { id: 'phone_12', number: '+1 (415) 345-6789', areaCode: '415', state: 'California' },
  { id: 'phone_13', number: '+1 (713) 123-4567', areaCode: '713', state: 'Texas' },
  { id: 'phone_14', number: '+1 (713) 234-5678', areaCode: '713', state: 'Texas' },
  { id: 'phone_15', number: '+1 (713) 345-6789', areaCode: '713', state: 'Texas' },
  { id: 'phone_16', number: '+1 (305) 123-4567', areaCode: '305', state: 'Florida' },
  { id: 'phone_17', number: '+1 (305) 234-5678', areaCode: '305', state: 'Florida' },
  { id: 'phone_18', number: '+1 (305) 345-6789', areaCode: '305', state: 'Florida' },
  { id: 'phone_19', number: '+1 (206) 123-4567', areaCode: '206', state: 'Washington' },
  { id: 'phone_20', number: '+1 (206) 234-5678', areaCode: '206', state: 'Washington' },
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

