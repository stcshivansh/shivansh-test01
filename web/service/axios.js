
import axios from 'axios'
import { getATfromDB } from "../utils/getATfromDb.js";
import dotenv from 'dotenv'
dotenv.config();

const AT = await getATfromDB(process.env.SHOP)


const axiosInstance = axios.create({
  baseURL: `https://${process.env.SHOP}/admin/api/${process.env.GRAPHQL_API_VERSION}/graphql.json`,
  headers: {
      "X-Shopify-Access-Token": AT,
      "Content-Type": "application/json",
    
  },
});

export const apiConnector = async (method, bodyData = null, headers = {}, params = {}) => {
  try {
    const response = await axiosInstance({
      method,
      data: bodyData,
      headers,
      params,
    });
    return response.data;
  } catch (error) {
    // console.error("API Error:", error);
    throw error?.response?.data || error;
  }
};