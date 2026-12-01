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

  const[filterSeason, setFilterSeason] = useState('ALL');
  const [filterType, setFilterType] = useState('ALL');
  const [filterCategory, setFilterCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');


  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError('');

        const catResponse = await fetch(`${API_URL}/categories`);
        const opResponse = await fetch(`${API_URL}/operations`);

        if(!catResponse.ok || !opResponse.ok){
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

  const filteredOperations = useMemo(() => {
    return operations.filter((op) => {
      const matchesSeason = filterSeason === 'ALL' || op.season === filterSeason;
      const matchesType = filterType === 'ALL' || op.type === filterType;
      const matchesCategory = filterCategory === 'ALL' || String(op.category_id) === filterCategory;
      const matchesSearch = op.title
      .toLowerCase()
      .includes(searchQuery.trim().toLowerCase());

      return matchesSeason && matchesType && matchesCategory && matchesSearch;
    });
  }, [operations, filterSeason, filterType, filterCategory, searchQuery]);


  const summary = useMemo(() => {
    return filteredOperations.reduce(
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
  }, [filteredOperations]);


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
  };

  const handleDeleteOperation = async (id) => {
    try {
      setError('');
      const response = await fetch(`${API_URL}/operations/${id}`, {
        method: 'DELETE'
      });

      if(!response.ok){
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete operation.');
      }

      setOperations((prev) => prev.filter((op) => op.id !== id));
    } catch(err){
      console.error(err);
      setError(err.message);
    }
  };

  const resetFilters = () => {
    setFilterSeason('ALL');
    setFilterType('ALL');
    setFilterCategory('ALL');
    setSearchQuery('');
  };








  return(
    <div className="app-container">
      <header className="app-header">
        <div>
          <h1>Operational Cost Tracker</h1>
          <p className="subtitle">Resource usage, operational expenses & revenue ledger</p>
        </div>
      </header>

      {error && <div className="alert-error">{error}</div>}

      {loading ? (
        <p className="loading-text">Loading data from MySQL database...</p>
      ) : (
        <>
          {/* KPI Summary Cards */}
          <section className="kpi-grid">
            <div className="kpi-card income">
              <span className="kpi-label">Total Income</span>
              <strong className="kpi-value">+{summary.totalIncome.toFixed(2)} PLN</strong>
            </div>

            <div className="kpi-card expense">
              <span className="kpi-label">Total Expenses</span>
              <strong className="kpi-value">-{summary.totalExpense.toFixed(2)} PLN</strong>
            </div>

            <div className={`kpi-card balance ${summary.netBalance >= 0 ? 'positive' : 'negative'}`}>
              <span className="kpi-label">Net Balance</span>
              <strong className="kpi-value">
                {summary.netBalance >= 0 ? '+' : ''}
                {summary.netBalance.toFixed(2)} PLN
              </strong>
            </div>

            <div className="kpi-card neutral">
              <span className="kpi-label">Resource Usage (Filtered)</span>
              <strong className="kpi-value">{summary.totalQuantity.toFixed(2)} units</strong>
            </div>
          </section>

          {/* Add Operation Form */}
          <section className="card">
            <h2>Add New Operation</h2>
            <form onSubmit={handleAddOperation} className="operation-form">
              <div className="form-row three-cols">
                <div className="form-group">
                  <label>Season</label>
                  <select value={season} onChange={(e) => setSeason(e.target.value)}>
                    <option value="2025">2025</option>
                    <option value="2026">2026</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Type</label>
                  <select value={type} onChange={(e) => setType(e.target.value)}>
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Category</label>
                  <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row two-cols-wide">
                <div className="form-group">
                  <label>Operation Title</label>
                  <input
                    type="text"
                    placeholder="e.g., Diesel Fuel, Fertilizer, Crop Sale"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Date</label>
                  <input
                    type="date"
                    min="2020-01-01"
                    max="2099-12-31"
                    value={operationDate}
                    onChange={(e) => setOperationDate(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-row four-cols">
                <div className="form-group">
                  <label>Quantity</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder="0.00"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Unit</label>
                  <select value={unit} onChange={(e) => setUnit(e.target.value)}>
                    <option value="pcs">pcs</option>
                    <option value="kg">kg</option>
                    <option value="l">l</option>
                    <option value="hrs">hrs</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Unit Price (PLN)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    value={unitPrice}
                    onChange={(e) => setUnitPrice(e.target.value)}
                    required
                  />
                </div>

                <div className="total-preview">
                  <span>Calculated Total</span>
                  <strong>{calculatedTotal} PLN</strong>
                </div>
              </div>

              <button type="submit" className="btn-primary" disabled={submitting}>
                {submitting ? 'Saving...' : '+ Add Operation'}
              </button>
            </form>
          </section>

          {/* Filter Panel & Records Table */}
          <section className="card">
            <div className="table-header">
              <h2>Operations Ledger ({filteredOperations.length})</h2>
              <button type="button" className="btn-secondary" onClick={resetFilters}>
                Reset Filters
              </button>
            </div>

            <div className="filters-grid">
              <input
                type="text"
                placeholder="Search by title..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />

              <select value={filterSeason} onChange={(e) => setFilterSeason(e.target.value)}>
                <option value="ALL">All Seasons</option>
                <option value="2025">Season 2025</option>
                <option value="2026">Season 2026</option>
              </select>

              <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
                <option value="ALL">All Types</option>
                <option value="expense">Expenses Only</option>
                <option value="income">Income Only</option>
              </select>

              <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
                <option value="ALL">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={String(cat.id)}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Season</th>
                    <th>Type</th>
                    <th>Title</th>
                    <th>Category</th>
                    <th className="num">Quantity</th>
                    <th className="num">Unit Price</th>
                    <th className="num">Total Amount</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOperations.length === 0 ? (
                    <tr>
                      <td colSpan="9" className="empty-state">
                        No operations match the selected filters.
                      </td>
                    </tr>
                  ) : (
                    filteredOperations.map((op) => (
                      <tr key={op.id}>
                        <td>{op.operation_date}</td>
                        <td>{op.season}</td>
                        <td>
                          <span className={`badge ${op.type}`}>
                            {op.type === 'income' ? 'Income' : 'Expense'}
                          </span>
                        </td>
                        <td className="title-cell">{op.title}</td>
                        <td>{op.category_name}</td>
                        <td className="num">
                          {Number(op.quantity).toFixed(2)} {op.unit}
                        </td>
                        <td className="num">{Number(op.unit_price).toFixed(2)} PLN</td>
                        <td className={`num amount ${op.type}`}>
                          {op.type === 'income' ? '+' : '-'}
                          {Number(op.total_amount).toFixed(2)} PLN
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn-delete"
                            onClick={() => handleDeleteOperation(op.id)}
                            title="Delete operation"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default App;