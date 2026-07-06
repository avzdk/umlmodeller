import { useState, useEffect, FormEvent } from 'react'
import { getHealth, getItems, createItem } from './api'

interface Item {
  id: number;
  name: string;
  created_at: string;
}

interface HealthStatus {
  status: string;
  database: string;
  detail?: string;
}

function App() {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [newItemName, setNewItemName] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [healthData, itemsData] = await Promise.all([
        getHealth(),
        getItems()
      ]);
      
      setHealth(healthData);
      setItems(itemsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    
    if (!newItemName.trim()) {
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      await createItem(newItemName.trim());
      setNewItemName('');
      await loadData(); // Reload items after creation
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create item');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h1>UMLModeller</h1>
      
      {health && (
        <div className={`health-badge ${health.status === 'ok' && health.database === 'ok' ? 'health-ok' : 'health-error'}`}>
          Status: {health.status === 'ok' && health.database === 'ok' ? '✓ Healthy' : '✗ Unhealthy'}
          {health.detail && ` (${health.detail})`}
        </div>
      )}

      {error && (
        <div className="error">
          Error: {error}
        </div>
      )}

      <div className="items-container">
        <h2>Items</h2>
        
        <form className="item-form" onSubmit={handleSubmit}>
          <input
            type="text"
            value={newItemName}
            onChange={(e) => setNewItemName(e.target.value)}
            placeholder="Enter item name..."
            disabled={submitting}
            maxLength={255}
          />
          <button type="submit" disabled={submitting || !newItemName.trim()}>
            {submitting ? 'Adding...' : 'Add Item'}
          </button>
        </form>

        {loading ? (
          <p className="loading">Loading items...</p>
        ) : items.length === 0 ? (
          <p>No items yet. Add one above!</p>
        ) : (
          <ul className="items-list">
            {items.map((item) => (
              <li key={item.id} className="item">
                <div className="item-name">{item.name}</div>
                <div className="item-date">
                  {new Date(item.created_at).toLocaleString()}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export default App
