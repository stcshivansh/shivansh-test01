import { apiConnector } from "./axios.js";
import { getATfromDB } from "../utils/getATfromDb.js";

const getCustomerDetailService =async(id)=>{
  const AT = await getATfromDB(process.env.SHOP);

  try {
      const query =`
        {
        customers(first: 250,  reverse: true) {
          edges {
            node {
              id
              displayName
              numberOfOrders
              amountSpent {
                amount
                currencyCode
              }
            }
          }
        }
      }
      `
      const response = await apiConnector('POST', { query })
      const mappedData = response.data.customers.edges.map( edge => ({ id: edge.node.id,
        displayName: edge.node.displayName,
        numberOfOrders: edge.node.numberOfOrders,
        amountSpent: edge.node.amountSpent.amount
      }));
      return mappedData
  } catch (error) {
      console.error("GraphQL error in service", error);
      throw error;
  }
}


export {getCustomerDetailService};