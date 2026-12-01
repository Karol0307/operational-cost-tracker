import { useState, useEffect } from "react";
import './App.css'

const API_URL = 'http://localhost:3000/api';

function App(){
  const[categories, setCategories] = useState([]);
  const[operations, setOperations] = useState([]);

  const[loading, setLoading] = useState(true);
  const[error, setError] = useState('');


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

  return(
    <div style={{padding: '2rem', fontFamily: 'sans-serif'}}>
      <h1>Operational Cost Tracker</h1>

      {error && <p style={{color: 'red'}}>${error}</p>}

      {loading ? (
        <p>Loading data from MySQL database...</p>
      ) : (
        <div>
          <p>Connected to API! <br></br>Load categories: <strong>{categories.length}</strong></p>
          <p>Loaded operations from database: <strong>{operations.length}</strong></p>
        </div>
      )}
    </div>
  );
}

export default App;