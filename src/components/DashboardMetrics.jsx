import React from 'react';
import { Users, AlertCircle, Package, ArrowUpRight, ArrowDownRight, RefreshCw } from 'lucide-react';

export default function DashboardMetrics({ patients = [], inventory = [] }) {
  // Calculations
  const totalPatients = patients.length;
  const criticalCases = patients.filter(p => p.severity === 'High').length;
  const lowStockItems = inventory.filter(i => i.status === 'Low' || i.status === 'Out of Stock').length;
  const restockNeededCount = inventory.filter(i => i.restockNeeded).length;

  return (
    <div className="kpi-grid">
      {/* Total Patients */}
      <div className="card kpi-card" id="kpi-total-patients">
        <div className="kpi-header">
          <span>Total Patients Seen</span>
          <Users style={{ width: '1.25rem', height: '1.25rem', color: 'var(--primary)' }} />
        </div>
        <div className="kpi-value">{totalPatients}</div>
        <div className="kpi-trend trend-up">
          <ArrowUpRight style={{ width: '0.875rem', height: '0.875rem' }} />
          <span>Active Today</span>
        </div>
      </div>

      {/* Critical Cases */}
      <div className="card kpi-card" id="kpi-critical-cases">
        <div className="kpi-header">
          <span>Critical Cases</span>
          <AlertCircle style={{ width: '1.25rem', height: '1.25rem', color: 'var(--danger)' }} />
        </div>
        <div className="kpi-value" style={{ color: criticalCases > 0 ? 'var(--danger)' : 'inherit' }}>
          {criticalCases}
        </div>
        <div className={`kpi-trend ${criticalCases > 0 ? 'trend-down' : 'trend-neutral'}`}>
          {criticalCases > 0 ? (
            <span>Require Action</span>
          ) : (
            <span>Stable Clinic</span>
          )}
        </div>
      </div>

      {/* Low Stock Items */}
      <div className="card kpi-card" id="kpi-low-stock">
        <div className="kpi-header">
          <span>Low Stock Items</span>
          <Package style={{ width: '1.25rem', height: '1.25rem', color: 'var(--warning)' }} />
        </div>
        <div className="kpi-value" style={{ color: lowStockItems > 0 ? 'var(--warning)' : 'inherit' }}>
          {lowStockItems}
        </div>
        <div className={`kpi-trend ${lowStockItems > 0 ? 'trend-down' : 'trend-neutral'}`}>
          {lowStockItems > 0 ? (
            <span>Check Inventory</span>
          ) : (
            <span>Stock Healthy</span>
          )}
        </div>
      </div>

      {/* Restock Requests */}
      <div className="card kpi-card" id="kpi-restock-requests">
        <div className="kpi-header">
          <span>Pending Orders</span>
          <RefreshCw style={{ width: '1.25rem', height: '1.25rem', color: 'var(--success)' }} />
        </div>
        <div className="kpi-value">{restockNeededCount}</div>
        <div className={`kpi-trend ${restockNeededCount > 0 ? 'trend-down' : 'trend-neutral'}`}>
          {restockNeededCount > 0 ? (
            <span>Restock Requested</span>
          ) : (
            <span>No Reorders</span>
          )}
        </div>
      </div>
    </div>
  );
}
