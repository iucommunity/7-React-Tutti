import React, { useState } from 'react';
import SettingsCard from '../components/base/SettingsCard';
import InputField from '../components/base/InputField';
import Button from '../components/base/Button';
import ButtonGroup from '../components/base/ButtonGroup';

const MenuManagement = () => {
  const [activeCategoryTab, setActiveCategoryTab] = useState('all');
  const [selectedMenuItem, setSelectedMenuItem] = useState(null);

  const menuItems = [
    {
      id: '1', name: 'Bruschetta', category: 'Starter', price: 8.50, status: 'Active',
      description: 'Tomatoes, basil, garlic on toasted bread', availability: 'In stock', prepTime: '10 min',
      tags: 'vegetarian, popular', calories: '300 kcal', primaryImage: 'https://via.placeholder.com/60/FFD700/FFFFFF?text=Bruschetta',
      gallery: ['https://via.placeholder.150/FFD700/FFFFFF?text=Img1', 'https://via.placeholder.150/FFD700/FFFFFF?text=Img2']
    },
    {
      id: '2', name: 'Caesar Salad', category: 'Starter', price: 12.00, status: 'Active',
      description: 'Crisp romaine with parmesan and croutons', availability: 'In stock', prepTime: '15 min',
      tags: 'popular', calories: '450 kcal', primaryImage: 'https://via.placeholder.com/60/ADD8E6/FFFFFF?text=Caesar',
      gallery: ['https://via.placeholder.150/ADD8E6/FFFFFF?text=Img1', 'https://via.placeholder.150/ADD8E6/FFFFFF?text=Img2']
    },
    {
      id: '3', name: 'Truffle Mushroom Pasta', category: 'Main', price: 18.00, status: 'Active',
      description: 'House-made fettuccine with creamy truffle sauce and wild mushrooms.', availability: 'In stock', prepTime: '15 min',
      tags: 'vegetarian, popular', calories: '720 kcal', primaryImage: 'https://via.placeholder.com/60/90EE90/FFFFFF?text=Pasta',
      gallery: ['https://via.placeholder.150/90EE90/FFFFFF?text=Img1', 'https://via.placeholder.150/90EE90/FFFFFF?text=Img2']
    },
    {
      id: '4', name: 'Margherita Pizza', category: 'Main', price: 16.00, status: 'Out of stock',
      description: 'Classic pizza with tomato, mozzarella, and basil.', availability: 'Out of stock', prepTime: '20 min',
      tags: 'vegetarian', calories: '600 kcal', primaryImage: 'https://via.placeholder.com/60/FFB6C1/FFFFFF?text=Pizza',
      gallery: ['https://via.placeholder.150/FFB6C1/FFFFFF?text=Img1', 'https://via.placeholder.150/FFB6C1/FFFFFF?text=Img2']
    },
    {
      id: '5', name: 'Tiramisu', category: 'Dessert', price: 9.00, status: 'Active',
      description: 'Classic coffee-soaked ladyfingers', availability: 'In stock', prepTime: '5 min',
      tags: 'dessert', calories: '350 kcal', primaryImage: 'https://via.placeholder.com/60/DDA0DD/FFFFFF?text=Tiramisu',
      gallery: ['https://via.placeholder.150/DDA0DD/FFFFFF?text=Img1', 'https://via.placeholder.150/DDA0DD/FFFFFF?text=Img2']
    },
  ];

  const categories = [
    { id: 'starters', name: 'Starters', items: 6, visibility: 'Visible' },
    { id: 'mains', name: 'Mains', items: 10, visibility: 'Visible' },
    { id: 'desserts', name: 'Desserts', items: 4, visibility: 'Hidden' },
    { id: 'drinks', name: 'Drinks', items: 8, visibility: 'Visible' },
  ];

  const handleSaveItem = () => alert('Item saved!');
  const handleDeleteItem = () => alert('Item deleted!');
  const handleDuplicateItem = () => alert('Item duplicated!');
  const handleSaveCategory = () => alert('Category saved!');
  const handleResetCategory = () => alert('Category reset!');

  return (
    <div className="flex flex-col m-6 space-y-6">
      {/* Top Section: Search and New Item/Import CSV */}
      <div className="flex justify-end items-center animate-slideInTop">
        <div className="flex space-x-4">
          <Button variant="outlineSecondary">Import CSV</Button>
          <Button variant="primary">New Item</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Panel: Menu Item List */}
        <div className="lg:col-span-1 flex flex-col space-y-4 animate-slideInLeft">
          <InputField placeholder="Filter by tag, price, availability" className="shadow-sm" />
          {menuItems.map(item => (
            <div
              key={item.id}
              className={`flex items-center bg-cardBg p-4 rounded-xl shadow-soft cursor-pointer hover:shadow-medium transition-all duration-200 ${selectedMenuItem && selectedMenuItem.id === item.id ? 'border-l-4 border-primary' : ''}`}
              onClick={() => setSelectedMenuItem(item)}
            >
              <img src={item.primaryImage} alt={item.name} className="w-16 h-16 rounded-lg object-cover mr-4" />
              <div>
                <p className="font-semibold text-textDark">{item.name}</p>
                <p className="text-sm text-textMedium">{item.category} • ${item.price.toFixed(2)}</p>
              </div>
              <span className={`ml-auto px-3 py-1 text-xs rounded-full ${item.status === 'Active' ? 'bg-success-light text-success' : 'bg-danger-light text-danger'}`}>
                {item.status}
              </span>
            </div>
          ))}
        </div>

        {/* Right Panel: Edit Item Form */}
        <SettingsCard title="Edit Item" className="lg:col-span-2 animate-fadeInUp delay-100">
          {selectedMenuItem ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 mb-6">
                <InputField label="Item Name" id="edit-item-name" defaultValue={selectedMenuItem.name} />
                <InputField label="Price" id="edit-item-price" defaultValue={`$${selectedMenuItem.price.toFixed(2)}`} />
                <InputField label="Category" id="edit-item-category" defaultValue={selectedMenuItem.category} />
                <InputField label="Description" id="edit-item-description" type="textarea" defaultValue={selectedMenuItem.description} className="md:col-span-2" />
                <InputField label="Availability" id="edit-item-availability" defaultValue={selectedMenuItem.availability} />
                <InputField label="Prep Time" id="edit-item-prep-time" defaultValue={selectedMenuItem.prepTime} />
                <InputField label="Tags" id="edit-item-tags" defaultValue={selectedMenuItem.tags} />
                <InputField label="Calories" id="edit-item-calories" defaultValue={selectedMenuItem.calories} />
              </div>
              {/* Media Section */}
              <div className="mb-6">
                <p className="block text-textDark text-lg font-semibold mb-2">Media</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="flex flex-col">
                    <p className="text-sm text-textMedium mb-2">Primary Image</p>
                    <img src={selectedMenuItem.primaryImage} alt="Primary" className="w-full h-32 object-cover rounded-lg shadow-sm" />
                  </div>
                  <div className="md:col-span-2">
                    <p className="text-sm text-textMedium mb-2">Gallery</p>
                    <div className="grid grid-cols-2 gap-2">
                      {selectedMenuItem.gallery.map((img, idx) => (
                        <img key={idx} src={img} alt={`Gallery ${idx + 1}`} className="w-full h-24 object-cover rounded-lg shadow-sm" />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex justify-end space-x-4">
                <Button variant="danger" onClick={handleDeleteItem}>Delete</Button>
                <Button variant="outlineSecondary" onClick={handleDuplicateItem}>Duplicate</Button>
                <Button variant="primary" onClick={handleSaveItem}>Save Item</Button>
              </div>
            </>
          ) : (
            <p className="text-textMedium">Select an item to edit or create a new one.</p>
          )}
        </SettingsCard>
      </div>

      {/* Categories Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SettingsCard title="Categories" className="animate-fadeInUp delay-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 mb-6">
            <InputField label="Name" id="category-name" defaultValue="Mains" />
            <InputField label="Description" id="category-description" type="textarea" defaultValue="Primary dishes and entrees" className="md:col-span-2" />
          </div>
          <div className="flex justify-end space-x-4">
            <Button variant="outlineSecondary" onClick={handleResetCategory}>Reset</Button>
            <Button variant="primary" onClick={handleSaveCategory}>Save Category</Button>
          </div>
        </SettingsCard>

        <SettingsCard title="Organize your menu" className="animate-fadeInUp delay-300">
          <div className="space-y-4">
            {categories.map(category => (
              <div key={category.id} className="flex items-center bg-gray-50 p-4 rounded-xl shadow-sm">
                <img src={`https://via.placeholder.com/40/${category.id.slice(0, 2).toUpperCase()}000/FFFFFF?text=${category.name.slice(0, 1)}`} alt={category.name} className="w-10 h-10 rounded-lg object-cover mr-4" />
                <div>
                  <p className="font-semibold text-textDark">{category.name}</p>
                  <p className="text-sm text-textMedium">{category.items} items</p>
                </div>
                <span className={`ml-auto px-3 py-1 text-xs rounded-full ${category.visibility === 'Visible' ? 'bg-success-light text-success' : 'bg-gray-200 text-textMedium'}`}>
                  {category.visibility}
                </span>
              </div>
            ))}
          </div>
        </SettingsCard>
      </div>
    </div>
  );
};

export default MenuManagement;
