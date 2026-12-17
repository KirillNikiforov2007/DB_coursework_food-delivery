import { prisma } from "../db.js";

export const getRestaurantMenuQuery = async ({
  restaurantId,
  limit,
  offset
}) => {
  return prisma.dish.findMany({
    where: {
      isAvailable: true,
      category: {
        restaurantId
      }
    },
    include: {
      category: {
        select: {
          categoryId: true,
          name: true
        }
      }
    },
    orderBy: {
      price: "asc"
    },
    take: limit,
    skip: offset
  });
};

export const getRestaurantAnalyticsQuery = async () => {
  return prisma.$queryRaw`
    WITH order_details AS (
      SELECT
        r."RestaurantID",
        r."Name",
        o."OrderID",
        o."TotalAmount",
        SUM(oi."Quantity") AS "DishesSold"
      FROM "Restaurant" r
      JOIN "Orders" o
        ON o."RestaurantID" = r."RestaurantID"
      JOIN "Customer" c
        ON c."CustomerID" = o."CustomerID"
      JOIN "OrderItem" oi
        ON oi."OrderID" = o."OrderID"
      JOIN "Dish" d
        ON d."DishID" = oi."DishID"
      WHERE o."Status" <> 'Cancelled'
      GROUP BY
        r."RestaurantID",
        r."Name",
        o."OrderID",
        o."TotalAmount"
    ),
    restaurant_stats AS (
      SELECT
        "RestaurantID",
        "Name",
        COUNT("OrderID") AS "TotalOrders",
        SUM("DishesSold") AS "TotalDishesSold",
        SUM("TotalAmount") AS "TotalRevenue",
        AVG("TotalAmount") AS "AverageOrderAmount"
      FROM order_details
      GROUP BY "RestaurantID", "Name"
      HAVING COUNT("OrderID") >= 1
    )
    SELECT
      "RestaurantID" AS "restaurantId",
      "Name" AS "restaurantName",
      "TotalOrders" AS "totalOrders",
      "TotalDishesSold" AS "totalDishesSold",
      "TotalRevenue" AS "totalRevenue",
      "AverageOrderAmount" AS "averageOrderAmount",
      RANK() OVER (ORDER BY "TotalRevenue" DESC) AS "revenueRank"
    FROM restaurant_stats
    ORDER BY "revenueRank" ASC
  `;
};