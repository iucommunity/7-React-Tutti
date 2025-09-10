import React, { useState, useEffect, useRef, useMemo } from 'react';
import { supabase } from '../supabaseClient';
import SettingsCard from '../components/base/SettingsCard';
import Button from '../components/base/Button';
import Alert from '../components/base/Alert';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { usePageLoad } from '../hooks/usePageLoad';
import { requestQueue } from '../utils/requestQueue';
import { 
  LineChart, 
  Line, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { 
  format, 
  startOfDay, 
  endOfDay, 
  startOfWeek, 
  endOfWeek, 
  startOfMonth, 
  endOfMonth,
  subDays,
  subWeeks,
  subMonths
} from 'date-fns';
import { 
  ShoppingCart, 
  CheckCircle, 
  XCircle, 
  Users, 
  Clock, 
  DollarSign,
  TrendingUp,
  TrendingDown,
  Filter,
  Calendar,
  Eye,
  MoreHorizontal,
  Search,
  Download,
  RefreshCw,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

const Orders = () => {
  // Use AuthContext for consistent authentication
  const { user, restaurantData, loading: authLoading, fetchRestaurantDataForUser } = useAuth();
  const { signalPageLoaded } = usePageLoad();
  const [isLoading, setIsLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  
  // Calculate restaurant ID from restaurant data
  const restaurantId = restaurantData?.id || restaurantData?.restaurant_id || restaurantData?.restaurantId;

  // Time period state
  const [timePeriod, setTimePeriod] = useState('today');
  const [dateRange, setDateRange] = useState({
    start: startOfDay(new Date()),
    end: endOfDay(new Date())
  });

  // Statistics state
  const [stats, setStats] = useState({
    totalOrders: 0,
    completedOrders: 0,
    failedOrders: 0,
    pendingOrders: 0,
    activeCustomers: 0,
    totalRevenue: 0,
    averageOrderValue: 0,
    conversionRate: 0
  });

  // Orders and data state
  const [recentOrders, setRecentOrders] = useState([]);
  const [allOrders, setAllOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [orderStatusData, setOrderStatusData] = useState([]);
  const [topItems, setTopItems] = useState([]);

  // Sidebar and UI state
  const [showAllOrdersSidebar, setShowAllOrdersSidebar] = useState(false);
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [ordersPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  
  // Refs for click outside detection and optimization
  const dropdownRef = useRef(null);
  const previousDateRangeRef = useRef(null);
  const isMountedRef = useRef(true);
  const abortControllerRef = useRef(null);
  const fetchTimeoutRef = useRef(null);
  const lastFetchTimeRef = useRef(0);

  // Alert state
  const [alert, setAlert] = useState({
    isOpen: false,
    type: 'info',
    title: '',
    message: ''
  });

  // Debug logging for auth state
  useEffect(() => {
    console.log('Orders - Auth state changed:', {
      user: user?.email,
      restaurantData: restaurantData?.restaurant_name,
      restaurantId: restaurantId,
      authLoading: authLoading
    });
  }, [user, restaurantData, restaurantId, authLoading]);

  // Single effect to handle all data loading
  useEffect(() => {
    console.log('Orders useEffect - restaurantId:', restaurantId, 'authLoading:', authLoading, 'user:', user?.email, 'dateRange:', dateRange);
    
    // Only proceed if authentication is stable
    if (authLoading) {
      console.log('Still loading authentication...');
      return;
    }
    
    if (!user || !user.id) {
      console.log('No user authenticated or invalid user data, stopping loading');
      if (isMountedRef.current) {
        setIsLoading(false);
      }
      return;
    }
    
    if (!restaurantId) {
      console.log('User authenticated but no restaurant ID found');
      if (isMountedRef.current) {
        setIsLoading(false);
      }
      return;
    }
    
    // Additional stability check - ensure we have valid date range
    if (!dateRange || !dateRange.start || !dateRange.end) {
      console.log('Invalid date range, skipping fetch');
      return;
    }
    
    // Check if dateRange has actually changed to prevent unnecessary fetches
    const dateRangeChanged = !previousDateRangeRef.current || 
      previousDateRangeRef.current.start.getTime() !== dateRange.start.getTime() ||
      previousDateRangeRef.current.end.getTime() !== dateRange.end.getTime();
    
    if (dateRangeChanged) {
      console.log('Date range changed, updating ref and fetching data');
      previousDateRangeRef.current = { start: dateRange.start, end: dateRange.end };
    }
    
    // All conditions met, fetch data (but only if not already fetching and dateRange changed)
    // Also fetch on initial load when previousDateRangeRef is null
    if (!isFetching && (dateRangeChanged || !previousDateRangeRef.current) && isMountedRef.current) {
      console.log('All conditions met, fetching data for restaurant:', restaurantId, 'dateRange:', dateRange);
      
      // Use direct fetch for better stability
      fetchAllData();
    } else if (isFetching) {
      console.log('Already fetching data, skipping...');
    } else if (!isMountedRef.current) {
      console.log('Component unmounted, skipping fetch');
    } else {
      console.log('Date range unchanged, skipping fetch');
    }
  }, [restaurantId, authLoading, user, dateRange]); // Include dateRange to trigger refetch when time period changes

  // Ensure data is fetched when Orders page is first navigated to
  useEffect(() => {
    if (user && restaurantId && !authLoading && !isFetching && !isLoading) {
      console.log('Orders page mounted - ensuring data is fetched for today');
      // Force fetch data for today's orders
      fetchAllData();
    }
  }, [user, restaurantId, authLoading]); // Only run when these dependencies change

  // Update date range when time period changes
  useEffect(() => {
    const now = new Date();
    let start, end;

    switch (timePeriod) {
      case 'today':
        start = startOfDay(now);
        end = endOfDay(now);
        break;
      case 'week':
        start = startOfWeek(now);
        end = endOfWeek(now);
        break;
      case 'month':
        start = startOfMonth(now);
        end = endOfMonth(now);
        break;
      default:
        start = startOfDay(now);
        end = endOfDay(now);
    }

    console.log('Time period changed to:', timePeriod, 'Setting date range:', { start, end });
    setDateRange({ start, end });
  }, [timePeriod]);

  // Fetch restaurant data when user is available
  useEffect(() => {
    if (user && !restaurantData && !authLoading && isMountedRef.current) {
      console.log('Fetching restaurant data for Orders page');
      fetchRestaurantDataForUser();
    }
  }, [user, restaurantData, authLoading, fetchRestaurantDataForUser]);

  // Ensure initial data fetch for default "Today" tab
  useEffect(() => {
    // Only run this effect once when component mounts and we have all required data
    if (user && restaurantId && !authLoading && dateRange && !isFetching && isMountedRef.current) {
      console.log('Initial data fetch for default Today tab - restaurantId:', restaurantId, 'dateRange:', dateRange);
      
      // Check if we haven't fetched data yet (previousDateRangeRef is null)
      if (!previousDateRangeRef.current) {
        console.log('No previous data fetch, triggering initial fetch for Today tab');
        fetchAllData();
      }
    }
  }, [user, restaurantId, authLoading]); // Only depend on auth-related changes

  // Handle click outside dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowStatusDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Initialize component state
  useEffect(() => {
    console.log('Orders component mounting, initializing...');
    isMountedRef.current = true;
    lastFetchTimeRef.current = 0;
    
    return () => {
      console.log('Orders component unmounting, cleaning up...');
      isMountedRef.current = false;
      
      // Cancel any ongoing requests
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        console.log('Aborted ongoing requests');
      }
      
      // Clear any pending timeouts
      if (fetchTimeoutRef.current) {
        clearTimeout(fetchTimeoutRef.current);
        console.log('Cleared pending fetch timeout');
      }
    };
  }, []);



  // Simple debounced fetch function
  const debouncedFetchAllData = () => {
    // Clear any existing timeout
    if (fetchTimeoutRef.current) {
      clearTimeout(fetchTimeoutRef.current);
    }
    
    // Set a new timeout
    fetchTimeoutRef.current = setTimeout(() => {
      if (isMountedRef.current && !isFetching) {
        fetchAllData();
      }
    }, 100); // 100ms debounce
  };

  // Optimized fetch all data - single query approach
  const fetchAllData = async () => {
    if (isFetching) {
      console.log('Already fetching data, skipping duplicate request');
      return;
    }
    
    // Check if component is still mounted
    if (!isMountedRef.current) {
      console.log('Component unmounted, skipping fetch');
      return;
    }
    
    // Prevent too frequent fetches (minimum 1000ms between fetches)
    const now = Date.now();
    if (now - lastFetchTimeRef.current < 1000) {
      console.log('Too frequent fetch requests, skipping...');
      return;
    }
    lastFetchTimeRef.current = now;
    
    try {
      setIsFetching(true);
      setIsLoading(true);
      console.log('Starting to fetch all data for dateRange:', dateRange);
      
      // Create new AbortController for this request
      const abortController = new AbortController();
      abortControllerRef.current = abortController;
      
      // Single optimized query to get all orders data with customer info
      const { data: ordersData, error: ordersError } = await requestQueue.add(() => {
        // Check if request was aborted
        if (abortController.signal.aborted) {
          throw new Error('Request aborted');
        }
        
        return supabase
          .from('orders')
          .select(`
            *,
            customers!inner (
              id,
              customer_name,
              customer_phone
            )
          `)
          .eq('user_id', user.id)
          .gte('created_at', dateRange.start.toISOString())
          .lte('created_at', dateRange.end.toISOString())
          .order('created_at', { ascending: false })
          .abortSignal(abortController.signal);
      });

      if (ordersError) {
        console.error('Error fetching orders:', ordersError);
        throw ordersError;
      }

      // Check if component is still mounted before continuing
      if (!isMountedRef.current) {
        console.log('Component unmounted during fetch, aborting');
        return;
      }

      // Fetch customers separately (needed for active customers count)
      const { data: customersData, error: customersError } = await requestQueue.add(() => {
        // Check if request was aborted
        if (abortController.signal.aborted) {
          throw new Error('Request aborted');
        }
        
        return supabase
          .from('customers')
          .select('id')
          .eq('user_id', user.id)
          .abortSignal(abortController.signal);
      });

      if (customersError) {
        console.error('Error fetching customers:', customersError);
        // Don't throw here, just log the error and continue
      }

      // Check if component is still mounted before processing data
      if (!isMountedRef.current) {
        console.log('Component unmounted during data processing, aborting');
        return;
      }

      console.log('Orders fetched successfully:', ordersData?.length || 0, 'orders');
      console.log('Customers fetched successfully:', customersData?.length || 0, 'customers');

      // Process all data from the single orders query
      if (ordersData) {
        setAllOrders(ordersData);
        setRecentOrders(ordersData.slice(0, 5));
        
        // Calculate statistics from orders data
        const completedOrders = ordersData.filter(o => o.status === 'completed');
        const totalRevenue = completedOrders.reduce((sum, o) => sum + (o.total_amount || 0), 0);
        const averageOrderValue = completedOrders.length > 0 ? totalRevenue / completedOrders.length : 0;
        const conversionRate = ordersData.length > 0 ? (completedOrders.length / ordersData.length) * 100 : 0;

        const stats = {
          totalOrders: ordersData.length,
          completedOrders: completedOrders.length,
          failedOrders: ordersData.filter(o => o.status === 'failed').length,
          pendingOrders: ordersData.filter(o => o.status === 'pending').length,
          activeCustomers: customersData?.length || 0,
          totalRevenue,
          averageOrderValue,
          conversionRate
        };

        console.log('Calculated statistics:', stats);
        setStats(stats);

        // Set order status data for pie chart
        setOrderStatusData([
          { name: 'Completed', value: stats.completedOrders, color: '#10B981' },
          { name: 'Pending', value: stats.pendingOrders, color: '#F59E0B' },
          { name: 'Failed', value: stats.failedOrders, color: '#EF4444' }
        ]);

        // Process chart data
        const groupedData = {};
        ordersData.forEach(order => {
          const date = format(new Date(order.created_at), 'MMM dd');
          if (!groupedData[date]) {
            groupedData[date] = {
              date,
              orders: 0,
              revenue: 0,
              completed: 0
            };
          }
          groupedData[date].orders += 1;
          if (order.status === 'completed') {
            groupedData[date].revenue += order.total_amount || 0;
            groupedData[date].completed += 1;
          }
        });

        const chartDataArray = Object.values(groupedData);
        
        // If no data, create some sample data for demonstration
        if (chartDataArray.length === 0) {
          const sampleData = [
            { date: 'Jan 01', orders: 0, revenue: 0, completed: 0 },
            { date: 'Jan 02', orders: 0, revenue: 0, completed: 0 },
            { date: 'Jan 03', orders: 0, revenue: 0, completed: 0 }
          ];
          console.log('No chart data found, using sample data:', sampleData);
          setChartData(sampleData);
        } else {
          setChartData(chartDataArray);
        }

        // Process top items
        const itemCounts = {};
        const itemRevenue = {};
        
        ordersData.forEach(order => {
          if (order.order_items && Array.isArray(order.order_items)) {
            order.order_items.forEach(item => {
              if (item.name) {
                itemCounts[item.name] = (itemCounts[item.name] || 0) + 1;
                itemRevenue[item.name] = (itemRevenue[item.name] || 0) + (item.price || 0);
              }
            });
          }
        });

        const topItems = Object.entries(itemCounts)
          .map(([name, count]) => ({ 
            name, 
            count, 
            revenue: itemRevenue[name] || 0,
            averagePrice: itemRevenue[name] ? (itemRevenue[name] / count).toFixed(2) : 0
          }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 5);

        console.log('Top items processed:', topItems);
        setTopItems(topItems);
      }
      
      console.log('All data processed successfully');
    } catch (error) {
      // Don't show error alerts if component is unmounted or request was aborted
      if (isMountedRef.current && !error.message?.includes('aborted')) {
        console.error('Error fetching data after retries:', error);
        showAlert('error', 'Error', 'Failed to load data after multiple attempts. Please try refreshing the page.');
      } else {
        console.log('Request aborted or component unmounted, not showing error');
      }
    } finally {
      // Only update state if component is still mounted
      if (isMountedRef.current) {
        setIsLoading(false);
        setIsFetching(false);
        // Signal that the page is fully loaded immediately
        signalPageLoaded();
      }
    }
  };

  // Individual fetch functions removed - now using optimized single query approach in fetchAllData

  // Alert functions
  const showAlert = (type, title, message) => {
    setAlert({ isOpen: true, type, title, message });
  };

  const closeAlert = () => {
    setAlert({ isOpen: false, type: 'info', title: '', message: '' });
  };

  const handleRefresh = async () => {
    console.log('Manual refresh triggered');
    if (!isMountedRef.current) {
      console.log('Component unmounted, skipping refresh');
      return;
    }
    
    if (user && restaurantId) {
      await fetchAllData();
    } else {
      console.log('Cannot refresh: missing user or restaurantId');
      if (isMountedRef.current) {
        showAlert('warning', 'Cannot Refresh', 'Please ensure you are logged in and have a restaurant profile set up.');
      }
    }
  };

  // Sidebar functions
  const openAllOrdersSidebar = () => {
    setShowAllOrdersSidebar(true);
    setCurrentPage(1);
  };

  const closeAllOrdersSidebar = () => {
    setShowAllOrdersSidebar(false);
  };

  // Optimized pagination functions with useMemo
  const filteredOrders = useMemo(() => {
    return allOrders.filter(order => {
      const matchesSearch = order.customers?.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           order.customers?.customer_phone?.includes(searchTerm);
      const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [allOrders, searchTerm, statusFilter]);

  const totalPages = useMemo(() => Math.ceil(filteredOrders.length / ordersPerPage), [filteredOrders.length, ordersPerPage]);
  const startIndex = useMemo(() => (currentPage - 1) * ordersPerPage, [currentPage, ordersPerPage]);
  const endIndex = useMemo(() => startIndex + ordersPerPage, [startIndex, ordersPerPage]);
  const currentOrders = useMemo(() => filteredOrders.slice(startIndex, endIndex), [filteredOrders, startIndex, endIndex]);

  const goToPage = (page) => {
    setCurrentPage(page);
  };

  const goToPreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  // Utility functions
  const formatOrderItems = (orderItems) => {
    if (!orderItems || !Array.isArray(orderItems)) return 'No items';
    return orderItems.map(item => `${item.name} ($${item.price})`).join(', ');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'text-green-600 bg-green-100 border-green-200';
      case 'failed':
        return 'text-red-600 bg-red-100 border-red-200';
      case 'pending':
        return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      default:
        return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount || 0);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getTimePeriodLabel = () => {
    switch (timePeriod) {
      case 'today':
        return 'Today';
      case 'week':
        return 'This Week';
      case 'month':
        return 'This Month';
      default:
        return 'Today';
    }
  };

  // Debug info - show what we have
  console.log('Orders render - isLoading:', isLoading, 'authLoading:', authLoading, 'user:', user?.email, 'restaurantId:', restaurantId);

  if (isLoading || authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <motion.div 
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary border-t-transparent mx-auto mb-6"></div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">Loading Orders Dashboard</h3>
          <p className="text-gray-500">Fetching your restaurant data...</p>
        </motion.div>
      </div>
    );
  }

  // Show message if no user (not authenticated)
  if (!authLoading && !user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <motion.div 
          className="text-center max-w-md mx-auto p-8 bg-white rounded-lg shadow-lg"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="text-6xl mb-4">🔒</div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">Authentication Required</h3>
          <p className="text-gray-500 mb-6">
            Please log in to view your orders dashboard.
          </p>
          <Button 
            variant="primary" 
            onClick={() => window.location.href = '/login'}
          >
            Go to Login
          </Button>
        </motion.div>
      </div>
    );
  }

  // Show message if no restaurant data
  if (!restaurantId && user && !authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <motion.div 
          className="text-center max-w-md mx-auto p-8 bg-white rounded-lg shadow-lg"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="text-6xl mb-4">🏪</div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">No Restaurant Found</h3>
          <p className="text-gray-500 mb-6">
            You need to set up your restaurant profile first before viewing orders.
          </p>
          <div className="space-y-3">
            <Button 
              variant="primary" 
              onClick={() => window.location.href = '/restaurant-settings'}
              className="w-full"
            >
              Go to Restaurant Settings
            </Button>
            <Button 
              variant="outlineSecondary" 
              onClick={handleRefresh}
              className="w-full"
            >
              Retry Loading
            </Button>
          </div>
          <div className="mt-4 text-xs text-gray-400">
            <p>Debug Info:</p>
            <p>User: {user?.email}</p>
            <p>Restaurant Data: {restaurantData ? 'Present' : 'Missing'}</p>
            <p>Restaurant ID: {restaurantId || 'Not found'}</p>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div 
          className="mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">Orders Dashboard</h1>
              <p className="text-gray-600 text-lg">Monitor and manage your restaurant orders</p>
            </div>
            <div className="flex items-center space-x-4">
              <Button 
                variant="outlineSecondary" 
                onClick={handleRefresh}
                disabled={isFetching}
                className="flex items-center space-x-2"
              >
                <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
                <span>{isFetching ? 'Refreshing...' : 'Refresh'}</span>
              </Button>
              <Button 
                variant="primary" 
                className="flex items-center space-x-2"
              >
                <Download className="h-4 w-4" />
                <span>Export</span>
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Time Period Filter */}
        <motion.div 
          className="mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <SettingsCard className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Calendar className="h-5 w-5 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">Time Period:</span>
                <div className="flex space-x-2">
                  {['today', 'week', 'month'].map((period) => (
                    <button
                      key={period}
                      onClick={() => setTimePeriod(period)}
                      disabled={isFetching}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center space-x-2 ${
                        timePeriod === period
                          ? 'bg-primary text-white shadow-md'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      } ${isFetching ? 'opacity-75 cursor-not-allowed' : ''}`}
                    >
                      {isFetching && timePeriod === period && (
                        <RefreshCw className="h-3 w-3 animate-spin" />
                      )}
                      <span>{period === 'today' ? 'Today' : period === 'week' ? 'This Week' : 'This Month'}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="text-sm text-gray-500">
                {format(dateRange.start, 'MMM dd')} - {format(dateRange.end, 'MMM dd, yyyy')}
              </div>
            </div>
          </SettingsCard>
        </motion.div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[
            { 
              title: 'Total Orders', 
              value: stats.totalOrders, 
              icon: ShoppingCart, 
              color: 'blue',
              change: '+12%',
              trend: 'up'
            },
            { 
              title: 'Completed Orders', 
              value: stats.completedOrders, 
              icon: CheckCircle, 
              color: 'green',
              change: '+8%',
              trend: 'up'
            },
            { 
              title: 'Total Revenue', 
              value: formatCurrency(stats.totalRevenue), 
              icon: DollarSign, 
              color: 'emerald',
              change: '+15%',
              trend: 'up'
            },
            { 
              title: 'Active Customers', 
              value: stats.activeCustomers, 
              icon: Users, 
              color: 'purple',
              change: '+5%',
              trend: 'up'
            }
          ].map((stat, index) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 + index * 0.1 }}
            >
              <SettingsCard className="p-6 hover:shadow-lg transition-shadow duration-300">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">{stat.title}</p>
                    <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                    <div className="flex items-center mt-2">
                      {stat.trend === 'up' ? (
                        <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                      ) : (
                        <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
                      )}
                      <span className={`text-sm font-medium ${
                        stat.trend === 'up' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {stat.change}
                      </span>
                      <span className="text-sm text-gray-500 ml-1">vs last period</span>
                    </div>
                  </div>
                  <div className={`p-3 rounded-full bg-${stat.color}-100`}>
                    <stat.icon className={`h-6 w-6 text-${stat.color}-600`} />
                  </div>
                </div>
              </SettingsCard>
            </motion.div>
          ))}
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Orders Trend Chart */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <SettingsCard className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Orders Trend</h3>
                <div className="flex items-center space-x-4 text-sm">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
                    <span className="text-gray-600">Orders</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                    <span className="text-gray-600">Revenue</span>
                  </div>
                </div>
              </div>
              {chartData.length === 0 || chartData.every(item => item.orders === 0) ? (
                <div className="flex items-center justify-center h-[300px] text-gray-500">
                  <div className="text-center">
                    <div className="text-4xl mb-2">📊</div>
                    <p className="text-lg font-medium">No order data available</p>
                    <p className="text-sm">Orders will appear here once you start receiving them</p>
                  </div>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="date" stroke="#666" />
                    <YAxis stroke="#666" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'white', 
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                      }} 
                    />
                    <Area 
                      type="monotone" 
                      dataKey="orders" 
                      stackId="1" 
                      stroke="#3B82F6" 
                      fill="#3B82F6" 
                      fillOpacity={0.6}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="revenue" 
                      stackId="2" 
                      stroke="#10B981" 
                      fill="#10B981" 
                      fillOpacity={0.6}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </SettingsCard>
          </motion.div>

          {/* Order Status Distribution */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <SettingsCard className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Order Status Distribution</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={orderStatusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {orderStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }} 
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-4 space-y-2">
                {orderStatusData.map((item) => (
                  <div key={item.name} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div 
                        className="w-3 h-3 rounded-full mr-3" 
                        style={{ backgroundColor: item.color }}
                      ></div>
                      <span className="text-sm text-gray-600">{item.name}</span>
                    </div>
                    <span className="text-sm font-medium text-gray-900">{item.value}</span>
                  </div>
                ))}
              </div>
            </SettingsCard>
          </motion.div>
        </div>

        {/* Top Items and Recent Orders */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Top Items */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            <SettingsCard className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Top Items ({getTimePeriodLabel()})</h3>
              <div className="space-y-4">
                {topItems.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">No items found</p>
                ) : (
                  topItems.map((item, index) => (
                    <div key={item.name} className="bg-white rounded-lg p-4 border border-gray-200 hover:shadow-md transition-shadow duration-200">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center">
                          <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center text-sm font-medium mr-3">
                            {index + 1}
                          </div>
                          <span className="text-sm font-medium text-gray-900">{item.name}</span>
                        </div>
                        <span className="text-sm text-gray-600 font-medium">{item.count} orders</span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>Revenue: ${item.revenue.toFixed(2)}</span>
                        <span>Avg: ${item.averagePrice}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </SettingsCard>
          </motion.div>

          {/* Recent Orders */}
          <motion.div
            className="lg:col-span-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
          >
            <SettingsCard className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Recent Orders</h3>
                <Button 
                  variant="outlinePrimary" 
                  onClick={openAllOrdersSidebar}
                  className="flex items-center space-x-2"
                >
                  <Eye className="h-4 w-4" />
                  <span>View All ({allOrders.length})</span>
                </Button>
              </div>
              
              {recentOrders.length === 0 ? (
                <div className="text-center py-8">
                  <ShoppingCart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No orders found for {getTimePeriodLabel().toLowerCase()}</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {recentOrders.map((order) => (
                    <motion.div 
                      key={order.id} 
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border hover:shadow-md transition-shadow duration-200"
                      whileHover={{ scale: 1.02 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold text-gray-900">
                            {order.customers?.customer_name || 'Unknown Customer'}
                          </h4>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(order.status)}`}>
                            {order.status}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mb-1">
                          {formatOrderItems(order.order_items)}
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatDate(order.created_at)}
                        </p>
                      </div>
                      <div className="text-right ml-4">
                        <p className="font-bold text-gray-900 text-lg">{formatCurrency(order.total_amount)}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </SettingsCard>
          </motion.div>
        </div>
      </div>

      {/* All Orders Sidebar */}
      <AnimatePresence>
        {showAllOrdersSidebar && (
          <>
            {/* Backdrop */}
            <motion.div 
              className="fixed inset-0 bg-black bg-opacity-50 z-40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeAllOrdersSidebar}
            />
            
            {/* Sidebar */}
            <motion.div 
              className="fixed right-0 top-0 h-full w-full max-w-4xl bg-white shadow-2xl z-50"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            >
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gray-50">
                <div className="flex items-center">
                  <h2 className="text-2xl font-bold text-gray-900">All Orders</h2>
                  <span className="ml-3 px-3 py-1 bg-primary text-white rounded-full text-sm font-medium">
                    {filteredOrders.length} orders
                  </span>
                </div>
                <button
                  onClick={closeAllOrdersSidebar}
                  className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  <XCircle className="h-6 w-6 text-gray-500" />
                </button>
              </div>

              {/* Filters */}
              <div className="p-6 border-b border-gray-200 bg-white">
                <div className="flex items-center space-x-4">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search orders..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                      />
                    </div>
                  </div>
                   {/* Beautiful Custom Status Filter Dropdown */}
                   <div className="relative group" ref={dropdownRef}>
                     <button
                       onClick={() => setShowStatusDropdown(!showStatusDropdown)}
                       className="flex items-center justify-between w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg shadow-sm hover:border-primary/50 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-200 min-w-[140px]"
                     >
                       <span className="text-sm font-medium text-gray-700">
                         {statusFilter === 'all' && 'All Status'}
                         {statusFilter === 'completed' && '✅ Completed'}
                         {statusFilter === 'pending' && '⏳ Pending'}
                         {statusFilter === 'failed' && '❌ Failed'}
                       </span>
                       <svg 
                         className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${showStatusDropdown ? 'rotate-180' : ''}`}
                         fill="none" 
                         stroke="currentColor" 
                         viewBox="0 0 24 24"
                       >
                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                       </svg>
                     </button>
                     
                     {/* Dropdown Menu */}
                     {showStatusDropdown && (
                       <div className="absolute top-full left-0 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg z-50 overflow-hidden">
                         <div className="py-1">
                           <button
                             onClick={() => {
                               setStatusFilter('all');
                               setShowStatusDropdown(false);
                             }}
                             className={`w-full px-4 py-2.5 text-left text-sm hover:bg-gray-50 transition-colors duration-150 ${
                               statusFilter === 'all' ? 'bg-primary/10 text-primary font-medium' : 'text-gray-700'
                             }`}
                           >
                             <span className="flex items-center">
                               <span className="mr-2">📊</span>
                               All Status
                             </span>
                           </button>
                           <button
                             onClick={() => {
                               setStatusFilter('completed');
                               setShowStatusDropdown(false);
                             }}
                             className={`w-full px-4 py-2.5 text-left text-sm hover:bg-gray-50 transition-colors duration-150 ${
                               statusFilter === 'completed' ? 'bg-primary/10 text-primary font-medium' : 'text-gray-700'
                             }`}
                           >
                             <span className="flex items-center">
                               <span className="mr-2">✅</span>
                               Completed
                             </span>
                           </button>
                           <button
                             onClick={() => {
                               setStatusFilter('pending');
                               setShowStatusDropdown(false);
                             }}
                             className={`w-full px-4 py-2.5 text-left text-sm hover:bg-gray-50 transition-colors duration-150 ${
                               statusFilter === 'pending' ? 'bg-primary/10 text-primary font-medium' : 'text-gray-700'
                             }`}
                           >
                             <span className="flex items-center">
                               <span className="mr-2">⏳</span>
                               Pending
                             </span>
                           </button>
                           <button
                             onClick={() => {
                               setStatusFilter('failed');
                               setShowStatusDropdown(false);
                             }}
                             className={`w-full px-4 py-2.5 text-left text-sm hover:bg-gray-50 transition-colors duration-150 ${
                               statusFilter === 'failed' ? 'bg-primary/10 text-primary font-medium' : 'text-gray-700'
                             }`}
                           >
                             <span className="flex items-center">
                               <span className="mr-2">❌</span>
                               Failed
                             </span>
                           </button>
                         </div>
                       </div>
                     )}
                   </div>
                </div>
              </div>

              {/* Orders List */}
              <div className="flex-1 overflow-y-auto p-6">
                {currentOrders.length === 0 ? (
                  <div className="text-center py-12">
                    <ShoppingCart className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No orders found</h3>
                    <p className="text-gray-500">Try adjusting your search or filter criteria</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {currentOrders.map((order) => (
                      <motion.div 
                        key={order.id} 
                        className="p-6 bg-gray-50 rounded-lg border hover:shadow-md transition-shadow duration-200"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="text-lg font-semibold text-gray-900">
                            {order.customers?.customer_name || 'Unknown Customer'}
                          </h3>
                          <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(order.status)}`}>
                            {order.status}
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          <div>
                            <p className="text-sm text-gray-600 mb-1">
                              <strong>Items:</strong> {formatOrderItems(order.order_items)}
                            </p>
                            <p className="text-sm text-gray-600">
                              <strong>Customer Phone:</strong> {order.customers?.customer_phone || 'N/A'}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-gray-600 mb-1">
                              <strong>Order Date:</strong> {formatDate(order.created_at)}
                            </p>
                            <p className="text-2xl font-bold text-gray-900">
                              {formatCurrency(order.total_amount)}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="border-t border-gray-200 p-6 bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-600">
                      Showing {startIndex + 1} to {Math.min(endIndex, filteredOrders.length)} of {filteredOrders.length} orders
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={goToPreviousPage}
                        disabled={currentPage === 1}
                        className="p-2 rounded-lg border border-gray-300 hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      
                      {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                        const page = i + 1;
                        return (
                          <button
                            key={page}
                            onClick={() => goToPage(page)}
                            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                              page === currentPage
                                ? 'bg-primary text-white'
                                : 'text-gray-600 hover:bg-white'
                            }`}
                          >
                            {page}
                          </button>
                        );
                      })}
                      
                      <button
                        onClick={goToNextPage}
                        disabled={currentPage === totalPages}
                        className="p-2 rounded-lg border border-gray-300 hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Alert */}
      <Alert
        isOpen={alert.isOpen}
        onClose={closeAlert}
        type={alert.type}
        title={alert.title}
        message={alert.message}
      />
    </div>
  );
};

export default Orders;