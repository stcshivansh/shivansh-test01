// @ts-check
import { join } from "path";
import { readFileSync } from "fs";
import express from "express";
import serveStatic from "serve-static";

import shopify from "./shopify.js";
import productCreator from "./product-creator.js";
import PrivacyWebhookHandlers from "./privacy.js";
import customerRoutes from './routes/customer.routes.js'
import webhookRoutes from './routes/webhooks.route.js'
import { Session } from "inspector/promises";
import { subscribeOrderCreateWebhook } from "./controller/webhooks.controller.js";
const PORT = parseInt(
  process.env.BACKEND_PORT || process.env.PORT || "3000",
  10
);


const STATIC_PATH =
  process.env.NODE_ENV === "production"
    ? `${process.cwd()}/frontend/dist`
    : `${process.cwd()}/frontend/`;

const app = express();

// Set up Shopify authentication and webhook handling
app.get(shopify.config.auth.path, shopify.auth.begin());

console.log("subscribing order create webhook ")
await subscribeOrderCreateWebhook()
// const subWebhook = async(req,res,next)=>{
//   console.log("subscribing to webhook");
//   const baseUrl = `${req.protocol}s://${req.get("host")}`;
//   const callbackUrl = `${baseUrl}/api/webhooks/orders-create`;
//   console.log("Callback URL:", callbackUrl);
//   const response =   await subscribeWebhook("ORDERS_CREATE", callbackUrl);
//   console.log()
//   next()
// }

// function test(req, res, next) {
//   console.log("Test route hit");
//   console.log("Request body:", req);
//   console.log("Resposne:", res);
// }
// test()
app.get(
  shopify.config.auth.callbackPath,
  shopify.auth.callback(),
  
  shopify.redirectToShopifyOrAppRoot()
);
app.post(
  shopify.config.webhooks.path,
  shopify.processWebhooks({ webhookHandlers: PrivacyWebhookHandlers })
);
// If you are adding routes outside of the /api path, remember to
// also add a proxy rule for them in web/frontend/vite.config.js

// app.use("/api/*", shopify.validateAuthenticatedSession());

app.use(express.json());

app.use("/api/customer", customerRoutes)
app.use("/api/webhooks", webhookRoutes)

app.get("/api/products/count", async (_req, res) => {
  const client = new shopify.api.clients.Graphql({
    session: res.locals.shopify.session,
  });

  const countData = await client.request(`
    query shopifyProductCount {
      productsCount {
        count
      }
    }
  `);

  res.status(200).send({ count: countData.data.productsCount.count,session:res.locals.shopify.session });
});
app.post("/api/products", async (_req, res) => {
  let status = 200;
  let error = null;

  try {
    await productCreator(res.locals.shopify.session);
  } catch (e) {
    console.log(`Failed to process products/create: ${e.message}`);
    status = 500;
    error = e.message;
  }
  res.status(status).send({ success: status === 200, error });
});

app.use(shopify.cspHeaders());
app.use(serveStatic(STATIC_PATH, { index: false }));

app.use("/*", shopify.ensureInstalledOnShop(), async (_req, res, _next) => {
  return res
    .status(200)
    .set("Content-Type", "text/html")
    .send(
      readFileSync(join(STATIC_PATH, "index.html"))
        .toString()
        .replace("%VITE_SHOPIFY_API_KEY%", process.env.SHOPIFY_API_KEY || "")
    );
});

app.listen(PORT,()=>console.log(`Server is running on port ${PORT}`));
