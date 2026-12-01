import { useState, useEffect, useMemo } from "react";
import './App.css'

const API_URL = 'http://localhost:3000/api';

function App(){
  const[categories, setCategories] = useState([]);
  const[operations, setOperations] = useState([]);

  const[loading, setLoading] = useState(true);
  const[error, setError] = useState('');

  const[season, setSeason] = useState('2026');
  const[type, setType] = useState('expense');
  const[title, setTitle] = useState('');
  const[categoryId, setCategoryId] = useState('');
  const[quantity, setQuantity] = useState('');
  const[unit, setUnit] = useState('pcs');
  const[unitPrice, setUnitPrice] = useState('');
  const[operationDate, setOperationDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const[submitting, setSubmitting] = useState(false);


  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError('');

        const catResponse = await fetch(`${API_URL}/categories`);
        const opResponse = await fetch(`${API_URL}/operations`);

        if(!catResponse || !opResponse){
          throw new Error('Failed to fetch data from the API server');
        }

        const catData = await catResponse.json();
        const opData = await opResponse.json();

        setCategories(catData);
        if (catData.length > 0) {
          setCategoryId(String(catData[0].id));
        }
        setOperations(opData);
      } catch(err){
        console.error(err);
        setError('Unable to connect to the backend API. Make sure the server is running on port 3000.');
      } finally{
        setLoading(false);
      }
    };
    loadData();
  }, []);


  const calculatedTotal = useMemo(() => {
    const qty = parseFloat(quantity) || 0;
    const price = parseFloat(unitPrice) || 0;
    return (qty * price).toFixed(2);
  }, [quantity, unitPrice]);

  const summary = useMemo(() => {
    return operations.reduce(
      (acc, item) => {
        const amount = Number(item.total_amount) || 0;
        const qty = Number(item.quantity) || 0;

        if(item.type === 'income'){
          acc.totalIncome += amount;
        } else{
          acc.totalExpense += amount;
        }
        acc.totalQuantity += qty;
        acc.netBalance = acc.totalIncome - acc.totalExpense;
        return acc;
      },
      {totalIncome: 0, totalExpense: 0, netBalance: 0, totalQuantity: 0}
    );
  }, [operations]);


  const handleAddOperation = async (e) => {
    e.preventDefault();

    try{
      setSubmitting(true);
      setError('');

      const payload = {
        season,
        type,
        title,
        category_id: Number(categoryId),
        quantity: Number(quantity),
        unit,
        unit_price: Number(unitPrice),
        operation_date: operationDate
      };

      const response = await fetch(`${API_URL}/operations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if(!response.ok){
        throw new Error(data.error || 'Failed to create operation.');
      }

      setOperations((prev) => [data, ...prev]);

      setTitle('');
      setQuantity('');
      setUnitPrice('');
    } catch(err) {
      console.error(err);
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }








  return(
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '2rem', fontFamily: 'sans-serif' }}>
      <h1>Operational Cost Tracker</h1>

      {error && <p style={{ color: 'red', background: '#fee2e2', padding: '0.75rem' }}>{error}</p>}

      {loading ? (
        <p>Loading data from MySQL database...</p>
      ) : (
        <>
          {/* KPI Summary Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
            <div style={{ padding: '1rem', border: '1px solid #ccc', borderRadius: '8px' }}>
              <div>Total Income</div>
              <strong style={{ color: 'green', fontSize: '1.25rem' }}>+{summary.totalIncome.toFixed(2)} PLN</strong>
            </div>
            <div style={{ padding: '1rem', border: '1px solid #ccc', borderRadius: '8px' }}>
              <div>Total Expenses</div>
              <strong style={{ color: 'crimson', fontSize: '1.25rem' }}>-{summary.totalExpense.toFixed(2)} PLN</strong>
            </div>
            <div style={{ padding: '1rem', border: '1px solid #ccc', borderRadius: '8px' }}>
              <div>Net Balance</div>
              <strong style={{ fontSize: '1.25rem' }}>
                {summary.netBalance >= 0 ? '+' : ''}{summary.netBalance.toFixed(2)} PLN
              </strong>
            </div>
            <div style={{ padding: '1rem', border: '1px solid #ccc', borderRadius: '8px' }}>
              <div>Total Resource Usage</div>
              <strong style={{ fontSize: '1.25rem' }}>{summary.totalQuantity.toFixed(2)} units</strong>
            </div>
          </div>

          {/* Entry Form */}
          <form onSubmit={handleAddOperation} style={{ padding: '1.5rem', border: '1px solid #ccc', borderRadius: '8px', marginBottom: '2rem' }}>
            <h2>Add New Operation</h2>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1rem' }}>
              <div>
                <label>Season:</label><br />
                <select value={season} onChange={(e) => setSeason(e.target.value)} style={{ width: '100%', padding: '0.4rem' }}>
                  <option value="2025">2025</option>
                  <option value="2026">2026</option>
                </select>
              </div>

              <div>
                <label>Type:</label><br />
                <select value={type} onChange={(e) => setType(e.target.value)} style={{ width: '100%', padding: '0.4rem' }}>
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
              </div>

              <div>
                <label>Category:</label><br />
                <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} style={{ width: '100%', padding: '0.4rem' }}>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <div>
                <label>Operation Title:</label><br />
                <input
                  type="text"
                  placeholder="e.g., Diesel Fuel, Fertilizer, Crop Sale"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  style={{ width: '100%', padding: '0.4rem' }}
                />
              </div>

              <div>
                <label>Date:</label><br />
                <input
                  type="date"
                  value={operationDate}
                  onChange={(e) => setOperationDate(e.target.value)}
                  required
                  style={{ width: '100%', padding: '0.4rem' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', alignItems: 'end' }}>
              <div>
                <label>Quantity:</label><br />
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="0.00"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  required
                  style={{ width: '100%', padding: '0.4rem' }}
                />
              </div>

              <div>
                <label>Unit:</label><br />
                <select value={unit} onChange={(e) => setUnit(e.target.value)} style={{ width: '100%', padding: '0.4rem' }}>
                  <option value="pcs">pcs</option>
                  <option value="kg">kg</option>
                  <option value="l">l</option>
                  <option value="hrs">hrs</option>
                </select>
              </div>

              <div>
                <label>Unit Price (PLN):</label><br />
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={unitPrice}
                  onChange={(e) => setUnitPrice(e.target.value)}
                  required
                  style={{ width: '100%', padding: '0.4rem' }}
                />
              </div>

              <div style={{ padding: '0.4rem', background: '#f3f4f6', borderRadius: '4px', textAlign: 'right' }}>
                <small>Calculated Total:</small><br />
                <strong>{calculatedTotal} PLN</strong>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              style={{ marginTop: '1rem', padding: '0.6rem 1.2rem', cursor: 'pointer' }}
            >
              {submitting ? 'Saving...' : 'Add Operation'}
            </button>
          </form>

          <p>Total records in state: <strong>{operations.length}</strong></p>
        </>
      )}
    </div>
  );
}

export default App;