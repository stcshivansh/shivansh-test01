import {getCustomerDetailService} from '../service/customer.service.js';
const getCustomerDetail =  async (req, res) => {
  try {
    console.log("Fetching customer details");
    const customerDetail = await getCustomerDetailService();
    return res.status(200).json(customerDetail);

  } catch (error) {
    console.error("GraphQL error", error);
    return res.status(500).json({ error: error.message });
  }
}

export {getCustomerDetail}
