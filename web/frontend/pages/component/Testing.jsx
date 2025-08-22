import React, { useEffect, useState } from 'react'
const Testing = () => {
  const [data,setData]=useState([])
  useEffect(()=>{
    const fetchData = async () => {
      try {
        console.log("Fetching customer data...");
        const response = await fetch('/api/customer/getCustomers');
        const result = await response.json();
        console.log("result is ",result)
        setData(result);
      } catch (error) {
        console.error('Error fetching customer data:', error);
      }
    } 
    fetchData()
  },[])
  useEffect(()=>{
    console.log("Data fetched:", data);
  },[data])
  return (
    <div style={{ padding: "20px", fontFamily: "Arial, sans-serif"}}>
      <table style={{ borderCollapse: "collapse", width: "100%", fontFamily: "Arial, sans-serif" }}>
        <thead>
          <tr style={{ backgroundColor: "#f4f4f4" }}>
            <th style={{ border: "1px solid #ddd", padding: "8px" }}>Customer Name</th>
            <th style={{ border: "1px solid #ddd", padding: "8px" }}>Total Orders Placed</th>
            <th style={{ border: "1px solid #ddd", padding: "8px" }}>Lifetime Spend Amount</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row, index) => (
            <tr key={index}>
              <td style={{ border: "1px solid #ddd", padding: "8px" }}>{row.displayName}</td>
              <td style={{ border: "1px solid #ddd", padding: "8px", textAlign: "center" }}>{row.numberOfOrders}</td>
              <td style={{ border: "1px solid #ddd", padding: "8px", textAlign: "right" }}>{row.amountSpent}</td>
            </tr>
          ))}
        </tbody>
      </table>


    </div>
  )
}

export default Testing