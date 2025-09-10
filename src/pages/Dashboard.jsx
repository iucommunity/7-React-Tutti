import React, { useEffect, useMemo, useState, useRef } from 'react';
import { Line, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Tooltip, Legend } from 'chart.js';
import { supabase } from '../supabaseClient.jsx';
import { motion } from 'framer-motion';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend
);

const Dashboard = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [userId, setUserId] = useState(null);
  const isMountedRef = useRef(true);
  const lastFetchTimeRef = useRef(0);

  // Cards
  const [totalCalls, setTotalCalls] = useState(0);
  const [totalCustomers, setTotalCustomers] = useState(0);
  const [totalDurationSeconds, setTotalDurationSeconds] = useState(0);
  const [aiNumberStatus, setAiNumberStatus] = useState('—');

  // Charts state - separate ranges for each chart
  const [callsRange, setCallsRange] = useState('7d'); // '1d' | '7d' | '30d'
  const [outcomesRange, setOutcomesRange] = useState('7d'); // '1d' | '7d' | '30d'
  const [callsSeries, setCallsSeries] = useState([]);
  const [ordersSeries, setOrdersSeries] = useState([]);
  const [labels, setLabels] = useState([]);

  // Outcomes distribution
  const [outcomeCounts, setOutcomeCounts] = useState({ completed: 0, failed: 0, pending: 0 });

  const createGradient = (ctx, chartArea, colorStart, colorEnd) => {
    const gradient = ctx.createLinearGradient(0, chartArea.bottom, 0, chartArea.top);
    gradient.addColorStop(0, colorEnd);
    gradient.addColorStop(1, colorStart);
    return gradient;
  };

  const callsOrdersData = useMemo(() => ({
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
      {
        label: 'Orders',
        data: ordersSeries,
        fill: true,
        backgroundColor: function(context) {
          const chart = context.chart;
          const { ctx, chartArea } = chart;
          if (!chartArea) return null;
          return createGradient(ctx, chartArea, 'rgb(255, 140, 0, 0.5)', 'rgb(255, 140, 0, 0.05)');
        },
        borderColor: 'rgb(255, 140, 0)',
        tension: 0.4,
        pointBackgroundColor: 'rgb(255, 140, 0)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgb(255, 140, 0)',
      },
    ],
  }), [labels, callsSeries, ordersSeries]);

  const outcomesData = useMemo(() => ({
    labels: ['Completed', 'Failed', 'Pending'],
    datasets: [
      {
        data: [outcomeCounts.completed, outcomeCounts.failed, outcomeCounts.pending],
        backgroundColor: ['#28a744', '#dc3545', '#ffc107'],
        borderColor: ['#28a744', '#dc3545', '#ffc107'],
        borderWidth: 1,
      },
    ],
  }), [outcomeCounts]);
  
  const outcomesOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#333333',
          boxWidth: 12,
          padding: 15,
          font: {
            size: 11
          }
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
  };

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

  useEffect(() => {
    const loadUser = async () => {
      const { data, error } = await supabase.auth.getUser();
      if (!error && data?.user && isMountedRef.current) {
        setUserId(data.user.id);
      }
    };
    loadUser();
  }, []);

  // Initialize component state
  useEffect(() => {
    console.log('Dashboard component mounting, initializing...');
    isMountedRef.current = true;
    lastFetchTimeRef.current = 0;
    
    return () => {
      console.log('Dashboard component unmounting, cleaning up...');
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!userId) return;
    
    const fetchCards = async () => {
      if (!isMountedRef.current) return;
      
      // Prevent too frequent fetches (minimum 500ms between fetches)
      const now = Date.now();
      if (now - lastFetchTimeRef.current < 500) {
        console.log('Too frequent fetch requests, skipping...');
        return;
      }
      lastFetchTimeRef.current = now;
      
      setIsLoading(true);
      try {
        // Get start date for 30 days ago (1 month)
        const monthAgo = new Date();
        monthAgo.setDate(monthAgo.getDate() - 30);
        const monthAgoISO = monthAgo.toISOString();

        // Execute all queries in parallel
        const [
          callsCountRes, 
          customersCountRes, 
          callsDurationRes, 
          aiStatusRes
        ] = await Promise.all([
          supabase
            .from('calls')
            .select('id', { count: 'exact', head: true })
            .eq('user_id', userId)
            .gte('created_at', monthAgoISO),
          supabase
            .from('customers')
            .select('id', { count: 'exact', head: true })
            .eq('user_id', userId)
            .gte('created_at', monthAgoISO),
          supabase
            .from('calls')
            .select('duration')
            .eq('user_id', userId)
            .gte('created_at', monthAgoISO),
          supabase
            .from('ai_phones')
            .select('status')
            .eq('user_id', userId)
            .limit(1)
        ]);
      
        // Handle calls count
        if (callsCountRes.error) throw callsCountRes.error;
        setTotalCalls(callsCountRes.count || 0);
      
        // Handle customers count
        if (customersCountRes.error) throw customersCountRes.error;
        setTotalCustomers(customersCountRes.count || 0);
      
        // Handle duration calculation
        if (callsDurationRes.error) throw callsDurationRes.error;
        const totalSec = (callsDurationRes.data || []).reduce(
          (acc, row) => acc + (Number(row.duration) || 0), 
          0
        );
        setTotalDurationSeconds(totalSec);
      
        // Handle AI status
        if (aiStatusRes.error) throw aiStatusRes.error;
        const statusRow = aiStatusRes.data && aiStatusRes.data.length > 0 
          ? aiStatusRes.data[0] 
          : null;
        setAiNumberStatus(statusRow?.status || '—');
      } catch (e) {
        console.error("Error fetching dashboard data:", e);
      } finally {
        if (isMountedRef.current) {
          setIsLoading(false);
        }
      }
    };
    
    fetchCards();
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    
    const fetchCallsChart = async () => {
      if (!isMountedRef.current) return;
      const start = getRangeStart(callsRange).toISOString();
      try {
        const [{ data: callsData }, { data: ordersData }] = await Promise.all([
          supabase
            .from('calls')
            .select('id, created_at')
            .eq('user_id', userId)
            .gte('created_at', start),
          supabase
            .from('orders')
            .select('id, created_at')
            .eq('user_id', userId)
            .gte('created_at', start),
        ]);

        const callsTimestamps = (callsData || []).map(r => r.created_at);
        const ordersTimestamps = (ordersData || []).map(r => r.created_at);
        setLabels(buildLabels(callsRange));
        setCallsSeries(groupTimestampsToSeries(callsTimestamps, callsRange));
        setOrdersSeries(groupTimestampsToSeries(ordersTimestamps, callsRange));
      } catch (e) {
        console.error("Error fetching chart data:", e);
        setLabels(buildLabels(callsRange));
        setCallsSeries([]);
        setOrdersSeries([]);
      }
    };
    
    fetchCallsChart();
  }, [userId, callsRange]);

  useEffect(() => {
    if (!userId) return;
    
    const fetchOutcomes = async () => {
      if (!isMountedRef.current) return;
      const start = getRangeStart(outcomesRange).toISOString();
      try {
        const { data } = await supabase
          .from('orders')
          .select('status')
          .eq('user_id', userId)
          .gte('created_at', start);
          
        const counts = { completed: 0, failed: 0, pending: 0 };
        
        for (const row of data || []) {
          const status = String(row.status || '').toLowerCase();
          if (status === 'completed' || status === 'success') {
            counts.completed += 1;
          } else if (status === 'failed' || status === 'failure' || status === 'error') {
            counts.failed += 1;
          } else {
            counts.pending += 1;
          }
        }
        
        setOutcomeCounts(counts);
      } catch (e) {
        console.error("Error fetching outcomes data:", e);
        setOutcomeCounts({ completed: 0, failed: 0, pending: 0 });
      }
    };
    
    fetchOutcomes();
  }, [userId, outcomesRange]);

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
          <h3 className="text-xl font-semibold text-gray-700 mb-2">Loading Dashboard</h3>
          <p className="text-gray-500">Fetching your restaurant analytics...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="animate-fadeInUp m-6 p-6 rounded-2xl shadow-medium">
      <h2 className="text-3xl lg:text-4xl font-extrabold mb-6 text-textDark">Overview</h2>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Total Calls */}
        <div className="bg-cardBg p-6 rounded-xl shadow-soft animate-fadeInUp delay-100 flex flex-col justify-between">
          <div>
            <h3 className="text-lg text-textMedium mb-2">Total Calls</h3>
            <p className="text-textDark text-3xl font-bold">{isLoading ? '—' : totalCalls}</p>
          </div>
          <div className="flex items-center text-success mt-2">
            <span className="mr-1">📞</span>
            <span className="text-sm">Last 30 days</span>
          </div>
        </div>

        {/* Total Customers */}
        <div className="bg-cardBg p-6 rounded-xl shadow-soft animate-fadeInUp delay-200 flex flex-col justify-between">
          <div>
            <h3 className="text-lg text-textMedium mb-2">Total Customers</h3>
            <p className="text-textDark text-3xl font-bold">{isLoading ? '—' : totalCustomers}</p>
          </div>
          <div className="flex items-center text-textMedium mt-2">
            <span className="mr-1">👤</span>
            <span className="text-sm">Last 30 days</span>
          </div>
        </div>

        {/* Total Minutes */}
        <div className="bg-cardBg p-6 rounded-xl shadow-soft animate-fadeInUp delay-300 flex flex-col justify-between">
          <div>
            <h3 className="text-lg text-textMedium mb-2">Total Minutes</h3>
            <p className="text-textDark text-3xl font-bold">{isLoading ? '—' : formatSecondsAsMinutes(totalDurationSeconds)}</p>
          </div>
          <div className="flex items-center text-textMedium mt-2">
            <span className="mr-1">🕒</span>
            <span className="text-sm">Last 30 days</span>
          </div>
        </div>

        {/* AI Number Status */}
        <div className="bg-cardBg p-6 rounded-xl shadow-soft animate-fadeInUp delay-400 flex flex-col justify-between">
          <div>
            <h3 className="text-lg text-textMedium mb-2">AI Number Status</h3>
            <p className={`text-3xl font-bold ${aiNumberStatus === 'active' ? 'text-success' : 'text-danger'}`}>
              {isLoading ? '—' : (aiNumberStatus === 'active' ? 'Active' : 'Inactive')}
            </p>
          </div>
          <div className="flex items-center text-textMedium mt-2">
            <span className="text-sm">Current</span>
          </div>
        </div>
      </div>

      {/* Chart Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-cardBg p-6 rounded-2xl shadow-soft animate-slideInLeft">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-textDark">Calls & Orders ({callsRange})</h3>
            <div className="flex space-x-2">
              <button 
                onClick={() => setCallsRange('1d')} 
                className={`px-4 py-2 text-sm rounded-lg ${callsRange === '1d' ? 'bg-primary text-white' : 'bg-gray-200 text-textMedium hover:bg-gray-300'}`}
              >
                1d
              </button>
              <button 
                onClick={() => setCallsRange('7d')} 
                className={`px-4 py-2 text-sm rounded-lg ${callsRange === '7d' ? 'bg-primary text-white' : 'bg-gray-200 text-textMedium hover:bg-gray-300'}`}
              >
                7d
              </button>
              <button 
                onClick={() => setCallsRange('30d')} 
                className={`px-4 py-2 text-sm rounded-lg ${callsRange === '30d' ? 'bg-primary text-white' : 'bg-gray-200 text-textMedium hover:bg-gray-300'}`}
              >
                30d
              </button>
            </div>
          </div>
          <div className="h-64">
            <Line data={callsOrdersData} options={chartOptions} />
          </div>
        </div>
        
        <div className="bg-cardBg p-6 rounded-2xl shadow-soft animate-slideInRight">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-textDark">Outcomes Distribution ({outcomesRange})</h3>
            <div className="flex space-x-2">
              <button 
                onClick={() => setOutcomesRange('1d')} 
                className={`px-4 py-2 text-sm rounded-lg ${outcomesRange === '1d' ? 'bg-primary text-white' : 'bg-gray-200 text-textMedium hover:bg-gray-300'}`}
              >
                1d
              </button>
              <button 
                onClick={() => setOutcomesRange('7d')} 
                className={`px-4 py-2 text-sm rounded-lg ${outcomesRange === '7d' ? 'bg-primary text-white' : 'bg-gray-200 text-textMedium hover:bg-gray-300'}`}
              >
                7d
              </button>
              <button 
                onClick={() => setOutcomesRange('30d')} 
                className={`px-4 py-2 text-sm rounded-lg ${outcomesRange === '30d' ? 'bg-primary text-white' : 'bg-gray-200 text-textMedium hover:bg-gray-300'}`}
              >
                30d
              </button>
            </div>
          </div>
          <div className="h-64 flex items-center justify-center">
            <Doughnut data={outcomesData} options={outcomesOptions}/>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;