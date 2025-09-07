import React from 'react';
import { Line, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Tooltip, Legend } from 'chart.js';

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
  const createGradient = (ctx, chartArea, colorStart, colorEnd) => {
    const gradient = ctx.createLinearGradient(0, chartArea.bottom, 0, chartArea.top);
    gradient.addColorStop(0, colorEnd);
    gradient.addColorStop(1, colorStart);
    return gradient;
  };

  const callsOrdersData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
    datasets: [
      {
        label: 'Calls',
        data: [65, 59, 80, 81, 56, 55, 40],
        fill: true,
        backgroundColor: function(context) {
          const chart = context.chart;
          const { ctx, chartArea } = chart;
          if (!chartArea) return null;
          return createGradient(ctx, chartArea, 'rgb(127, 81, 224, 0.5)', 'rgb(127, 81, 224, 0.05)'); // Using primary color for gradient
        },
        borderColor: 'rgb(127, 81, 224)', // Primary color
        tension: 0.4,
        pointBackgroundColor: 'rgb(127, 81, 224)', // Primary color
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgb(127, 81, 224)',
      },
      {
        label: 'Orders',
        data: [28, 48, 40, 19, 86, 27, 90],
        fill: true,
        backgroundColor: function(context) {
          const chart = context.chart;
          const { ctx, chartArea } = chart;
          if (!chartArea) return null;
          return createGradient(ctx, chartArea, 'rgb(255, 140, 0, 0.5)', 'rgb(255, 140, 0, 0.05)'); // Using accent color for gradient
        },
        borderColor: 'rgb(255, 140, 0)', // Accent color
        tension: 0.4,
        pointBackgroundColor: 'rgb(255, 140, 0)', // Accent color
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgb(255, 140, 0)',
      },
    ],
  };

  const outcomesData = {
    labels: ['Succeeded', 'Failed', 'Pending'],
    datasets: [
      {
        data: [450, 117, 100],
        backgroundColor: ['#28a744', '#dc3545', '#ffc107'], // success, danger, warning
        borderColor: ['#28a744', '#dc3545', '#ffc107'],
        borderWidth: 1,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom', // Moved legend to bottom as per image
        labels: {
          color: '#333333', // textDark
        },
      },
      tooltip: {
        backgroundColor: '#333333', // textDark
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
          color: '#666666', // textMedium
        },
        grid: {
          color: '#e0e0e0', // Light grid lines
        },
      },
      y: {
        ticks: {
          color: '#666666', // textMedium
        },
        grid: {
          color: '#e0e0e0', // Light grid lines
        },
      },
    },
  };

  return (
    <div className="animate-fadeInUp m-6 p-6 rounded-2xl shadow-medium">
      <h2 className="text-3xl lg:text-4xl font-extrabold mb-6 text-textDark">Dashboard Overview</h2>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">

        {/* Total Calls Card */}
        <div className="bg-cardBg p-6 rounded-xl shadow-soft animate-fadeInUp delay-100 flex flex-col justify-between">
          <div>
            <h3 className="text-lg text-textMedium mb-2">Total Calls</h3>
            <p className="text-textDark text-3xl font-bold">1,284</p>
          </div>
          <div className="flex items-center text-success mt-2">
            <span className="mr-1">📈</span>
            <span className="text-sm">+8.2%</span>
          </div>
        </div>

        {/* Total Orders Card */}
        <div className="bg-cardBg p-6 rounded-xl shadow-soft animate-fadeInUp delay-200 flex flex-col justify-between">
          <div>
            <h3 className="text-lg text-textMedium mb-2">Total Orders</h3>
            <p className="text-textDark text-3xl font-bold">536</p>
          </div>
          <div className="flex items-center text-success mt-2">
            <span className="mr-1">📈</span>
            <span className="text-sm">+5.1%</span>
          </div>
        </div>

        {/* Minutes on Calls Card */}
        <div className="bg-cardBg p-6 rounded-xl shadow-soft animate-fadeInUp delay-300 flex flex-col justify-between">
          <div>
            <h3 className="text-lg text-textMedium mb-2">Minutes on Calls</h3>
            <p className="text-textDark text-3xl font-bold">3,942</p>
          </div>
          <div className="flex items-center text-textMedium mt-2">
            <span className="mr-1">🕒</span>
            <span className="text-sm">Avg 3m 4s</span>
          </div>
        </div>

        {/* Successful Orders Card */}
        <div className="bg-cardBg p-6 rounded-xl shadow-soft animate-fadeInUp delay-400 flex flex-col justify-between">
          <div>
            <h3 className="text-lg text-textMedium mb-2">Successful Orders</h3>
            <p className="text-textDark text-3xl font-bold">482</p>
          </div>
          <div className="flex items-center text-accent mt-2">
            <span className="mr-1">✔️</span>
            <span className="text-sm">90%</span>
          </div>
        </div>

        {/* Failed Orders Card */}
        <div className="bg-cardBg p-6 rounded-xl shadow-soft animate-fadeInUp delay-500 flex flex-col justify-between">
          <div>
            <h3 className="text-lg text-textMedium mb-2">Failed Orders</h3>
            <p className="text-textDark text-3xl font-bold">54</p>
          </div>
          <div className="flex items-center text-danger mt-2">
            <span className="mr-1">⚠️</span>
            <span className="text-sm">-2.1%</span>
          </div>
        </div>

        {/* AI Number Status Card */}
        <div className="bg-cardBg p-6 rounded-xl shadow-soft animate-fadeInUp delay-600 flex flex-col justify-between">
          <div>
            <h3 className="text-lg text-textMedium mb-2">AI Number Status</h3>
            <p className="text-success text-3xl font-bold">Active</p>
          </div>
          <div className="flex items-center text-textMedium mt-2">
            <span className="text-sm">Connected</span>
          </div>
        </div>

        {/* Repeat Customers Card */}
        <div className="bg-cardBg p-6 rounded-xl shadow-soft animate-fadeInUp delay-700 flex flex-col justify-between">
          <div>
            <h3 className="text-lg text-textMedium mb-2">Repeat Customers</h3>
            <p className="text-textDark text-3xl font-bold">36%</p>
          </div>
          <div className="flex items-center text-success mt-2">
            <span className="mr-1">📈</span>
            <span className="text-sm">+1.2%</span>
          </div>
        </div>
      </div>

      {/* Chart Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-cardBg p-6 rounded-2xl shadow-soft animate-slideInLeft">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-textDark">Calls & Orders (7d)</h3>
            <div className="flex space-x-2">
              <button className="px-4 py-2 text-sm rounded-lg bg-primary text-white">7d</button>
              <button className="px-4 py-2 text-sm rounded-lg bg-gray-200 text-textMedium hover:bg-gray-300">30d</button>
              <button className="px-4 py-2 text-sm rounded-lg bg-gray-200 text-textMedium hover:bg-gray-300">90d</button>
            </div>
          </div>
          <div className="h-64">
            <Line data={callsOrdersData} options={chartOptions} />
          </div>
        </div>
        <div className="bg-cardBg p-6 rounded-2xl shadow-soft animate-slideInRight">
          <h3 className="text-xl font-bold mb-4 text-textDark">Outcomes Distribution</h3>
          <div className="h-64 flex items-center justify-center">
            <Doughnut data={outcomesData} options={chartOptions} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
