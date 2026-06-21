import React from 'react';
import Navbar2 from '../../components/Navbar2';
import ExpenseTracker from '../../components/ExpenseTracker'; // adjust path if needed

const Expenses = () => {
  const tripId = 1; // replace with actual tripId dynamically if needed
  const authHeaders = {
    Authorization: `Bearer ${localStorage.getItem('token')}` // or your auth logic
  };

  return (
    <div>
      <Navbar2 />
      <div className="p-4 mt-5">
        <ExpenseTracker tripId={tripId} authHeaders={authHeaders} />
      </div>
    </div>
  );
};
export default Expenses;
