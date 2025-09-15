import React, { useState, useEffect, useRef } from 'react';
import SettingsCard from '../components/base/SettingsCard';
import InputField from '../components/base/InputField';
import Button from '../components/base/Button';
import ConfirmationDialog from '../components/base/ConfirmationDialog';
import Alert from '../components/base/Alert';
import CustomSelect from '../components/base/CustomSelect';
import { supabase } from '../supabaseClient';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { Clock, Plus, Trash2, Edit3, Save, X } from 'lucide-react';

const RestaurantSettings = () => {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isServiceEditing, setIsServiceEditing] = useState(false);
  const [isLocationsEditing, setIsLocationsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [userId, setUserId] = useState(null);
  const isMountedRef = useRef(true);
  const lastFetchTimeRef = useRef(0);

  // Confirmation dialog state
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [dialogConfig, setDialogConfig] = useState({
    title: '',
    message: '',
    onConfirm: () => {}
  });

  // Alert state
  const [alert, setAlert] = useState({
    isOpen: false,
    type: 'success',
    title: '',
    message: ''
  });

  // Original data states
  const [originalRestaurantData, setOriginalRestaurantData] = useState({});
  const [originalServiceData, setOriginalServiceData] = useState({});
  const [originalLocationsData, setOriginalLocationsData] = useState([]);

  // Current data states
  const [restaurantData, setRestaurantData] = useState({
    restaurant_name: '',
    contact_email: '',
    contact_phone: '',
    description: ''
  });

  const [locationsData, setLocationsData] = useState([]);
  const [serviceData, setServiceData] = useState({
    prep_time: [],
    timezone: 'PST (UTC-8)',
    tax: '',
    open_time: {}
  });

  const [daySelection, setDaySelection] = useState({});

  const daysOfWeek = [
    { key: 'monday', label: 'Monday' },
    { key: 'tuesday', label: 'Tuesday' },
    { key: 'wednesday', label: 'Wednesday' },
    { key: 'thursday', label: 'Thursday' },
    { key: 'friday', label: 'Friday' },
    { key: 'saturday', label: 'Saturday' },
    { key: 'sunday', label: 'Sunday' }
  ];

  const timezones = [
    { value: 'PST (UTC-8)', label: 'Pacific Standard Time (PST) - UTC-8' },
    { value: 'PDT (UTC-7)', label: 'Pacific Daylight Time (PDT) - UTC-7' },
    { value: 'MST (UTC-7)', label: 'Mountain Standard Time (MST) - UTC-7' },
    { value: 'MDT (UTC-6)', label: 'Mountain Daylight Time (MDT) - UTC-6' },
    { value: 'CST (UTC-6)', label: 'Central Standard Time (CST) - UTC-6' },
    { value: 'CDT (UTC-5)', label: 'Central Daylight Time (CDT) - UTC-5' },
    { value: 'EST (UTC-5)', label: 'Eastern Standard Time (EST) - UTC-5' },
    { value: 'EDT (UTC-4)', label: 'Eastern Daylight Time (EDT) - UTC-4' },
    { value: 'AKST (UTC-9)', label: 'Alaska Standard Time (AKST) - UTC-9' },
    { value: 'AKDT (UTC-8)', label: 'Alaska Daylight Time (AKDT) - UTC-8' },
    { value: 'HST (UTC-10)', label: 'Hawaii Standard Time (HST) - UTC-10' },
    { value: 'GMT (UTC+0)', label: 'Greenwich Mean Time (GMT) - UTC+0' },
    { value: 'CET (UTC+1)', label: 'Central European Time (CET) - UTC+1' },
    { value: 'EET (UTC+2)', label: 'Eastern European Time (EET) - UTC+2' },
    { value: 'JST (UTC+9)', label: 'Japan Standard Time (JST) - UTC+9' },
    { value: 'AEST (UTC+10)', label: 'Australian Eastern Standard Time (AEST) - UTC+10' },
    { value: 'IST (UTC+5:30)', label: 'India Standard Time (IST) - UTC+5:30' },
    { value: 'CST (UTC+8)', label: 'China Standard Time (CST) - UTC+8' }
  ];

  // Initialize component state
  useEffect(() => {
    console.log('RestaurantSettings component mounting, initializing...');
    isMountedRef.current = true;
    lastFetchTimeRef.current = 0;
    
    return () => {
      console.log('RestaurantSettings component unmounting, cleaning up...');
      isMountedRef.current = false;
    };
  }, []);

  // Load user and restaurant data from AuthContext
  useEffect(() => {
    if (user && isMountedRef.current) {
      setUserId(user.id);
    }
  }, [user]);

  useEffect(() => {
    if (userId && isMountedRef.current) {
      // Prevent too frequent fetches (minimum 1000ms between fetches)
      const now = Date.now();
      if (now - lastFetchTimeRef.current < 1000) {
        console.log('Too frequent fetch requests, skipping...');
        return;
      }
      lastFetchTimeRef.current = now;
      
      // Set a timeout to ensure loading doesn't get stuck
      const loadingTimeout = setTimeout(() => {
        if (isMountedRef.current) {
          console.log('Loading timeout reached, setting loading to false');
          setIsLoading(false);
        }
      }, 10000); // 10 second timeout
      
      const loadData = async () => {
        try {
          await Promise.all([
            fetchRestaurantData(),
            fetchLocationsData()
          ]);
        } catch (error) {
          console.error('Error loading data:', error);
        } finally {
          clearTimeout(loadingTimeout);
        }
      };
      
      loadData();
    }
  }, [userId]);

  const showConfirmation = (title, message, onConfirm) => {
    setDialogConfig({ title, message, onConfirm });
    setShowConfirmDialog(true);
  };

  const showAlert = (type, title, message) => {
    setAlert({
      isOpen: true,
      type,
      title,
      message
    });
  };

  const closeAlert = () => {
    setAlert(prev => ({ ...prev, isOpen: false }));
  };

  const fetchRestaurantData = async () => {
    try {
      if (!userId || !isMountedRef.current) return;

      const { data, error } = await supabase
        .from('restaurants')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) {
        console.error('Error fetching restaurant data:', error);
        // If no restaurant data exists, set default values and continue
        if (error.code === 'PGRST116') {
          console.log('No restaurant data found, using defaults');
          if (isMountedRef.current) {
            setIsLoading(false);
          }
          return;
        }
        throw error;
      }

      if (data && isMountedRef.current) {
        const formatted = {
          restaurant_name: data.restaurant_name || '',
          contact_email: data.email || '',
          contact_phone: data.contact_phone || '',
          description: data.description || ''
        };
        setRestaurantData(formatted);
        setOriginalRestaurantData(formatted);

        // Convert open_time from JSONB array format to internal format
        let openTimeFormatted = {};
        if (data.open_time && Array.isArray(data.open_time)) {
          // Convert from JSONB array format to internal format
          openTimeFormatted = convertFromJsonbFormat(data.open_time);
        } else if (data.open_time && typeof data.open_time === 'object') {
          // Fallback for old format
          openTimeFormatted = data.open_time;
        } else if (data.serving_hours) {
          // Fallback for even older format
          openTimeFormatted = data.serving_hours;
        }

        // Set service data from restaurants table (with fallbacks for missing fields)
        let prepTimeFormatted = [];
        if (data.prep_time && Array.isArray(data.prep_time) && data.prep_time.length > 0) {
          // New JSONB format - only use if there's actual data
          prepTimeFormatted = data.prep_time;
        } else if (data.prep_time || data.prepare_time) {
          // Legacy format - convert to new format only if there's actual data
          const legacyTime = data.prep_time || data.prepare_time;
          if (legacyTime) {
            prepTimeFormatted = [{
              from: "9:00 AM",
              to: "5:00 PM", 
              prep: legacyTime.toString()
            }];
          }
        }
        // If no data exists, prepTimeFormatted remains empty array

        const serviceFormatted = {
          prep_time: prepTimeFormatted,
          timezone: data.timezone || 'PST (UTC-8)',
          tax: data.tax || data.tax_rate || '8.5',
          open_time: openTimeFormatted
        };
        setServiceData(serviceFormatted);
        setOriginalServiceData(serviceFormatted);

        // Initialize day selection based on open_time
        const initialDaySelection = {};
        daysOfWeek.forEach(day => {
          initialDaySelection[day.key] = !!(openTimeFormatted[day.key]);
        });
        setDaySelection(initialDaySelection);
      }
      
      if (isMountedRef.current) {
        setIsLoading(false);
      }
    } catch (error) {
      console.error('Error fetching restaurant data:', error);
      if (isMountedRef.current) {
        setIsLoading(false);
      }
    }
  };

  const fetchLocationsData = async () => {
    try {
      if (!userId || !isMountedRef.current) return;

      // First get the restaurant for this user
      const { data: restaurantData, error: restaurantError } = await supabase
        .from('restaurants')
        .select('id')
        .eq('user_id', userId)
        .single();

      if (restaurantError) {
        console.error('Error fetching restaurant for locations:', restaurantError);
        // If no restaurant data exists, just return empty locations
        if (restaurantError.code === 'PGRST116') {
          console.log('No restaurant data found for locations, using empty array');
          setLocationsData([]);
          setOriginalLocationsData([]);
          return;
        }
        throw restaurantError;
      }
      if (!restaurantData) {
        setLocationsData([]);
        setOriginalLocationsData([]);
        return;
      }

      // Then get locations for this restaurant
      const { data, error } = await supabase
        .from('restaurant_locations')
        .select('*')
        .eq('restaurant_id', restaurantData.id)
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Error fetching locations:', error);
        throw error;
      }

      if (data && isMountedRef.current) {
        setLocationsData(data);
        setOriginalLocationsData(data);
      }
    } catch (error) {
      console.error('Error fetching locations data:', error);
    }
  };


  /** ---------------- Restaurant Profile ---------------- */
  const handleSaveProfile = async () => {
    try {
      if (!userId) return;

      const { error } = await supabase
        .from('restaurants')
        .update({
          restaurant_name: restaurantData.restaurant_name,
          email: restaurantData.contact_email,
          contact_phone: restaurantData.contact_phone,
          description: restaurantData.description
        })
        .eq('user_id', userId);

      if (error) throw error;

      showAlert('success', 'Success', 'Restaurant profile saved successfully!');
      setIsEditing(false);
      setOriginalRestaurantData(restaurantData);
    } catch (error) {
      console.error('Error saving restaurant data:', error);
      showAlert('error', 'Error', 'Failed to save restaurant data. Please try again.');
    }
  };

  const confirmSaveProfile = () => {
    showConfirmation(
      "Save Restaurant Profile",
      "Are you sure you want to save changes to your restaurant profile?",
      handleSaveProfile
    );
  };

  const handleCancelEdit = () => {
    setRestaurantData(originalRestaurantData);
    setIsEditing(false);
  };

  /** ---------------- Service Settings ---------------- */
  const handleSaveService = async () => {
    try {
      if (!userId) return;

      // Validate preparation time ranges
      const validationErrors = validatePrepTimeRanges();
      if (validationErrors.length > 0) {
        showAlert('error', 'Validation Error', validationErrors.join('\n'));
        return;
      }

      // Convert open_time to the required JSONB format
      const openTimeArray = convertToJsonbFormat(serviceData.open_time);

      const { error } = await supabase
        .from('restaurants')
        .update({
          prep_time: serviceData.prep_time,
          timezone: serviceData.timezone,
          tax: serviceData.tax,
          open_time: openTimeArray
        })
        .eq('user_id', userId);

      if (error) throw error;

      showAlert('success', 'Success', 'Service settings saved successfully!');
      setIsServiceEditing(false);
      setOriginalServiceData(serviceData);
    } catch (error) {
      console.error('Error saving service data:', error);
      showAlert('error', 'Error', 'Failed to save service settings. Please try again.');
    }
  };

  const confirmSaveService = () => {
    showConfirmation(
      "Save Service Settings",
      "Are you sure you want to update the service settings?",
      handleSaveService
    );
  };

  const handleCancelServiceEdit = () => {
    try {
      setIsServiceEditing(false);
      setServiceData(originalServiceData);

      const resetDaySelection = {};
      daysOfWeek.forEach(day => {
        resetDaySelection[day.key] = !!(originalServiceData.open_time && originalServiceData.open_time[day.key]);
      });
      setDaySelection(resetDaySelection);
    } catch (error) {
      console.error('Error canceling service edit:', error);
      // Fallback: just exit edit mode
      setIsServiceEditing(false);
    }
  };

  const handleCancelLocationsEdit = () => {
    setLocationsData(originalLocationsData);
    setIsLocationsEditing(false);
  };

  /** ---------------- Locations ---------------- */
  const handleAddLocation = () => {
    const newLocationRow = {
      id: `new-${Date.now()}`,
      name: '',
      address: '',
      city: '',
      state: '',
      zip_code: '',
      isNew: true
    };
    setLocationsData([...locationsData, newLocationRow]);
  };

  const handleLocationChange = (id, field, value) => {
    setLocationsData(locationsData.map(location =>
      location.id === id ? { ...location, [field]: value } : location
    ));
  };

  const handleSaveLocations = async () => {
    try {
      // Separate new and existing locations
      const newLocations = locationsData.filter(l => l.isNew);
      const existingLocations = locationsData.filter(l => !l.isNew);

      // Insert new locations
      if (newLocations.length > 0) {
        if (!userId) return;

        // First get the restaurant for this user
        const { data: restaurantData, error: restaurantError } = await supabase
          .from('restaurants')
          .select('id')
          .eq('user_id', userId)
          .single();

        if (restaurantError) throw restaurantError;
        if (!restaurantData) return;

        const { data, error } = await supabase
          .from('restaurant_locations')
          .insert(
            newLocations.map(l => ({
              name: l.name,
              address: l.address,
              city: l.city,
              state: l.state,
              zip_code: l.zip_code,
              restaurant_id: restaurantData.id
            }))
          )
          .select();

        if (error) throw error;

        if (data) {
          // Replace temp IDs with real DB IDs
          const updatedList = locationsData.filter(l => !l.isNew).concat(data);
          setLocationsData(updatedList);
          setOriginalLocationsData(updatedList);
        }
      }

      // Update existing locations
      for (const loc of existingLocations) {
        const { error } = await supabase
          .from('restaurant_locations')
          .update({
            name: loc.name,
            address: loc.address,
            city: loc.city,
            state: loc.state,
            zip_code: loc.zip_code
          })
          .eq('id', loc.id);

        if (error) throw error;
      }

      showAlert('success', 'Success', 'Locations saved successfully!');
      setIsLocationsEditing(false);
    } catch (error) {
      console.error('Error saving locations:', error);
      showAlert('error', 'Error', 'Failed to save locations. Please try again.');
    }
  };

  const confirmSaveLocations = () => {
    showConfirmation(
      "Save Locations",
      "Are you sure you want to save all location changes?",
      handleSaveLocations
    );
  };

  const handleDeleteLocation = async (id) => {
    try {
      if (id.startsWith('new-')) {
        setLocationsData(locationsData.filter(l => l.id !== id));
        return;
      }

      const { error } = await supabase
        .from('restaurant_locations')
        .delete()
        .eq('id', id);

      if (error) throw error;

      const updated = locationsData.filter(l => l.id !== id);
      setLocationsData(updated);
      setOriginalLocationsData(updated);

      showAlert('success', 'Success', 'Location deleted successfully!');
    } catch (error) {
      console.error('Error deleting location:', error);
      showAlert('error', 'Error', 'Failed to delete location. Please try again.');
    }
  };

  const confirmDeleteLocation = (id) => {
    showConfirmation(
      "Delete Location",
      "Are you sure you want to delete this location? This action cannot be undone.",
      () => handleDeleteLocation(id)
    );
  };

  /** ---------------- Handlers ---------------- */
  const handleInputChange = (field, value) => {
    setRestaurantData(prev => ({ ...prev, [field]: value }));
  };

  const handleServiceInputChange = (field, value) => {
    setServiceData(prev => ({ ...prev, [field]: value }));
  };

  // Preparation time handlers
  const handlePrepTimeChange = (index, field, value) => {
    setServiceData(prev => ({
      ...prev,
      prep_time: prev.prep_time.map((item, i) => {
        if (i === index) {
          if (field === 'from' || field === 'to') {
            // Convert 24-hour format to 12-hour format for storage
            return { ...item, [field]: convert24To12ForDisplay(value) };
          }
          return { ...item, [field]: value };
        }
        return item;
      })
    }));
  };

  const handleAddPrepTimeRange = () => {
    setServiceData(prev => ({
      ...prev,
      prep_time: [...prev.prep_time, {
        from: "9:00 AM",
        to: "5:00 PM",
        prep: "15"
      }]
    }));
  };

  // Validation function for preparation time ranges
  const validatePrepTimeRanges = () => {
    const errors = [];
    
    // Allow empty array - no validation required if no time ranges are set
    if (serviceData.prep_time.length === 0) {
      return errors;
    }
    
    serviceData.prep_time.forEach((range, index) => {
      // Check if prep time is valid
      const prepTime = parseInt(range.prep, 10);
      if (isNaN(prepTime) || prepTime < 1 || prepTime > 999) {
        errors.push(`Time Range ${index + 1}: Preparation time must be between 1 and 999 minutes`);
      }
      
      // Check if time range is valid
      const fromTime = convert12To24ForInput(range.from);
      const toTime = convert12To24ForInput(range.to);
      
      if (fromTime >= toTime) {
        errors.push(`Time Range ${index + 1}: "From" time must be before "To" time`);
      }
    });
    
    return errors;
  };

  const handleRemovePrepTimeRange = (index) => {
    setServiceData(prev => ({
      ...prev,
      prep_time: prev.prep_time.filter((_, i) => i !== index)
    }));
  };

  const handleDaySelectionChange = (day) => {
    const newSelection = { ...daySelection, [day]: !daySelection[day] };
    setDaySelection(newSelection);

    if (!newSelection[day]) {
      const updated = { ...serviceData.open_time };
      delete updated[day];
      setServiceData(prev => ({ ...prev, open_time: updated }));
    } else {
      setServiceData(prev => ({
        ...prev,
        open_time: {
          ...prev.open_time,
          [day]: { open: '09:00', close: '21:00' }
        }
      }));
    }
  };

  const handleServingHoursChange = (day, field, value) => {
    setServiceData(prev => ({
      ...prev,
      open_time: {
        ...prev.open_time,
        [day]: {
          ...prev.open_time[day],
          [field]: value
        }
      }
    }));
  };

  const formatTimeForDisplay = (time) => {
    if (!time) return '';
    const [hours, minutes] = time.split(':');
    const hourInt = parseInt(hours, 10);
    const period = hourInt >= 12 ? 'PM' : 'AM';
    const displayHour = hourInt % 12 || 12;
    return `${displayHour}:${minutes} ${period}`;
  };

  // Helper function to convert internal format to JSONB array format
  // Output format: [{ Date: "Monday", From: "9:00 AM", To: "5:00 PM" }, ...]
  const convertToJsonbFormat = (openTimeData) => {
    const openTimeArray = [];
    daysOfWeek.forEach(day => {
      if (openTimeData[day.key]) {
        openTimeArray.push({
          Date: day.label,
          From: convertTo12Hour(openTimeData[day.key].open) || '12:00 AM',
          To: convertTo12Hour(openTimeData[day.key].close) || '11:59 PM'
        });
      }
    });
    return openTimeArray;
  };

  // Helper function to convert JSONB array format to internal format
  const convertFromJsonbFormat = (jsonbArray) => {
    const openTimeFormatted = {};
    if (jsonbArray && Array.isArray(jsonbArray)) {
      jsonbArray.forEach(dayData => {
        const dayKey = dayData.Date.toLowerCase();
        openTimeFormatted[dayKey] = {
          open: convertTo24Hour(dayData.From) || '00:00',
          close: convertTo24Hour(dayData.To) || '23:59'
        };
      });
    }
    return openTimeFormatted;
  };

  // Helper function to convert 12-hour format to 24-hour format
  const convertTo24Hour = (time12h) => {
    if (!time12h) return '00:00';
    
    // If already in 24-hour format, return as is
    if (!time12h.includes('AM') && !time12h.includes('PM')) {
      return time12h;
    }
    
    const [time, period] = time12h.split(' ');
    const [hours, minutes] = time.split(':');
    let hour24 = parseInt(hours, 10);
    
    if (period === 'AM' && hour24 === 12) {
      hour24 = 0;
    } else if (period === 'PM' && hour24 !== 12) {
      hour24 += 12;
    }
    
    return `${hour24.toString().padStart(2, '0')}:${minutes}`;
  };

  // Helper function to convert 24-hour format to 12-hour format
  const convertTo12Hour = (time24h) => {
    if (!time24h) return '12:00 AM';
    
    const [hours, minutes] = time24h.split(':');
    const hour24 = parseInt(hours, 10);
    const hour12 = hour24 === 0 ? 12 : hour24 > 12 ? hour24 - 12 : hour24;
    const period = hour24 >= 12 ? 'PM' : 'AM';
    
    return `${hour12}:${minutes} ${period}`;
  };

  // Helper function to convert 12-hour format to 24-hour format for time inputs
  const convert12To24ForInput = (time12h) => {
    if (!time12h) return '09:00';
    
    const [time, period] = time12h.split(' ');
    const [hours, minutes] = time.split(':');
    let hour24 = parseInt(hours, 10);
    
    if (period === 'AM' && hour24 === 12) {
      hour24 = 0;
    } else if (period === 'PM' && hour24 !== 12) {
      hour24 += 12;
    }
    
    return `${hour24.toString().padStart(2, '0')}:${minutes}`;
  };

  // Helper function to convert 24-hour format to 12-hour format for display
  const convert24To12ForDisplay = (time24h) => {
    if (!time24h) return '9:00 AM';
    
    const [hours, minutes] = time24h.split(':');
    const hour24 = parseInt(hours, 10);
    const hour12 = hour24 === 0 ? 12 : hour24 > 12 ? hour24 - 12 : hour24;
    const period = hour24 >= 12 ? 'PM' : 'AM';
    
    return `${hour12}:${minutes} ${period}`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <motion.div 
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary border-t-transparent mx-auto mb-6"></div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">Loading Restaurant Settings</h3>
          <p className="text-gray-500">Fetching your restaurant configuration...</p>
        </motion.div>
      </div>
    );
  }

  const selectedDaysCount = Object.values(daySelection).filter(Boolean).length;

  return (
    <>
      <div className="flex flex-col m-3 sm:m-6 space-y-4 sm:space-y-6">
        {/* Restaurant Profile */}
        <SettingsCard title="Restaurant Profile" className="animate-slideInTop">
          <div className="flex justify-end mb-4">
            {isEditing ? (
              <div className="flex space-x-2 sm:space-x-4">
                <Button variant="outlineSecondary" onClick={handleCancelEdit} size="sm">Cancel</Button>
                <Button variant="primary" onClick={confirmSaveProfile} size="sm">Save Changes</Button>
              </div>
            ) : (
              <Button variant="outlineSecondary" onClick={() => setIsEditing(true)} size="sm">Edit</Button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 sm:gap-x-8 gap-y-4">
            <InputField 
              label="Restaurant Name" 
              value={restaurantData.restaurant_name}
              readOnly={!isEditing}
              onChange={(e) => handleInputChange('restaurant_name', e.target.value)}
            />
            <InputField 
              label="Contact Email" 
              value={restaurantData.contact_email}
              readOnly={!isEditing}
              onChange={(e) => handleInputChange('contact_email', e.target.value)}
            />
            <InputField 
              label="Contact Phone" 
              value={restaurantData.contact_phone}
              readOnly={!isEditing}
              onChange={(e) => handleInputChange('contact_phone', e.target.value)}
            />
            <InputField 
              label="Description" 
              type="textarea"
              value={restaurantData.description}
              readOnly={!isEditing}
              onChange={(e) => handleInputChange('description', e.target.value)}
              className="md:col-span-2"
            />
          </div>
        </SettingsCard>

        {/* Locations */}
        <SettingsCard title="Locations" description="Manage your restaurant locations" className="animate-fadeInUp delay-100">
          <div className="flex justify-end mb-4">
            {isLocationsEditing ? (
              <div className="flex space-x-4">
                <Button variant="outlineSecondary" onClick={handleCancelLocationsEdit}>Cancel</Button>
                <Button variant="primary" onClick={confirmSaveLocations}>Save Locations</Button>
              </div>
            ) : (
              <Button variant="outlineSecondary" onClick={() => setIsLocationsEditing(true)}>Edit</Button>
            )}
          </div>

          {isLocationsEditing && (
            <div className="mb-6">
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
              >
                <Button 
                  variant="outlineSecondary" 
                  onClick={handleAddLocation}
                  className="flex items-center space-x-2 hover:bg-blue-50 hover:border-blue-300 transition-all duration-200"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Location</span>
                </Button>
              </motion.div>
            </div>
          )}

          {locationsData.length > 0 ? (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden rounded-xl border border-gray-200 shadow-sm bg-white"
            >
              <div className="overflow-x-auto">
                <table className="min-w-[800px] w-full">
                  <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider min-w-[120px]">
                        <div className="flex items-center space-x-2">
                          <Edit3 className="h-4 w-4 text-gray-500" />
                          <span>Name</span>
                        </div>
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider min-w-[200px]">Address</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider min-w-[120px]">City</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider min-w-[100px]">State</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider min-w-[80px]">ZIP</th>
                      <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider min-w-[100px]">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {locationsData.map((location, index) => (
                      <motion.tr 
                        key={location.id} 
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.2, delay: index * 0.1 }}
                        className={`hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 transition-all duration-200 group ${
                          location.isNew ? 'bg-blue-50 border-l-4 border-l-blue-400' : ''
                        }`}
                      >
                        <td className="px-6 py-5 min-w-[120px]">
                          {isLocationsEditing ? (
                            <input
                              type="text"
                              value={location.name}
                              onChange={(e) => handleLocationChange(location.id, 'name', e.target.value)}
                              placeholder="Location name"
                              className="w-full min-w-[100px] border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                            />
                          ) : (
                            <div className="text-sm font-medium text-gray-900 py-2">
                              {location.name || <span className="text-gray-400 italic">No name</span>}
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-5 min-w-[200px]">
                          {isLocationsEditing ? (
                            <input
                              type="text"
                              value={location.address}
                              onChange={(e) => handleLocationChange(location.id, 'address', e.target.value)}
                              placeholder="Street address"
                              className="w-full min-w-[180px] border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                            />
                          ) : (
                            <div className="text-sm font-medium text-gray-900 py-2">
                              {location.address || <span className="text-gray-400 italic">No address</span>}
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-5 min-w-[120px]">
                          {isLocationsEditing ? (
                            <input
                              type="text"
                              value={location.city}
                              onChange={(e) => handleLocationChange(location.id, 'city', e.target.value)}
                              placeholder="City"
                              className="w-full min-w-[100px] border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                            />
                          ) : (
                            <div className="text-sm font-medium text-gray-900 py-2">
                              {location.city || <span className="text-gray-400 italic">No city</span>}
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-5 min-w-[100px]">
                          {isLocationsEditing ? (
                            <input
                              type="text"
                              value={location.state}
                              onChange={(e) => handleLocationChange(location.id, 'state', e.target.value)}
                              placeholder="State"
                              className="w-full min-w-[80px] border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                            />
                          ) : (
                            <div className="text-sm font-medium text-gray-900 py-2">
                              {location.state || <span className="text-gray-400 italic">No state</span>}
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-5 min-w-[80px]">
                          {isLocationsEditing ? (
                            <input
                              type="text"
                              value={location.zip_code}
                              onChange={(e) => handleLocationChange(location.id, 'zip_code', e.target.value)}
                              placeholder="ZIP"
                              className="w-full min-w-[60px] border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                            />
                          ) : (
                            <div className="text-sm font-medium text-gray-900 py-2">
                              {location.zip_code || <span className="text-gray-400 italic">No ZIP</span>}
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-5 text-center min-w-[100px]">
                          {isLocationsEditing && (
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => confirmDeleteLocation(location.id)}
                              className="inline-flex items-center space-x-1 px-3 py-2 text-sm font-medium text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-all duration-200"
                            >
                              <Trash2 className="h-4 w-4" />
                              <span>Delete</span>
                            </motion.button>
                          )}
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              className="bg-gradient-to-br from-gray-50 to-gray-100 p-8 rounded-xl border border-gray-200 text-center"
            >
              <div className="text-gray-400 mb-4">
                <Edit3 className="mx-auto h-16 w-16" />
              </div>
              <h4 className="text-lg font-semibold text-gray-900 mb-2">No locations added yet</h4>
              <p className="text-sm text-gray-600 mb-4">
                Add your restaurant locations to help customers find you
              </p>
            </motion.div>
          )}

        </SettingsCard>

        {/* Service Settings */}
        <SettingsCard title="Service Settings" description="Configure preparation time, serving hours, and tax" className="animate-fadeInUp delay-200">
          <div className="flex justify-end mb-4">
            {isServiceEditing ? (
              <div className="flex space-x-4">
                <Button variant="outlineSecondary" onClick={handleCancelServiceEdit}>Cancel</Button>
                <Button variant="primary" onClick={confirmSaveService}>Save Settings</Button>
              </div>
            ) : (
              <Button variant="outlineSecondary" onClick={() => setIsServiceEditing(true)}>Edit</Button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
            <div className="mb-5">
              <label className="block text-textDark text-lg font-semibold mb-2">Timezone</label>
              <CustomSelect
                value={serviceData.timezone}
                onChange={(value) => handleServiceInputChange('timezone', value)}
                options={timezones}
                disabled={!isServiceEditing}
                placeholder="Select timezone"
              />
            </div>
            <InputField
              label="Tax Rate (%)"
              value={serviceData.tax}
              readOnly={!isServiceEditing}
              onChange={(e) => handleServiceInputChange('tax', e.target.value)}
            />

            {/* Preparation Time Ranges */}
            <div className="md:col-span-2">
              <h3 className="text-lg font-semibold mb-4 text-textDark">Preparation Time</h3>
              
              {isServiceEditing && (
                <div className="mb-6">
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Button 
                      variant="outlineSecondary" 
                      onClick={handleAddPrepTimeRange}
                      size="sm"
                      className="flex items-center space-x-2 hover:bg-blue-50 hover:border-blue-300 transition-all duration-200"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Add Time Range</span>
                    </Button>
                  </motion.div>
                </div>
              )}

              {serviceData.prep_time.length > 0 ? (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden rounded-xl border border-gray-200 shadow-sm bg-white"
                >
                  <div className="overflow-x-auto">
                    <table className="min-w-full">
                      <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                        <tr>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                            <div className="flex items-center space-x-2">
                              <Clock className="h-4 w-4 text-gray-500" />
                              <span>Time Range</span>
                            </div>
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                            Preparation Time
                          </th>
                          {isServiceEditing && (
                            <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                              Actions
                            </th>
                          )}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {serviceData.prep_time.map((timeRange, index) => (
                          <motion.tr 
                            key={index} 
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.2, delay: index * 0.1 }}
                            className="hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 transition-all duration-200 group"
                          >
                            <td className="px-6 py-5">
                              <div className="flex items-center space-x-3">
                                {isServiceEditing ? (
                                  <div className="flex items-center space-x-2">
                                    <input
                                      type="time"
                                      value={convert12To24ForInput(timeRange.from)}
                                      onChange={(e) => handlePrepTimeChange(index, 'from', e.target.value)}
                                      className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                                    />
                                    <span className="text-gray-400">to</span>
                                    <input
                                      type="time"
                                      value={convert12To24ForInput(timeRange.to)}
                                      onChange={(e) => handlePrepTimeChange(index, 'to', e.target.value)}
                                      className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                                    />
                                  </div>
                                ) : (
                                  <div className="flex items-center space-x-2">
                                    <div className="flex items-center space-x-2 bg-blue-50 px-3 py-2 rounded-lg">
                                      <Clock className="h-4 w-4 text-blue-600" />
                                      <span className="text-sm font-medium text-gray-900">
                                        {timeRange.from} - {timeRange.to}
                                      </span>
                                    </div>
                                  </div>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-5">
                              {isServiceEditing ? (
                                <div className="flex items-center space-x-2">
                                  <input
                                    type="number"
                                    min="1"
                                    max="999"
                                    value={timeRange.prep}
                                    onChange={(e) => handlePrepTimeChange(index, 'prep', e.target.value)}
                                    className="w-24 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                                    placeholder="15"
                                  />
                                  <span className="text-sm text-gray-500 font-medium">minutes</span>
                                </div>
                              ) : (
                                <div className="flex items-center space-x-2">
                                  <div className="bg-green-50 px-3 py-2 rounded-lg">
                                    <span className="text-sm font-semibold text-green-700">
                                      {timeRange.prep} min
                                    </span>
                                  </div>
                                </div>
                              )}
                            </td>
                            {isServiceEditing && (
                              <td className="px-6 py-5 text-center">
                                <motion.button
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.95 }}
                                  onClick={() => handleRemovePrepTimeRange(index)}
                                  className="inline-flex items-center space-x-1 px-3 py-2 text-sm font-medium text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-all duration-200"
                                >
                                  <Trash2 className="h-4 w-4" />
                                  <span>Remove</span>
                                </motion.button>
                              </td>
                            )}
                          </motion.tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              ) : (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                  className="bg-gradient-to-br from-gray-50 to-gray-100 p-8 rounded-xl border border-gray-200 text-center"
                >
                  <div className="text-gray-400 mb-4">
                    <Clock className="mx-auto h-16 w-16" />
                  </div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-2">No preparation time ranges set</h4>
                  <p className="text-sm text-gray-600 mb-4">
                    Set different preparation times for different time periods
                  </p>
                  <div className="bg-white p-4 rounded-lg border border-gray-200 inline-block">
                    <p className="text-xs text-gray-500 font-medium">
                      Example: 11:00 AM - 1:00 PM (15 min), 1:00 PM - 3:00 PM (25 min)
                    </p>
                  </div>
                </motion.div>
              )}
            </div>

            <div className="md:col-span-2">
              <h3 className="text-lg font-semibold mb-4 text-textDark">Serving Hours</h3>

              {isServiceEditing && (
                <div className="bg-blue-50 p-4 rounded-lg mb-6 border border-blue-200">
                  <h4 className="font-medium text-textDark mb-3">Select Days</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    {daysOfWeek.map(day => (
                      <label key={day.key} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={daySelection[day.key]}
                          onChange={() => handleDaySelectionChange(day.key)}
                          className="mr-2 h-4 w-4 text-blue-600 rounded"
                        />
                        <span className="text-sm text-textDark">{day.label}</span>
                      </label>
                    ))}
                  </div>
                  <div className="text-sm text-textMedium">{selectedDaysCount} day(s) selected</div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {daysOfWeek.map(day => (
                  daySelection[day.key] && (
                    <div key={day.key} className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                      <h4 className="font-medium text-textDark capitalize mb-2">{day.label}</h4>
                      <div className="flex items-center space-x-2">
                        {isServiceEditing ? (
                          <>
                            <input
                              type="time"
                              value={serviceData.open_time[day.key]?.open || ''}
                              onChange={(e) => handleServingHoursChange(day.key, 'open', e.target.value)}
                              className="border border-gray-300 rounded px-2 py-1 text-sm"
                            />
                            <span className="text-textMedium">to</span>
                            <input
                              type="time"
                              value={serviceData.open_time[day.key]?.close || ''}
                              onChange={(e) => handleServingHoursChange(day.key, 'close', e.target.value)}
                              className="border border-gray-300 rounded px-2 py-1 text-sm"
                            />
                          </>
                        ) : (
                          <>
                            <span className="text-sm font-medium text-textDark">
                              {formatTimeForDisplay(serviceData.open_time[day.key]?.open) || 'Closed'}
                            </span>
                            <span className="text-textMedium">to</span>
                            <span className="text-sm font-medium text-textDark">
                              {formatTimeForDisplay(serviceData.open_time[day.key]?.close) || 'Closed'}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  )
                ))}
              </div>
            </div>
          </div>
        </SettingsCard>
      </div>

      <ConfirmationDialog
        isOpen={showConfirmDialog}
        onClose={() => setShowConfirmDialog(false)}
        onConfirm={() => {
          dialogConfig.onConfirm();
          setShowConfirmDialog(false);
        }}
        title={dialogConfig.title}
        message={dialogConfig.message}
      />

      <Alert
        isOpen={alert.isOpen}
        onClose={closeAlert}
        type={alert.type}
        title={alert.title}
        message={alert.message}
      />
    </>
  );
};

export default RestaurantSettings;