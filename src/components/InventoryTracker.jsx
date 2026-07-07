import React from 'react';
import { Package, Plus, Check, RotateCcw } from 'lucide-react';

export default function InventoryTracker({ inventory = [], onUpdateInventory }) {
  // We can map default max stock values if not present
  const maxStockMap = {
    'Paracetamol 500mg': 50,
    'Malaria RDT Kits': 25,
    'Iron & Folic Acid Tabs': 150,
    'Amoxicillin Syrup (125mg/5ml)': 20
  };

  const handleRestock = (itemName) => {
    // Add restock amount based on the item type
    const addedAmount = itemName.includes('Acid') ? 50 : 15;
    
    const updatedInventory = inventory.map((item) => {
      if (item.item === itemName) {
        // Clear quantityUsed today as it was processed, and set status to Normal
        return {
          ...item,
          quantityUsed: 0,
          restockNeeded: false,
          status: 'Normal'
        };
      }
      return item;
    });

    onUpdateInventory(updatedInventory);
  };

  const handleResetStock = () => {
    // Reset all stock levels to baseline
    const baseline = [
      { item: 'Paracetamol 500mg', quantityUsed: 12, restockNeeded: true, status: 'Low' },
      { item: 'Malaria RDT Kits', quantityUsed: 5, restockNeeded: true, status: 'Low' },
      { item: 'Iron & Folic Acid Tabs', quantityUsed: 30, restockNeeded: false, status: 'Normal' },
      { item: 'Amoxicillin Syrup (125mg/5ml)', quantityUsed: 2, restockNeeded: false, status: 'Normal' }
    ];
    onUpdateInventory(baseline);
  };

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }} id="inventory-tracker-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignPositions: 'center' }}>
        <div>
          <h2>Medical Inventory & Supplies</h2>
          <p className="text-muted" style={{ marginTop: '0.25rem' }}>
            Real-time consumption levels extracted from end-of-day audio logs.
          </p>
        </div>
        <button
          id="reset-stock-btn"
          className="btn-ghost"
          style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
          onClick={handleResetStock}
          title="Reset Inventory to baseline"
        >
          <RotateCcw style={{ width: '0.875rem', height: '0.875rem' }} />
          Reset Baseline
        </button>
      </div>

      <div className="inventory-list">
        {inventory.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            No supplies cataloged. Extraction from logs will load inventory.
          </div>
        ) : (
          inventory.map((item, index) => {
            const maxVal = maxStockMap[item.item] || 50;
            // Current level calculation: Max stock minus what was consumed today
            const currentVal = Math.max(0, maxVal - item.quantityUsed);
            const percentage = Math.round((currentVal / maxVal) * 100);

            // Severity styling
            let statusColor = 'var(--success)';
            let statusClass = 'badge-low';
            if (item.status === 'Low' || item.restockNeeded) {
              statusColor = 'var(--warning)';
              statusClass = 'badge-medium';
            }
            if (item.status === 'Out of Stock' || currentVal === 0) {
              statusColor = 'var(--danger)';
              statusClass = 'badge-high';
            }

            return (
              <div key={index} className="inventory-item">
                <div className="inventory-item-header">
                  <div>
                    <span style={{ fontWeight: '700', fontSize: '0.9rem' }}>{item.item}</span>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.125rem' }}>
                      Today's Usage: <strong className="text-mono">{item.quantityUsed} units</strong>
                    </div>
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span className={`badge ${statusClass}`}>
                      {item.status} ({percentage}%)
                    </span>
                    
                    <button
                      id={`restock-btn-${index}`}
                      className="btn-secondary"
                      style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
                      onClick={() => handleRestock(item.item)}
                      title={`Restock ${item.item}`}
                    >
                      <Plus style={{ width: '0.75rem', height: '0.75rem' }} />
                      Restock
                    </button>
                  </div>
                </div>

                {/* Progress bar representing remaining stock */}
                <div className="progress-bar-container" style={{ marginTop: '0.25rem' }}>
                  <div
                    className="progress-bar-fill"
                    style={{
                      width: `${percentage}%`,
                      backgroundColor: statusColor,
                    }}
                  />
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  <span>Stock: {currentVal} / {maxVal} units</span>
                  {item.restockNeeded && (
                    <span style={{ color: 'var(--danger)', fontWeight: '600' }}>Restock Requested</span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
