import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { requestQueue } from '../utils/requestQueue';
import { supabase } from '../supabaseClient';

const DataContext = createContext({});

export const DataProvider = ({ children }) => {
  const [dashboardData, setDashboardData] = useState({
    totalCalls: 0,
    totalCustomers: 0,
    totalDurationSeconds: 0,
    aiNumberStatus: '—',
    callsSeries: [],
    ordersSeries: [],
    labels: [],
    outcomeCounts: { completed: 0, failed: 0, pending: 0 }
  });

  const [ordersData, setOrdersData] = useState({
    stats: {
      totalOrders: 0,
      completedOrders: 0,
      failedOrders: 0,
      pendingOrders: 0,
      activeCustomers: 0,
      totalRevenue: 0,
      averageOrderValue: 0,
      conversionRate: 0
    },
    recentOrders: [],
    allOrders: [],
    chartData: [],
    orderStatusData: [],
    topItems: []
  });

  const [isLoading, setIsLoading] = useState({
    dashboard: false,
    orders: false,
    menu: false,
    settings: false,
    billing: false
  });

  // Navigation state - tracks which page is being navigated to
  const [navigationState, setNavigationState] = useState({
    isNavigating: false,
    targetRoute: null,
    startTime: null
  });

  // Track which pages have completed loading
  const [pageLoadStates, setPageLoadStates] = useState({
    dashboard: false,
    orders: false,
    menu: false,
    settings: false,
    billing: false
  });

  // Cache timestamps to prevent refetching
  const lastFetchTime = useRef({
    dashboard: 0,
    orders: 0,
    menu: 0,
    settings: 0,
    billing: 0
  });

  // Global loading state - true if any page is loading OR navigation is in progress
  const isAnyPageLoading = isLoading.dashboard || isLoading.orders || isLoading.menu || isLoading.settings || isLoading.billing;
  const isNavigationInProgress = navigationState.isNavigating;

  const CACHE_DURATION = 30000; // 30 seconds cache

  // Fetch dashboard data
  const fetchDashboardData = useCallback(async (userId, forceRefresh = false) => {
    const now = Date.now();
    
    // Check cache
    if (!forceRefresh && (now - lastFetchTime.current.dashboard) < CACHE_DURATION) {
      console.log('Using cached dashboard data');
      return dashboardData;
    }

    if (isLoading.dashboard) {
      console.log('Dashboard data already loading, skipping...');
      return dashboardData;
    }

    setIsLoading(prev => ({ ...prev, dashboard: true }));
    lastFetchTime.current.dashboard = now;

    try {
      console.log('Fetching dashboard data...');
      
      // Get start date for 30 days ago
      const monthAgo = new Date();
      monthAgo.setDate(monthAgo.getDate() - 30);
      const monthAgoISO = monthAgo.toISOString();

      // Execute all queries through request queue
      const [
        callsCountRes, 
        customersCountRes, 
        callsDurationRes, 
        aiStatusRes
      ] = await Promise.all([
        requestQueue.add(() =>
          supabase
            .from('calls')
            .select('id', { count: 'exact', head: true })
            .eq('user_id', userId)
            .gte('created_at', monthAgoISO)
        ),
        requestQueue.add(() =>
          supabase
            .from('customers')
            .select('id', { count: 'exact', head: true })
            .eq('user_id', userId)
            .gte('created_at', monthAgoISO)
        ),
        requestQueue.add(() =>
          supabase
            .from('calls')
            .select('duration')
            .eq('user_id', userId)
            .gte('created_at', monthAgoISO)
        ),
        requestQueue.add(() =>
          supabase
            .from('ai_phones')
            .select('status')
            .eq('user_id', userId)
            .limit(1)
        )
      ]);

      const newData = {
        totalCalls: callsCountRes.count || 0,
        totalCustomers: customersCountRes.count || 0,
        totalDurationSeconds: (callsDurationRes.data || []).reduce(
          (acc, row) => acc + (Number(row.duration) || 0), 
          0
        ),
        aiNumberStatus: aiStatusRes.data?.[0]?.status || '—',
        callsSeries: dashboardData.callsSeries, // Keep existing chart data
        ordersSeries: dashboardData.ordersSeries,
        labels: dashboardData.labels,
        outcomeCounts: dashboardData.outcomeCounts
      };

      setDashboardData(newData);
      return newData;
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      return dashboardData;
    } finally {
      setIsLoading(prev => ({ ...prev, dashboard: false }));
    }
  }, [dashboardData, isLoading.dashboard]);

  // Fetch orders data
  const fetchOrdersData = useCallback(async (userId, dateRange, forceRefresh = false) => {
    const now = Date.now();
    const cacheKey = `orders_${dateRange.start.getTime()}_${dateRange.end.getTime()}`;
    
    // Check cache
    if (!forceRefresh && (now - lastFetchTime.current.orders) < CACHE_DURATION) {
      console.log('Using cached orders data');
      return ordersData;
    }

    if (isLoading.orders) {
      console.log('Orders data already loading, skipping...');
      return ordersData;
    }

    setIsLoading(prev => ({ ...prev, orders: true }));
    lastFetchTime.current.orders = now;

    try {
      console.log('Fetching orders data...');
      
      // Single optimized query to get all orders data with customer info
      const { data: ordersData, error: ordersError } = await requestQueue.add(() =>
        supabase
          .from('orders')
          .select(`
            *,
            customers!inner (
              id,
              customer_name,
              customer_phone
            )
          `)
          .eq('user_id', userId)
          .gte('created_at', dateRange.start.toISOString())
          .lte('created_at', dateRange.end.toISOString())
          .order('created_at', { ascending: false })
      );

      if (ordersError) {
        console.error('Error fetching orders:', ordersError);
        return ordersData;
      }

      // Fetch customers separately
      const { data: customersData } = await requestQueue.add(() =>
        supabase
          .from('customers')
          .select('id')
          .eq('user_id', userId)
      );

      // Process data
      const completedOrders = ordersData?.filter(o => o.status === 'completed') || [];
      const totalRevenue = completedOrders.reduce((sum, o) => sum + (o.total_amount || 0), 0);
      const averageOrderValue = completedOrders.length > 0 ? totalRevenue / completedOrders.length : 0;
      const conversionRate = ordersData?.length > 0 ? (completedOrders.length / ordersData.length) * 100 : 0;

      const newData = {
        stats: {
          totalOrders: ordersData?.length || 0,
          completedOrders: completedOrders.length,
          failedOrders: ordersData?.filter(o => o.status === 'failed').length || 0,
          pendingOrders: ordersData?.filter(o => o.status === 'pending').length || 0,
          activeCustomers: customersData?.length || 0,
          totalRevenue,
          averageOrderValue,
          conversionRate
        },
        recentOrders: ordersData?.slice(0, 5) || [],
        allOrders: ordersData || [],
        chartData: [], // Will be processed separately
        orderStatusData: [
          { name: 'Completed', value: completedOrders.length, color: '#10B981' },
          { name: 'Pending', value: ordersData?.filter(o => o.status === 'pending').length || 0, color: '#F59E0B' },
          { name: 'Failed', value: ordersData?.filter(o => o.status === 'failed').length || 0, color: '#EF4444' }
        ],
        topItems: [] // Will be processed separately
      };

      setOrdersData(newData);
      return newData;
    } catch (error) {
      console.error('Error fetching orders data:', error);
      return ordersData;
    } finally {
      setIsLoading(prev => ({ ...prev, orders: false }));
    }
  }, [ordersData, isLoading.orders]);

  // Navigation control functions
  const startNavigation = useCallback((targetRoute) => {
    console.log(`Starting navigation to ${targetRoute}`);
    
    // Reset all page load states
    setPageLoadStates({
      dashboard: false,
      orders: false,
      menu: false,
      settings: false,
      billing: false
    });
    
    setNavigationState({
      isNavigating: true,
      targetRoute,
      startTime: Date.now()
    });

    // Fallback: Force enable buttons after 10 seconds to prevent permanent blocking
    setTimeout(() => {
      console.log(`Fallback: Force enabling buttons after 10 seconds for ${targetRoute}`);
      setNavigationState({
        isNavigating: false,
        targetRoute: null,
        startTime: null
      });
    }, 10000);
  }, []);

  const completeNavigation = useCallback((route) => {
    const targetRoute = route || navigationState.targetRoute;
    console.log(`Navigation completed to ${targetRoute}, current navigation state:`, navigationState);
    
    // Mark the specific page as loaded
    if (targetRoute) {
      // Map routes to page keys
      let pageKey = 'dashboard'; // default
      if (targetRoute === '/dashboard' || targetRoute === '/') {
        pageKey = 'dashboard';
      } else if (targetRoute === '/orders') {
        pageKey = 'orders';
      } else if (targetRoute === '/menu-management') {
        pageKey = 'menu';
      } else if (targetRoute === '/restaurant-settings') {
        pageKey = 'settings';
      } else if (targetRoute === '/billing') {
        pageKey = 'billing';
      }
      
      console.log(`Marking page ${pageKey} as loaded`);
      setPageLoadStates(prev => ({
        ...prev,
        [pageKey]: true
      }));
    }
    
    // Always clear navigation state when a page signals completion
    console.log('Clearing navigation state - enabling all buttons');
    setNavigationState({
      isNavigating: false,
      targetRoute: null,
      startTime: null
    });
  }, [navigationState]);

  // Clear cache
  const clearCache = useCallback(() => {
    lastFetchTime.current = {
      dashboard: 0,
      orders: 0
    };
    console.log('Data cache cleared');
  }, []);

  const value = {
    dashboardData,
    ordersData,
    isLoading,
    isAnyPageLoading,
    isNavigationInProgress,
    navigationState,
    pageLoadStates,
    fetchDashboardData,
    fetchOrdersData,
    startNavigation,
    completeNavigation,
    clearCache
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
