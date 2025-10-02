import React, { useEffect, useMemo, useState, useRef } from 'react';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend } from 'chart.js';
import { supabase } from '../supabaseClient.jsx';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { Eye, XCircle, Phone, ChevronLeft, ChevronRight } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend
);

const Dashboard = () => {
  const { user } = useAuth();
  const { dashboardData, isLoading, fetchDashboardData } = useData();
  const isMountedRef = useRef(true);

  // Charts state
  const [callsRange, setCallsRange] = useState('7d'); // '1d' | '7d' | '30d'
  const [callsSeries, setCallsSeries] = useState([]);
  const [labels, setLabels] = useState([]);

  // Recent calls state
  const [recentCalls, setRecentCalls] = useState([]);
  const [allCalls, setAllCalls] = useState([]);
  const [showAllCallsSidebar, setShowAllCallsSidebar] = useState(false);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10); // Show 10 calls per page

  const createGradient = (ctx, chartArea, colorStart, colorEnd) => {
    const gradient = ctx.createLinearGradient(0, chartArea.bottom, 0, chartArea.top);
    gradient.addColorStop(0, colorEnd);
    gradient.addColorStop(1, colorStart);
    return gradient;
  };

  const callsData = useMemo(() => ({
    labels,
    datasets: [
      {
        label: 'Calls',
        data: callsSeries,
        fill: true,
        backgroundColor: function(context) {
          const chart = context.chart;
          const { ctx, chartArea } = chart;
          if (!chartArea) return null;
          return createGradient(ctx, chartArea, 'rgb(127, 81, 224, 0.5)', 'rgb(127, 81, 224, 0.05)');
        },
        borderColor: 'rgb(127, 81, 224)',
        tension: 0.4,
        pointBackgroundColor: 'rgb(127, 81, 224)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgb(127, 81, 224)',
      },
    ],
  }), [labels, callsSeries]);


  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#333333',
        },
      },
      tooltip: {
        backgroundColor: '#333333',
        titleColor: '#ffffff',
        bodyColor: '#ffffff',
        borderColor: '#cccccc',
        borderWidth: 1,
        cornerRadius: 4,
      },
    },
    scales: {
      x: {
        ticks: {
          color: '#666666',
        },
        grid: {
          color: '#e0e0e0',
        },
      },
      y: {
        ticks: {
          color: '#666666',
        },
        grid: {
          color: '#e0e0e0',
        },
      },
    },
  };

  const formatSecondsAsMinutes = (totalSeconds) => {
    const minutes = Math.floor((totalSeconds || 0) / 60);
    const seconds = Math.floor((totalSeconds || 0) % 60);
    return `${minutes}m ${seconds}s`;
  };

  // Sidebar functions
  const openAllCallsSidebar = () => {
    setShowAllCallsSidebar(true);
    setCurrentPage(1); // Reset to first page when opening
  };
  
  const closeAllCallsSidebar = () => {
    setShowAllCallsSidebar(false);
  };

  // Pagination functions
  const totalPages = Math.ceil(allCalls.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentPageData = allCalls.slice(startIndex, endIndex);

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  // Utility functions for calls
  const formatCallDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getRelativeTime = (dateString) => {
    const now = new Date();
    const callDate = new Date(dateString);
    const diffInSeconds = Math.floor((now - callDate) / 1000);

    if (diffInSeconds < 60) {
      return 'Just now';
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60);
      return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    } else if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    } else if (diffInSeconds < 2592000) {
      const days = Math.floor(diffInSeconds / 86400);
      return `${days} day${days > 1 ? 's' : ''} ago`;
    } else if (diffInSeconds < 31536000) {
      const months = Math.floor(diffInSeconds / 2592000);
      return `${months} month${months > 1 ? 's' : ''} ago`;
    } else {
      const years = Math.floor(diffInSeconds / 31536000);
      return `${years} year${years > 1 ? 's' : ''} ago`;
    }
  };

  const getCallStatusColor = (status) => {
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

  const getRangeStart = (selectedRange) => {
    const now = new Date();
    if (selectedRange === '1d') {
      return new Date(now.getTime() - 24 * 60 * 60 * 1000);
    }
    if (selectedRange === '30d') {
      return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }
    return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  };

  const buildLabels = (selectedRange) => {
    const now = new Date();
    const start = getRangeStart(selectedRange);
    const labelsList = [];

    if (selectedRange === '1d') {
      // 24 hours back, hourly labels
      for (let i = 23; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours());
        d.setHours(d.getHours() - i);
        labelsList.push(d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      }
    } else {
      // Daily labels
      const dayCount = selectedRange === '30d' ? 30 : 7;
      for (let i = dayCount - 1; i >= 0; i--) {
        const d = new Date(start);
        d.setDate(start.getDate() + (dayCount - 1 - i));
        labelsList.push(d.toLocaleDateString([], { month: '2-digit', day: '2-digit' }));
      }
    }
    return labelsList;
  };

  const groupTimestampsToSeries = (timestamps, selectedRange) => {
    if (selectedRange === '1d') {
      // 24 buckets by hour
      const counts = new Array(24).fill(0);
      const now = new Date();
      for (const ts of timestamps) {
        const d = new Date(ts);
        const diffHours = Math.floor((now.getTime() - d.getTime()) / (60 * 60 * 1000));
        if (diffHours >= 0 && diffHours < 24) {
          counts[23 - diffHours] += 1;
        }
      }
      return counts;
    }
    const dayCount = selectedRange === '30d' ? 30 : 7;
    const start = getRangeStart(selectedRange);
    const counts = new Array(dayCount).fill(0);
    for (const ts of timestamps) {
      const d = new Date(ts);
      if (d >= start) {
        const diffDays = Math.floor((d - start) / (24 * 60 * 60 * 1000));
        if (diffDays >= 0 && diffDays < dayCount) {
          counts[diffDays] += 1;
        }
      }
    }
    return counts;
  };

  // Initialize component state
  useEffect(() => {
    console.log('Dashboard component mounting, initializing...');
    isMountedRef.current = true;
    
    return () => {
      console.log('Dashboard component unmounting, cleaning up...');
      isMountedRef.current = false;
    };
  }, []);

  // Fetch dashboard data when user is available
  useEffect(() => {
    if (user.id && isMountedRef.current) {
      console.log('Fetching dashboard data for user:', user.id);
      fetchDashboardData(user.id);
    }
  }, [fetchDashboardData]);

  useEffect(() => {
    if (!user.id) return;
    
    const fetchCallsChart = async () => {
      if (!isMountedRef.current) return;
      const start = getRangeStart(callsRange).toISOString();
      try {
        const { data: callsData } = await supabase
          .from('calls')
          .select('id, created_at, duration, phone, status')
          .eq('user_id', user.id)
          .gte('created_at', start)
          .order('created_at', { ascending: false });

        const callsTimestamps = (callsData || []).map(r => r.created_at);
        setLabels(buildLabels(callsRange));
        setCallsSeries(groupTimestampsToSeries(callsTimestamps, callsRange));
        
        // Set recent calls (top 5) and all calls
        setRecentCalls((callsData || []).slice(0, 5));
        setAllCalls(callsData || []);
      } catch (e) {
        console.error("Error fetching chart data:", e);
        setLabels(buildLabels(callsRange));
        setCallsSeries([]);
        setRecentCalls([]);
        setAllCalls([]);
      }
    };
    
    fetchCallsChart();
  }, [callsRange]);


  if (isLoading.dashboard) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <motion.div 
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary border-t-transparent mx-auto mb-6"></div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">Loading Dashboard</h3>
          <p className="text-gray-500">Fetching your restaurant analytics...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="animate-fadeInUp m-3 sm:m-6 p-4 sm:p-6 rounded-xl sm:rounded-2xl shadow-medium">
      <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold mb-4 sm:mb-6 text-textDark">Overview</h2>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
        {/* Total Calls */}
        <div className="bg-cardBg p-4 sm:p-6 rounded-xl shadow-soft animate-fadeInUp delay-100 flex flex-col justify-between">
          <div>
            <h3 className="text-sm sm:text-lg text-textMedium mb-2">Total Calls</h3>
            <p className="text-textDark text-2xl sm:text-3xl font-bold">{isLoading.dashboard ? '—' : dashboardData.totalCalls}</p>
          </div>
          <div className="flex items-center text-success mt-2">
            <span className="mr-1">📞</span>
            <span className="text-xs sm:text-sm">Last 30 days</span>
          </div>
        </div>

        {/* Total Customers */}
        <div className="bg-cardBg p-4 sm:p-6 rounded-xl shadow-soft animate-fadeInUp delay-200 flex flex-col justify-between">
          <div>
            <h3 className="text-sm sm:text-lg text-textMedium mb-2">Total Customers</h3>
            <p className="text-textDark text-2xl sm:text-3xl font-bold">{isLoading.dashboard ? '—' : dashboardData.totalCustomers}</p>
          </div>
          <div className="flex items-center text-textMedium mt-2">
            <span className="mr-1">👤</span>
            <span className="text-xs sm:text-sm">Last 30 days</span>
          </div>
        </div>

        {/* Total Minutes */}
        <div className="bg-cardBg p-4 sm:p-6 rounded-xl shadow-soft animate-fadeInUp delay-300 flex flex-col justify-between">
          <div>
            <h3 className="text-sm sm:text-lg text-textMedium mb-2">Total Minutes</h3>
            <p className="text-textDark text-2xl sm:text-3xl font-bold">{isLoading.dashboard ? '—' : formatSecondsAsMinutes(dashboardData.totalDurationSeconds)}</p>
          </div>
          <div className="flex items-center text-textMedium mt-2">
            <span className="mr-1">🕒</span>
            <span className="text-xs sm:text-sm">Last 30 days</span>
          </div>
        </div>

        {/* AI Number Status */}
        <div className="bg-cardBg p-4 sm:p-6 rounded-xl shadow-soft animate-fadeInUp delay-400 flex flex-col justify-between">
          <div>
            <h3 className="text-sm sm:text-lg text-textMedium mb-2">AI Number Status</h3>
            <p className={`text-2xl sm:text-3xl font-bold ${dashboardData.aiNumberStatus === 'active' ? 'text-success' : 'text-danger'}`}>
              {isLoading.dashboard ? '—' : (dashboardData.aiNumberStatus === 'active' ? 'Active' : 'Inactive')}
            </p>
          </div>
          <div className="flex items-center text-textMedium mt-2">
            <span className="text-xs sm:text-sm">Current</span>
          </div>
        </div>
      </div>

      {/* Chart Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <div className="bg-cardBg p-4 sm:p-6 rounded-xl sm:rounded-2xl shadow-soft animate-slideInLeft">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 gap-3">
            <h3 className="text-lg sm:text-xl font-bold text-textDark">Calls ({callsRange})</h3>
            <div className="flex space-x-2">
              <button 
                onClick={() => setCallsRange('1d')} 
                className={`px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm rounded-lg ${callsRange === '1d' ? 'bg-primary text-white' : 'bg-gray-200 text-textMedium hover:bg-gray-300'}`}
              >
                1d
              </button>
              <button 
                onClick={() => setCallsRange('7d')} 
                className={`px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm rounded-lg ${callsRange === '7d' ? 'bg-primary text-white' : 'bg-gray-200 text-textMedium hover:bg-gray-300'}`}
              >
                7d
              </button>
              <button 
                onClick={() => setCallsRange('30d')} 
                className={`px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm rounded-lg ${callsRange === '30d' ? 'bg-primary text-white' : 'bg-gray-200 text-textMedium hover:bg-gray-300'}`}
              >
                30d
              </button>
            </div>
          </div>
          <div className="h-48 sm:h-64">
            <Line data={callsData} options={chartOptions} />
          </div>
        </div>
        
        <div className="bg-cardBg p-4 sm:p-6 rounded-xl sm:rounded-2xl shadow-soft animate-slideInRight">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 gap-3">
            <h3 className="text-lg sm:text-xl font-bold text-textDark">Recent Calls</h3>
            <button 
              onClick={openAllCallsSidebar}
              className="flex items-center justify-center space-x-2 px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm rounded-lg bg-primary text-white hover:bg-primary/90 transition-colors"
            >
              <Eye className="h-3 w-3 sm:h-4 sm:w-4" />
              <span>View All ({allCalls.length})</span>
            </button>
          </div>
          
          {recentCalls.length === 0 ? (
            <div className="text-center py-6 sm:py-8">
              <Phone className="h-8 w-8 sm:h-12 sm:w-12 text-gray-400 mx-auto mb-3 sm:mb-4" />
              <p className="text-sm sm:text-base text-gray-500">No calls found for the selected period</p>
            </div>
          ) : (
            <div className="space-y-3 sm:space-y-4">
              {recentCalls.map((call) => (
                <motion.div 
                  key={call.id} 
                  className="flex items-center justify-between p-3 sm:p-4 bg-gray-50 rounded-lg border hover:shadow-md transition-shadow duration-200"
                  whileHover={{ scale: 1.02 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-2 gap-1 sm:gap-0">
                      <h4 className="font-semibold text-gray-900 text-sm sm:text-base truncate">
                        {call.phone || 'Unknown Number'}
                      </h4>
                      <span className={`px-2 sm:px-3 py-1 rounded-full text-xs font-medium border ${getCallStatusColor(call.status)} self-start sm:self-auto`}>
                        {call.status || 'unknown'}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-gray-600 mb-1">
                      Duration: {formatSecondsAsMinutes(call.duration)}
                    </p>
                    <p className="text-xs text-gray-500">
                      {getRelativeTime(call.created_at)}
                    </p>
                  </div>
                  <div className="text-right ml-2 sm:ml-4 flex-shrink-0">
                    <p className="font-bold text-gray-900 text-sm sm:text-lg">📞</p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* All Calls Sidebar */}
      <AnimatePresence>
        {showAllCallsSidebar && (
          <>
            {/* Backdrop */}
            <motion.div 
              className="fixed inset-0 bg-black bg-opacity-50 z-40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeAllCallsSidebar}
            />
            
            {/* Sidebar */}
            <motion.div 
              className="fixed right-0 top-0 h-full w-full max-w-sm sm:max-w-2xl lg:max-w-4xl bg-white shadow-2xl z-50"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            >
              {/* Header */}
              <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-200 bg-gray-50">
                <div className="flex items-center min-w-0 flex-1">
                  <h2 className="text-lg sm:text-2xl font-bold text-gray-900 truncate">All Calls</h2>
                  <span className="ml-2 sm:ml-3 px-2 sm:px-3 py-1 bg-primary text-white rounded-full text-xs sm:text-sm font-medium flex-shrink-0">
                    {allCalls.length} calls
                  </span>
                </div>
                <button
                  onClick={closeAllCallsSidebar}
                  className="p-2 hover:bg-gray-200 rounded-lg transition-colors flex-shrink-0"
                >
                  <XCircle className="h-5 w-5 sm:h-6 sm:w-6 text-gray-500" />
                </button>
              </div>

              {/* Calls List */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6">
                {allCalls.length === 0 ? (
                  <div className="text-center py-8 sm:py-12">
                    <Phone className="h-12 w-12 sm:h-16 sm:w-16 text-gray-400 mx-auto mb-3 sm:mb-4" />
                    <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">No calls found</h3>
                    <p className="text-sm sm:text-base text-gray-500">No calls have been recorded for the selected period</p>
                  </div>
                ) : (
                  <div className="space-y-3 sm:space-y-4">
                    {currentPageData.map((call) => (
                      <motion.div 
                        key={call.id} 
                        className="p-4 sm:p-6 bg-gray-50 rounded-lg border hover:shadow-md transition-shadow duration-200"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-3 sm:mb-4 gap-2">
                          <h3 className="text-base sm:text-lg font-semibold text-gray-900 truncate">
                            {call.phone || 'Unknown Number'}
                          </h3>
                          <span className={`px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-medium border ${getCallStatusColor(call.status)} self-start sm:self-auto`}>
                            {call.status || 'unknown'}
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                          <div>
                            <p className="text-xs sm:text-sm text-gray-600 mb-1">
                              <strong>Duration:</strong> {formatSecondsAsMinutes(call.duration)}
                            </p>
                            <p className="text-xs sm:text-sm text-gray-600">
                              <strong>Time:</strong> {getRelativeTime(call.created_at)}
                            </p>
                          </div>
                          <div className="text-right sm:text-right">
                            <div className="text-lg sm:text-2xl">📞</div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>

              {/* Pagination Controls */}
              {allCalls.length > 0 && totalPages > 1 && (
                <div className="border-t border-gray-200 p-4 sm:p-6 bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-600">
                      Showing {startIndex + 1} to {Math.min(endIndex, allCalls.length)} of {allCalls.length} calls
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      {/* Previous Button */}
                      <button
                        onClick={handlePreviousPage}
                        disabled={currentPage === 1}
                        className={`p-2 rounded-lg transition-colors ${
                          currentPage === 1
                            ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                            : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
                        }`}
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>

                      {/* Page Numbers */}
                      <div className="flex items-center space-x-1">
                        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                          let pageNumber;
                          if (totalPages <= 5) {
                            pageNumber = i + 1;
                          } else if (currentPage <= 3) {
                            pageNumber = i + 1;
                          } else if (currentPage >= totalPages - 2) {
                            pageNumber = totalPages - 4 + i;
                          } else {
                            pageNumber = currentPage - 2 + i;
                          }

                          return (
                            <button
                              key={pageNumber}
                              onClick={() => handlePageChange(pageNumber)}
                              className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                                currentPage === pageNumber
                                  ? 'bg-primary text-white'
                                  : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
                              }`}
                            >
                              {pageNumber}
                            </button>
                          );
                        })}
                      </div>

                      {/* Next Button */}
                      <button
                        onClick={handleNextPage}
                        disabled={currentPage === totalPages}
                        className={`p-2 rounded-lg transition-colors ${
                          currentPage === totalPages
                            ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                            : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
                        }`}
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
    </div>
  );
};

export default Dashboard;