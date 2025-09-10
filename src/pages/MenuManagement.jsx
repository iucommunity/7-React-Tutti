import React, { useState, useEffect, useRef } from 'react';
import SettingsCard from '../components/base/SettingsCard';
import InputField from '../components/base/InputField';
import Button from '../components/base/Button';
import ConfirmationDialog from '../components/base/ConfirmationDialog';
import Alert from '../components/base/Alert';
import { supabase } from '../supabaseClient';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { usePageLoad } from '../hooks/usePageLoad';
import { requestQueue } from '../utils/requestQueue';

const MenuManagement = () => {
  const { user } = useAuth();
  const { signalPageLoaded } = usePageLoad();
  const [userId, setUserId] = useState(null);
  const [restaurantId, setRestaurantId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const isMountedRef = useRef(true);
  const lastFetchTimeRef = useRef(0);

  // Categories state
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [isEditingCategory, setIsEditingCategory] = useState(false);
  const [categoryData, setCategoryData] = useState({ name: '' });
  const [originalCategoryData, setOriginalCategoryData] = useState({ name: '' });

  // Menu items state
  const [menuItems, setMenuItems] = useState([]);
  const [allMenuItems, setAllMenuItems] = useState([]);
  const [selectedMenuItem, setSelectedMenuItem] = useState(null);
  const [isEditingMenuItem, setIsEditingMenuItem] = useState(false);
  const [menuItemData, setMenuItemData] = useState({ 
    name: '', 
    price: '', 
    description: '', 
    main_material: '', 
    prep_time: '' 
  });
  const [originalMenuItemData, setOriginalMenuItemData] = useState({ 
    name: '', 
    price: '', 
    description: '', 
    main_material: '', 
    prep_time: '' 
  });

  // Dialog and alert state
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [dialogConfig, setDialogConfig] = useState({
    title: '',
    message: '',
    onConfirm: () => {}
  });
  const [alert, setAlert] = useState({
    isOpen: false,
    type: 'success',
    title: '',
    message: ''
  });

  // Initialize component state
  useEffect(() => {
    console.log('MenuManagement component mounting, initializing...');
    isMountedRef.current = true;
    lastFetchTimeRef.current = 0;
    
    return () => {
      console.log('MenuManagement component unmounting, cleaning up...');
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
      fetchRestaurantId();
    }
  }, [userId]);

  useEffect(() => {
    if (restaurantId && isMountedRef.current) {
      // Prevent too frequent fetches (minimum 1000ms between fetches)
      const now = Date.now();
      if (now - lastFetchTimeRef.current < 1000) {
        console.log('Too frequent fetch requests, skipping...');
        return;
      }
      lastFetchTimeRef.current = now;
      
      fetchCategories();
      fetchAllMenuItems();
    }
  }, [restaurantId]);

  // Signal page loaded when data loading is complete
  useEffect(() => {
    if (!isLoading && restaurantId) {
      console.log('MenuManagement data loading complete, signaling page loaded immediately');
      signalPageLoaded();
    }
  }, [isLoading, restaurantId, signalPageLoaded]);

  useEffect(() => {
    if (selectedCategory) {
      fetchMenuItems();
    }
  }, [selectedCategory]);

  const fetchRestaurantId = async () => {
    try {
      const { data, error } = await supabase
        .from('restaurants')
        .select('id')
        .eq('user_id', userId)
        .single();

      if (error) throw error;
      if (data) {
        setRestaurantId(data.id);
      }
    } catch (error) {
      console.error('Error fetching restaurant ID:', error);
    }
  };

  const fetchCategories = async (skipAutoSelect = false) => {
    try {
      const { data, error } = await supabase
        .from('menu_categories')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      if (data) {
        setCategories(data);
        // Only select first category by default if no category is currently selected
        // and we're not skipping auto-selection (e.g., after creating a new category)
        if (data.length > 0 && !selectedCategory && !skipAutoSelect) {
          setSelectedCategory(data[0]);
        }
      }
      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching categories:', error);
      setIsLoading(false);
    }
  };

  const fetchMenuItems = async (category = null) => {
    try {
      const categoryToUse = category || selectedCategory;
      if (!categoryToUse) return;

      const { data, error } = await supabase
        .from('menu_items')
        .select('*')
        .eq('category_id', categoryToUse.id)
        .order('created_at', { ascending: true });

      if (error) throw error;

      if (data) {
        setMenuItems(data);
      }
    } catch (error) {
      console.error('Error fetching menu items:', error);
    }
  };

  const fetchAllMenuItems = async () => {
    try {
      if (!restaurantId) return;

      // First get all categories for this restaurant
      const { data: categoriesData, error: categoriesError } = await supabase
        .from('menu_categories')
        .select('id')
        .eq('restaurant_id', restaurantId);

      if (categoriesError) throw categoriesError;

      if (categoriesData && categoriesData.length > 0) {
        const categoryIds = categoriesData.map(cat => cat.id);
        
        // Then get all menu items for these categories
        const { data, error } = await supabase
          .from('menu_items')
          .select('*')
          .in('category_id', categoryIds)
          .order('created_at', { ascending: true });

        if (error) throw error;

        if (data) {
          setAllMenuItems(data);
        }
      } else {
        setAllMenuItems([]);
      }
    } catch (error) {
      console.error('Error fetching all menu items:', error);
    }
  };

  // Alert functions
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

  // Confirmation dialog functions
  const showConfirmation = (title, message, onConfirm) => {
    setDialogConfig({ title, message, onConfirm });
    setShowConfirmDialog(true);
  };

  // Category management functions
  const handleAddCategory = () => {
    setCategoryData({ name: '' });
    setOriginalCategoryData({ name: '' });
    setIsEditingCategory(true);
    setSelectedCategory(null);
  };

  const handleEditCategory = (category) => {
    setCategoryData({ name: category.name });
    setOriginalCategoryData({ name: category.name });
    setIsEditingCategory(true);
    setSelectedCategory(category);
  };

  const handleSaveCategory = async () => {
    try {
      console.log('Saving category:', { categoryData, selectedCategory, restaurantId });
      
      if (!categoryData.name.trim()) {
        showAlert('error', 'Error', 'Category name is required');
        return;
      }

      if (selectedCategory) {
        // Update existing category
        console.log('Updating existing category:', selectedCategory.id);
        const { error } = await supabase
          .from('menu_categories')
          .update({ name: categoryData.name })
          .eq('id', selectedCategory.id);

        if (error) {
          console.error('Update error:', error);
          throw error;
        }
        showAlert('success', 'Success', 'Category updated successfully!');
        setIsEditingCategory(false);
        fetchCategories();
        fetchAllMenuItems();
      } else {
        // Create new category
        console.log('Creating new category for restaurant:', restaurantId);
        const { data, error } = await supabase
          .from('menu_categories')
          .insert({
            name: categoryData.name,
            restaurant_id: restaurantId
          })
          .select()
          .single();

        if (error) {
          console.error('Insert error:', error);
          throw error;
        }
        console.log('Created category:', data);
        showAlert('success', 'Success', 'Category created successfully!');
        setSelectedCategory(data);
        // Fetch menu items for the new category
        fetchMenuItems(data);
        
        // Update categories list and refresh all items
        setIsEditingCategory(false);
        fetchCategories(true); // Skip auto-selection to preserve the new category
        fetchAllMenuItems();
      }
    } catch (error) {
      console.error('Error saving category:', error);
      showAlert('error', 'Error', `Failed to save category: ${error.message}`);
    }
  };

  const handleCancelCategoryEdit = () => {
    setIsEditingCategory(false);
    setCategoryData(originalCategoryData);
    setSelectedCategory(null);
  };

  const handleDeleteCategory = async (category) => {
    try {
      // First check if category has items
      const { data: items, error: itemsError } = await supabase
        .from('menu_items')
        .select('id')
        .eq('category_id', category.id);

      if (itemsError) throw itemsError;

      if (items && items.length > 0) {
        showAlert('error', 'Error', 'Cannot delete category with existing menu items. Please delete all items first.');
        return;
      }

      const { error } = await supabase
        .from('menu_categories')
        .delete()
        .eq('id', category.id);

      if (error) throw error;

      showAlert('success', 'Success', 'Category deleted successfully!');
      fetchCategories();
      fetchAllMenuItems();
      setSelectedCategory(null);
    } catch (error) {
      console.error('Error deleting category:', error);
      showAlert('error', 'Error', 'Failed to delete category. Please try again.');
    }
  };

  const confirmDeleteCategory = (category) => {
    showConfirmation(
      "Delete Category",
      `Are you sure you want to delete "${category.name}"? This action cannot be undone.`,
      () => handleDeleteCategory(category)
    );
  };

  // Menu item management functions
  const handleAddMenuItem = () => {
    setMenuItemData({ 
      name: '', 
      price: '', 
      description: '', 
      main_material: '', 
      prep_time: '' 
    });
    setOriginalMenuItemData({ 
      name: '', 
      price: '', 
      description: '', 
      main_material: '', 
      prep_time: '' 
    });
    setIsEditingMenuItem(true);
    setSelectedMenuItem(null);
  };

  const handleEditMenuItem = (item) => {
    setMenuItemData({ 
      name: item.name || '', 
      price: item.price || '', 
      description: item.description || '', 
      main_material: item.main_material || '', 
      prep_time: item.prep_time || '' 
    });
    setOriginalMenuItemData({ 
      name: item.name || '', 
      price: item.price || '', 
      description: item.description || '', 
      main_material: item.main_material || '', 
      prep_time: item.prep_time || '' 
    });
    setIsEditingMenuItem(true);
    setSelectedMenuItem(item);
  };

  const handleSaveMenuItem = async () => {
    try {
      console.log('Saving menu item:', { menuItemData, selectedCategory, selectedMenuItem, restaurantId });
      
      if (!menuItemData.name.trim()) {
        showAlert('error', 'Error', 'Menu item name is required');
        return;
      }

      if (!selectedCategory) {
        showAlert('error', 'Error', 'Please select a category first');
        return;
      }

      if (!restaurantId) {
        showAlert('error', 'Error', 'Restaurant ID not found. Please refresh the page.');
        return;
      }

      if (selectedMenuItem) {
        // Update existing menu item
        console.log('Updating existing menu item:', selectedMenuItem.id);
        const { error } = await supabase
          .from('menu_items')
          .update({ 
            name: menuItemData.name,
            price: menuItemData.price ? parseFloat(menuItemData.price) : null,
            description: menuItemData.description,
            main_material: menuItemData.main_material,
            prep_time: menuItemData.prep_time
          })
          .eq('id', selectedMenuItem.id);

        if (error) {
          console.error('Update error:', error);
          throw error;
        }
        showAlert('success', 'Success', 'Menu item updated successfully!');
      } else {
        // Create new menu item
        console.log('Creating new menu item for category:', selectedCategory.id, 'restaurant:', restaurantId);
        const { data, error } = await supabase
          .from('menu_items')
          .insert({
            name: menuItemData.name,
            price: menuItemData.price ? parseFloat(menuItemData.price) : null,
            description: menuItemData.description,
            main_material: menuItemData.main_material,
            prep_time: menuItemData.prep_time,
            category_id: selectedCategory.id,
            restaurant_id: restaurantId
          })
          .select()
          .single();

        if (error) {
          console.error('Insert error:', error);
          throw error;
        }
        console.log('Created menu item:', data);
        showAlert('success', 'Success', 'Menu item created successfully!');
        setSelectedMenuItem(data);
      }

      setIsEditingMenuItem(false);
      fetchMenuItems();
      fetchAllMenuItems();
    } catch (error) {
      console.error('Error saving menu item:', error);
      showAlert('error', 'Error', `Failed to save menu item: ${error.message}`);
    }
  };

  const handleCancelMenuItemEdit = () => {
    setIsEditingMenuItem(false);
    setMenuItemData(originalMenuItemData);
    setSelectedMenuItem(null);
  };

  const handleDeleteMenuItem = async (item) => {
    try {
      const { error } = await supabase
        .from('menu_items')
        .delete()
        .eq('id', item.id);

      if (error) throw error;

      showAlert('success', 'Success', 'Menu item deleted successfully!');
      fetchMenuItems();
      fetchAllMenuItems();
      setSelectedMenuItem(null);
    } catch (error) {
      console.error('Error deleting menu item:', error);
      showAlert('error', 'Error', 'Failed to delete menu item. Please try again.');
    }
  };

  const confirmDeleteMenuItem = (item) => {
    showConfirmation(
      "Delete Menu Item",
      `Are you sure you want to delete "${item.name}"? This action cannot be undone.`,
      () => handleDeleteMenuItem(item)
    );
  };

  // Input change handlers
  const handleCategoryInputChange = (field, value) => {
    setCategoryData(prev => ({ ...prev, [field]: value }));
  };

  const handleMenuItemInputChange = (field, value) => {
    setMenuItemData(prev => ({ ...prev, [field]: value }));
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
          <h3 className="text-xl font-semibold text-gray-700 mb-2">Loading Menu Management</h3>
          <p className="text-gray-500">Fetching your menu data...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-col m-6 space-y-6">
        {/* Header */}
        <div className="animate-slideInTop">
          <h1 className="text-2xl font-bold text-textDark">Menu Management</h1>
              </div>

        {/* Main Content Row: Categories and Menu Items */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Categories Section */}
          <SettingsCard title="Food Categories" className="animate-fadeInUp delay-100">
            <div className="flex justify-end mb-4">
              <Button variant="primary" onClick={handleAddCategory}>
                Add Category
              </Button>
            </div>
            <div className="space-y-4">
              {/* Category List */}
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {categories.map(category => (
                  <div
                    key={category.id}
                    className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all duration-200 ${
                      selectedCategory?.id === category.id 
                        ? 'bg-primary-light border-primary' 
                        : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                    }`}
                    onClick={() => setSelectedCategory(category)}
                  >
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-primary mr-3"></div>
                      <span className="font-medium text-textDark">{category.name}</span>
        </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditCategory(category);
                        }}
                        className="text-blue-600 hover:text-blue-800 text-sm"
                      >
                        Edit
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          confirmDeleteCategory(category);
                        }}
                        className="text-red-600 hover:text-red-800 text-sm"
                      >
                        Delete
                      </button>
              </div>
                  </div>
                ))}
                {categories.length === 0 && (
                  <p className="text-textMedium text-center py-8">No categories found. Add your first category!</p>
                )}
              </div>

              {/* Category Edit Form */}
              {isEditingCategory && (
                <div className="border-t pt-4">
                  <div className="space-y-4">
                    <InputField
                      label="Category Name"
                      value={categoryData.name}
                      onChange={(e) => handleCategoryInputChange('name', e.target.value)}
                      placeholder="Enter category name (e.g., Pizza, Pasta)"
                    />
                    <div className="flex justify-end space-x-3">
                      <Button variant="outlineSecondary" onClick={handleCancelCategoryEdit}>
                        Cancel
                      </Button>
                      <Button variant="primary" onClick={handleSaveCategory}>
                        {selectedCategory ? 'Update' : 'Create'} Category
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </SettingsCard>

          {/* Menu Items Section */}
          <SettingsCard 
            title={`Menu Items${selectedCategory ? ` - ${selectedCategory.name}` : ''}`} 
            className="animate-fadeInUp delay-200"
          >
            <div className="flex justify-end mb-4">
              <Button 
                variant="primary" 
                onClick={handleAddMenuItem} 
                disabled={!selectedCategory}
              >
                Add Menu Item
              </Button>
            </div>
            {selectedCategory ? (
              <div className="space-y-4">
                {/* Menu Items List */}
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {menuItems.map(item => (
                    <div
                      key={item.id}
                      className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all duration-200 ${
                        selectedMenuItem?.id === item.id 
                          ? 'bg-primary-light border-primary' 
                          : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                      }`}
                      onClick={() => setSelectedMenuItem(item)}
                    >
                      <div className="flex items-center">
                        <div className="w-3 h-3 rounded-full bg-secondary mr-3"></div>
                        <div>
                          <span className="font-medium text-textDark">{item.name}</span>
                          {item.price && (
                            <span className="text-sm text-textMedium ml-2">${parseFloat(item.price).toFixed(2)}</span>
                          )}
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEditMenuItem(item);
                          }}
                          className="text-blue-600 hover:text-blue-800 text-sm"
                        >
                          Edit
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            confirmDeleteMenuItem(item);
                          }}
                          className="text-red-600 hover:text-red-800 text-sm"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                  {menuItems.length === 0 && (
                    <p className="text-textMedium text-center py-8">No menu items found. Add your first item!</p>
                  )}
                </div>

                {/* Menu Item Edit Form */}
                {isEditingMenuItem && (
                  <div className="border-t pt-4">
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <InputField
                          label="Menu Item Name"
                          value={menuItemData.name}
                          onChange={(e) => handleMenuItemInputChange('name', e.target.value)}
                          placeholder="Enter menu item name"
                        />
                        <InputField
                          label="Price ($)"
                          type="number"
                          step="0.01"
                          value={menuItemData.price}
                          onChange={(e) => handleMenuItemInputChange('price', e.target.value)}
                          placeholder="0.00"
                        />
                      </div>
                      <InputField
                        label="Description"
                        type="textarea"
                        value={menuItemData.description}
                        onChange={(e) => handleMenuItemInputChange('description', e.target.value)}
                        placeholder="Enter item description"
                        rows={3}
                      />
                      <InputField
                        label="Main Material"
                        type="textarea"
                        value={menuItemData.main_material}
                        onChange={(e) => handleMenuItemInputChange('main_material', e.target.value)}
                        placeholder="List ingredients (comma separated)"
                        rows={2}
                      />
                      <InputField
                        label="Preparation Time (minutes)"
                        type="number"
                        value={menuItemData.prep_time}
                        onChange={(e) => handleMenuItemInputChange('prep_time', e.target.value)}
                        placeholder="15"
                      />
                      <div className="flex justify-end space-x-3">
                        <Button variant="outlineSecondary" onClick={handleCancelMenuItemEdit}>
                          Cancel
                        </Button>
                        <Button variant="primary" onClick={handleSaveMenuItem}>
                          {selectedMenuItem ? 'Update' : 'Create'} Item
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-textMedium">Please select a category to manage menu items</p>
              </div>
          )}
        </SettingsCard>
      </div>

        {/* Tree View Section */}
        <SettingsCard title="Menu Overview" className="animate-fadeInUp delay-300">
          <div className="space-y-4">
            {categories.length === 0 ? (
              <p className="text-textMedium text-center py-8">No categories available. Create your first category to see the menu overview.</p>
            ) : (
              categories.map(category => (
                <div key={category.id} className="border border-gray-200 rounded-lg">
                  <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
                    <div className="flex items-center">
                      <div className="w-4 h-4 mr-3">
                        <svg className="w-4 h-4 text-primary" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                        </svg>
                </div>
                      <h3 className="font-semibold text-textDark">{category.name}</h3>
                      <span className="ml-auto text-sm text-textMedium">
                        {allMenuItems.filter(item => item.category_id === category.id).length} items
                </span>
                    </div>
                  </div>
                  <div className="p-4">
                    {allMenuItems.filter(item => item.category_id === category.id).length === 0 ? (
                      <p className="text-textMedium text-sm">No items in this category</p>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {allMenuItems
                          .filter(item => item.category_id === category.id)
                          .map(item => (
                            <div key={item.id} className="flex items-center justify-between p-2 bg-gray-50 rounded border">
                              <div className="flex items-center">
                                <div className="w-2 h-2 rounded-full bg-secondary mr-3"></div>
                                <span className="text-sm text-textDark">{item.name}</span>
                              </div>
                              {item.price && (
                                <span className="text-xs text-textMedium">${parseFloat(item.price).toFixed(2)}</span>
                              )}
              </div>
            ))}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </SettingsCard>
      </div>

      {/* Confirmation Dialog */}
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

      {/* Alert */}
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

export default MenuManagement;
