import { apiConnector } from "../service/axios.js";
import { getATfromDB } from "../utils/getATfromDb.js";
import axios from "axios";
const createOrderWebhook = async (req,res) => {
    res.send("ok")
    try {
        console.log("Received webhook for ORDERS_CREATE inside controller")
        const id = req.body?.admin_graphql_api_id
        if(!id) {
            console.error("Order ID is missing in the webhook payload");
            return res.status(400).send("Order ID is required");
        }
        const tags = ["STC"]
        const query = `
            mutation tagsAdd($id: ID!, $tags: [String!]!) {
            tagsAdd(id: $id, tags: $tags) {
                userErrors {
                    field
                    message
                }
            }
        }
        `
    await apiConnector('POST', { query,variables:{id,tags} })
        
    } catch (error) {
        console.error(" Error tagging order:", error);
        res.status(500).send("Error");
    }
}


export default async function subscribeOrderCreateWebhook() {
    let AT = await getATfromDB(process.env.SHOP)
  axios
    .request({
      method: "post",
      url: `https://${process.env.SHOP}/admin/api/2023-07/graphql.json`,
      headers: {
        "X-Shopify-Access-Token": `${AT}`,
        "Content-Type": "application/json",
      },
      data: JSON.stringify({
        query: `mutation OrderCreateWebhook {
          webhookSubscriptionCreate(
            topic: ORDERS_CREATE
            webhookSubscription: {callbackUrl: "${process.env.HOST}/api/webhooks/orders-create", format: JSON}
          ) {
            userErrors {
              field
              message
            }
            webhookSubscription {
              callbackUrl
              createdAt
              id
              topic
            }
          }
        }`,
        variables: {},
      }),
    })
    .then((response) => {
      console.log("Response from api is ",JSON.stringify(response.data),null,2);
    })
    .catch((error) => {
      console.log(error);
    });
}

export { createOrderWebhook ,subscribeOrderCreateWebhook};